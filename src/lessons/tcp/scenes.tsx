import { Caption, Chip, Device } from '../../components/NetNodes'
import { type Anchors, makeClock } from '../../lib/clock'
import { clamp } from '../../lib/math'
import { estimateSeconds } from '../../lib/narration'
import { BAD, LAYERS, MSG_COLOR, OK } from '../../lib/network'
import { kit, mix } from '../../lib/sceneKit'
import { CONNECTION, tcpTransfer, udpTransfer } from '../../lib/transport'
import type { Scene, SceneAudio } from '../types'
import { AUDIO_URL, type SceneKey, narrationOf } from './narration'
import { FILE_DURATION, SEGMENTS, SYNC } from './sync.generated'
import { Flow, segColor } from './visuals'

/**
 * Huit scènes, UNE idée : le transport choisit entre la garantie (TCP, bleu) et la rapidité (UDP, ambre).
 * Les transferts affichés viennent de src/lib/transport.ts (jamais écrits à la main) ; le temps y est simulé et
 * calé sur la voix par des repères (makeClock). Vert = accusé de réception, rouge = perte, orange = renvoi.
 */
const audio = (k: SceneKey): SceneAudio | undefined => {
  const seg = SEGMENTS[k]
  return seg ? { src: AUDIO_URL, from: seg.from, to: seg.to, fileDuration: FILE_DURATION ?? undefined } : undefined
}
const dur = (k: SceneKey) => estimateSeconds(narrationOf(k)) + 5 // + pauses longues
const { fade, cue } = kit('tcp')

const APP = LAYERS[0].color, TCP = LAYERS[1].color, NET = LAYERS[2].color, UDP = LAYERS[3].color
const DIM = 'rgba(255,255,255,.55)'
const MONO = 'Geist Mono, monospace'
const svgProps = { viewBox: '0 0 1000 440', className: 'h-full w-full', role: 'img' as const }

