import { Caption, Chip, Device, Wire } from '../../components/NetNodes'
import { clamp } from '../../lib/math'
import { estimateSeconds } from '../../lib/narration'
import { bitsOf, maskBits, nextHop, split, subnetOf } from '../../lib/ipv4'
import { BAD, LAYERS, MSG_COLOR } from '../../lib/network'
import { kit, mix } from '../../lib/sceneKit'
import type { Scene, SceneAudio } from '../types'
import { AUDIO_URL, type SceneKey, narrationOf } from './narration'
import { FILE_DURATION, SEGMENTS, SYNC } from './sync.generated'
import { BitRow, cellX, groupCenter, rowWidth } from './visuals'

/**
 * Huit scènes, UNE histoire : l'adresse 192.168.1.10 et son masque, du bit jusqu'à la passerelle.
 * Couleurs fixes : vert d'eau = partie réseau, rose = partie machine, ambre = bit emprunté / réservé, violet = repère.
 * Les valeurs affichées viennent de src/lib/ipv4.ts (jamais écrites à la main).
 */
const audio = (k: SceneKey): SceneAudio | undefined => {
  const seg = SEGMENTS[k]
  return seg ? { src: AUDIO_URL, from: seg.from, to: seg.to, fileDuration: FILE_DURATION ?? undefined } : undefined
}
const dur = (k: SceneKey) => estimateSeconds(narrationOf(k)) + 5 // + pauses longues
const { fade, cue } = kit('net-ip')

const APP = LAYERS[0].color, NET = LAYERS[2].color, LINK = LAYERS[3].color
const HOST = MSG_COLOR
const DIM = 'rgba(255,255,255,.55)'
const MONO = 'Geist Mono, monospace'
const svgProps = { viewBox: '0 0 1000 440', className: 'h-full w-full', role: 'img' as const }

const IP = '192.168.1.10'
const IPB = bitsOf(IP)
const CW = 22, GAP = 3, OG = 12
const X0 = (1000 - rowWidth(32, CW, GAP, OG)) / 2
const fmt = (n: number) => n.toLocaleString('fr-FR').replace(/ | /g, ' ')

