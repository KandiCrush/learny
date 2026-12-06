import { Cable, Network, Power, ShieldOff } from 'lucide-react'
import { Caption, Chip, Device, Pkt, Wire } from '../../components/NetNodes'
import { clamp } from '../../lib/math'
import { estimateSeconds } from '../../lib/narration'
import { BAD, LAYERS, MSG_COLOR, OK } from '../../lib/network'
import { networkOf } from '../../lib/lan'
import { kit, mix } from '../../lib/sceneKit'
import type { Scene, SceneAudio } from '../types'
import { AUDIO_URL, type SceneKey, narrationOf } from './narration'
import { FILE_DURATION, SEGMENTS, SYNC } from './sync.generated'

/**
 * Huit scènes, UNE histoire : monter un petit réseau, de deux ordinateurs reliés par un câble jusqu'à trois machines
 * sur un switch. Mêmes couleurs que le cours « Les bases » : vert d'eau = partie réseau de l'adresse, rose = partie
 * machine. Chaque scène est une fonction pure de `progress` ; tout est calé sur des EXPRESSIONS de la narration.
 */
const audio = (k: SceneKey): SceneAudio | undefined => {
  const seg = SEGMENTS[k]
  return seg ? { src: AUDIO_URL, from: seg.from, to: seg.to, fileDuration: FILE_DURATION ?? undefined } : undefined
}
const dur = (k: SceneKey) => estimateSeconds(narrationOf(k)) + 5 // + pauses longues
const { fade, cue } = kit('net-lan')

const APP = LAYERS[0].color, TR = LAYERS[1].color, NET = LAYERS[2].color, LINK = LAYERS[3].color
const DIM = 'rgba(255,255,255,.55)'
const MONO = 'Geist Mono, monospace'
const svgProps = { viewBox: '0 0 1000 440', className: 'h-full w-full', role: 'img' as const }

/** Adresse IP dont la partie réseau (trois premiers nombres) et la partie machine ont chacune leur couleur */
function Ip({ x, y, ip, size = 19, netColor = NET, hostColor = MSG_COLOR, o = 1, anchor = 'middle' }: { x: number; y: number; ip: string; size?: number; netColor?: string; hostColor?: string; o?: number; anchor?: 'start' | 'middle' | 'end' }) {
  if (o <= 0.005) return null
  const cut = ip.lastIndexOf('.') + 1
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={600} fontFamily={MONO} opacity={o}>
      <tspan fill={netColor}>{ip.slice(0, cut)}</tspan><tspan fill={hostColor}>{ip.slice(cut)}</tspan>
    </text>
  )
}

/** Voyant de lien : gris (pas de signal) → vert (lien établi) */
function Led({ x, y, on }: { x: number; y: number; on: number }) {
  return <g><circle cx={x} cy={y} r={9} fill={OK} opacity={on * 0.25} /><circle cx={x} cy={y} r={4.5} fill={on > 0.5 ? OK : 'rgba(255,255,255,.3)'} /></g>
}