/* ------------------------------------------------------------------ */
/* 1 — Pourquoi un transport                                           */
/* ------------------------------------------------------------------ */
const FLIGHT = [
  { id: 1, s: 0.0, d: 0.42, kind: 'ok' }, { id: 2, s: 0.1, d: 0.42, kind: 'lost' }, { id: 3, s: 0.2, d: 0.42, kind: 'ok' },
  { id: 3, s: 0.3, d: 0.42, kind: 'dup' }, { id: 5, s: 0.36, d: 0.3, kind: 'ok' }, { id: 4, s: 0.42, d: 0.46, kind: 'ok' },
] as const
const why: Scene = {
  id: 'why', title: 'Pourquoi un transport ?', duration: dur('why') + 3, audio: audio('why'), sync: SYNC.why, narration: narrationOf('why'),
  beats: [
    { on: 'au mieux', text: 'IP : « je fais de mon mieux », aucune promesse' },
    { on: 'perdu dupliqué', text: 'Perte, doublon, désordre : tout peut arriver' },
    { on: 'la couche transport', text: 'La couche transport répare… ou non' },
    { on: 'Le TCP', text: 'TCP = garanties · UDP = rapidité' },
  ],
  cues: (at) => [...cue(at, 'au mieux', 0.6, 'move', { gain: 0.5 }), ...cue(at, 'perdu dupliqué', 0.2, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'perdu dupliqué', 1.0, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'le désordre', 0.2, 'appear', { pitch: 4, gain: 0.5 }), ...cue(at, 'Le TCP', 0.3, 'enter', { gain: 0.7 }), ...cue(at, 'L UDP', 0.3, 'enter', { gain: 0.7 })],
  render: ({ progress, at }) => {
    const fl = fade(progress, at, 'au mieux', 0.4, 5.0)
    const lost = fade(progress, at, 'perdu dupliqué', 0, 0.7), dup = fade(progress, at, 'perdu dupliqué', 0.8, 0.7), mess = fade(progress, at, 'le désordre', 0, 0.7)
    const tr = fade(progress, at, 'la couche transport', 0, 0.9)
    const cT = fade(progress, at, 'Le TCP', 0, 0.9), cU = fade(progress, at, 'L UDP', 0, 0.9)
    const X0 = 150, X1 = 850, Y = 110
    const arrivals: { id: number; at: number; kind: string }[] = []
    FLIGHT.forEach((f) => { if (f.kind !== 'lost') arrivals.push({ id: f.id, at: f.s + f.d, kind: f.kind }) })
    arrivals.sort((a, b) => a.at - b.at)
    return (
      <svg {...svgProps} aria-label="Des paquets IP peuvent être perdus, dupliqués ou arriver dans le désordre ; le transport choisit de réparer (TCP) ou non (UDP)">
        <Device x={70} y={Y} kind="laptop" label="Émetteur" s={0.85} />
        <Device x={930} y={Y} kind="server" label="Destinataire" s={0.85} />
        <line x1={X0} y1={Y} x2={X1} y2={Y} stroke="rgba(255,255,255,.14)" strokeDasharray="3 6" />
        <Caption x={500} y={Y - 52} anchor="middle">LE RÉSEAU IP : AU MIEUX, SANS GARANTIE</Caption>
        {FLIGHT.map((f, i) => {
          const u = (fl - f.s) / f.d
          if (u <= 0 || u >= 1) return null
          const x = mix(X0, X1, u)
          if (f.kind === 'lost' && u > 0.55) return u < 0.85 ? <g key={i} transform={`translate(${mix(X0, X1, 0.55)} ${Y})`} opacity={1 - (u - 0.55) / 0.3}><circle r={13} fill="rgba(255,107,107,.18)" stroke={BAD} /><path d="M-5 -5L5 5M5 -5L-5 5" stroke={BAD} strokeWidth={2.2} strokeLinecap="round" /></g> : null
          const col = f.kind === 'dup' ? UDP : segColor(f.id - 1, 6)
          return <g key={i} transform={`translate(${x} ${Y + (f.kind === 'dup' ? 14 : 0)})`}><rect x={-15} y={-11} width={30} height={22} rx={6} fill={col} fillOpacity={0.3} stroke={col} strokeWidth={1.6} /><text y={4.5} textAnchor="middle" fontSize="12" fontWeight={700} fill="#fff" fontFamily={MONO}>{f.id}</text></g>
        })}
        {/* ce que reçoit le destinataire */}
        <Caption x={560} y={186} o={fl > 0.2 ? 1 : 0}>REÇU, DANS CET ORDRE</Caption>
        {arrivals.map((a, i) => {
          const shown = fl >= a.at
          return shown ? <g key={i} transform={`translate(${560 + i * 56} 212)`}><rect x={-16} y={-13} width={32} height={26} rx={7} fill={a.kind === 'dup' ? UDP : segColor(a.id - 1, 6)} fillOpacity={0.3} stroke={a.kind === 'dup' ? UDP : segColor(a.id - 1, 6)} /><text y={5} textAnchor="middle" fontSize="13" fontWeight={700} fill="#fff" fontFamily={MONO}>{a.id}</text></g> : null
        })}
        <Chip x={240} y={212} text="le 2 n’est jamais arrivé" bad o={lost} />
        <Chip x={240} y={250} text="le 3 est arrivé deux fois" color={UDP} o={dup} />
        <Chip x={240} y={288} text="le 5 est arrivé avant le 4" color={MSG_COLOR} o={mess} />
        {/* TCP / UDP */}
        <g opacity={tr}>
          <Caption x={500} y={322} anchor="middle" color={APP}>LA COUCHE TRANSPORT CHOISIT</Caption>
        </g>
        {[{ x: 40, t: 'TCP', c: TCP, s: 'fiable, ordonné, avec connexion', o: cT }, { x: 520, t: 'UDP', c: UDP, s: 'rapide, léger, sans garantie', o: cU }].map((k) => (
          <g key={k.t} opacity={k.o} transform={`translate(0 ${(1 - k.o) * 8})`}>
            <rect x={k.x} y={338} width={440} height={86} rx={18} fill={k.c} fillOpacity={0.08} stroke={k.c} strokeOpacity={0.7} strokeWidth={1.6} />
            <text x={k.x + 24} y={378} fontSize="26" fontWeight={700} fill="#fff" fontFamily={MONO}>{k.t}</text>
            <text x={k.x + 24} y={406} fontSize="14" fill={DIM} fontFamily="Geist, sans-serif">{k.s}</text>
          </g>
        ))}
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 2 — Ports et sockets                                                */
/* ------------------------------------------------------------------ */
const PORTS = [{ p: 22, app: 'accès à distance' }, { p: 25, app: 'courrier' }, { p: 53, app: 'DNS' }, { p: 80, app: 'web' }, { p: 443, app: 'web sécurisé' }]
const CONNS = [{ c: '192.168.1.10:51234', s: '192.0.2.44:443', col: MSG_COLOR }, { c: '192.168.1.11:49800', s: '192.0.2.44:443', col: TCP }]
const ports: Scene = {
  id: 'ports', title: 'Ports et sockets', duration: dur('ports') + 3, audio: audio('ports'), sync: SYNC.ports, narration: narrationOf('ports'),
  beats: [
    { on: 'plusieurs applications', text: 'Une machine, plusieurs applications' },
    { on: 'Le port désigne', text: 'Le port : le numéro de « guichet » de l’application' },
    { on: 'Par exemple', text: 'Des ports bien connus : 443 web sécurisé, 53 DNS' },
    { on: 'forment une socket', text: 'Adresse IP + port = socket ; connexion = 2 sockets' },
  ],
  cues: (at) => [...cue(at, 'plusieurs applications', 0.3, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'Le port désigne', 0.4, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'Par exemple', 0.8, 'appear', { pitch: 4, gain: 0.6 }), ...cue(at, 'forment une socket', 0.4, 'enter', { gain: 0.7 }), ...cue(at, 'les deux sockets', 0.2, 'done', { gain: 0.7 })],
  render: ({ progress, at }) => {
    const apps = fade(progress, at, 'plusieurs applications', 0, 0.9)
    const pt = fade(progress, at, 'Le port désigne', 0, 1.2)
    const ex = fade(progress, at, 'Par exemple', 0, 0.9)
    const sock = fade(progress, at, 'forment une socket', 0, 0.9)
    const conn = fade(progress, at, 'les deux sockets', 0, 1.0)
    return (
      <svg {...svgProps} aria-label="Un serveur écoute sur plusieurs ports ; deux clients ouvrent chacun une connexion vers le port 443">
        <g opacity={apps}>
          <rect x={30} y={30} width={430} height={270} rx={22} fill="rgba(96,165,250,.05)" stroke={TCP} strokeOpacity=".5" />
          <Device x={90} y={100} kind="server" label="Serveur" sub="192.0.2.44" color={TCP} s={0.85} />
          <Caption x={160} y={60}>UNE ADRESSE IP · PLUSIEURS APPLICATIONS</Caption>
        </g>
        {PORTS.map((p, i) => {
          const y = 80 + i * 42
          const hl = (p.p === 443 || p.p === 53) && ex > 0.3
          return (
            <g key={p.p} opacity={clamp(apps * 3 - i * 0.4)}>
              <rect x={190} y={y} width={250} height={32} rx={9} fill={hl ? OK : '#fff'} fillOpacity={hl ? 0.12 : 0.04} stroke={hl ? OK : 'rgba(255,255,255,.2)'} strokeOpacity={hl ? 0.9 : 1} />
              <text x={206} y={y + 21} fontSize="14" fill={DIM} fontFamily="Geist, sans-serif">{p.app}</text>
              <g opacity={pt}><rect x={366} y={y + 4} width={64} height={24} rx={12} fill={TCP} fillOpacity={0.25} stroke={TCP} /><text x={398} y={y + 21} textAnchor="middle" fontSize="13.5" fontWeight={700} fill="#fff" fontFamily={MONO}>{p.p}</text></g>
            </g>
          )
        })}
        <Chip x={245} y={322} text="port = le numéro de l’application" color={TCP} o={pt * (1 - sock)} />
        {/* clients */}
        {[{ y: 90, ip: '192.168.1.10', port: 51234, k: 'laptop' as const, col: MSG_COLOR }, { y: 230, ip: '192.168.1.11', port: 49800, k: 'phone' as const, col: TCP }].map((c, i) => (
          <g key={c.ip} opacity={conn}>
            <path d={`M${c.y === 90 ? 770 : 770} ${c.y + 20} C 640 ${c.y + 20} 560 ${i === 0 ? 270 : 270} 440 ${i === 0 ? 270 : 270}`} fill="none" stroke={c.col} strokeOpacity=".6" strokeDasharray="4 5" />
            <Device x={850} y={c.y} kind={c.k} label={c.ip} sub={`port ${c.port}`} color={c.col} s={0.85} />
          </g>
        ))}
        {/* sockets et connexions */}
        <g opacity={sock}>
          <Chip x={245} y={362} text="socket serveur : 192.0.2.44:443" mono color={TCP} />
          <Chip x={720} y={330} text="socket client : 192.168.1.10:51234" mono color={MSG_COLOR} />
        </g>
        <g opacity={conn}>
          <rect x={30} y={382} width={940} height={50} rx={14} fill="rgba(18,20,42,.92)" stroke="rgba(255,255,255,.2)" opacity={0} />
          {CONNS.map((c, i) => (
            <text key={i} x={500} y={398 + i * 20} textAnchor="middle" fontSize="13" fill={c.col} fontFamily={MONO}>connexion {i + 1} : {c.c}  ↔  {c.s}</text>
          ))}
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 3 — L'ouverture et la fermeture                                     */
/* ------------------------------------------------------------------ */
const STEP_ON = ['un SYN', 'un SYN ACK', 'Le client confirme', 'les données peuvent circuler', 'les données peuvent circuler', 'les données peuvent circuler', 'un FIN', 'un FIN', 'un FIN', 'un FIN']
const STEP_OFF = [0.2, 0.2, 0.2, 0.8, 1.9, 3.0, 0.4, 1.4, 2.4, 3.4]
const CX = 250, SX = 750, RY = (i: number) => 88 + i * 30
const handshake: Scene = {
  id: 'handshake', title: 'Ouvrir et fermer', duration: dur('handshake') + 4, audio: audio('handshake'), sync: SYNC.handshake, narration: narrationOf('handshake'),
  beats: [
    { on: 'trois messages', text: 'Trois messages pour ouvrir : SYN, SYN-ACK, ACK' },
    { on: 'un SYN', text: 'SYN : « parlons ? » + mon numéro de départ' },
    { on: 'un SYN ACK', text: 'SYN-ACK : « oui » + mon numéro + « j’ai le tien »' },
    { on: 'un FIN', text: 'FIN de chaque côté : fermeture propre' },
  ],
  cues: (at) => [...cue(at, 'un SYN', 0.4, 'move', { gain: 0.6 }), ...cue(at, 'un SYN ACK', 0.4, 'move', { gain: 0.6 }), ...cue(at, 'Le client confirme', 0.4, 'move', { gain: 0.6 }), ...cue(at, 'Le client confirme', 1.8, 'done', { gain: 0.8 }), ...cue(at, 'un FIN', 0.4, 'move', { gain: 0.5 })],
  render: ({ progress, at }) => {
    const life = fade(progress, at, 'trois messages', 0, 0.9)
    const k = CONNECTION.map((_, i) => fade(progress, at, STEP_ON[i], STEP_OFF[i], 0.9))
    const lastIdx = k.reduce((m, v, i) => (v > 0.02 ? i : m), -1)
    const cur = lastIdx >= 0 ? CONNECTION[lastIdx] : null
    const st = (side: 'client' | 'server') => (cur ? cur[side] : side === 'server' ? 'LISTEN' : 'CLOSED')
    return (
      <svg {...svgProps} aria-label="Ouverture d'une connexion TCP en trois messages, échange de données, puis fermeture">
        <g opacity={life}>
          <Device x={CX} y={46} kind="laptop" label="" s={0.5} />
          <Device x={SX} y={46} kind="server" label="" s={0.5} />
          <text x={CX - 52} y={52} textAnchor="end" fontSize="14" fontWeight={600} fill="#fff" fontFamily={MONO}>Client</text>
          <text x={SX + 52} y={52} fontSize="14" fontWeight={600} fill="#fff" fontFamily={MONO}>Serveur</text>
          <line x1={CX} y1={72} x2={CX} y2={RY(9) + 20} stroke="rgba(255,255,255,.25)" strokeWidth={2} />
          <line x1={SX} y1={72} x2={SX} y2={RY(9) + 20} stroke="rgba(255,255,255,.25)" strokeWidth={2} />
          <Chip x={CX - 150} y={RY(0) + 8} text={st('client')} mono color={TCP} anchor="middle" />
          <Chip x={SX + 150} y={RY(0) + 8} text={st('server')} mono color={NET} anchor="middle" />
        </g>
        {CONNECTION.map((s, i) => {
          const y = RY(i), o = k[i]
          const fromX = s.from === 'client' ? CX : SX, toX = s.from === 'client' ? SX : CX
          const x2 = mix(fromX, toX, clamp(o * 1.2))
          const col = s.flags.includes('SYN') ? TCP : s.flags === 'FIN' ? BAD : s.flags === 'ACK' ? OK : MSG_COLOR
          return (
            <g key={i} opacity={o > 0.01 ? 1 : 0}>
              <path d={`M${fromX} ${y - 10} L${x2} ${y + 10}`} stroke={col} strokeWidth={2.4} strokeLinecap="round" markerEnd={o > 0.9 ? 'url(#ah)' : undefined} />
              <text x={(CX + SX) / 2} y={y - 8} textAnchor="middle" fontSize="12.5" fontWeight={600} fill={col} fontFamily={MONO} opacity={clamp(o * 2 - 0.5)}>
                {s.flags}  seq={s.seq}{s.ack ? `  ack=${s.ack}` : ''}{s.len ? `  · ${s.len} octets` : ''}
              </text>
            </g>
          )
        })}
        <defs><marker id="ah" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 z" fill="rgba(255,255,255,.85)" /></marker></defs>
        {cur && <Chip x={500} y={RY(9) + 52} text={cur.text} color={cur.flags === 'FIN' ? BAD : TCP} />}
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 4 — La fiabilité                                                    */
/* ------------------------------------------------------------------ */
const RA = tcpTransfer(4, { window: 4, slowStart: false })
const RB = tcpTransfer(6, { window: 6, slowStart: false, forceLoss: [2] })
const RB_RETX = RB.trips.find((x) => x.attempt > 0)!
const A_ANCH: Anchors = [['numérote', 0], ['À chaque réception', 1.0], ['Si un segment se perd', RA.doneAt]]
const B_ANCH: Anchors = [['Si un segment se perd', 0], ['Après un délai', RB_RETX.sentAt - 0.4], ['remet les segments', RB_RETX.arriveAt], ['mélangés', RB.doneAt]]
const reliable: Scene = {
  id: 'reliable', title: 'La fiabilité', duration: dur('reliable') + 5, audio: audio('reliable'), sync: SYNC.reliable, narration: narrationOf('reliable'),
  beats: [
    { on: 'numérote', text: 'Chaque segment porte un numéro' },
    { on: 'À chaque réception', text: 'ACK n = « j’ai tout reçu jusqu’au n »' },
    { on: 'Si un segment se perd', text: 'Pas d’accusé pour le segment manquant' },
    { on: 'Après un délai', text: 'Délai écoulé : renvoi du segment manquant' },
    { on: 'remet les segments', text: 'Les numéros permettent de tout remettre en ordre' },
  ],
  cues: (at) => [...cue(at, 'numérote', 0.5, 'move', { gain: 0.5 }), ...cue(at, 'À chaque réception', 1.0, 'appear', { pitch: 3, gain: 0.5 }), ...cue(at, 'Si un segment se perd', 1.2, 'appear', { pitch: 0, gain: 0.7 }), ...cue(at, 'Après un délai', 1.4, 'enter', { gain: 0.7 }), ...cue(at, 'remet les segments', 0.8, 'done', { gain: 0.8 })],
  render: ({ progress, at }) => {
    const second = at('Si un segment se perd')
    const phaseB = second != null && progress >= second
    const clockA = makeClock(A_ANCH, at, 0, RA.doneAt), clockB = makeClock(B_ANCH, at, 0, RB.doneAt)
    const tr = phaseB ? RB : RA
    const t = phaseB ? clockB.t(progress) : clockA.t(progress)
    const retx = phaseB && t >= RB_RETX.sentAt - 1e-6 && t < RB_RETX.arriveAt
    const wait = phaseB ? clamp((t - (RB.trips.find((x) => x.seg === 2)!.sentAt)) / 3) : 0
    const miss = phaseB && t > 1.2 && t < RB_RETX.arriveAt
    return (
      <svg {...svgProps} aria-label="Des segments numérotés partent, des accusés reviennent ; un segment perdu est renvoyé après un délai et tout est remis dans l'ordre">
        <Device x={70} y={140} kind="laptop" label="Émetteur" color={TCP} s={0.85} glow={retx ? 0.9 : 0} />
        <Device x={930} y={140} kind="server" label="Destinataire" color={TCP} s={0.85} />
        <Flow trips={tr.trips} acks={tr.acks} t={t} n={phaseB ? 6 : 4} y={120} slotsY={250} counter x0={110} x1={890} slotW={44} />
        <Caption x={110} y={236}>{phaseB ? 'CE QUE LE DESTINATAIRE A REÇU' : 'LE DESTINATAIRE REMPLIT SES CASES'}</Caption>
        <Chip x={500} y={52} text={phaseB ? 'deuxième exemple : le segment 3 se perd' : 'premier exemple : tout se passe bien'} color={phaseB ? BAD : TCP} bad={phaseB} />
        {/* attente de l'accusé */}
        {miss && <g>
          <rect x={150} y={316} width={300} height={10} rx={5} fill="rgba(255,255,255,.08)" />
          <rect x={150} y={316} width={300 * (retx || t >= RB_RETX.sentAt ? 1 : wait)} height={10} rx={5} fill={retx || t >= RB_RETX.sentAt ? '#ffb84d' : BAD} fillOpacity=".8" />
          <text x={150} y={346} fontSize="12.5" fill={DIM} fontFamily="Geist, sans-serif">{t >= RB_RETX.sentAt ? 'délai écoulé : renvoi du segment 3 (en orange)' : 'attente de l’accusé du segment 3…'}</text>
        </g>}
        {phaseB && t >= RB.doneAt - 0.6 && <Chip x={500} y={404} text={`arrivés dans l’ordre ${RB.arrivalOrder.map((s) => s + 1).join(' ')} · remis dans l’ordre 1 2 3 4 5 6`} mono color={OK} />}
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 5 — La fenêtre                                                      */
/* ------------------------------------------------------------------ */
const W_N = 8
const W1 = tcpTransfer(W_N, { window: 1, slowStart: false }), W4 = tcpTransfer(W_N, { window: 4, slowStart: false })
const SS = tcpTransfer(24, { window: 9, slowStart: true, forceLoss: [14] })
const W_ANCH: Anchors = [['Attendre', 0], ['Alors l émetteur', 4], ['Le destinataire peut', W1.doneAt]]
const F_ANCH: Anchors = [['Alors l émetteur', 0], ['Elle glisse', 2.2], ['Le destinataire peut', W4.doneAt]]
const C_ANCH: Anchors = [['démarre petite', 0], ['Si des paquets se perdent', SS.timeouts[0].t], ['il ralentit', SS.doneAt]]
const stateAt = (tr: typeof W1, seg: number, t: number) => {
  const sent = tr.trips.find((x) => x.seg === seg && x.attempt === 0)!.sentAt
  const acked = tr.acks.find((a) => a.ack > seg)!.arriveAt
  return t >= acked ? 'acked' : t >= sent ? 'flight' : 'wait'
}
const windowScene: Scene = {
  id: 'window', title: 'La fenêtre', duration: dur('window') + 5, audio: audio('window'), sync: SYNC.window, narration: narrationOf('window'),
  beats: [
    { on: 'Attendre', text: 'Un accusé après chaque segment : très lent' },
    { on: 'Alors l émetteur', text: 'La fenêtre : plusieurs segments en vol' },
    { on: 'Elle glisse', text: 'Elle glisse à chaque accusé reçu' },
    { on: 'Le destinataire peut', text: 'Contrôle de flux : le destinataire règle la taille' },
    { on: 'démarre petite', text: 'Démarrage lent : on teste le réseau' },
  ],
  cues: (at) => [...cue(at, 'Attendre', 0.6, 'move', { gain: 0.4 }), ...cue(at, 'Alors l émetteur', 0.5, 'enter', { gain: 0.6 }), ...cue(at, 'Le destinataire peut', 0.6, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'démarre petite', 0.5, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'il ralentit', 0.3, 'appear', { pitch: 0, gain: 0.7 })],
  render: ({ progress, at }) => {
    const lanes = 1 - fade(progress, at, 'au début d une connexion', 0, 0.9)
    const chart = fade(progress, at, 'au début d une connexion', 0.3, 0.9)
    const t = makeClock(W_ANCH, at, 0, W1.doneAt).t(progress)
    const tf = makeClock(F_ANCH, at, 0, W4.doneAt).t(progress)
    const tc = makeClock(C_ANCH, at, 0, SS.doneAt).t(progress)
    const flow = fade(progress, at, 'Alors l émetteur', 0, 0.9)
    const shrink = fade(progress, at, 'Le destinataire peut', 0.3, 1.0)
    const L = [{ y: 90, name: 'UN SEGMENT À LA FOIS', tr: W1, o: 1, win: 1 }, { y: 230, name: 'UNE FENÊTRE DE 4 SEGMENTS', tr: W4, o: flow, win: 4 }]
    const SW = 70, SG = 14, SX0 = 130
    const CH = { x: 90, y: 60, w: 800, h: 250 }
    const maxT = SS.doneAt, maxW = 10
    const pts = SS.cwnd.flatMap((c, i) => { const prev = SS.cwnd[i - 1]; return prev ? [[prev.t, prev.w], [c.t, prev.w], [c.t, c.w]] : [[c.t, c.w]] }).concat([[maxT, SS.cwnd[SS.cwnd.length - 1].w]])
    const shown = pts.filter((p) => p[0] <= tc)
    const last = shown[shown.length - 1] ?? [0, 1]
    const px = (v: number) => CH.x + (v / maxT) * CH.w, py = (v: number) => CH.y + CH.h - (v / maxW) * CH.h
    return (
      <svg {...svgProps} aria-label="Fenêtre glissante : plusieurs segments en vol ; démarrage lent puis ralentissement après une perte">
        <g opacity={lanes}>
          {L.map((l, li) => {
            const tl = li === 1 ? tf : t
            const done = tl >= l.tr.doneAt
            const acked = Array.from({ length: W_N }, (_, s) => stateAt(l.tr, s, tl))
            const base = acked.filter((s) => s === 'acked').length
            const w = li === 1 ? mix(4, 2, shrink) : 1
            return (
              <g key={li} opacity={l.o}>
                <Caption x={SX0} y={l.y - 26} color={li ? TCP : DIM}>{l.name}</Caption>
                {Array.from({ length: W_N }, (_, s) => {
                  const st = acked[s]
                  const c = st === 'acked' ? OK : st === 'flight' ? UDP : 'rgba(255,255,255,.35)'
                  return (
                    <g key={s}>
                      <rect x={SX0 + s * (SW + SG)} y={l.y} width={SW} height={44} rx={10} fill={c} fillOpacity={st === 'wait' ? 0.04 : 0.22} stroke={c} strokeWidth={1.6} />
                      <text x={SX0 + s * (SW + SG) + SW / 2} y={l.y + 27} textAnchor="middle" fontSize="15" fontWeight={700} fill="#fff" fontFamily={MONO}>{s + 1}</text>
                      <text x={SX0 + s * (SW + SG) + SW / 2} y={l.y + 62} textAnchor="middle" fontSize="10.5" fill={DIM} fontFamily="Geist, sans-serif">{st === 'acked' ? 'accusé' : st === 'flight' ? 'en vol' : 'en attente'}</text>
                    </g>
                  )
                })}
                {li === 1 && flow > 0.5 && tl < l.tr.doneAt && <rect x={SX0 + base * (SW + SG) - 6} y={l.y - 8} width={w * (SW + SG) - SG + 12} height={60} rx={14} fill="none" stroke={TCP} strokeWidth={2.4} strokeDasharray="6 5" />}
                <text x={SX0 + W_N * (SW + SG) + 10} y={l.y + 27} fontSize="14" fontWeight={700} fill={done ? OK : DIM} fontFamily={MONO}>{done ? `✓ ${l.tr.doneAt.toFixed(1)}` : '…'}</text>
              </g>
            )
          })}
          <Chip x={500} y={34} text="temps d’envoi des 8 segments (unités de temps)" color={DIM} o={flow} />
          <Chip x={660} y={316} text={`fenêtre annoncée par le destinataire : 4 → ${Math.round(mix(4, 2, shrink))}`} mono color={APP} o={shrink} />
        </g>
        {/* graphe de la fenêtre d'envoi */}
        <g opacity={chart}>
          <line x1={CH.x} y1={CH.y + CH.h} x2={CH.x + CH.w} y2={CH.y + CH.h} stroke="rgba(255,255,255,.3)" />
          <line x1={CH.x} y1={CH.y} x2={CH.x} y2={CH.y + CH.h} stroke="rgba(255,255,255,.3)" />
          <Caption x={CH.x} y={CH.y - 14}>TAILLE DE LA FENÊTRE D’ENVOI</Caption>
          <text x={CH.x + CH.w} y={CH.y + CH.h + 22} textAnchor="end" fontSize="12" fill={DIM} fontFamily="Geist, sans-serif">temps →</text>
          {[1, 5, 9].map((v) => <text key={v} x={CH.x - 10} y={py(v) + 4} textAnchor="end" fontSize="11.5" fill={DIM} fontFamily={MONO}>{v}</text>)}
          <polyline fill="none" stroke={TCP} strokeWidth={3} strokeLinejoin="round" points={[...shown, [Math.min(tc, maxT), last[1]]].map((p) => `${px(p[0])},${py(p[1])}`).join(' ')} />
          <circle cx={px(Math.min(tc, maxT))} cy={py(last[1])} r={6} fill={TCP} />
          {tc >= SS.timeouts[0].t && <g>
            <line x1={px(SS.timeouts[0].t)} y1={CH.y} x2={px(SS.timeouts[0].t)} y2={CH.y + CH.h} stroke={BAD} strokeDasharray="4 5" />
            <Chip x={px(SS.timeouts[0].t)} y={CH.y + 14} text="perte détectée : on repart de 1" bad />
          </g>}
          <Chip x={px(2.8)} y={py(2.6) - 30} text="la fenêtre grandit à chaque accusé" color={TCP} o={tc > 3 && tc < SS.timeouts[0].t ? 1 : 0} />
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 6 — L'UDP                                                           */
/* ------------------------------------------------------------------ */
const U = udpTransfer(8, { forceLoss: [6] })
const U_ANCH: Anchors = [['on envoie des messages', 0], ['Si l un se perd', 1.7], ['personne ne les range', U.doneAt]]
const udp: Scene = {
  id: 'udp', title: 'L’UDP', duration: dur('udp') + 3, audio: audio('udp'), sync: SYNC.udp, narration: narrationOf('udp'),
  beats: [
    { on: 'beaucoup plus simple', text: 'En-tête minuscule : 8 octets contre 20 au minimum' },
    { on: 'Pas de connexion', text: 'Pas de connexion, pas de numéros, pas d’accusés' },
    { on: 'Si l un se perd', text: 'Perdu = perdu : personne ne renvoie' },
    { on: 'un appel vidéo', text: 'Parfois, perdre vaut mieux qu’attendre' },
  ],
  cues: (at) => [...cue(at, 'beaucoup plus simple', 0.4, 'appear', { pitch: 3, gain: 0.5 }), ...cue(at, 'on envoie des messages', 0.3, 'move', { gain: 0.6 }), ...cue(at, 'Si l un se perd', 0.8, 'appear', { pitch: 0, gain: 0.7 }), ...cue(at, 'un appel vidéo', 0.4, 'appear', { pitch: 2, gain: 0.5 })],
  render: ({ progress, at }) => {
    const hdr = fade(progress, at, 'beaucoup plus simple', 0, 0.9)
    const none = fade(progress, at, 'Pas de connexion', 0, 0.8)
    const t = makeClock(U_ANCH, at, -1, U.doneAt).t(progress)
    const vid = fade(progress, at, 'un appel vidéo', 0, 0.9)
    const miss = U.lost.length > 0 && t > 1.7
    return (
      <svg {...svgProps} aria-label="L'UDP envoie des datagrammes sans connexion ni accusé ; un datagramme perdu n'est pas renvoyé">
        <g opacity={hdr}>
          <Caption x={90} y={42}>EN-TÊTE (octets)</Caption>
          <rect x={90} y={54} width={8 * 14} height={24} rx={6} fill={UDP} fillOpacity={0.35} stroke={UDP} />
          <text x={90 + 8 * 14 + 12} y={72} fontSize="13" fill="#fff" fontFamily={MONO}>UDP : 8</text>
          <rect x={90} y={88} width={20 * 14} height={24} rx={6} fill={TCP} fillOpacity={0.35} stroke={TCP} />
          <text x={90 + 20 * 14 + 12} y={106} fontSize="13" fill="#fff" fontFamily={MONO}>TCP : 20 au minimum</text>
        </g>
        <Device x={70} y={228} kind="laptop" label="Émetteur" color={UDP} s={0.85} />
        <Device x={930} y={228} kind="server" label="Destinataire" color={UDP} s={0.85} />
        <Flow trips={U.trips} t={t} n={8} y={228} color={() => UDP} slotsY={318} x0={110} x1={890} slotW={46} />
        <Chip x={500} y={150} text="pas de connexion · pas de numéros · pas d’accusés" color={UDP} o={none} />
        {miss && <Chip x={500} y={372} text="le datagramme 7 est perdu : personne ne le renvoie" bad />}
        <Chip x={500} y={408} text="un appel vidéo préfère perdre une image que d’attendre" color={MSG_COLOR} o={vid} />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 7 — Lequel choisir ?                                                */
/* ------------------------------------------------------------------ */
const CRIT = [['Connexion préalable', 'oui', 'non'], ['Livraison garantie', 'oui', 'non'], ['Ordre respecté', 'oui', 'non'], ['Vitesse', 'plus lente', 'rapide'], ['En-tête', '20 octets min.', '8 octets']] as const
const choice: Scene = {
  id: 'choice', title: 'Lequel choisir ?', duration: dur('choice') + 3, audio: audio('choice'), sync: SYNC.choice, narration: narrationOf('choice'),
  beats: [
    { on: 'Alors lequel', text: 'La question : garantie ou rapidité ?' },
    { on: 'chaque octet compte', text: 'Tout doit arriver : TCP' },
    { on: 'la rapidité compte', text: 'Un peu de perte est tolérable : UDP' },
    { on: 'le DNS', text: 'DNS : une question, une réponse, UDP' },
  ],
  cues: (at) => [...cue(at, 'chaque octet compte', 0.3, 'appear', { pitch: 1, gain: 0.6 }), ...cue(at, 'la rapidité compte', 0.3, 'appear', { pitch: 3, gain: 0.6 }), ...cue(at, 'le DNS', 0.4, 'done', { gain: 0.7 })],
  render: ({ progress, at }) => {
    const tbl = fade(progress, at, 'Alors lequel', 0, 1.2)
    const cT = fade(progress, at, 'chaque octet compte', 0, 0.9), cU = fade(progress, at, 'la rapidité compte', 0, 0.9)
    const dns = fade(progress, at, 'le DNS', 0, 0.9)
    const APPS = {
      tcp: [['web', '80 · 443'], ['courrier', '25 · 587'], ['fichiers', '21 · 22']],
      udp: [['voix & vidéo en direct', 'RTP'], ['jeux en ligne', ''], ['DNS', '53']],
    }
    return (
      <svg {...svgProps} aria-label="TCP pour le web, le courrier et les fichiers ; UDP pour la voix, la vidéo en direct, les jeux et le DNS">
        {[{ x: 40, t: 'TCP', c: TCP, o: cT, a: APPS.tcp, s: 'tout doit arriver' }, { x: 520, t: 'UDP', c: UDP, o: cU, a: APPS.udp, s: 'vite, quitte à perdre un peu' }].map((k) => (
          <g key={k.t} opacity={k.o} transform={`translate(0 ${(1 - k.o) * 8})`}>
            <rect x={k.x} y={24} width={440} height={166} rx={18} fill={k.c} fillOpacity={0.07} stroke={k.c} strokeOpacity={0.7} strokeWidth={1.6} />
            <text x={k.x + 24} y={62} fontSize="26" fontWeight={700} fill="#fff" fontFamily={MONO}>{k.t}</text>
            <text x={k.x + 100} y={60} fontSize="13.5" fill={DIM} fontFamily="Geist, sans-serif">{k.s}</text>
            {k.a.map(([a, p], i) => {
              const hl = a === 'DNS' && dns > 0.3
              return (
                <g key={a} transform={`translate(${k.x + 24} ${84 + i * 34})`}>
                  <rect width={392} height={28} rx={14} fill={hl ? OK : '#fff'} fillOpacity={hl ? 0.14 : 0.05} stroke={hl ? OK : k.c} strokeOpacity={hl ? 0.9 : 0.35} />
                  <text x={16} y={19} fontSize="13.5" fill="#fff" fontFamily="Geist, sans-serif">{a}</text>
                  <text x={376} y={19} textAnchor="end" fontSize="12" fill={DIM} fontFamily={MONO}>{p}</text>
                </g>
              )
            })}
          </g>
        ))}
        {/* tableau comparatif */}
        <g opacity={tbl}>
          <rect x={40} y={214} width={920} height={206} rx={16} fill="rgba(18,20,42,.92)" stroke="rgba(255,255,255,.15)" />
          <text x={80} y={242} fontSize="12" letterSpacing="1.8" fill={DIM} fontFamily={MONO}>CRITÈRE</text>
          <text x={560} y={242} textAnchor="middle" fontSize="14" fontWeight={700} fill={TCP} fontFamily={MONO}>TCP</text>
          <text x={800} y={242} textAnchor="middle" fontSize="14" fontWeight={700} fill={UDP} fontFamily={MONO}>UDP</text>
          {CRIT.map(([c, a, b], i) => (
            <g key={c}>
              <line x1={60} y1={254 + i * 33} x2={940} y2={254 + i * 33} stroke="rgba(255,255,255,.08)" />
              <text x={80} y={278 + i * 33} fontSize="14" fill="#fff" fontFamily="Geist, sans-serif">{c}</text>
              <text x={560} y={278 + i * 33} textAnchor="middle" fontSize="14" fill={a === 'oui' ? OK : '#fff'} fontFamily={MONO}>{a}</text>
              <text x={800} y={278 + i * 33} textAnchor="middle" fontSize="14" fill={b === 'non' ? BAD : '#fff'} fontFamily={MONO}>{b}</text>
            </g>
          ))}
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 8 — À retenir                                                       */
/* ------------------------------------------------------------------ */
const CARDS = [
  { on: 'L IP livre', title: 'IP : au mieux', sub: 'le transport décide de la garantie', color: NET },
  { on: 'Le port désigne', title: 'Ports et sockets', sub: 'une connexion = deux sockets', color: APP },
  { on: 'Le TCP ouvre', title: 'TCP', sub: '3 messages, numéros, ACK, renvoi, fenêtre', color: TCP },
  { on: 'L UDP envoie', title: 'UDP', sub: 'sans rien garantir, sans attendre', color: UDP },
  { on: 'À vous de choisir', title: 'Choisir', sub: 'fiabilité ou rapidité', color: OK },
]
const verdict: Scene = {
  id: 'verdict', title: 'À retenir', duration: dur('verdict') + 2, audio: audio('verdict'), sync: SYNC.verdict, narration: narrationOf('verdict'),
  beats: [
    { on: 'Récapitulons', text: 'Cinq idées sur le transport' },
    { on: 'Le TCP ouvre', text: 'TCP : connexion, numéros, accusés, renvoi, fenêtre' },
    { on: 'À vous de choisir', text: 'Garantie ou rapidité : à vous de choisir' },
  ],
  cues: (at) => CARDS.flatMap((c, i) => cue(at, c.on, 0.15, 'appear', { pitch: i, gain: 0.5 })),
  render: ({ progress, at }) => {
    const top = fade(progress, at, 'Récapitulons', 0, 0.9)
    const c = CARDS.map((k) => fade(progress, at, k.on, 0, 0.6))
    return (
      <svg {...svgProps} aria-label="Récapitulatif : IP au mieux, ports et sockets, TCP, UDP, choisir">
        <g opacity={top}>
          <rect x={150} y={24} width={320} height={62} rx={18} fill={TCP} fillOpacity={0.08} stroke={TCP} strokeOpacity=".7" />
          <text x={310} y={63} textAnchor="middle" fontSize="20" fontWeight={700} fill="#fff" fontFamily={MONO}>TCP · la garantie</text>
          <rect x={530} y={24} width={320} height={62} rx={18} fill={UDP} fillOpacity={0.08} stroke={UDP} strokeOpacity=".7" />
          <text x={690} y={63} textAnchor="middle" fontSize="20" fontWeight={700} fill="#fff" fontFamily={MONO}>UDP · la rapidité</text>
        </g>
        {CARDS.map((k, i) => {
          const x = 40 + (i % 3) * 320, y = 130 + Math.floor(i / 3) * 128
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

export const scenes: Scene[] = [why, ports, handshake, reliable, windowScene, udp, choice, verdict]