/* ------------------------------------------------------------------ */
/* 1 — Bits et octets                                                  */
/* ------------------------------------------------------------------ */
const bits: Scene = {
  id: 'bits', title: 'Bits et octets', duration: dur('bits') + 2, audio: audio('bits'), sync: SYNC.bits, narration: narrationOf('bits'),
  beats: [
    { on: 'trente deux bits', text: 'Une adresse IPv4 = 32 interrupteurs, 0 ou 1' },
    { on: 'quatre groupes', text: '4 octets de 8 bits, séparés par des points' },
    { on: 'huit interrupteurs', text: 'Chaque bit vaut une puissance de deux' },
    { on: 'Pour dix', text: '10 = 8 + 2 : on allume deux interrupteurs' },
  ],
  cues: (at) => [...cue(at, 'trente deux bits', 0.2, 'move', { gain: 0.5 }), ...cue(at, 'quatre groupes', 0.2, 'appear', { pitch: 1, gain: 0.6 }), ...cue(at, 'huit interrupteurs', 0.3, 'enter', { gain: 0.6 }), ...cue(at, 'Pour dix', 0.4, 'appear', { pitch: 2, gain: 0.6 }), ...cue(at, 'Pour dix', 1.0, 'appear', { pitch: 4, gain: 0.6 }), ...cue(at, 'huit plus deux', 0.6, 'done', { gain: 0.7 })],
  render: ({ progress, at }) => {
    const dec = fade(progress, at, 'Une adresse IP', 0, 0.8)
    const rev = fade(progress, at, 'trente deux bits', 0.2, 2.4)
    const groups = fade(progress, at, 'quatre groupes', 0, 0.9)
    const range = fade(progress, at, 'de zéro à', 0, 0.8)
    const panel = fade(progress, at, 'huit interrupteurs', 0, 0.9)
    const lightA = fade(progress, at, 'Pour dix', 0.2, 0.7), lightB = fade(progress, at, 'Pour dix', 0.9, 0.7)
    const sum = fade(progress, at, 'huit plus deux', 0, 0.8)
    const oct = IPB.slice(24)
    const PX = (1000 - (8 * 58 + 7 * 12)) / 2
    return (
      <svg {...svgProps} aria-label="Une adresse IP : 32 bits en 4 octets ; un octet se lit avec 8 interrupteurs valant des puissances de deux">
        {/* décimales */}
        {IP.split('.').map((n, k) => (
          <g key={k} opacity={dec}>
            <text x={groupCenter(X0, k, CW, GAP, OG)} y={64} textAnchor="middle" fontSize="32" fontWeight={700} fill={k === 3 && panel > 0.4 ? HOST : '#fff'} fontFamily={MONO}>{n}</text>
            {k < 3 && <text x={cellX(X0, (k + 1) * 8, CW, GAP, OG) - 8} y={64} textAnchor="middle" fontSize="32" fontWeight={700} fill={DIM} fontFamily={MONO}>.</text>}
          </g>
        ))}
        <Chip x={500} y={22} text="chaque octet : de 0 à 255" color={APP} o={range} />
        <BitRow x={X0} y={112} bits={IPB} cw={CW} gap={GAP} og={OG} color={(i) => (i >= 24 && panel > 0.4 ? HOST : '#ffffff')} show={(i) => clamp(rev * 34 - i)} />
        {/* accolades */}
        {[0, 1, 2, 3].map((k) => {
          const a = cellX(X0, k * 8, CW, GAP, OG), b = a + 8 * (CW + GAP) - GAP
          return (
            <g key={k} opacity={groups}>
              <path d={`M${a} 150 v6 h${b - a} v-6`} fill="none" stroke={APP} strokeWidth={1.8} />
              <text x={(a + b) / 2} y={172} textAnchor="middle" fontSize="12" fill={APP} fontFamily="Geist, sans-serif">octet {k + 1} · 8 bits</text>
            </g>
          )
        })}
        <Chip x={500} y={194} text="32 bits en tout" color="#ffffff" o={fade(progress, at, 'trente deux bits', 2.6, 0.6)} />
        {/* un octet en détail */}
        <g opacity={panel}>
          <path d={`M${groupCenter(X0, 3, CW, GAP, OG)} 178 L${groupCenter(X0, 3, CW, GAP, OG)} 214 L500 226`} fill="none" stroke={HOST} strokeOpacity=".5" strokeDasharray="4 5" />
          <Caption x={500} y={242} anchor="middle" color={HOST}>UN OCTET : HUIT INTERRUPTEURS</Caption>
          {oct.split('').map((b, i) => {
            const w = 2 ** (7 - i)
            const x = PX + i * 70
            const on = b === '1' ? (i === 4 ? lightA : lightB) : 0
            return (
              <g key={i}>
                <text x={x + 29} y={272} textAnchor="middle" fontSize="14" fill={DIM} fontFamily={MONO}>{w}</text>
                <rect x={x} y={282} width={58} height={50} rx={12} fill={HOST} fillOpacity={0.08 + on * 0.34} stroke={HOST} strokeOpacity={0.35 + on * 0.65} strokeWidth={1.6} />
                <text x={x + 29} y={315} textAnchor="middle" fontSize="24" fontWeight={on > 0.5 ? 700 : 500} fill={on > 0.5 ? '#fff' : DIM} fontFamily={MONO}>{on > 0.5 ? 1 : 0}</text>
              </g>
            )
          })}
          <text x={500} y={378} textAnchor="middle" fontSize="22" fontFamily={MONO} fill="#fff" opacity={lightA}>
            <tspan fill={HOST}>8</tspan><tspan fill={DIM} opacity={sum}> + </tspan><tspan fill={HOST} opacity={Math.max(lightB, 0)}>{lightB > 0.3 ? '2' : ''}</tspan><tspan opacity={sum}> = 10</tspan>
          </text>
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 2 — Le masque                                                       */
/* ------------------------------------------------------------------ */
const MASKB = maskBits(24)
const RESB = IPB.split('').map((b, i) => (b === '1' && MASKB[i] === '1' ? '1' : '0')).join('')
const mask: Scene = {
  id: 'mask', title: 'Le masque', duration: dur('mask') + 3, audio: audio('mask'), sync: SYNC.mask, narration: narrationOf('mask'),
  beats: [
    { on: 'Le masque de sous réseau', text: 'Le masque : des 1, puis des 0' },
    { on: 'Les un désignent', text: '1 = partie réseau · 0 = partie machine' },
    { on: 'on compare bit à bit', text: 'ET logique : 1 et 1 donne 1, sinon 0' },
    { on: 'Le résultat est', text: 'La partie machine est effacée : c’est le réseau' },
  ],
  cues: (at) => [...cue(at, 'Le masque de sous réseau', 0.4, 'move', { gain: 0.5 }), ...cue(at, 'Les un désignent', 0.2, 'appear', { pitch: 2, gain: 0.6 }), ...cue(at, 'Les zéros désignent', 0.2, 'appear', { pitch: 0, gain: 0.6 }), ...cue(at, 'on compare bit à bit', 0.3, 'enter', { gain: 0.6 }), ...cue(at, 'Le résultat est', 0.4, 'done', { gain: 0.8 })],
  render: ({ progress, at }) => {
    const mk = fade(progress, at, 'Le masque de sous réseau', 0.2, 2.2)
    const col = fade(progress, at, 'Les un désignent', 0, 0.7)
    const mach = fade(progress, at, 'Les zéros désignent', 0, 0.7)
    const sweep = fade(progress, at, 'on compare bit à bit', 0, 4.0)
    const res = fade(progress, at, 'Le résultat est', 0, 0.8)
    const c = sweep * 32
    const ROWS = [{ y: 92, label: `ADRESSE · ${IP}`, bits: IPB }, { y: 182, label: 'MASQUE · 255.255.255.0', bits: MASKB }, { y: 272, label: 'ADRESSE « ET » MASQUE', bits: RESB }]
    const colorAt = (i: number) => (col > 0.5 ? (i < 24 ? NET : HOST) : '#ffffff')
    return (
      <svg {...svgProps} aria-label="L'adresse et le masque comparés bit à bit : le résultat est l'adresse du réseau">
        <Caption x={X0} y={ROWS[0].y - 14}>{ROWS[0].label}</Caption>
        <Caption x={X0} y={ROWS[1].y - 14} o={mk}>{ROWS[1].label}</Caption>
        <Caption x={X0} y={ROWS[2].y - 14} o={sweep > 0.02 ? 1 : 0}>{ROWS[2].label}</Caption>
        <BitRow x={X0} y={ROWS[0].y} bits={IPB} cw={CW} gap={GAP} og={OG} color={colorAt} />
        <BitRow x={X0} y={ROWS[1].y} bits={MASKB} cw={CW} gap={GAP} og={OG} color={colorAt} show={(i) => clamp(mk * 34 - i)} />
        <BitRow x={X0} y={ROWS[2].y} bits={RESB} cw={CW} gap={GAP} og={OG} color={colorAt} show={(i) => clamp(c - i)} />
        {sweep > 0.02 && sweep < 0.98 && (
          <rect x={cellX(X0, Math.min(31, Math.floor(c)), CW, GAP, OG) - 3} y={74} width={CW + 6} height={246} rx={8} fill="none" stroke="#ffffff" strokeOpacity=".6" strokeDasharray="4 4" />
        )}
        {/* parties réseau / machine */}
        <g opacity={col}>
          <path d={`M${cellX(X0, 0, CW, GAP, OG)} 218 v6 H${cellX(X0, 23, CW, GAP, OG) + CW} v-6`} fill="none" stroke={NET} strokeWidth={2} />
          <text x={(X0 + cellX(X0, 23, CW, GAP, OG) + CW) / 2} y={242} textAnchor="middle" fontSize="13" fill={NET} fontFamily="Geist, sans-serif">les 1 : partie réseau</text>
        </g>
        <g opacity={mach}>
          <path d={`M${cellX(X0, 24, CW, GAP, OG)} 218 v6 H${cellX(X0, 31, CW, GAP, OG) + CW} v-6`} fill="none" stroke={HOST} strokeWidth={2} />
          <text x={(cellX(X0, 24, CW, GAP, OG) + cellX(X0, 31, CW, GAP, OG) + CW) / 2} y={242} textAnchor="middle" fontSize="13" fill={HOST} fontFamily="Geist, sans-serif">les 0 : machine</text>
        </g>
        <Chip x={500} y={368} text="1 et 1 → 1   ·   tout le reste → 0" mono color="#ffffff" o={fade(progress, at, 'on compare bit à bit', 0, 0.8) * (1 - res)} />
        <g opacity={res}>
          <Chip x={500} y={368} text={`${IP}  ET  255.255.255.0  =  ${subnetOf(IP, 24)!.network}`} mono color={NET} />
          <Chip x={500} y={408} text="adresse du réseau" color={NET} />
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 3 — Notation slash                                                  */
/* ------------------------------------------------------------------ */
const CIDRS = [8, 16, 24, 26]
const cidr: Scene = {
  id: 'cidr', title: 'La notation slash', duration: dur('cidr') + 3, audio: audio('cidr'), sync: SYNC.cidr, narration: narrationOf('cidr'),
  beats: [
    { on: 'On compte', text: 'On compte les 1 du masque' },
    { on: 'Vingt quatre un', text: '24 bits à 1 = /24 = 255.255.255.0' },
    { on: 'Plus ce nombre', text: 'Plus le slash est grand, plus le réseau est petit' },
    { on: 'Slash seize', text: 'Bits restants pour les machines : 32 − slash' },
  ],
  cues: (at) => [...cue(at, 'On compte', 0.2, 'move', { gain: 0.5 }), ...cue(at, 'Vingt quatre un', 0.3, 'appear', { pitch: 3, gain: 0.7 }), ...cue(at, 'Plus ce nombre', 0.3, 'enter', { gain: 0.6 }), ...cue(at, 'Slash seize', 0.3, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'slash vingt quatre en laisse', 0.1, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'slash vingt six', 0.1, 'appear', { pitch: 2, gain: 0.5 })],
  render: ({ progress, at }) => {
    const count = fade(progress, at, 'On compte', 0.3, 2.0)
    const hl = fade(progress, at, 'Vingt quatre un', 0, 0.8)
    const rows = fade(progress, at, 'Plus ce nombre', 0, 1.6)
    const hostLab = [fade(progress, at, 'Slash seize', 0.1, 0.6), fade(progress, at, 'Slash seize', 0.1, 0.6), fade(progress, at, 'slash vingt quatre en laisse', 0, 0.6), fade(progress, at, 'slash vingt six', 0, 0.6)]
    const BX = 330, SEG = 12.5
    return (
      <svg {...svgProps} aria-label="Notation slash : le nombre de bits à 1 du masque, et le nombre de machines possibles">
        <Caption x={60} y={50}>PRÉFIXE</Caption><Caption x={150} y={50}>MASQUE</Caption><Caption x={BX} y={50}>32 BITS : RÉSEAU | MACHINE</Caption><Caption x={760} y={50}>MACHINES</Caption>
        {CIDRS.map((p, r) => {
          const y = 100 + r * 75
          const s = subnetOf('10.0.0.0', p)!
          const isMain = p === 24
          const o = isMain ? 1 : clamp(rows * 4 - (r < 2 ? r : r - 1))
          const nShown = isMain ? Math.round(count * 24) : p
          const glow = isMain ? hl : 0
          return (
            <g key={p} opacity={o}>
              <rect x={40} y={y - 26} width={920} height={58} rx={14} fill={isMain ? NET : '#fff'} fillOpacity={0.03 + glow * 0.08} stroke={isMain ? NET : '#fff'} strokeOpacity={0.12 + glow * 0.6} />
              <text x={60} y={y + 8} fontSize="26" fontWeight={700} fill={isMain ? NET : '#fff'} fontFamily={MONO}>/{p}</text>
              <text x={150} y={y + 6} fontSize="14" fill={DIM} fontFamily={MONO}>{s.mask}</text>
              {Array.from({ length: 32 }, (_, i) => (
                <rect key={i} x={BX + i * SEG} y={y - 12} width={SEG - 2} height={30} rx={3} fill={i < p ? NET : HOST} fillOpacity={i < nShown ? (i < p ? 0.7 : 0.35) : 0.07} />
              ))}
              {isMain && count > 0.02 && <text x={BX + 24 * SEG + 8} y={y - 18} fontSize="12" fill={NET} fontFamily={MONO}>{nShown} un</text>}
              <text x={760} y={y + 2} fontSize="16" fontWeight={600} fill="#fff" fontFamily={MONO} opacity={isMain ? 1 : 1}>{fmt(s.hosts)}</text>
              <text x={760} y={y + 20} fontSize="11.5" fill={HOST} fontFamily="Geist, sans-serif" opacity={hostLab[r]}>{32 - p} bits pour les machines</text>
            </g>
          )
        })}
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 4 — La plage d'un réseau                                            */
/* ------------------------------------------------------------------ */
const RANGE = subnetOf(IP, 24)!
const range: Scene = {
  id: 'range', title: 'La plage d’un réseau', duration: dur('range') + 3, audio: audio('range'), sync: SYNC.range, narration: narrationOf('range'),
  beats: [
    { on: 'deux adresses', text: 'Deux adresses ne désignent aucune machine' },
    { on: 'La première', text: 'Première adresse = le réseau lui-même' },
    { on: 'La dernière', text: 'Dernière adresse = diffusion (tout le monde)' },
    { on: 'moins deux', text: 'Machines = 2^bits − 2' },
  ],
  cues: (at) => [...cue(at, 'La première', 0.3, 'appear', { pitch: 0, gain: 0.6 }), ...cue(at, 'La dernière', 0.3, 'appear', { pitch: 2, gain: 0.6 }), ...cue(at, 'reçu par tout le monde', 0.2, 'move', { gain: 0.7 }), ...cue(at, 'moins deux', 0.3, 'appear', { pitch: 3, gain: 0.6 }), ...cue(at, 'deux cent cinquante quatre machines', 0.1, 'done', { gain: 0.8 })],
  render: ({ progress, at }) => {
    const bar = fade(progress, at, 'Dans un réseau', 0, 0.9)
    const two = fade(progress, at, 'deux adresses', 0, 0.8)
    const first = fade(progress, at, 'La première', 0, 0.8)
    const last = fade(progress, at, 'La dernière', 0, 0.8)
    const fan = fade(progress, at, 'reçu par tout le monde', 0, 1.6)
    const f1 = fade(progress, at, 'moins deux', 0, 0.7), f2 = fade(progress, at, 'Avec huit bits', 0, 0.7), f3 = fade(progress, at, 'deux cent cinquante quatre machines', 0, 0.7)
    const BX = 80, BW = 840, BY = 150, BH = 46
    const ends = 20
    const mid = { x: BX + ends + 4, w: BW - 2 * ends - 8 }
    const dots = Array.from({ length: 6 }, (_, i) => ({ x: 130 + i * 148, y: 330 }))
    return (
      <svg {...svgProps} aria-label="Plage d'un réseau /24 : adresse du réseau, machines utilisables, adresse de diffusion">
        <g opacity={bar}>
          <rect x={BX} y={BY} width={ends} height={BH} rx={8} fill={LINK} fillOpacity={0.3 + two * 0.3} stroke={LINK} strokeWidth={1.8} />
          <rect x={mid.x} y={BY} width={mid.w} height={BH} rx={8} fill={NET} fillOpacity={0.14} stroke={NET} strokeOpacity={0.5} />
          <rect x={BX + BW - ends} y={BY} width={ends} height={BH} rx={8} fill={HOST} fillOpacity={0.3 + two * 0.3} stroke={HOST} strokeWidth={1.8} />
          <text x={mid.x + mid.w / 2} y={BY + 29} textAnchor="middle" fontSize="15" fill="#fff" fontFamily={MONO} opacity={f1}>{RANGE.first} → {RANGE.last} · machines</text>
        </g>
        <g opacity={first}>
          <path d={`M${BX + ends / 2} ${BY + BH + 6} v26`} stroke={LINK} />
          <text x={BX} y={BY + BH + 52} fontSize="14" fontWeight={600} fill={LINK} fontFamily={MONO}>{RANGE.network}</text>
          <text x={BX} y={BY + BH + 72} fontSize="12.5" fill={DIM} fontFamily="Geist, sans-serif">adresse du réseau · bits machine = 0</text>
        </g>
        <g opacity={last}>
          <path d={`M${BX + BW - ends / 2} ${BY + BH + 6} v26`} stroke={HOST} />
          <text x={BX + BW} y={BY + BH + 52} textAnchor="end" fontSize="14" fontWeight={600} fill={HOST} fontFamily={MONO}>{RANGE.broadcast}</text>
          <text x={BX + BW} y={BY + BH + 72} textAnchor="end" fontSize="12.5" fill={DIM} fontFamily="Geist, sans-serif">adresse de diffusion · bits machine = 1</text>
        </g>
        <Chip x={500} y={110} text="256 adresses dans un /24" color="#ffffff" o={bar} />
        {/* diffusion */}
        {dots.map((d, i) => {
          const u = clamp(fan * 1.4 - i * 0.07)
          return (
            <g key={i} opacity={clamp(fan * 5)}>
              <line x1={BX + BW - ends / 2} y1={BY + BH + 80} x2={mix(BX + BW - ends / 2, d.x, u)} y2={mix(BY + BH + 80, d.y - 30, u)} stroke={HOST} strokeOpacity=".5" strokeDasharray="3 4" />
              <Device x={d.x} y={d.y} kind="laptop" s={0.62} color={u > 0.95 ? HOST : '#ffffff'} glow={u > 0.95 ? 0.7 : 0} />
            </g>
          )
        })}
        <g>
          <Chip x={500} y={412} text={`${RANGE.total} adresses − 2 réservées = ${RANGE.hosts} machines`} mono color={NET} o={f3} />
          <Chip x={290} y={412} text="2⁸ = 256 adresses" mono color="#ffffff" o={f2 * (1 - f3)} />
          <Chip x={720} y={412} text="− 2 réservées" mono color={LINK} o={f1 * (1 - f3)} />
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 5 — Les sous-réseaux                                                */
/* ------------------------------------------------------------------ */
const HALVES = split('192.168.1.0', 24, 1)
const splitScene: Scene = {
  id: 'split', title: 'Les sous-réseaux', duration: dur('split') + 3, audio: audio('split'), sync: SYNC.split, narration: narrationOf('split'),
  beats: [
    { on: 'Un grand réseau', text: 'Un grand réseau découpé en parties plus petites' },
    { on: 'On emprunte un bit', text: 'Un bit machine devient un bit réseau' },
    { on: 'Chaque moitié', text: 'Chaque moitié a sa plage et son masque' },
    { on: 'Pourquoi faire ça', text: 'Organiser, isoler, limiter la diffusion' },
  ],
  cues: (at) => [...cue(at, 'On emprunte un bit', 0.4, 'appear', { pitch: 4, gain: 0.7 }), ...cue(at, 'Chaque moitié', 0.2, 'move', { gain: 0.7 }), ...cue(at, 'Chaque moitié', 1.6, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'organiser', 0.1, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'isoler', 0.1, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'limiter', 0.1, 'appear', { pitch: 3, gain: 0.5 })],
  render: ({ progress, at }) => {
    const bar = fade(progress, at, 'Un grand réseau', 0, 0.9)
    const borrow = fade(progress, at, 'On emprunte un bit', 0, 1.0)
    const cut = fade(progress, at, 'Chaque moitié', 0, 1.4)
    const labels = fade(progress, at, 'Chaque moitié', 1.2, 0.8)
    const why = [fade(progress, at, 'organiser', 0, 0.6), fade(progress, at, 'isoler', 0, 0.6), fade(progress, at, 'limiter', 0, 0.6)]
    const BX = 80, BW = 840, BY = 190, BH = 50
    const gapW = 18 * cut
    const hw = (BW - gapW) / 2
    const maskNow = borrow > 0.5 ? 25 : 24
    return (
      <svg {...svgProps} aria-label="Un réseau /24 découpé en deux sous-réseaux /25 en empruntant un bit à la partie machine">
        <Caption x={X0} y={30}>MASQUE · {borrow > 0.5 ? '/25 : 255.255.255.128' : '/24 : 255.255.255.0'}</Caption>
        <BitRow x={X0} y={44} bits={maskBits(maskNow)} cw={CW} gap={GAP} og={OG} color={(i) => (i < 24 ? NET : i === 24 && borrow > 0.5 ? LINK : HOST)} />
        <g opacity={borrow}>
          <path d={`M${cellX(X0, 24, CW, GAP, OG) + CW / 2} 78 v22`} stroke={LINK} />
          <text x={cellX(X0, 24, CW, GAP, OG) + CW / 2} y={118} textAnchor="middle" fontSize="13" fill={LINK} fontFamily="Geist, sans-serif">bit emprunté à la partie machine</text>
        </g>
        {/* le réseau, puis ses deux moitiés */}
        <g opacity={bar}>
          <text x={BX} y={BY - 14} fontSize="14" fontWeight={600} fill={NET} fontFamily={MONO} opacity={1 - labels}>192.168.1.0/24 · 254 machines</text>
          {HALVES.map((h, i) => {
            const x = BX + i * (hw + gapW)
            return (
              <g key={i}>
                <rect x={x} y={BY} width={hw} height={BH} rx={10} fill={i ? HOST : NET} fillOpacity={0.14 + cut * 0.06} stroke={i ? HOST : NET} strokeOpacity={0.6} />
                <g opacity={labels}>
                  <text x={x} y={BY - 14} fontSize="14" fontWeight={600} fill={i ? HOST : NET} fontFamily={MONO}>{h.network}/{h.prefix}</text>
                  <text x={x + hw / 2} y={BY + 31} textAnchor="middle" fontSize="14" fill="#fff" fontFamily={MONO}>.{h.network.split('.')[3]} → .{h.broadcast.split('.')[3]}</text>
                  <text x={x} y={BY + BH + 24} fontSize="12.5" fill={DIM} fontFamily="Geist, sans-serif">{h.hosts} machines · masque {h.mask}</text>
                </g>
              </g>
            )
          })}
        </g>
        <g>
          <Chip x={BX + hw / 2} y={BY + BH + 62} text="Bureau" color={NET} o={why[1]} />
          <Chip x={BX + hw + gapW + hw / 2} y={BY + BH + 62} text="Invités" color={HOST} o={why[1]} />
          <Chip x={200} y={400} text="organiser" color={APP} o={why[0]} />
          <Chip x={500} y={400} text="isoler un service" color={APP} o={why[1]} />
          <Chip x={800} y={400} text="limiter la diffusion" color={APP} o={why[2]} />
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 6 — Privé et public                                                 */
/* ------------------------------------------------------------------ */
const PRIV = [
  { cidr: '10.0.0.0 / 8', note: 'grandes organisations' },
  { cidr: '172.16.0.0 / 12', note: 'réseaux moyens' },
  { cidr: '192.168.0.0 / 16', note: 'la plupart des box' },
]
const priv: Scene = {
  id: 'private', title: 'Privé et public', duration: dur('private') + 3, audio: audio('private'), sync: SYNC.private, narration: narrationOf('private'),
  beats: [
    { on: 'Trois plages', text: 'Trois plages réservées aux réseaux privés' },
    { on: 'chez votre voisin', text: 'La même adresse privée peut exister partout' },
    { on: 'adresse publique', text: 'Seule la box a une adresse publique, unique' },
  ],
  cues: (at) => [...cue(at, 'Trois plages', 0.4, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'Trois plages', 0.9, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'Trois plages', 1.4, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'chez votre voisin', 0.3, 'enter', { gain: 0.6 }), ...cue(at, 'adresse publique', 0.3, 'appear', { pitch: 4, gain: 0.7 }), ...cue(at, 'Elle parle à Internet', 0.2, 'move', { gain: 0.6 })],
  render: ({ progress, at }) => {
    const cards = [0, 1, 2].map((i) => fade(progress, at, 'Trois plages', 0.3 + i * 0.5, 0.6))
    const houses = fade(progress, at, 'chez votre voisin', -0.5, 1.0)
    const same = fade(progress, at, 'chez votre voisin', 0.8, 0.8)
    const pub = fade(progress, at, 'adresse publique', 0, 0.9)
    const net = fade(progress, at, 'Elle parle à Internet', 0, 1.0)
    const H1 = { lap: { x: 140, y: 270 }, box: { x: 300, y: 200 } }, H2 = { lap: { x: 860, y: 270 }, box: { x: 700, y: 200 } }, CL = { x: 500, y: 360 }
    return (
      <svg {...svgProps} aria-label="Trois plages d'adresses privées ; deux maisons avec la même adresse privée ; la box seule a une adresse publique">
        {PRIV.map((p, i) => (
          <g key={p.cidr} opacity={cards[i]}>
            <rect x={40 + i * 320} y={24} width={300} height={72} rx={16} fill={i === 2 ? NET : '#fff'} fillOpacity={0.05 + (i === 2 ? 0.05 : 0)} stroke={i === 2 ? NET : '#fff'} strokeOpacity={i === 2 ? 0.7 : 0.25} />
            <text x={60 + i * 320} y={56} fontSize="17" fontWeight={700} fill="#fff" fontFamily={MONO}>{p.cidr}</text>
            <text x={60 + i * 320} y={78} fontSize="12.5" fill={DIM} fontFamily="Geist, sans-serif">{p.note}</text>
          </g>
        ))}
        {[H1, H2].map((h, i) => (
          <g key={i} opacity={houses}>
            <rect x={i ? 580 : 40} y={130} width={380} height={190} rx={24} fill="rgba(255,255,255,.025)" stroke="rgba(255,255,255,.14)" strokeDasharray="5 7" />
            <Caption x={i ? 600 : 60} y={152}>{i ? 'MAISON DU VOISIN' : 'VOTRE MAISON'}</Caption>
            <Wire x1={h.lap.x} y1={h.lap.y - 36} x2={h.box.x} y2={h.box.y + 22} color="rgba(255,255,255,.28)" />
            <Wire x1={h.box.x} y1={h.box.y + 34} x2={CL.x} y2={CL.y - 32} draw={net} o={net} color={NET} />
            <Device x={h.lap.x} y={h.lap.y} kind="laptop" label="Ordinateur" color={same > 0.5 ? LINK : '#ffffff'} glow={same * 0.5} s={0.85} />
            <Device x={h.box.x} y={h.box.y} kind="box" label="Box" color={NET} s={0.85} />
            <text x={h.lap.x} y={h.lap.y + 82} textAnchor="middle" fontSize="15" fontWeight={600} fill={same > 0.3 ? LINK : '#fff'} fontFamily={MONO}>192.168.1.10</text>
            <g opacity={pub}>
              <rect x={h.box.x - 66} y={h.box.y + 54} width={132} height={26} rx={13} fill="rgba(18,20,42,.95)" stroke={NET} />
              <text x={h.box.x} y={h.box.y + 72} textAnchor="middle" fontSize="12.5" fontWeight={600} fill={NET} fontFamily={MONO}>{i ? '198.51.100.4' : '203.0.113.7'}</text>
            </g>
          </g>
        ))}
        <Chip x={500} y={196} text="même adresse, aucun conflit" color={LINK} o={same} />
        <Chip x={500} y={424} text="adresses publiques : uniques au monde" color={NET} o={pub} />
        <Device x={CL.x} y={CL.y} kind="cloud" label="Internet" color={NET} o={net} />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 7 — La passerelle                                                   */
/* ------------------------------------------------------------------ */
const GW = '192.168.1.1'
const DST = [{ ip: '192.168.1.20', label: 'Voisin' }, { ip: '8.8.8.8', label: 'Serveur sur Internet' }]
const gateway: Scene = {
  id: 'gateway', title: 'La passerelle', duration: dur('gateway') + 3, audio: audio('gateway'), sync: SYNC.gateway, narration: narrationOf('gateway'),
  beats: [
    { on: 'Elle compare', text: 'Étape 1 : « ET » du masque sur l’adresse visée' },
    { on: 'Si la destination', text: 'Même réseau : envoi direct' },
    { on: 'Sinon elle', text: 'Autre réseau : on confie le message à la passerelle' },
  ],
  cues: (at) => [...cue(at, 'Elle compare', 0.3, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'Elle compare', 1.4, 'appear', { pitch: 3, gain: 0.5 }), ...cue(at, 'Si la destination', 0.6, 'move', { gain: 0.7 }), ...cue(at, 'Sinon elle', 0.3, 'move', { gain: 0.7 }), ...cue(at, 'Sinon elle', 2.0, 'done', { gain: 0.7 })],
  render: ({ progress, at }) => {
    const q = fade(progress, at, 'Comment une machine', 0, 0.7)
    const cmp = [fade(progress, at, 'Elle compare', 0.2, 0.8), fade(progress, at, 'Elle compare', 1.2, 0.8)]
    const direct = fade(progress, at, 'Si la destination', 0.6, 1.8)
    const viaGw = fade(progress, at, 'Sinon elle', 0.3, 3.0)
    const A = { x: 110, y: 150 }, B = { x: 440, y: 70 }, G = { x: 440, y: 210 }, S = { x: 880, y: 210 }
    const r = DST.map((d) => nextHop(IP, 24, d.ip, GW))
    const nets = DST.map((d) => subnetOf(d.ip, 24)!.network)
    const pk = (a: { x: number; y: number }, b: { x: number; y: number }, u: number) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) })
    const p1 = direct > 0 && direct < 1 ? pk(A, B, direct) : null
    const p2 = viaGw > 0 && viaGw < 1 ? (viaGw < 0.4 ? pk(A, G, viaGw / 0.4) : pk(G, S, (viaGw - 0.4) / 0.6)) : null
    return (
      <svg {...svgProps} aria-label="Une machine compare l'adresse visée à son réseau : envoi direct, ou via la passerelle">
        <Wire x1={A.x + 40} y1={A.y - 10} x2={B.x - 40} y2={B.y} color={direct > 0 ? NET : 'rgba(255,255,255,.22)'} width={direct > 0 ? 3 : 2} />
        <Wire x1={A.x + 40} y1={A.y + 10} x2={G.x - 40} y2={G.y} color={viaGw > 0 ? APP : 'rgba(255,255,255,.22)'} width={viaGw > 0 ? 3 : 2} />
        <Wire x1={G.x + 40} y1={G.y} x2={S.x - 40} y2={S.y} color={viaGw > 0.4 ? APP : 'rgba(255,255,255,.22)'} width={viaGw > 0.4 ? 3 : 2} dashed />
        <Device x={A.x} y={A.y} kind="laptop" label="Votre ordinateur" sub={`${IP}/24`} />
        <Device x={B.x} y={B.y} kind="laptop" label="Voisin" sub={DST[0].ip} color={NET} s={0.85} glow={direct > 0.95 ? 0.8 : 0} />
        <Device x={G.x} y={G.y} kind="box" label="Passerelle (box)" sub={GW} color={APP} s={0.9} glow={viaGw > 0.35 && viaGw < 0.5 ? 0.9 : 0} />
        <Device x={S.x} y={S.y} kind="server" label="Serveur" sub="8.8.8.8" color={APP} s={0.9} glow={viaGw > 0.98 ? 0.8 : 0} />
        <Chip x={A.x} y={34} text="Où envoyer ce message ?" color="#ffffff" o={q * (1 - cmp[0])} />
        {p1 && <rect x={p1.x - 12} y={p1.y - 9} width={24} height={18} rx={5} fill={NET} fillOpacity={0.4} stroke={NET} />}
        {p2 && <rect x={p2.x - 12} y={p2.y - 9} width={24} height={18} rx={5} fill={APP} fillOpacity={0.4} stroke={APP} />}
        {DST.map((d, i) => {
          const x = 40 + i * 480
          return (
            <g key={d.ip} opacity={cmp[i]}>
              <rect x={x} y={296} width={440} height={118} rx={16} fill="rgba(18,20,42,.92)" stroke={i ? APP : NET} strokeOpacity=".6" />
              <text x={x + 18} y={322} fontSize="13" fill={DIM} fontFamily="Geist, sans-serif">vers {d.ip}</text>
              <text x={x + 18} y={348} fontSize="13" fill="#fff" fontFamily={MONO}>{d.ip} ET 255.255.255.0</text>
              <text x={x + 18} y={372} fontSize="15" fontWeight={600} fill={nets[i] === subnetOf(IP, 24)!.network ? NET : BAD} fontFamily={MONO}>= {nets[i]} {nets[i] === subnetOf(IP, 24)!.network ? '✓ même réseau' : '✕ autre réseau'}</text>
              <text x={x + 18} y={398} fontSize="13" fontWeight={600} fill={r[i].kind === 'direct' ? NET : APP} fontFamily="Geist, sans-serif">{r[i].kind === 'direct' ? '→ envoi direct' : `→ envoi à la passerelle ${GW}`}</text>
            </g>
          )
        })}
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 8 — Récapitulatif                                                   */
/* ------------------------------------------------------------------ */
const CARDS = [
  { on: 'trente deux bits', title: '32 bits', sub: 'quatre octets', color: '#ffffff' },
  { on: 'Le masque sépare', title: 'Masque', sub: 'réseau | machine', color: NET },
  { on: 'Le slash donne', title: '/24', sub: 'taille du réseau', color: LINK },
  { on: 'sous réseaux', title: 'Sous-réseaux', sub: 'découper, isoler', color: HOST },
  { on: 'Les adresses privées', title: 'Privé / public', sub: 'la box parle à Internet', color: NET },
  { on: 'la passerelle', title: 'Passerelle', sub: 'la porte de sortie', color: APP },
]
const verdict: Scene = {
  id: 'verdict', title: 'À retenir', duration: dur('verdict') + 2, audio: audio('verdict'), sync: SYNC.verdict, narration: narrationOf('verdict'),
  beats: [
    { on: 'Récapitulons', text: 'Six idées, une adresse' },
    { on: 'Le slash donne', text: 'Le slash dit où couper : réseau | machine' },
    { on: 'la passerelle', text: 'Hors du réseau : passerelle' },
  ],
  cues: (at) => CARDS.flatMap((c, i) => cue(at, c.on, 0.15, 'appear', { pitch: i, gain: 0.5 })),
  render: ({ progress, at }) => {
    const strip = fade(progress, at, 'Récapitulons', 0, 0.9)
    const cut = fade(progress, at, 'Le masque sépare', 0, 0.8)
    const card = CARDS.map((c) => fade(progress, at, c.on, 0, 0.6))
    return (
      <svg {...svgProps} aria-label="Récapitulatif : 32 bits, masque, slash, sous-réseaux, adresses privées, passerelle">
        <Caption x={X0} y={52}>192.168.1.10 / 24</Caption>
        <BitRow x={X0} y={66} bits={IPB} cw={CW} gap={GAP} og={OG} color={(i) => (cut > 0.5 ? (i < 24 ? NET : HOST) : '#ffffff')} o={strip} />
        <g opacity={cut}>
          <path d={`M${X0} 108 v6 H${cellX(X0, 23, CW, GAP, OG) + CW} v-6`} fill="none" stroke={NET} strokeWidth={2} />
          <path d={`M${cellX(X0, 24, CW, GAP, OG)} 108 v6 H${cellX(X0, 31, CW, GAP, OG) + CW} v-6`} fill="none" stroke={HOST} strokeWidth={2} />
          <text x={(X0 + cellX(X0, 23, CW, GAP, OG) + CW) / 2} y={134} textAnchor="middle" fontSize="13" fill={NET} fontFamily="Geist, sans-serif">réseau</text>
          <text x={(cellX(X0, 24, CW, GAP, OG) + cellX(X0, 31, CW, GAP, OG) + CW) / 2} y={134} textAnchor="middle" fontSize="13" fill={HOST} fontFamily="Geist, sans-serif">machine</text>
        </g>
        {CARDS.map((c, i) => {
          const x = 40 + (i % 3) * 320, y = 170 + Math.floor(i / 3) * 118
          return (
            <g key={c.title} opacity={card[i]} transform={`translate(0 ${(1 - card[i]) * 8})`}>
              <rect x={x} y={y} width={300} height={98} rx={18} fill={c.color} fillOpacity={0.07} stroke={c.color} strokeOpacity={0.6} strokeWidth={1.6} />
              <text x={x + 22} y={y + 44} fontSize="22" fontWeight={700} fill="#fff" fontFamily={MONO}>{c.title}</text>
              <text x={x + 22} y={y + 70} fontSize="13.5" fill={DIM} fontFamily="Geist, sans-serif">{c.sub}</text>
            </g>
          )
        })}
      </svg>
    )
  },
}

export const scenes: Scene[] = [bits, mask, cidr, range, splitScene, priv, gateway, verdict]
