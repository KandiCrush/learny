import { Caption, Chip, Device, Wire } from '../../components/NetNodes'
import { type Anchors, makeClock } from '../../lib/clock'
import { clamp } from '../../lib/math'
import { estimateSeconds } from '../../lib/narration'
import { BAD, LAYERS, MSG_COLOR, OK } from '../../lib/network'
import { HOP_MS, TOPOLOGY, cidr, inbound, lookupRoute, newNat, outbound, trace, type Route } from '../../lib/routing'
import { kit, mix } from '../../lib/sceneKit'
import type { Scene, SceneAudio } from '../types'
import { AUDIO_URL, type SceneKey, narrationOf } from './narration'
import { FILE_DURATION, SEGMENTS, SYNC } from './sync.generated'

/**
 * Huit scènes, UNE histoire : un paquet de la maison (192.168.1.10) vers un serveur (192.0.2.44), puis la même maison
 * vue du côté NAT. Les trajets, tables et traductions viennent de src/lib/routing.ts (jamais écrits à la main).
 * Couleurs fixes : violet = routeur, vert d'eau = réseau privé, ambre = côté Internet / adresse publique, rose = paquet.
 */
const audio = (k: SceneKey): SceneAudio | undefined => {
  const seg = SEGMENTS[k]
  return seg ? { src: AUDIO_URL, from: seg.from, to: seg.to, fileDuration: FILE_DURATION ?? undefined } : undefined
}
const dur = (k: SceneKey) => estimateSeconds(narrationOf(k)) + 5 // + pauses longues
const { fade, cue } = kit('routing')

const APP = LAYERS[0].color, PRIV = LAYERS[2].color, PUB = LAYERS[3].color
const DIM = 'rgba(255,255,255,.55)'
const MONO = 'Geist Mono, monospace'
const svgProps = { viewBox: '0 0 1000 440', className: 'h-full w-full', role: 'img' as const }
const SRC = '192.168.1.10', DST = '192.0.2.44'