/* ------------------------------------------------------------------ */
/* 1 — Ce qu'il faut                                                    */
/* ------------------------------------------------------------------ */
const NEEDS = [
  { n: 1, title: 'Une carte réseau', sub: 'Ethernet ou Wi-Fi', on: 'Une carte réseau', color: TR },
  { n: 2, title: 'Un lien', sub: 'câble ou ondes', on: 'Un lien', color: LINK },
  { n: 3, title: 'Une adresse IP', sub: 'qui est qui ?', on: 'd une adresse IP', color: NET },
]
const goal: Scene = {
  id: 'goal', title: 'Ce qu’il faut', duration: dur('goal'), audio: audio('goal'), sync: SYNC.goal, narration: narrationOf('goal'),
  beats: [
    { on: 'trois choses', text: 'Trois ingrédients suffisent' },
    { on: 'Une carte réseau', text: 'Carte réseau : le port Ethernet ou la puce Wi-Fi' },
    { on: 'Un lien', text: 'Un lien : câble ou ondes' },
    { on: 'd une adresse IP', text: 'Une adresse IP identifie chaque machine' },
  ],
  cues: (at) => [...cue(at, 'trois choses', 0.3, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'Une carte réseau', 0.2, 'appear', { pitch: 1, gain: 0.6 }), ...cue(at, 'Un lien', 0.2, 'appear', { pitch: 2, gain: 0.6 }), ...cue(at, 'd une adresse IP', 0.2, 'appear', { pitch: 3, gain: 0.6 })],
  render: ({ progress, at }) => {
    const cards = fade(progress, at, 'trois choses', 0, 0.9)
    const nic = fade(progress, at, 'Une carte réseau', 0, 0.9)
    const wire = fade(progress, at, 'Un lien', 0.1, 1.2)
    const wave = fade(progress, at, 'les ondes', 0, 1.0)
    const ip = fade(progress, at, 'd une adresse IP', 0, 0.9)
    const lit = [nic, wire, ip]
    return (
      <svg {...svgProps} aria-label="Deux ordinateurs : il faut une carte réseau, un lien et une adresse IP">
        <Wire x1={300} y1={150} x2={700} y2={150} draw={wire} o={wire * (1 - wave * 0.55)} color={LINK} width={3} />
        <g opacity={wave}>
          {[26, 44, 62].map((r, i) => <path key={i} d={`M${500 - r} ${96 - i * 2} Q500 ${60 - r * 0.5} ${500 + r} ${96 - i * 2}`} fill="none" stroke={LINK} strokeWidth={2} strokeLinecap="round" opacity={0.85 - i * 0.22} />)}
        </g>
        <Chip x={500} y={185} text="câble Ethernet" color={LINK} o={wire * (1 - wave)} />
        <Chip x={500} y={185} text="ou ondes Wi-Fi" color={LINK} o={wave} />
        {[250, 750].map((x, i) => (
          <g key={x}>
            <Device x={x} y={150} kind="laptop" label={`Ordinateur ${i ? 'B' : 'A'}`} glow={nic * 0.25} />
            <g opacity={nic} transform={`translate(${x} 232)`}>
              <rect x={-34} y={-10} width={68} height={20} rx={6} fill="rgba(96,165,250,.14)" stroke={TR} />
              <path d="M-18 -4v8M-8 -4v8M2 -4v8M12 -4v8" stroke={TR} strokeWidth={2} strokeLinecap="round" />
              <text y={26} textAnchor="middle" fontSize="11.5" fill={TR} fontFamily="Geist, sans-serif">carte réseau</text>
            </g>
            <Ip x={x} y={86} ip={i ? '192.168.1.11' : '192.168.1.10'} o={ip} />
          </g>
        ))}
        {NEEDS.map((c, i) => {
          const x = 40 + i * 320
          const g = lit[i]
          return (
            <g key={c.n} opacity={cards}>
              <rect x={x} y={300} width={300} height={92} rx={18} fill={c.color} fillOpacity={0.05 + g * 0.14} stroke={c.color} strokeOpacity={0.3 + g * 0.65} strokeWidth={1.6} strokeDasharray={g > 0.5 ? undefined : '5 6'} />
              <circle cx={x + 40} cy={346} r={19} fill={c.color} fillOpacity={0.2 + g * 0.3} stroke={c.color} />
              <text x={x + 40} y={352} textAnchor="middle" fontSize="17" fontWeight={700} fill="#fff" fontFamily={MONO}>{c.n}</text>
              <text x={x + 74} y={342} fontSize="16" fontWeight={600} fill="#fff" fontFamily={MONO}>{c.title}</text>
              <text x={x + 74} y={364} fontSize="12.5" fill={DIM} fontFamily="Geist, sans-serif">{c.sub}</text>
            </g>
          )
        })}
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 2 — Brancher le câble                                                */
/* ------------------------------------------------------------------ */
const cable: Scene = {
  id: 'cable', title: 'Brancher le câble', duration: dur('cable'), audio: audio('cable'), sync: SYNC.cable, narration: narrationOf('cable'),
  beats: [
    { on: 'on branche le câble', text: 'On branche le câble Ethernet aux deux cartes réseau' },
    { on: 'détectent un signal', text: 'Les cartes détectent un signal : le voyant s’allume' },
    { on: 'ils ne peuvent pas encore', text: 'Lien établi ≠ conversation : il manque les adresses' },
  ],
  cues: (at) => [...cue(at, 'on branche le câble', 0.3, 'move', { gain: 0.6 }), ...cue(at, 'on branche le câble', 1.6, 'enter', { gain: 0.7 }), ...cue(at, 'détectent un signal', 0.3, 'appear', { pitch: 3, gain: 0.7 }), ...cue(at, 'ils ne peuvent pas encore', 0.4, 'appear', { pitch: 0, gain: 0.5 })],
  render: ({ progress, at }) => {
    const plug = fade(progress, at, 'on branche le câble', 0.2, 1.6)
    const led = fade(progress, at, 'détectent un signal', 0, 0.8)
    const ok = fade(progress, at, 'le lien est établi', 0, 0.8)
    const no = fade(progress, at, 'ils ne peuvent pas encore', 0, 0.9)
    const addr = fade(progress, at, 'pas d adresse', 0, 0.8)
    return (
      <svg {...svgProps} aria-label="Deux ordinateurs reliés par un câble : le lien est établi, mais ils n'ont pas encore d'adresse IP">
        <Wire x1={252} y1={200} x2={748} y2={200} draw={plug} o={plug} color={LINK} width={4} />
        <g opacity={plug > 0.95 ? 1 : 0}>
          <rect x={246} y={192} width={12} height={16} rx={3} fill={LINK} /><rect x={742} y={192} width={12} height={16} rx={3} fill={LINK} />
        </g>
        <Device x={200} y={200} kind="laptop" label="Ordinateur A" glow={led * 0.5} />
        <Device x={800} y={200} kind="laptop" label="Ordinateur B" glow={led * 0.5} />
        <g opacity={plug > 0.95 ? 1 : 0.35}>
          <Led x={236} y={158} on={led} /><Led x={764} y={158} on={led} />
        </g>
        <Chip x={500} y={150} text="lien établi" color={OK} o={ok} />
        <Chip x={200} y={300} text="aucune adresse IP" bad o={addr} />
        <Chip x={800} y={300} text="aucune adresse IP" bad o={addr} />
        <g opacity={no}>
          <rect x={440} y={232} width={120} height={36} rx={18} fill="rgba(255,107,107,.12)" stroke={BAD} strokeOpacity=".7" strokeDasharray="4 5" />
          <path d="M486 242l28 16M514 242l-28 16" stroke={BAD} strokeWidth={2.4} strokeLinecap="round" />
        </g>
        <Chip x={500} y={370} text="pas encore de conversation possible" color={DIM} o={no} />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 3 — Adresses et masque                                               */
/* ------------------------------------------------------------------ */
const MASK = '255.255.255.0'
const IPS = ['192.168.1.10', '192.168.1.11', '192.168.2.10']
const ip: Scene = {
  id: 'ip', title: 'Adresses et masque', duration: dur('ip'), audio: audio('ip'), sync: SYNC.ip, narration: narrationOf('ip'),
  beats: [
    { on: 'On donne donc', text: 'Une adresse IP par machine, dans le même réseau' },
    { on: 'Le début est identique', text: 'Même début d’adresse = même réseau' },
    { on: 'Le masque', text: 'Le masque sépare partie réseau et partie machine' },
    { on: 'Deux machines', text: 'On compare : IP « ET » masque = adresse du réseau' },
  ],
  cues: (at) => [...cue(at, 'On donne donc', 0.2, 'appear', { pitch: 0, gain: 0.6 }), ...cue(at, 'On donne donc', 0.7, 'appear', { pitch: 1, gain: 0.6 }), ...cue(at, 'Le masque', 0.3, 'appear', { pitch: 2, gain: 0.6 }), ...cue(at, 'Deux machines', 0.4, 'enter', { gain: 0.6 }), ...cue(at, 'Sinon', 0.2, 'appear', { pitch: 0, gain: 0.5 })],
  render: ({ progress, at }) => {
    const a = fade(progress, at, 'On donne donc', 0, 0.8), b = fade(progress, at, 'On donne donc', 0.6, 0.8)
    const c = fade(progress, at, 'Deux machines', 0, 0.8)
    const first = fade(progress, at, 'Le premier', 0, 0.6), second = fade(progress, at, 'le second', 0, 0.6)
    const same = fade(progress, at, 'Le début est identique', 0, 0.9)
    const mask = fade(progress, at, 'Le masque', 0, 0.9)
    const brackets = fade(progress, at, 'Ici les trois premiers', 0, 0.8)
    const cmp = fade(progress, at, 'Deux machines', 0.8, 0.9)
    const verdict = fade(progress, at, 'Sinon', 0, 0.8)
    const X = [200, 500, 800]
    const o = [a, b, c]
    return (
      <svg {...svgProps} aria-label="Adresses IP de trois machines, masque de sous-réseau et comparaison des réseaux">
        {X.map((x, i) => (
          <g key={x}>
            <Device x={x} y={80} kind="laptop" label={`Ordinateur ${'ABC'[i]}`} o={o[i]} s={0.85} />
            <Ip x={x} y={172} ip={IPS[i]} o={o[i]} netColor={i === 2 ? LINK : NET} />
          </g>
        ))}
        <Chip x={200} y={206} text="terminée par 10" color={MSG_COLOR} o={first} />
        <Chip x={500} y={206} text="terminée par 11" color={MSG_COLOR} o={second} />
        <g opacity={same}>
          <path d="M126 150 V138 H574 V150" fill="none" stroke={NET} strokeWidth={2} />
          <text x={350} y={128} textAnchor="middle" fontSize="12.5" fill={NET} fontFamily="Geist, sans-serif">même début d’adresse</text>
        </g>
        {/* masque */}
        <g opacity={mask}>
          <rect x={270} y={236} width={460} height={78} rx={16} fill="rgba(18,20,42,.92)" stroke="rgba(255,255,255,.2)" />
          <Caption x={290} y={256}>MASQUE DE SOUS-RÉSEAU</Caption>
          <text x={500} y={292} textAnchor="middle" fontSize="24" fontWeight={700} fontFamily={MONO}>
            <tspan fill={NET}>255.255.255.</tspan><tspan fill={MSG_COLOR}>0</tspan>
          </text>
          <g opacity={brackets}>
            <path d="M345 300 v5 h205 v-5" fill="none" stroke={NET} strokeWidth={1.8} />
            <path d="M588 300 v5 h22 v-5" fill="none" stroke={MSG_COLOR} strokeWidth={1.8} />
          </g>
        </g>
        <g opacity={brackets}>
          <text x={448} y={324} textAnchor="middle" fontSize="11.5" fill={NET} fontFamily="Geist, sans-serif">partie réseau</text>
          <text x={600} y={324} textAnchor="middle" fontSize="11.5" fill={MSG_COLOR} fontFamily="Geist, sans-serif">partie machine</text>
        </g>
        {/* comparaison */}
        {X.map((x, i) => {
          const net = networkOf(IPS[i], MASK)
          const same_ = net === networkOf(IPS[0], MASK)
          const oo = i === 2 ? cmp * c : cmp
          return (
            <g key={x} opacity={oo}>
              <Chip x={x} y={362} text={`réseau ${net}`} mono color={same_ ? NET : LINK} bad={!same_} />
            </g>
          )
        })}
        <g opacity={verdict}>
          <Chip x={350} y={406} text="A et B : voisines" color={OK} />
          <Chip x={800} y={406} text="C : autre réseau, invisible" color={BAD} bad />
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 4 — Le ping                                                          */
/* ------------------------------------------------------------------ */
const REPLIES = ['64 octets de 192.168.1.11 : temps=0,41 ms', '64 octets de 192.168.1.11 : temps=0,38 ms', '64 octets de 192.168.1.11 : temps=0,40 ms']
const OS_CARDS = [
  { os: 'macOS', cmd: 'ping -c 4 192.168.1.11', note: '-c 4 : quatre envois seulement' },
  { os: 'Linux', cmd: 'ping -c 4 192.168.1.11', note: '-c 4 : quatre envois seulement' },
  { os: 'Windows', cmd: 'ping 192.168.1.11', note: 'quatre envois par défaut' },
]
const ping: Scene = {
  id: 'ping', title: 'Le ping', duration: dur('ping'), audio: audio('ping'), sync: SYNC.ping, narration: narrationOf('ping'),
  beats: [
    { on: 'la commande ping', text: 'ping : « est-ce que tu m’entends ? »' },
    { on: 'envoie un petit message', text: 'Un petit message part vers l’autre machine' },
    { on: 'Si la réponse arrive', text: 'La réponse revient avec le temps aller-retour' },
    { on: 'La commande est la même', text: 'Même commande partout (à une option près)' },
  ],
  cues: (at) => [...cue(at, 'la commande ping', 0.5, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'envoie un petit message', 0.3, 'move', { gain: 0.7 }), ...cue(at, 'Si la réponse arrive', 0.2, 'move', { gain: 0.7 }), ...cue(at, 'Si la réponse arrive', 1.4, 'done', { gain: 0.7 }), ...cue(at, 'La commande est la même', 0.3, 'appear', { pitch: 1, gain: 0.5 })],
  render: ({ progress, at }) => {
    const win = fade(progress, at, 'la commande ping', 0, 0.7)
    const typed = fade(progress, at, 'la commande ping', 0.3, 1.4)
    const hdr = fade(progress, at, 'envoie un petit message', 0, 0.5)
    const out = fade(progress, at, 'envoie un petit message', 0.2, 1.8)
    const back = fade(progress, at, 'Si la réponse arrive', 0, 1.2)
    const rep = [0, 1, 2].map((i) => fade(progress, at, 'Si la réponse arrive', 0.9 + i * 0.8, 0.4))
    const sum = fade(progress, at, 'tout fonctionne', 0, 0.6)
    const cards = fade(progress, at, 'La commande est la même', 0, 0.9)
    const cmd = '$ ping -c 4 192.168.1.11'
    const A = { x: 700, y: 130 }, B = { x: 900, y: 130 }
    const u = back > 0 ? 1 - back : out
    const flying = (out > 0 && out < 1) || (back > 0 && back < 1)
    return (
      <svg {...svgProps} aria-label="Le ping envoie un message à l'autre machine et affiche le temps de réponse">
        <g opacity={win}>
          <rect x={30} y={30} width={560} height={240} rx={16} fill="rgba(10,12,28,.95)" stroke="rgba(255,255,255,.18)" />
          {[0, 1, 2].map((i) => <circle key={i} cx={52 + i * 18} cy={50} r={5} fill={['#ff6b6b', '#ffb84d', '#c4f06b'][i]} opacity={0.8} />)}
          <text x={560} y={54} textAnchor="end" fontSize="11" fill={DIM} fontFamily={MONO}>Terminal</text>
          <text x={52} y={90} fontSize="14" fill="#fff" fontFamily={MONO}>{cmd.slice(0, Math.ceil(cmd.length * typed))}<tspan fill={NET} opacity={typed < 1 ? 1 : 0}>▌</tspan></text>
          <text x={52} y={122} fontSize="12.5" fill={DIM} fontFamily={MONO} opacity={hdr}>PING 192.168.1.11 : 56 octets de données</text>
          {REPLIES.map((r, i) => <text key={i} x={52} y={152 + i * 26} fontSize="13" fill={OK} fontFamily={MONO} opacity={rep[i]}>{r}</text>)}
          <text x={52} y={246} fontSize="12.5" fill="#fff" fontFamily={MONO} opacity={sum}>4 envoyés, 4 reçus, 0 % de perte</text>
        </g>
        <Wire x1={A.x + 40} y1={A.y} x2={B.x - 40} y2={B.y} color="rgba(255,255,255,.2)" o={hdr} />
        <Device x={A.x} y={A.y} kind="laptop" label="A · 192.168.1.10" o={hdr} s={0.85} />
        <Device x={B.x} y={B.y} kind="laptop" label="B · 192.168.1.11" o={hdr} s={0.85} glow={back > 0 && back < 1 ? 0.8 : 0} />
        {flying && <Pkt x={mix(A.x + 50, B.x - 50, u)} y={A.y} n={back > 0 ? '↩' : '?'} color={back > 0 ? OK : MSG_COLOR} w={30} h={22} />}
        <Chip x={800} y={218} text="temps aller-retour : 0,4 ms" mono color={OK} o={rep[0]} />
        {OS_CARDS.map((c, i) => {
          const x = 30 + i * 322
          return (
            <g key={c.os} opacity={clamp(cards * 3 - i)}>
              <rect x={x} y={300} width={300} height={104} rx={16} fill="rgba(18,20,42,.92)" stroke={APP} strokeOpacity=".5" />
              <text x={x + 18} y={328} fontSize="14" fontWeight={600} fill={APP} fontFamily={MONO}>{c.os}</text>
              <rect x={x + 14} y={340} width={272} height={30} rx={8} fill="rgba(255,255,255,.05)" />
              <text x={x + 26} y={360} fontSize="12.5" fill="#fff" fontFamily={MONO}>{c.cmd}</text>
              <text x={x + 18} y={392} fontSize="11.5" fill={DIM} fontFamily="Geist, sans-serif">{c.note}</text>
            </g>
          )
        })}
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 5 — Trois ordinateurs : le switch                                    */
/* ------------------------------------------------------------------ */
const PC = [{ x: 170, ip: '192.168.1.10' }, { x: 500, ip: '192.168.1.11' }, { x: 830, ip: '192.168.1.12' }]
const SW = { x: 500, y: 120 }
const three: Scene = {
  id: 'three', title: 'Trois ordinateurs', duration: dur('three') + 2, audio: audio('three'), sync: SYNC.three, narration: narrationOf('three'),
  beats: [
    { on: 'Avec trois ordinateurs', text: 'Un port = un seul câble : le troisième reste dehors' },
    { on: 'On ajoute un switch', text: 'Le switch : toutes les machines y sont branchées' },
    { on: 'Le switch relaie', text: 'Il n’envoie qu’à la bonne machine (adresses MAC)' },
    { on: 'Chaque ordinateur reçoit', text: 'Même réseau, une adresse unique par machine' },
  ],
  cues: (at) => [...cue(at, 'Avec trois ordinateurs', 0.3, 'enter', { gain: 0.6 }), ...cue(at, 'On ajoute un switch', 0.3, 'appear', { pitch: 2, gain: 0.7 }), ...cue(at, 'On ajoute un switch', 1.2, 'enter', { gain: 0.6 }), ...cue(at, 'Le switch relaie', 0.5, 'move', { gain: 0.7 }), ...cue(at, 'Chaque ordinateur reçoit', 0.3, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'Chaque ordinateur reçoit', 0.8, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'Chaque ordinateur reçoit', 1.3, 'appear', { pitch: 2, gain: 0.5 })],
  render: ({ progress, at }) => {
    const direct = fade(progress, at, 'Avec trois ordinateurs', 0.4, 1.2) * (1 - fade(progress, at, 'On ajoute un switch', 0, 0.8))
    const full = fade(progress, at, 'un seul câble ne suffit plus', 0, 0.8)
    const swIn = fade(progress, at, 'On ajoute un switch', 0.2, 0.9)
    const wires = fade(progress, at, 'On ajoute un switch', 0.9, 1.4)
    const send = fade(progress, at, 'Le switch relaie', 0.3, 2.2)
    const ips = [fade(progress, at, 'Chaque ordinateur reçoit', 0.2, 0.6), fade(progress, at, 'Chaque ordinateur reçoit', 0.7, 0.6), fade(progress, at, 'Chaque ordinateur reçoit', 1.2, 0.6)]
    const y = 300
    const leg1 = clamp(send * 2), leg2 = clamp(send * 2 - 1)
    const px = send < 0.5 ? mix(PC[0].x, SW.x, leg1) : mix(SW.x, PC[2].x, leg2)
    const py = send < 0.5 ? mix(y - 36, SW.y + 26, leg1) : mix(SW.y + 26, y - 36, leg2)
    return (
      <svg {...svgProps} aria-label="Trois ordinateurs : un câble direct ne suffit plus, on les branche sur un switch">
        <Wire x1={PC[0].x + 45} y1={y} x2={PC[1].x - 45} y2={y} o={direct} color={LINK} width={3.5} />
        {PC.map((p, i) => <Wire key={i} x1={SW.x} y1={SW.y + 28} x2={p.x} y2={y - 36} draw={wires} o={wires} color={i === 2 && send > 0 && send < 1 ? NET : 'rgba(255,255,255,.3)'} width={i === 2 && send > 0 ? 3 : 2} />)}
        <Device x={SW.x} y={SW.y} kind="switch" label="Switch" color={NET} o={swIn} glow={send > 0 && send < 1 ? 1 : 0} s={1.05} />
        {PC.map((p, i) => <Device key={i} x={p.x} y={y} kind="laptop" label={`Ordinateur ${'ABC'[i]}`} glow={i === 2 ? clamp(send * 2 - 1.2) : 0} color={i === 0 && send > 0 && send < 0.5 ? MSG_COLOR : '#ffffff'} />)}
        {PC.map((p, i) => <circle key={i} cx={p.x} cy={y + 31} r={4.5} fill={i < 2 && direct > 0.5 ? LINK : 'rgba(255,255,255,.35)'} />)}
        <Chip x={PC[2].x} y={y - 78} text="pas de port libre" bad o={full * (1 - swIn)} />
        <Chip x={500} y={405} text="un port = un seul câble" color={DIM} o={full * (1 - swIn)} />
        {send > 0 && send < 1 && <Pkt x={px} y={py} n="" color={MSG_COLOR} w={26} h={20} />}
        <Chip x={PC[1].x} y={y - 78} text="B ne reçoit rien" color={DIM} o={send > 0.4 ? 1 : 0} />
        {PC.map((p, i) => <Ip key={i} x={p.x} y={y + 84} ip={p.ip} size={17} o={ips[i]} />)}
        <Chip x={500} y={420} text="masque : 255.255.255.0 pour tous" mono color={NET} o={ips[2] * 1} />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 6 — DHCP                                                             */
/* ------------------------------------------------------------------ */
const dhcp: Scene = {
  id: 'dhcp', title: 'Adresses automatiques', duration: dur('dhcp') + 2, audio: audio('dhcp'), sync: SYNC.dhcp, narration: narrationOf('dhcp'),
  beats: [
    { on: 'à la main', text: 'Réglées à la main : long, et source d’erreurs' },
    { on: 'la box distribue', text: 'DHCP : la box distribue les adresses' },
    { on: 'Un ordinateur qui arrive', text: 'Le nouveau demande, la box répond' },
    { on: 'Chez vous', text: 'Câble ou Wi-Fi : même mécanisme' },
  ],
  cues: (at) => [...cue(at, 'à la main', 0.2, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'la box distribue', 0.3, 'appear', { pitch: 3, gain: 0.6 }), ...cue(at, 'demande une adresse', 0.2, 'move', { gain: 0.7 }), ...cue(at, 'La box lui en prête', 0.3, 'move', { gain: 0.7 }), ...cue(at, 'pour un temps limité', 0.3, 'done', { gain: 0.7 })],
  render: ({ progress, at }) => {
    const hand = fade(progress, at, 'à la main', 0, 0.7) * (1 - fade(progress, at, 'la box distribue', 0, 0.7))
    const box = fade(progress, at, 'la box distribue', 0, 0.9)
    const newcomer = fade(progress, at, 'Un ordinateur qui arrive', 0, 0.9)
    const ask = fade(progress, at, 'demande une adresse', 0, 1.6)
    const give = fade(progress, at, 'La box lui en prête', 0, 1.6)
    const lease = fade(progress, at, 'pour un temps limité', 0, 0.8)
    const home = fade(progress, at, 'Chez vous', 0, 0.8)
    const BX = { x: 380, y: 105 }, N = { x: 760, y: 320 }, A = { x: 130, y: 320 }, T = { x: 380, y: 320 }
    const rows = [['.10', 'Ordinateur A', 1], ['.11', 'Téléphone', 1], ['.23', 'Nouvel ordinateur', lease]] as const
    return (
      <svg {...svgProps} aria-label="Un nouvel ordinateur demande une adresse à la box, qui la lui prête grâce au DHCP">
        <Wire x1={BX.x} y1={BX.y + 30} x2={A.x} y2={A.y - 36} color="rgba(255,255,255,.22)" />
        <Wire x1={BX.x} y1={BX.y + 30} x2={T.x} y2={T.y - 36} color="rgba(255,255,255,.22)" />
        <Wire x1={BX.x} y1={BX.y + 30} x2={N.x} y2={N.y - 36} draw={newcomer} o={newcomer} color="rgba(255,255,255,.22)" />
        <Device x={BX.x} y={BX.y} kind="box" label="Box" color={NET} o={box} glow={box * 0.4} />
        <Chip x={BX.x + 90} y={BX.y - 6} text="DHCP" color={NET} o={box} />
        <Device x={A.x} y={A.y} kind="laptop" label="Ordinateur A" />
        <Device x={T.x} y={T.y} kind="phone" label="Téléphone" />
        <Device x={N.x} y={N.y} kind="laptop" label="Nouvel ordinateur" o={newcomer} glow={give * (1 - lease) * 0.7} />
        <Ip x={A.x} y={A.y + 92} ip="192.168.1.10" size={15} />
        <Ip x={T.x} y={T.y + 92} ip="192.168.1.11" size={15} />
        <Chip x={A.x} y={A.y - 78} text="réglée à la main" color={LINK} o={hand} />
        <Chip x={T.x} y={T.y - 78} text="réglée à la main" color={LINK} o={hand} />
        <Chip x={N.x - 10} y={A.y + 92} text="adresse ?" color={DIM} o={newcomer * (1 - lease)} />
        <Ip x={N.x} y={N.y + 92} ip="192.168.1.23" size={15} o={lease} />
        {/* messages */}
        <g opacity={ask > 0 && ask < 1 ? 1 : 0}><Chip x={mix(N.x - 20, BX.x + 70, ask)} y={mix(N.y - 70, BX.y + 60, ask)} text="Qui peut me donner une adresse ?" color={APP} /></g>
        <g opacity={give > 0 && give < 1 ? 1 : 0}><Chip x={mix(BX.x + 70, N.x - 20, give)} y={mix(BX.y + 60, N.y - 70, give)} text="Prends 192.168.1.23 pendant 24 h" color={NET} mono /></g>
        {/* table des baux */}
        <g opacity={box}>
          <rect x={640} y={50} width={330} height={134} rx={16} fill="rgba(18,20,42,.92)" stroke={NET} strokeOpacity=".5" />
          <Caption x={660} y={74} color={NET}>BAUX DISTRIBUÉS PAR LA BOX</Caption>
          {rows.map(([h, n, o], i) => (
            <g key={h} opacity={o}>
              <text x={660} y={104 + i * 26} fontSize="13" fill={NET} fontFamily={MONO}>192.168.1<tspan fill={MSG_COLOR}>{h}</tspan></text>
              <text x={810} y={104 + i * 26} fontSize="12.5" fill="#fff" fontFamily="Geist, sans-serif">{n}</text>
            </g>
          ))}
        </g>
        <Chip x={160} y={60} text="même mécanisme en câble ou en Wi-Fi" color={APP} o={home} anchor="start" />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 7 — Quand ça ne marche pas                                           */
/* ------------------------------------------------------------------ */
const SUSPECTS = [
  { on: 'Le câble', Icon: Cable, title: 'Le câble', q: 'Le voyant est allumé ?', hint: 'ifconfig · ipconfig → état « actif »', color: LINK },
  { on: 'Les adresses', Icon: Network, title: 'Les adresses', q: 'Même réseau, adresses différentes ?', hint: 'ip addr · ipconfig · ifconfig', color: NET },
  { on: 'Le pare feu', Icon: ShieldOff, title: 'Le pare-feu', q: 'Il bloque le ping ?', hint: 'l’essayer désactivé, un instant', color: BAD },
  { on: 'la machine elle même', Icon: Power, title: 'La machine', q: 'Allumée, carte réseau activée ?', hint: 'réglages réseau du système', color: APP },
]
const trouble: Scene = {
  id: 'trouble', title: 'Quand ça ne marche pas', duration: dur('trouble') + 2, audio: audio('trouble'), sync: SYNC.trouble, narration: narrationOf('trouble'),
  beats: [
    { on: 'quatre suspects', text: 'Quatre suspects à passer en revue' },
    { on: 'Le câble', text: 'Commencer par le plus simple : le voyant du câble' },
    { on: 'Les adresses', text: 'Comparer adresses et masque' },
    { on: 'Le pare feu', text: 'Un pare-feu peut bloquer sans panne' },
  ],
  cues: (at) => [...cue(at, 'quatre suspects', 0.3, 'enter', { gain: 0.6 }), ...SUSPECTS.flatMap((s, i) => cue(at, s.on, 0.2, 'appear', { pitch: i, gain: 0.6 }))],
  render: ({ progress, at }) => {
    const all = fade(progress, at, 'quatre suspects', 0, 0.9)
    const lit = SUSPECTS.map((s) => fade(progress, at, s.on, 0, 0.7))
    return (
      <svg {...svgProps} aria-label="Quatre suspects quand le ping échoue : câble, adresses, pare-feu, machine">
        {SUSPECTS.map((s, i) => {
          const x = 30 + (i % 2) * 485, y = 28 + Math.floor(i / 2) * 195
          const g = lit[i]
          const nextLit = lit[i + 1] ?? 0
          const cur = g * (1 - nextLit)
          return (
            <g key={s.title} opacity={all}>
              <rect x={x} y={y} width={455} height={170} rx={20} fill={s.color} fillOpacity={0.04 + cur * 0.14} stroke={s.color} strokeOpacity={0.25 + g * 0.45 + cur * 0.3} strokeWidth={1.6} />
              <circle cx={x + 46} cy={y + 52} r={26} fill={s.color} fillOpacity={0.14 + g * 0.2} stroke={s.color} />
              <s.Icon x={x + 32} y={y + 38} size={28} color={s.color} />
              <text x={x + 90} y={y + 50} fontSize="19" fontWeight={600} fill="#fff" fontFamily={MONO}>{s.title}</text>
              <text x={x + 90} y={y + 76} fontSize="13.5" fill={DIM} fontFamily="Geist, sans-serif">{s.q}</text>
              <rect x={x + 22} y={y + 106} width={411} height={38} rx={10} fill="rgba(255,255,255,.05)" opacity={g} />
              <text x={x + 38} y={y + 130} fontSize="12.5" fill="#fff" fontFamily={MONO} opacity={g}>{s.hint}</text>
            </g>
          )
        })}
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 8 — Récapitulatif                                                    */
/* ------------------------------------------------------------------ */
const TICKS = [
  { on: 'une carte réseau', text: 'carte réseau', color: TR }, { on: 'un lien', text: 'lien', color: LINK }, { on: 'une adresse IP', text: 'adresse IP', color: NET },
  { on: 'on ajoute un switch', text: 'switch', color: NET }, { on: 'avec le DHCP', text: 'DHCP', color: APP }, { on: 'le ping permet', text: 'ping', color: OK },
]
const verdict: Scene = {
  id: 'verdict', title: 'Monter son réseau', duration: dur('verdict') + 2, audio: audio('verdict'), sync: SYNC.verdict, narration: narrationOf('verdict'),
  beats: [
    { on: 'Avec deux machines', text: 'Deux machines : un câble. Trois : un switch' },
    { on: 'avec le DHCP', text: 'La box peut distribuer les adresses' },
    { on: 'le ping permet', text: 'Le ping vérifie que tout se voit' },
  ],
  cues: (at) => [...TICKS.flatMap((t, i) => cue(at, t.on, 0.1, 'appear', { pitch: i, gain: 0.5 })), ...cue(at, 'le ping permet', 1.0, 'done', { gain: 0.8 })],
  render: ({ progress, at }) => {
    const two = fade(progress, at, 'Avec deux machines', 0, 0.9) * (1 - fade(progress, at, 'Avec trois', 0, 0.8))
    const three_ = fade(progress, at, 'Avec trois', 0, 0.9)
    const ok = fade(progress, at, 'le ping permet', 0.5, 1.0)
    const t = TICKS.map((k) => fade(progress, at, k.on, 0, 0.6))
    return (
      <svg {...svgProps} aria-label="Récapitulatif : deux machines reliées par un câble, trois machines sur un switch, ping qui réussit">
        <g opacity={two}>
          <Wire x1={345} y1={220} x2={655} y2={220} color={LINK} width={3.5} />
          <Device x={300} y={220} kind="laptop" label="A · .10" />
          <Device x={700} y={220} kind="laptop" label="B · .11" />
          <Chip x={500} y={190} text="câble direct" color={LINK} />
        </g>
        <g opacity={three_}>
          {PC.map((p, i) => <Wire key={i} x1={SW.x} y1={SW.y + 40} x2={p.x} y2={265 - 36} color={ok > 0.5 ? OK : 'rgba(255,255,255,.3)'} width={ok > 0.5 ? 2.6 : 2} />)}
          <Device x={SW.x} y={SW.y + 12} kind="switch" label="Switch" color={NET} s={1.05} />
          {PC.map((p, i) => <Device key={i} x={p.x} y={265} kind="laptop" label={`${'ABC'[i]} · ${p.ip.slice(-3)}`} />)}
          {PC.map((p, i) => <Chip key={i} x={p.x} y={352} text="✓ ping 0,7 ms" mono color={OK} o={ok} />)}
        </g>
        <g>
          {TICKS.map((k, i) => <Chip key={k.text} x={95 + i * 162} y={400} text={k.text} color={k.color} o={t[i]} />)}
        </g>
      </svg>
    )
  },
}

export const scenes: Scene[] = [goal, cable, ip, ping, three, dhcp, trouble, verdict]