/* ------------------------------------------------------------------ */
/* 1 — Le routeur                                                      */
/* ------------------------------------------------------------------ */
const router: Scene = {
  id: 'router', title: 'Le routeur', duration: dur('router') + 2, audio: audio('router'), sync: SYNC.router, narration: narrationOf('router'),
  beats: [
    { on: 'deux réseaux différents', text: 'Deux réseaux, deux plages d’adresses' },
    { on: 'plusieurs interfaces', text: 'Une interface, et donc une adresse, dans chaque réseau' },
    { on: 'Il reçoit', text: 'Il lit la destination et renvoie par la bonne interface' },
    { on: 'votre box', text: 'Votre box est un routeur : maison d’un côté, Internet de l’autre' },
  ],
  cues: (at) => [...cue(at, 'deux réseaux différents', 0.3, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'un routeur', 0.3, 'enter', { gain: 0.7 }), ...cue(at, 'plusieurs interfaces', 0.4, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'plusieurs interfaces', 1.6, 'appear', { pitch: 3, gain: 0.5 }), ...cue(at, 'Il reçoit', 0.5, 'move', { gain: 0.7 }), ...cue(at, 'votre box', 0.5, 'enter', { gain: 0.6 })],
  render: ({ progress, at }) => {
    const lans = fade(progress, at, 'deux réseaux différents', 0, 0.9)
    const rt = fade(progress, at, 'un routeur', 0, 0.8)
    const ifs = fade(progress, at, 'plusieurs interfaces', 0, 0.9), ifs2 = fade(progress, at, 'plusieurs interfaces', 1.4, 0.8)
    const go = fade(progress, at, 'Il reçoit', 0.3, 3.0)
    const box = fade(progress, at, 'votre box', 0, 1.2)
    const A = { x: 110, y: 190 }, C = { x: 890, y: 190 }, R = { x: 500, y: 250 }
    const u = clamp(go)
    const pos = u < 0.5 ? { x: mix(A.x, R.x, u * 2), y: mix(A.y, R.y, u * 2) } : { x: mix(R.x, C.x, u * 2 - 1), y: mix(R.y, C.y, u * 2 - 1) }
    return (
      <svg {...svgProps} aria-label="Un routeur relie deux réseaux, avec une interface dans chacun">
        <g opacity={lans}>
          <rect x={30} y={96} width={330} height={290} rx={24} fill="rgba(94,234,212,.04)" stroke={PRIV} strokeOpacity=".4" strokeDasharray="5 7" />
          <Caption x={52} y={124} color={PRIV}>RÉSEAU 192.168.1.0/24</Caption>
          <g opacity={1 - box}>
            <rect x={640} y={96} width={330} height={290} rx={24} fill="rgba(255,184,77,.04)" stroke={PUB} strokeOpacity=".4" strokeDasharray="5 7" />
            <Caption x={662} y={124} color={PUB}>RÉSEAU 192.168.2.0/24</Caption>
          </g>
        </g>
        <g opacity={lans}>
          <Wire x1={A.x + 40} y1={A.y} x2={R.x - 44} y2={R.y} color="rgba(255,255,255,.25)" />
          <Wire x1={260 + 40} y1={330} x2={R.x - 44} y2={R.y + 6} color="rgba(255,255,255,.25)" />
          <Device x={A.x} y={A.y} kind="laptop" label="A" sub={SRC} s={0.85} />
          <Device x={260} y={330} kind="phone" label="B" sub="192.168.1.11" s={0.85} />
        </g>
        <g opacity={lans * (1 - box)}>
          <Wire x1={C.x - 40} y1={C.y} x2={R.x + 44} y2={R.y} color="rgba(255,255,255,.25)" />
          <Wire x1={740 - 40} y1={330} x2={R.x + 44} y2={R.y + 6} color="rgba(255,255,255,.25)" />
          <Device x={C.x} y={C.y} kind="laptop" label="C" sub="192.168.2.5" s={0.85} />
          <Device x={740} y={330} kind="phone" label="D" sub="192.168.2.6" s={0.85} />
        </g>
        <g opacity={box}>
          <Wire x1={R.x + 44} y1={R.y} x2={C.x - 50} y2={C.y + 10} color={PUB} width={2.5} />
          <Device x={C.x} y={C.y + 20} kind="cloud" label="Internet" color={PUB} />
        </g>
        <Device x={R.x} y={R.y} kind="router" label={box > 0.5 ? 'Votre box' : 'Routeur'} color={APP} glow={rt * 0.5 + (u > 0.4 && u < 0.6 ? 0.5 : 0)} o={rt} />
        <Chip x={R.x - 6} y={R.y - 62} text={`eth0 · 192.168.1.1${box > 0.5 ? ' (maison)' : ''}`} mono color={PRIV} o={ifs} anchor="end" />
        <Chip x={R.x + 6} y={R.y - 62} text={box > 0.5 ? 'eth1 · 203.0.113.7 (Internet)' : 'eth1 · 192.168.2.1'} mono color={PUB} o={ifs2} anchor="start" />
        {u > 0 && u < 1 && <rect x={pos.x - 13} y={pos.y - 10} width={26} height={20} rx={6} fill={MSG_COLOR} fillOpacity={0.4} stroke={MSG_COLOR} />}
        <Chip x={500} y={42} text={box > 0.5 ? `${SRC} → ${DST}` : `${SRC} → 192.168.2.5`} mono color={MSG_COLOR} o={fade(progress, at, 'Il reçoit', 0, 0.8)} />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 2 — La table de routage                                             */
/* ------------------------------------------------------------------ */
const ROWS: Route[] = [
  { dest: '192.168.1.0', prefix: 24, via: 'direct', iface: 'eth0' },
  { dest: '10.0.0.0', prefix: 8, via: '192.168.1.9', iface: 'eth0' },
  { dest: '10.1.0.0', prefix: 16, via: '192.168.1.20', iface: 'eth0' },
  { dest: '0.0.0.0', prefix: 0, via: '203.0.113.1', iface: 'eth1', note: 'par défaut' },
]
const DEMO1 = lookupRoute(ROWS, '10.1.2.3'), DEMO2 = lookupRoute(ROWS, '8.8.8.8')
const table: Scene = {
  id: 'table', title: 'La table de routage', duration: dur('table') + 3, audio: audio('table'), sync: SYNC.table, narration: narrationOf('table'),
  beats: [
    { on: 'table de routage', text: 'La table : réseau de destination → voisin → interface' },
    { on: 'la plus précise', text: 'Plusieurs lignes conviennent : le masque le plus long gagne' },
    { on: 'route par défaut', text: 'Aucune ligne précise : la route par défaut (0.0.0.0/0)' },
  ],
  cues: (at) => [...cue(at, 'table de routage', 0.3, 'enter', { gain: 0.6 }), ...cue(at, 'tel réseau', 0.4, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'la plus précise', 0.3, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'la plus précise', 2.2, 'done', { gain: 0.7 }), ...cue(at, 'route par défaut', 0.6, 'done', { gain: 0.7 })],
  render: ({ progress, at }) => {
    const head = fade(progress, at, 'table de routage', 0, 0.9)
    const rows = ROWS.map((_, i) => fade(progress, at, 'tel réseau', 0.2 + i * 0.5, 0.6))
    const d1 = fade(progress, at, 'la plus précise', 0, 0.8) * (1 - fade(progress, at, 'route par défaut', 0, 0.6))
    const m1 = fade(progress, at, 'la plus précise', 0.8, 0.7), w1 = fade(progress, at, 'la plus précise', 2.0, 0.7)
    const d2 = fade(progress, at, 'route par défaut', 0, 0.8)
    const w2 = fade(progress, at, 'route par défaut', 0.8, 0.7)
    const dest = d2 > 0.3 ? '8.8.8.8' : '10.1.2.3'
    return (
      <svg {...svgProps} aria-label="Une table de routage : la ligne la plus précise est choisie, sinon la route par défaut">
        <g opacity={head}>
          <rect x={30} y={30} width={640} height={310} rx={18} fill="rgba(18,20,42,.92)" stroke={APP} strokeOpacity=".5" />
          <Caption x={54} y={62} color={APP}>TABLE DE ROUTAGE DU ROUTEUR</Caption>
          <Caption x={54} y={90}>RÉSEAU</Caption><Caption x={290} y={90}>VOISIN</Caption><Caption x={470} y={90}>INTERFACE</Caption>
        </g>
        {ROWS.map((r, i) => {
          const y = 104 + i * 58
          const matched = (d1 > 0.1 && m1 > 0.3 && DEMO1.matches.includes(r)) || (d2 > 0.1 && DEMO2.matches.includes(r))
          const winner = (w1 > 0.3 && d2 < 0.3 && DEMO1.best === r) || (w2 > 0.3 && DEMO2.best === r)
          const col = winner ? OK : matched ? PUB : '#ffffff'
          return (
            <g key={i} opacity={rows[i]}>
              <rect x={44} y={y} width={612} height={48} rx={12} fill={col} fillOpacity={winner ? 0.14 : matched ? 0.1 : 0.03} stroke={col} strokeOpacity={winner ? 0.9 : matched ? 0.7 : 0.15} strokeWidth={1.5} />
              <text x={60} y={y + 30} fontSize="16" fontWeight={700} fill="#fff" fontFamily={MONO}>{cidr(r)}</text>
              <rect x={190} y={y + 18} width={Math.max(3, (r.prefix / 32) * 80)} height={10} rx={5} fill={PRIV} fillOpacity={0.7} />
              <rect x={190 + (r.prefix / 32) * 80} y={y + 18} width={80 - (r.prefix / 32) * 80} height={10} rx={5} fill="rgba(255,255,255,.1)" />
              <text x={290} y={y + 30} fontSize="14" fill={r.via === 'direct' ? PRIV : '#fff'} fontFamily={MONO}>{r.via === 'direct' ? 'directement' : r.via}</text>
              <text x={470} y={y + 30} fontSize="14" fill={DIM} fontFamily={MONO}>{r.iface}</text>
              {r.note && <text x={640} y={y + 30} textAnchor="end" fontSize="12" fill={PUB} fontFamily="Geist, sans-serif">{r.note}</text>}
              {matched && !winner && <text x={640} y={y + 30} textAnchor="end" fontSize="12.5" fill={PUB} fontFamily="Geist, sans-serif">convient aussi</text>}
              {winner && <text x={640} y={y + 30} textAnchor="end" fontSize="12.5" fontWeight={600} fill={OK} fontFamily="Geist, sans-serif">✓ choisie</text>}
            </g>
          )
        })}
        {/* destination examinée */}
        <g opacity={Math.max(d1, d2)}>
          <rect x={700} y={110} width={270} height={96} rx={16} fill="rgba(18,20,42,.92)" stroke={MSG_COLOR} strokeOpacity=".7" />
          <Caption x={720} y={138} color={MSG_COLOR}>PAQUET À ROUTER</Caption>
          <text x={720} y={176} fontSize="22" fontWeight={700} fill="#fff" fontFamily={MONO}>vers {dest}</text>
        </g>
        <Chip x={835} y={246} text={d2 > 0.3 ? '1 seule ligne convient : /0' : 'trois lignes conviennent'} color={PUB} o={d1 > 0.1 ? m1 : 0} />
        <Chip x={500} y={384} text="masque le plus long = plage la plus petite = route la plus précise" color={APP} o={w1 * (1 - d2)} />
        <Chip x={500} y={384} text="la route par défaut : « tout le reste, par là »" color={PUB} o={w2} />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 3 — Saut après saut                                                 */
/* ------------------------------------------------------------------ */
const TOPO = TOPOLOGY()
const TRACE = trace(TOPO, 'box', DST, 64, '192.168.1.1')
const NODES = [{ x: 80, label: 'Votre box', kind: 'box' as const }, { x: 270, label: 'Fournisseur', kind: 'router' as const }, { x: 460, label: 'Cœur de réseau', kind: 'router' as const }, { x: 650, label: 'Hébergeur', kind: 'router' as const }, { x: 870, label: 'Serveur', kind: 'server' as const }]
const MACS = ['a1 → b2', 'c3 → d4', 'e5 → f6', '07 → 08']
const H_ANCH: Anchors = [['plusieurs routeurs', 0], ['Chaque routeur décide seul', 1], ['retire un', 2.5], ['Arrivée à zéro', 4]]
const hops: Scene = {
  id: 'hops', title: 'Saut après saut', duration: dur('hops') + 3, audio: audio('hops'), sync: SYNC.hops, narration: narrationOf('hops'),
  beats: [
    { on: 'plusieurs routeurs', text: 'Chaque routeur est un saut' },
    { on: 'Chaque routeur décide seul', text: 'Chacun ne connaît que le prochain pas' },
    { on: 'retire un', text: 'Durée de vie : −1 à chaque saut' },
    { on: 'tourne en rond', text: 'À zéro : jeté. Plus de boucle sans fin' },
    { on: 'reste la même', text: 'IP constante, MAC différente à chaque saut' },
  ],
  cues: (at) => [...cue(at, 'plusieurs routeurs', 0.4, 'move', { gain: 0.6 }), ...cue(at, 'retire un', 0.3, 'appear', { pitch: 3, gain: 0.6 }), ...cue(at, 'tourne en rond', 0.3, 'move', { gain: 0.5 }), ...cue(at, 'tourne en rond', 3.8, 'appear', { pitch: 0, gain: 0.6 }), ...cue(at, 'reste la même', 0.5, 'appear', { pitch: 2, gain: 0.5 })],
  render: ({ progress, at }) => {
    const t = makeClock(H_ANCH, at, 0, 4).t(progress)
    const dec = fade(progress, at, 'retire un', 0, 0.8)
    const loop = fade(progress, at, 'tourne en rond', 0, 4.2)
    const same = fade(progress, at, 'reste la même', 0, 0.9)
    const idx = Math.min(TRACE.hops.length - 1, Math.floor(t + 1e-6))
    const ttl = TRACE.hops[idx].ttlIn
    const Y = 120
    const px = t <= 0 ? NODES[0].x : mix(NODES[Math.floor(Math.min(t, 3.999))].x, NODES[Math.floor(Math.min(t, 3.999)) + 1].x, t - Math.floor(Math.min(t, 3.999)))
    const L1 = 130, L2 = 330
    const lp = loop * 5.99, step = Math.floor(lp), lu = lp - step
    const lx = step % 2 === 0 ? mix(L1, L2, lu) : mix(L2, L1, lu)
    const ltl = 5 - step
    return (
      <svg {...svgProps} aria-label="Un paquet traverse la box, le fournisseur, le cœur de réseau, l'hébergeur puis le serveur ; la durée de vie diminue à chaque saut">
        {NODES.slice(0, -1).map((n, i) => <Wire key={i} x1={n.x + 42} y1={Y} x2={NODES[i + 1].x - 42} y2={Y} color={t > i ? MSG_COLOR : 'rgba(255,255,255,.22)'} width={t > i ? 3 : 2} />)}
        {NODES.map((n, i) => <Device key={i} x={n.x} y={Y} kind={n.kind} label={n.label} color={i === 4 ? OK : APP} glow={t >= i - 0.15 && t < i + 0.5 ? 0.9 : 0} s={0.92} />)}
        {NODES.slice(0, -1).map((n, i) => (
          <g key={i} opacity={same}>
            <Chip x={(n.x + NODES[i + 1].x) / 2} y={Y + 72} text={`MAC ${MACS[i]}`} mono color={PUB} />
          </g>
        ))}
        <g opacity={same}>
          <Chip x={500} y={36} text={`IP ${SRC} → ${DST}  (ne change jamais)`} mono color={PRIV} />
        </g>
        {t > 0.02 && t < 4 && <g transform={`translate(${px} ${Y - 56})`}><rect x={-13} y={-10} width={26} height={20} rx={6} fill={MSG_COLOR} fillOpacity={0.4} stroke={MSG_COLOR} /></g>}
        <Chip x={Math.max(120, Math.min(880, px))} y={Y - 90} text={`TTL ${ttl}`} mono color={dec > 0.5 ? PUB : '#ffffff'} o={t > 0.02 ? 1 : 0.6} />
        <Chip x={500} y={238} text="−1 à chaque routeur" color={PUB} o={dec} />
        {/* boucle */}
        <g opacity={loop > 0.02 ? 1 : 0}>
          <rect x={30} y={282} width={450} height={140} rx={18} fill="rgba(255,107,107,.04)" stroke={BAD} strokeOpacity=".4" />
          <Caption x={50} y={308} color={BAD}>UNE BOUCLE : DEUX ROUTEURS SE RENVOIENT LE PAQUET</Caption>
          <Wire x1={L1 + 34} y1={350} x2={L2 - 34} y2={350} color="rgba(255,255,255,.25)" />
          <Device x={L1} y={350} kind="router" label="R1" color={APP} s={0.62} />
          <Device x={L2} y={350} kind="router" label="R2" color={APP} s={0.62} />
          {loop < 0.99 && <rect x={lx - 11} y={350 - 28} width={22} height={17} rx={5} fill={MSG_COLOR} fillOpacity={0.4} stroke={MSG_COLOR} />}
          <Chip x={400} y={326} text={`TTL ${loop >= 0.99 ? 0 : ltl}`} mono color={loop >= 0.99 ? BAD : PUB} bad={loop >= 0.99} />
          <Chip x={255} y={410} text="TTL = 0 : paquet jeté" bad o={loop >= 0.99 ? 1 : 0} />
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 4 — Le NAT                                                          */
/* ------------------------------------------------------------------ */
const N1 = outbound(newNat(), SRC, 51234, DST, 80)
const natScene: Scene = {
  id: 'nat', title: 'Le NAT', duration: dur('nat') + 3, audio: audio('nat'), sync: SYNC.nat, narration: narrationOf('nat'),
  beats: [
    { on: 'adresses privées', text: 'Une adresse privée n’existe pas sur Internet' },
    { on: 'les remplace', text: 'La box met son adresse publique à la place' },
    { on: 'Le paquet part', text: 'Pour le serveur : une seule machine, la box' },
    { on: 'Au retour', text: 'Au retour, la box fait l’inverse' },
  ],
  cues: (at) => [...cue(at, 'adresses privées', 0.5, 'appear', { pitch: 0, gain: 0.6 }), ...cue(at, 'les remplace', 0.4, 'enter', { gain: 0.7 }), ...cue(at, 'Le paquet part', 0.4, 'move', { gain: 0.7 }), ...cue(at, 'Au retour', 0.4, 'move', { gain: 0.7 }), ...cue(at, 'à la bonne machine', 0.3, 'done', { gain: 0.8 })],
  render: ({ progress, at }) => {
    const prob = fade(progress, at, 'adresses privées', 0.5, 0.9) * (1 - fade(progress, at, 'les remplace', 0, 0.6))
    const nat = fade(progress, at, 'les remplace', 0, 1.0)
    const out = fade(progress, at, 'Le paquet part', 0.2, 3.2)
    const back = fade(progress, at, 'Au retour', 0.2, 3.2)
    const A = { x: 100, y: 130 }, B = { x: 100, y: 290 }, X = { x: 480, y: 210 }, S = { x: 880, y: 210 }
    const phaseBack = back > 0
    const u = phaseBack ? back : out
    const from = phaseBack ? S : A, to = phaseBack ? A : S
    const pos = u < 0.5 ? { x: mix(from.x, X.x, u * 2), y: mix(from.y, X.y, u * 2) } : { x: mix(X.x, to.x, u * 2 - 1), y: mix(X.y, to.y, u * 2 - 1) }
    const moving = u > 0.01 && u < 0.99
    const crossed = u >= 0.5
    const cards = fade(progress, at, 'Le paquet part', 0, 0.8)
    const mHome = phaseBack ? { s: `${DST}:80`, d: `${SRC}:51234` } : { s: `${SRC}:51234`, d: `${DST}:80` }
    const mNet = phaseBack ? { s: `${DST}:80`, d: `203.0.113.7:${N1.entry.outPort}` } : { s: `203.0.113.7:${N1.entry.outPort}`, d: `${DST}:80` }
    return (
      <svg {...svgProps} aria-label="Le NAT remplace l'adresse privée de l'expéditeur par l'adresse publique de la box, et fait l'inverse au retour">
        <rect x={20} y={70} width={250} height={270} rx={22} fill="rgba(94,234,212,.04)" stroke={PRIV} strokeOpacity=".4" strokeDasharray="5 7" />
        <Caption x={40} y={96} color={PRIV}>RÉSEAU PRIVÉ</Caption>
        <rect x={690} y={70} width={290} height={270} rx={22} fill="rgba(255,184,77,.04)" stroke={PUB} strokeOpacity=".4" strokeDasharray="5 7" />
        <Caption x={710} y={96} color={PUB}>INTERNET</Caption>
        <Wire x1={A.x + 40} y1={A.y} x2={X.x - 44} y2={X.y} color="rgba(255,255,255,.25)" />
        <Wire x1={B.x + 40} y1={B.y} x2={X.x - 44} y2={X.y + 6} color="rgba(255,255,255,.25)" />
        <Wire x1={X.x + 44} y1={X.y} x2={S.x - 44} y2={S.y} color="rgba(255,255,255,.25)" />
        <Device x={A.x} y={A.y} kind="laptop" label="A" sub={SRC} s={0.85} color={prob > 0.3 ? BAD : '#ffffff'} />
        <Device x={B.x} y={B.y} kind="phone" label="B" sub="192.168.1.11" s={0.85} />
        <Device x={X.x} y={X.y} kind="box" label="Box · NAT" color={nat > 0.2 ? PUB : APP} glow={nat * 0.5 + (moving && Math.abs(u - 0.5) < 0.1 ? 0.6 : 0)} />
        <Device x={S.x} y={S.y} kind="server" label="Serveur" sub={DST} s={0.9} />
        <Chip x={X.x} y={X.y + 92} text="adresse publique : 203.0.113.7" mono color={PUB} o={nat} />
        <Chip x={780} y={158} text="192.168.x.x : adresse inconnue ici" bad o={prob} />
        <Chip x={630} y={252} text="✕ non routable" bad o={prob} />
        {moving && <rect x={pos.x - 13} y={pos.y - 10} width={26} height={20} rx={6} fill={phaseBack ? OK : MSG_COLOR} fillOpacity={0.4} stroke={phaseBack ? OK : MSG_COLOR} />}
        {/* en-têtes avant / après la box */}
        <g opacity={cards}>
          {[{ x: 30, t: 'CÔTÉ MAISON', c: PRIV, m: mHome, hl: phaseBack ? 'd' : 's' }, { x: 520, t: 'CÔTÉ INTERNET', c: PUB, m: mNet, hl: phaseBack ? 'd' : 's' }].map((k) => (
            <g key={k.t}>
              <rect x={k.x} y={354} width={450} height={72} rx={14} fill="rgba(18,20,42,.92)" stroke={k.c} strokeOpacity=".6" />
              <Caption x={k.x + 18} y={376} color={k.c}>{k.t} · {phaseBack ? 'RÉPONSE' : 'ENVOI'}</Caption>
              <text x={k.x + 18} y={400} fontSize="13" fill={DIM} fontFamily={MONO}>de <tspan fill={k.hl === 's' && k.t.includes('INTERNET') ? PUB : '#fff'}>{k.m.s}</tspan></text>
              <text x={k.x + 18} y={418} fontSize="13" fill={DIM} fontFamily={MONO}>à <tspan fill={k.hl === 'd' && k.t.includes('INTERNET') === false ? PRIV : '#fff'}>{k.m.d}</tspan></text>
            </g>
          ))}
          <path d="M488 390 H512" stroke={APP} strokeWidth={2} markerEnd="url(#na)" /><defs><marker id="na" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill={APP} /></marker></defs>
        </g>
        <Chip x={X.x} y={46} text={crossed && moving ? 'la box traduit l’adresse ici' : ' '} color={APP} o={moving && Math.abs(u - 0.5) < 0.12 ? 1 : 0} />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 5 — La table des ports                                              */
/* ------------------------------------------------------------------ */
const P1 = outbound(newNat(), '192.168.1.10', 51234, DST, 80)
const P2 = outbound(P1.nat, '192.168.1.11', 49800, DST, 80)
const PNAT = P2.nat
const IN_OK = inbound(PNAT, DST, 80, P2.entry.outPort)
const IN_KO = inbound(PNAT, DST, 80, 40009)
const ports: Scene = {
  id: 'ports', title: 'La table des ports', duration: dur('ports') + 3, audio: audio('ports'), sync: SYNC.ports, narration: narrationOf('ports'),
  beats: [
    { on: 'deux machines parlent', text: 'Deux machines, une seule adresse publique' },
    { on: 'les ports', text: 'Chaque connexion reçoit son propre port externe' },
    { on: 'La réponse revient', text: 'La table dit à quelle machine rendre la réponse' },
    { on: 'sans qu aucune ligne', text: 'Aucune ligne ? Le paquet est jeté' },
  ],
  cues: (at) => [...cue(at, 'deux machines parlent', 0.3, 'move', { gain: 0.6 }), ...cue(at, 'dans une table', 0.3, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'dans une table', 1.1, 'appear', { pitch: 3, gain: 0.5 }), ...cue(at, 'La réponse revient', 0.4, 'move', { gain: 0.7 }), ...cue(at, 'La réponse revient', 2.8, 'done', { gain: 0.7 }), ...cue(at, 'sans qu aucune ligne', 0.5, 'appear', { pitch: 0, gain: 0.7 })],
  render: ({ progress, at }) => {
    const go = fade(progress, at, 'deux machines parlent', 0.3, 2.6)
    const ports_ = fade(progress, at, 'les ports', 0, 0.9)
    const r1 = fade(progress, at, 'dans une table', 0.2, 0.6), r2 = fade(progress, at, 'dans une table', 1.0, 0.6)
    const rep = fade(progress, at, 'La réponse revient', 0.2, 3.0)
    const bad = fade(progress, at, 'sans qu aucune ligne', 0.2, 2.4)
    const A = { x: 90, y: 215 }, B = { x: 90, y: 345 }, X = { x: 470, y: 290 }, S = { x: 890, y: 290 }
    const leg = (a: { x: number; y: number }, b: { x: number; y: number }, u: number) => (u < 0.5 ? { x: mix(a.x, X.x, u * 2), y: mix(a.y, X.y, u * 2) } : { x: mix(X.x, b.x, u * 2 - 1), y: mix(X.y, b.y, u * 2 - 1) })
    const pa = leg(A, S, go), pb = leg(B, S, go)
    const pr = leg(S, B, rep)
    const pbad = bad < 0.5 ? { x: mix(S.x, X.x, bad * 2), y: S.y } : { x: X.x, y: X.y }
    const lookup = fade(progress, at, 'La réponse revient', 1.2, 0.6)
    return (
      <svg {...svgProps} aria-label="La box suit les connexions avec une table de ports : elle rend chaque réponse à la bonne machine et jette les paquets sans correspondance">
        <Wire x1={A.x + 40} y1={A.y} x2={X.x - 44} y2={X.y - 6} color="rgba(255,255,255,.22)" />
        <Wire x1={B.x + 40} y1={B.y} x2={X.x - 44} y2={X.y + 6} color="rgba(255,255,255,.22)" />
        <Wire x1={X.x + 44} y1={X.y} x2={S.x - 44} y2={S.y} color="rgba(255,255,255,.22)" />
        <Device x={A.x} y={A.y} kind="laptop" label="A" sub="192.168.1.10" s={0.85} color={rep > 0 ? '#ffffff' : '#ffffff'} />
        <Device x={B.x} y={B.y} kind="phone" label="B" sub="192.168.1.11" s={0.85} glow={rep > 0.95 ? 0.9 : 0} color={rep > 0.95 ? OK : '#ffffff'} />
        <Device x={X.x} y={X.y} kind="box" label="Box · NAT" color={PUB} glow={(lookup > 0 && lookup < 1 ? 0.8 : 0) + (bad > 0.4 && bad < 0.7 ? 0.6 : 0)} />
        <Device x={S.x} y={S.y} kind="server" label="Serveur" sub={`${DST}:80`} s={0.9} />
        {go > 0 && go < 1 && <>
          <rect x={pa.x - 13} y={pa.y - 10} width={26} height={20} rx={6} fill={MSG_COLOR} fillOpacity={0.4} stroke={MSG_COLOR} />
          <rect x={pb.x - 13} y={pb.y - 10} width={26} height={20} rx={6} fill="#60a5fa" fillOpacity={0.4} stroke="#60a5fa" />
        </>}
        <Chip x={A.x + 150} y={A.y - 44} text="port 51234" mono color={MSG_COLOR} o={ports_} />
        <Chip x={B.x + 150} y={B.y - 44} text="port 49800" mono color="#60a5fa" o={ports_} />
        <Chip x={X.x + 215} y={X.y + 56} text={`ports externes ${P1.entry.outPort} et ${P2.entry.outPort}`} mono color={PUB} o={ports_ * (1 - r1)} />
        {/* table NAT */}
        <g>
          <rect x={250} y={24} width={500} height={132} rx={16} fill="rgba(18,20,42,.92)" stroke={PUB} strokeOpacity=".6" opacity={Math.max(r1, r2)} />
          <Caption x={272} y={50} color={PUB} o={Math.max(r1, r2)}>TABLE NAT DE LA BOX · PUBLIQUE 203.0.113.7</Caption>
          {[P1.entry, P2.entry].map((e, i) => {
            const o = i ? r2 : r1
            const hit = i === 1 && lookup > 0
            return (
              <g key={e.outPort} opacity={o}>
                <rect x={264} y={64 + i * 40} width={472} height={34} rx={9} fill={hit ? OK : '#fff'} fillOpacity={hit ? 0.14 : 0.04} stroke={hit ? OK : 'transparent'} strokeOpacity=".8" />
                <text x={280} y={86 + i * 40} fontSize="13.5" fill="#fff" fontFamily={MONO}>{e.inIp}:{e.inPort}</text>
                <text x={500} y={86 + i * 40} fontSize="13.5" fill={DIM} fontFamily={MONO}>↔</text>
                <text x={530} y={86 + i * 40} fontSize="13.5" fontWeight={700} fill={PUB} fontFamily={MONO}>port {e.outPort}</text>
                <text x={720} y={86 + i * 40} textAnchor="end" fontSize="12.5" fill={DIM} fontFamily={MONO}>vers {e.dstIp}:{e.dstPort}</text>
              </g>
            )
          })}
        </g>
        {rep > 0 && rep < 1 && <rect x={pr.x - 13} y={pr.y - 10} width={26} height={20} rx={6} fill={OK} fillOpacity={0.4} stroke={OK} />}
        <Chip x={X.x + 150} y={X.y - 70} text={`réponse sur le port ${P2.entry.outPort}`} mono color={OK} o={rep > 0 && rep < 0.55 ? 1 : 0} />
        <Chip x={A.x + 200} y={B.y + 44} text={`→ ${IN_OK.inIp}:${IN_OK.inPort} (B)`} mono color={OK} o={lookup * (1 - bad)} />
        {/* paquet non sollicité */}
        {bad > 0 && bad < 1 && <rect x={pbad.x - 13} y={pbad.y - 10} width={26} height={20} rx={6} fill={BAD} fillOpacity={0.3} stroke={BAD} />}
        <g opacity={bad > 0.5 ? 1 : 0} transform={`translate(${X.x} ${X.y - 62})`}><circle r={14} fill="rgba(255,107,107,.18)" stroke={BAD} /><path d="M-5 -5L5 5M5 -5L-5 5" stroke={BAD} strokeWidth={2.2} strokeLinecap="round" /></g>
        <Chip x={S.x - 70} y={S.y - 70} text="paquet vers le port 40009" mono color={BAD} bad o={bad} />
        <Chip x={560} y={410} text={`aucune ligne pour le port 40009 : ${IN_KO.ok ? '' : 'paquet jeté'}`} color={BAD} bad o={bad > 0.6 ? 1 : 0} />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 6 — La redirection de ports                                         */
/* ------------------------------------------------------------------ */
const FWD = { ...newNat(), forwards: [{ outPort: 8080, inIp: '192.168.1.20', inPort: 80 }] }
const IN_NO = inbound(newNat(), '198.51.100.80', 51000, 8080)
const forward: Scene = {
  id: 'forward', title: 'La redirection de ports', duration: dur('forward') + 3, audio: audio('forward'), sync: SYNC.forward, narration: narrationOf('forward'),
  beats: [
    { on: 'personne ne peut', text: 'Sans ligne dans la table, l’extérieur est bloqué' },
    { on: 'hébergez un serveur', text: 'Un serveur chez vous doit pouvoir être joint' },
    { on: 'redirection de ports', text: 'Règle : port 8080 de la box → serveur, port 80' },
    { on: 'avec prudence', text: 'Chaque redirection ouvre une porte' },
  ],
  cues: (at) => [...cue(at, 'personne ne peut', 0.8, 'move', { gain: 0.6 }), ...cue(at, 'personne ne peut', 2.6, 'appear', { pitch: 0, gain: 0.7 }), ...cue(at, 'hébergez un serveur', 0.3, 'appear', { pitch: 2, gain: 0.6 }), ...cue(at, 'redirection de ports', 0.3, 'enter', { gain: 0.7 }), ...cue(at, 'redirection de ports', 2.0, 'done', { gain: 0.8 }), ...cue(at, 'avec prudence', 0.3, 'appear', { pitch: 0, gain: 0.6 })],
  render: ({ progress, at }) => {
    const blocked = fade(progress, at, 'personne ne peut', 0.5, 2.8)
    const srv = fade(progress, at, 'hébergez un serveur', 0, 0.9)
    const rule = fade(progress, at, 'redirection de ports', 0, 0.9)
    const pass = fade(progress, at, 'redirection de ports', 1.2, 3.0)
    const care = fade(progress, at, 'avec prudence', 0, 0.9)
    const V = { x: 90, y: 220 }, X = { x: 430, y: 220 }, A = { x: 830, y: 120 }, S = { x: 830, y: 330 }
    const bu = clamp(blocked)
    const bpos = bu < 0.5 ? { x: mix(V.x, X.x, bu * 2), y: V.y } : { x: X.x, y: X.y }
    const pu = clamp(pass)
    const ppos = pu < 0.5 ? { x: mix(V.x, X.x, pu * 2), y: mix(V.y, X.y, pu * 2) } : { x: mix(X.x, S.x, pu * 2 - 1), y: mix(X.y, S.y, pu * 2 - 1) }
    return (
      <svg {...svgProps} aria-label="Un visiteur extérieur est bloqué par la box ; une redirection de ports l'envoie vers le serveur de la maison">
        <rect x={600} y={60} width={370} height={340} rx={24} fill="rgba(94,234,212,.04)" stroke={PRIV} strokeOpacity=".4" strokeDasharray="5 7" />
        <Caption x={622} y={88} color={PRIV}>VOTRE MAISON</Caption>
        <Wire x1={V.x + 44} y1={V.y} x2={X.x - 44} y2={X.y} color="rgba(255,255,255,.22)" />
        <Wire x1={X.x + 44} y1={X.y} x2={A.x - 40} y2={A.y} color="rgba(255,255,255,.22)" />
        <Wire x1={X.x + 44} y1={X.y} x2={S.x - 40} y2={S.y} color={rule > 0.3 ? OK : 'rgba(255,255,255,.22)'} width={rule > 0.3 ? 2.6 : 2} />
        <Device x={V.x} y={V.y} kind="laptop" label="Visiteur" sub="198.51.100.80" color={PUB} s={0.9} />
        <Device x={X.x} y={X.y} kind="box" label="Box · NAT" sub="203.0.113.7" color={APP} glow={bu > 0.45 && bu < 0.6 ? 0.8 : 0} />
        <Device x={A.x} y={A.y} kind="laptop" label="A" sub="192.168.1.10" s={0.85} />
        <Device x={S.x} y={S.y} kind="server" label="Votre serveur" sub="192.168.1.20 · port 80" color={OK} s={0.9} glow={srv * 0.5 + (pu >= 0.99 ? 0.5 : 0)} />
        {/* envoi bloqué */}
        {bu > 0 && bu < 1 && pass === 0 && <rect x={bpos.x - 13} y={bpos.y - 10} width={26} height={20} rx={6} fill={BAD} fillOpacity={0.3} stroke={BAD} />}
        <g opacity={bu >= 0.99 && pass < 0.05 ? 1 : 0} transform={`translate(${X.x} ${X.y - 66})`}><circle r={14} fill="rgba(255,107,107,.18)" stroke={BAD} /><path d="M-5 -5L5 5M5 -5L-5 5" stroke={BAD} strokeWidth={2.2} strokeLinecap="round" /></g>
        <Chip x={260} y={170} text="→ port 8080 de la box" mono color={PUB} o={blocked > 0 ? 1 : 0} />
        <Chip x={X.x} y={340} text={IN_NO.reason.replace('aucune ligne ne correspond au', 'aucune ligne pour le')} color={BAD} bad o={bu >= 0.99 && pass < 0.05 ? 1 : 0} />
        {/* règle */}
        <g opacity={rule}>
          <rect x={210} y={372} width={430} height={50} rx={14} fill="rgba(196,240,107,.07)" stroke={OK} strokeOpacity=".7" />
          <Caption x={230} y={392} color={OK}>REDIRECTION DE PORTS</Caption>
          <text x={230} y={412} fontSize="14" fill="#fff" fontFamily={MONO}>port 8080 → {FWD.forwards[0].inIp}:{FWD.forwards[0].inPort}</text>
        </g>
        {pu > 0 && pu < 1 && <rect x={ppos.x - 13} y={ppos.y - 10} width={26} height={20} rx={6} fill={OK} fillOpacity={0.4} stroke={OK} />}
        <Chip x={X.x + 10} y={X.y - 76} text="✓ ouvert par la règle" color={OK} o={pu >= 0.5 ? 1 : 0} />
        <Chip x={500} y={36} text="chaque redirection est une porte ouverte : en limiter le nombre" color={BAD} bad o={care} />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 7 — Outils                                                          */
/* ------------------------------------------------------------------ */
const TRACE_LINES = [
  'traceroute to 192.0.2.44, 30 hops max',
  ...TRACE.hops.map((h, i) => ` ${i + 1}  ${h.ingress.padEnd(14)} ${HOP_MS[i].toFixed(1)} ms`),
  ` ${TRACE.hops.length + 1}  ${DST.padEnd(14)} ${HOP_MS[TRACE.hops.length].toFixed(1)} ms`,
]
const ROUTE_OK = ['$ ip route', 'default via 192.168.1.1 dev eth0', '192.168.1.0/24 dev eth0 src 192.168.1.10']
const ROUTE_KO = ['$ ip route', '192.168.1.0/24 dev eth0 src 192.168.1.10', '', '$ ping 8.8.8.8', 'ping: connect: Network is unreachable']
const tools: Scene = {
  id: 'tools', title: 'Voir le chemin', duration: dur('tools') + 3, audio: audio('tools'), sync: SYNC.tools, narration: narrationOf('tools'),
  beats: [
    { on: 'traceroute', text: 'traceroute / tracert : révéler le chemin' },
    { on: 'durée de vie de', text: 'TTL 1, 2, 3… : chaque routeur se dévoile' },
    { on: 'Pour voir la table', text: 'La table de routage de votre machine' },
    { on: 'la route par défaut manque', text: 'Sans route par défaut : on ne sort pas' },
  ],
  cues: (at) => [...cue(at, 'traceroute', 0.5, 'appear', { pitch: 2, gain: 0.5 }), ...TRACE_LINES.slice(1).flatMap((_, i) => cue(at, 'durée de vie de', 0.4 + i * 0.7, 'appear', { pitch: i, gain: 0.4 })), ...cue(at, 'Pour voir la table', 0.4, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'la route par défaut manque', 0.8, 'appear', { pitch: 0, gain: 0.7 })],
  render: ({ progress, at }) => {
    const term = fade(progress, at, 'traceroute', 0, 0.8)
    const tl = TRACE_LINES.map((_, i) => (i === 0 ? fade(progress, at, 'traceroute', 0.8, 0.5) : fade(progress, at, 'durée de vie de', 0.2 + (i - 1) * 0.7, 0.5)))
    const B = fade(progress, at, 'Pour voir la table', 0, 0.8) * (1 - fade(progress, at, 'la route par défaut manque', 0, 0.8))
    const C = fade(progress, at, 'la route par défaut manque', 0, 0.8)
    const A = (1 - fade(progress, at, 'Pour voir la table', 0, 0.8))
    const os = [fade(progress, at, 'on utilise', 0.3, 0.6), fade(progress, at, 'tracert', 0, 0.6)]
    const cmds = [fade(progress, at, 'Pour voir la table', 0.8, 0.6), fade(progress, at, 'Pour voir la table', 1.8, 0.6), fade(progress, at, 'Pour voir la table', 2.8, 0.6)]
    return (
      <svg {...svgProps} aria-label="traceroute révèle le chemin ; ip route affiche la table ; sans route par défaut, la machine ne sort plus">
        <g opacity={term}>
          <rect x={30} y={26} width={580} height={250} rx={16} fill="rgba(10,12,28,.95)" stroke="rgba(255,255,255,.18)" />
          {[0, 1, 2].map((i) => <circle key={i} cx={52 + i * 18} cy={46} r={5} fill={['#ff6b6b', '#ffb84d', '#c4f06b'][i]} opacity={0.8} />)}
          <g opacity={A}>
            {TRACE_LINES.map((l, i) => <text key={i} x={52} y={86 + i * 24} fontSize="13" fill={i === 0 ? '#fff' : PRIV} fontFamily={MONO} opacity={tl[i]} xmlSpace="preserve">{l.replace(/ /g, ' ')}</text>)}
          </g>
          <g opacity={B}>
            {ROUTE_OK.map((l, i) => <text key={i} x={52} y={86 + i * 24} fontSize="13" fill={i === 0 ? '#fff' : i === 1 ? OK : DIM} fontFamily={MONO}>{l}</text>)}
          </g>
          <g opacity={C}>
            {ROUTE_KO.map((l, i) => <text key={i} x={52} y={86 + i * 24} fontSize="13" fill={i === 0 || i === 3 ? '#fff' : i === 4 ? BAD : DIM} fontFamily={MONO}>{l}</text>)}
          </g>
        </g>
        {[{ n: 'macOS · Linux', c: 'traceroute 192.0.2.44' }, { n: 'Windows', c: 'tracert 192.0.2.44' }].map((o, i) => (
          <g key={o.n} opacity={os[i]}>
            <rect x={640} y={26 + i * 76} width={330} height={64} rx={14} fill="rgba(18,20,42,.92)" stroke={APP} strokeOpacity=".5" />
            <text x={658} y={52 + i * 76} fontSize="13.5" fontWeight={600} fill={APP} fontFamily={MONO}>{o.n}</text>
            <text x={658} y={76 + i * 76} fontSize="13" fill="#fff" fontFamily={MONO}>{o.c}</text>
          </g>
        ))}
        <Chip x={805} y={200} text="TTL 1 → 2 → 3 …" mono color={PUB} o={tl[1]} />
        {[{ n: 'Linux', c: 'ip route' }, { n: 'macOS', c: 'netstat -rn' }, { n: 'Windows', c: 'route print' }].map((o, i) => (
          <g key={o.n} opacity={cmds[i]}>
            <rect x={30 + i * 322} y={304} width={300} height={62} rx={14} fill="rgba(18,20,42,.92)" stroke={PRIV} strokeOpacity=".5" />
            <text x={48 + i * 322} y={330} fontSize="13.5" fontWeight={600} fill={PRIV} fontFamily={MONO}>{o.n}</text>
            <text x={48 + i * 322} y={354} fontSize="13" fill="#fff" fontFamily={MONO}>{o.c}</text>
          </g>
        ))}
        <Chip x={500} y={404} text="pas de route par défaut = « je ne sais pas sortir »" bad o={C} />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 8 — À retenir                                                       */
/* ------------------------------------------------------------------ */
const CARDS = [
  { on: 'Un routeur relie', title: 'Routeur', sub: 'une adresse dans chaque réseau', color: APP },
  { on: 'la plus précise', title: 'Route la plus précise', sub: 'sinon la route par défaut', color: PUB },
  { on: 'saut après saut', title: 'Saut après saut', sub: 'le TTL évite les boucles', color: MSG_COLOR },
  { on: 'Le NAT remplace', title: 'NAT + ports', sub: 'privé → public, et retour', color: PRIV },
  { on: 'redirection de ports', title: 'Redirection', sub: 'pour être joint de l’extérieur', color: OK },
]
const verdict: Scene = {
  id: 'verdict', title: 'À retenir', duration: dur('verdict') + 2, audio: audio('verdict'), sync: SYNC.verdict, narration: narrationOf('verdict'),
  beats: [
    { on: 'Récapitulons', text: 'Cinq idées pour sortir de chez soi' },
    { on: 'Le NAT remplace', text: 'Le NAT : une adresse publique pour toute la maison' },
    { on: 'redirection de ports', text: 'Et pour entrer : une redirection' },
  ],
  cues: (at) => CARDS.flatMap((c, i) => cue(at, c.on, 0.15, 'appear', { pitch: i, gain: 0.5 })),
  render: ({ progress, at }) => {
    const top = fade(progress, at, 'Récapitulons', 0, 0.9)
    const c = CARDS.map((k) => fade(progress, at, k.on, 0, 0.6))
    return (
      <svg {...svgProps} aria-label="Récapitulatif : routeur, route précise, sauts et TTL, NAT, redirection de ports">
        <g opacity={top}>
          <Device x={150} y={70} kind="laptop" s={0.65} /><Wire x1={190} y1={70} x2={320} y2={70} color={PRIV} /><Device x={360} y={70} kind="box" s={0.65} color={APP} />
          <Wire x1={400} y1={70} x2={540} y2={70} color={PUB} /><Device x={580} y={70} kind="router" s={0.65} color={APP} /><Wire x1={620} y1={70} x2={760} y2={70} color={PUB} /><Device x={800} y={70} kind="server" s={0.65} color={OK} />
        </g>
        {CARDS.map((k, i) => {
          const x = 40 + (i % 3) * 320, y = 150 + Math.floor(i / 3) * 128
          return (
            <g key={k.title} opacity={c[i]} transform={`translate(0 ${(1 - c[i]) * 8})`}>
              <rect x={x} y={y} width={300} height={108} rx={18} fill={k.color} fillOpacity={0.07} stroke={k.color} strokeOpacity={0.6} strokeWidth={1.6} />
              <text x={x + 22} y={y + 48} fontSize="20" fontWeight={700} fill="#fff" fontFamily={MONO}>{k.title}</text>
              <text x={x + 22} y={y + 76} fontSize="13.5" fill={DIM} fontFamily="Geist, sans-serif">{k.sub}</text>
            </g>
          )
        })}
      </svg>
    )
  },
}

export const scenes: Scene[] = [router, table, hops, natScene, ports, forward, tools, verdict]
