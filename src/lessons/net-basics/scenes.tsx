import { Check } from 'lucide-react'
import { Caption, Chip, Device, Envelope, Pkt, Wire } from '../../components/NetNodes'
import { type Anchors, makeClock } from '../../lib/clock'
import { clamp, easeInOut } from '../../lib/math'
import { estimateSeconds } from '../../lib/narration'
import { BAD, LAYERS, MSG_COLOR, OK, simulateTransfer } from '../../lib/network'
import { kit, mix } from '../../lib/sceneKit'
import type { Scene, SceneAudio } from '../types'
import { AUDIO_URL, type SceneKey, narrationOf } from './narration'
import { FILE_DURATION, SEGMENTS, SYNC } from './sync.generated'

/**
 * Huit scènes, UNE histoire : « Bonjour » envoyé d'un ordinateur à un autre. Mêmes couleurs de bout en bout
 * (violet = application, bleu = transport, vert d'eau = réseau, ambre = liaison, rose = le message).
 * Chaque scène est une fonction pure de `progress` ; tout est calé sur des EXPRESSIONS de la narration.
 */
const audio = (k: SceneKey): SceneAudio | undefined => {
  const seg = SEGMENTS[k]
  return seg ? { src: AUDIO_URL, from: seg.from, to: seg.to, fileDuration: FILE_DURATION ?? undefined } : undefined
}
const dur = (k: SceneKey) => estimateSeconds(narrationOf(k)) + 5 // + pauses longues
const { fade, cue } = kit('net-basics')

const APP = LAYERS[0].color, TR = LAYERS[1].color, NET = LAYERS[2].color, LINK = LAYERS[3].color
const DIM = 'rgba(255,255,255,.55)'
const sm = easeInOut
const svgProps = { viewBox: '0 0 1000 440', className: 'h-full w-full', role: 'img' as const }

/* ------------------------------------------------------------------ */
/* 1 — Pourquoi un réseau                                              */
/* ------------------------------------------------------------------ */
const HOME = { x: 410, y: 210 } // centre du réseau domestique (repère de la scène)
const CLUSTERS = Array.from({ length: 11 }, (_, i) => {
  const a = (i / 11) * Math.PI * 2 + 0.3
  const r = i % 2 ? 330 : 190
  return { x: 500 + Math.cos(a) * r * 1.05, y: 220 + Math.sin(a) * r * 0.55, n: 3 + (i % 3) }
})

const why: Scene = {
  id: 'why', title: 'Pourquoi un réseau ?', duration: dur('why'), audio: audio('why'), sync: SYNC.why, narration: narrationOf('why'),
  beats: [
    { on: 'Un ordinateur seul', text: 'Seul, tout reste enfermé dans la machine' },
    { on: 'Un réseau relie', text: 'Un réseau : des machines qui s’échangent des messages' },
    { on: 'Chez vous', text: 'Votre box, votre téléphone, votre ordinateur : déjà un réseau' },
    { on: 'des millions de réseaux', text: 'Internet = des réseaux reliés entre eux' },
  ],
  cues: (at) => [...cue(at, 'ses fichiers', 0.2, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'son imprimante', 0.2, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'sa connexion', 0.2, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'Un réseau relie', 0.6, 'enter', { gain: 0.7 }), ...cue(at, 'des millions de réseaux', 0.4, 'move', { gain: 0.6 })],
  render: ({ progress, at }) => {
    const c1 = fade(progress, at, 'ses fichiers'), c2 = fade(progress, at, 'son imprimante'), c3 = fade(progress, at, 'sa connexion')
    const alone = 1 - fade(progress, at, 'Un réseau relie', 0, 0.6)
    const join = fade(progress, at, 'Un réseau relie', 0.3, 1.2)
    const talk = fade(progress, at, 'Fichiers pages web', 0, 3.0)
    const home = fade(progress, at, 'Chez vous', 0, 0.8)
    const net = fade(progress, at, 'Et Internet', 0, 0.8)
    const zoom = fade(progress, at, 'des millions de réseaux', 0, 2.2)
    const s = mix(1, 0.3, zoom)
    const tx = mix(0, 500 - HOME.x * s, zoom) , ty = mix(0, 220 - HOME.y * s, zoom)
    const L = { x: 300, y: 215 }, T = { x: 520, y: 80 }, P = { x: 520, y: 350 }, B = { x: 520, y: 215 }
    const cloud = { x: 770, y: 215 }
    // petits messages qui circulent entre les machines (fichier, page, vidéo)
    const lap = (talk * 3) % 1
    const msgs = [
      { a: L, b: B, label: 'fichier', col: MSG_COLOR, ph: 0 }, { a: B, b: T, label: 'page', col: APP, ph: 0.33 }, { a: P, b: B, label: 'vidéo', col: NET, ph: 0.66 },
    ]
    return (
      <svg {...svgProps} aria-label="Un ordinateur seul, puis relié à un téléphone, une imprimante et une box ; enfin la maison parmi des millions de réseaux">
        {/* le monde : autres réseaux */}
        <g opacity={zoom}>
          {CLUSTERS.map((c, i) => <Wire key={`l${i}`} x1={500} y1={220} x2={c.x} y2={c.y} o={zoom * 0.5} draw={clamp(zoom * 1.4 - (i % 5) * 0.08)} color="rgba(94,234,212,.35)" width={1.5} />)}
          {CLUSTERS.map((c, i) => {
            const o = clamp(zoom * 1.6 - (i % 6) * 0.12)
            return (
              <g key={i} opacity={o} transform={`translate(${c.x} ${c.y})`}>
                {Array.from({ length: c.n }, (_, k) => {
                  const a = (k / c.n) * Math.PI * 2 + i
                  return <circle key={k} cx={Math.cos(a) * 18} cy={Math.sin(a) * 12} r={4.5} fill="rgba(255,255,255,.7)" />
                })}
                <circle r={7} fill="rgba(18,20,42,.95)" stroke={NET} strokeWidth={1.6} />
              </g>
            )
          })}
        </g>
        {/* la maison (zoomée puis réduite) */}
        <g transform={`translate(${tx} ${ty}) scale(${s})`}>
          <Wire x1={L.x} y1={L.y} x2={B.x} y2={B.y} draw={join} o={join} color="rgba(94,234,212,.55)" />
          <Wire x1={T.x} y1={T.y} x2={B.x} y2={B.y} draw={join} o={join} color="rgba(94,234,212,.55)" />
          <Wire x1={P.x} y1={P.y} x2={B.x} y2={B.y} draw={join} o={join} color="rgba(94,234,212,.55)" />
          <Wire x1={B.x} y1={B.y} x2={cloud.x} y2={cloud.y} draw={net} o={net * (1 - zoom)} color="rgba(94,234,212,.55)" />
          <circle cx={HOME.x} cy={HOME.y} r={190} fill="rgba(139,123,255,.06)" stroke="rgba(139,123,255,.55)" strokeDasharray="6 7" opacity={home} />
          <Device x={L.x} y={L.y} kind="laptop" label="Ordinateur" color="#fff" s={1} glow={alone * 0.3} />
          <Device x={T.x} y={T.y} kind="phone" label="Téléphone" o={join} />
          <Device x={P.x} y={P.y} kind="printer" label="Imprimante" o={join} />
          <Device x={B.x} y={B.y} kind="box" label="Box" color={NET} o={join} />
          <Device x={cloud.x} y={cloud.y} kind="cloud" label="Internet" color={NET} o={net * (1 - zoom)} />
          {msgs.map((m) => {
            const u = (lap + m.ph) % 1
            const o = talk > 0.02 && talk < 0.99 ? Math.sin(Math.PI * u) : 0
            return <Chip key={m.label} x={mix(m.a.x, m.b.x, u)} y={mix(m.a.y, m.b.y, u)} text={m.label} color={m.col} o={clamp(o * 1.4)} />
          })}
        </g>
        {/* machine seule : ce qui reste chez elle */}
        <g opacity={alone}>
          <circle cx={L.x} cy={L.y} r={92} fill="none" stroke="rgba(255,255,255,.28)" strokeDasharray="5 7" />
          <Chip x={L.x} y={L.y - 118} text="ses fichiers" color={MSG_COLOR} o={c1} />
          <Chip x={L.x - 118} y={L.y + 20} text="son imprimante" color={LINK} o={c2} anchor="end" />
          <Chip x={L.x + 118} y={L.y + 20} text="sa connexion" color={NET} o={c3} anchor="start" />
        </g>
        <Caption x={500} y={412} anchor="middle" o={home * (1 - zoom)}>VOTRE RÉSEAU</Caption>
        <Caption x={500} y={412} anchor="middle" o={zoom}>INTERNET : DES MILLIONS DE RÉSEAUX</Caption>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 2 — Client et serveur                                               */
/* ------------------------------------------------------------------ */
const roles: Scene = {
  id: 'roles', title: 'Client et serveur', duration: dur('roles'), audio: audio('roles'), sync: SYNC.roles, narration: narrationOf('roles'),
  beats: [
    { on: 'Le client demande', text: 'Le client prend l’initiative : il envoie une demande' },
    { on: 'Le serveur répond', text: 'Le serveur attend, puis répond' },
    { on: 'Votre navigateur', text: 'Votre navigateur est un client' },
    { on: 'une même machine', text: 'Les deux rôles peuvent cohabiter sur une seule machine' },
  ],
  cues: (at) => [...cue(at, 'Le client demande', 0.5, 'move', { gain: 0.7 }), ...cue(at, 'Le serveur répond', 0.5, 'move', { gain: 0.7 }), ...cue(at, 'Votre navigateur', 0.2, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'Le site que vous visitez', 0.4, 'appear', { pitch: 3, gain: 0.5 }), ...cue(at, 'une même machine', 0.5, 'enter', { gain: 0.7 })],
  render: ({ progress, at }) => {
    const req = fade(progress, at, 'Le client demande', 0.25, 1.5)
    const resp = fade(progress, at, 'Le serveur répond', 0.25, 1.5)
    const wait = fade(progress, at, 'juste une machine', 0, 0.6)
    const brow = fade(progress, at, 'Votre navigateur', 0, 0.7)
    const site = fade(progress, at, 'Le site que vous visitez', 0, 0.7)
    const same = fade(progress, at, 'une même machine', 0, 1.2)
    const reqIn = req > 0 && req < 1, respIn = resp > 0 && resp < 1
    const dots = '.'.repeat(1 + (Math.floor(progress * 90) % 3))
    const top = mix(120, 95, same)
    return (
      <svg {...svgProps} aria-label="Un client envoie une demande à un serveur, qui répond">
        <g opacity={mix(1, 0.4, same)}>
          <Wire x1={215} y1={top} x2={785} y2={top} color="rgba(255,255,255,.2)" />
          <Device x={170} y={top} kind="laptop" label="Client" color={APP} glow={brow * 0.6 + (reqIn ? 0.4 : 0)} />
          <Device x={830} y={top} kind="server" label="Serveur" color={NET} glow={site * 0.6 + (respIn ? 0.4 : 0)} />
          <Chip x={mix(260, 740, sm(req))} y={top - 38} text="Donne-moi la page" color={APP} o={reqIn ? 1 : 0} />
          <g opacity={respIn ? 1 : 0}>
            <g transform={`translate(${mix(740, 260, sm(resp))} ${top + 38})`}>
              <rect x={-52} y={-14} width={104} height={28} rx={14} fill="rgba(18,20,42,.95)" stroke={NET} strokeOpacity=".8" />
              <rect x={-40} y={-7} width={11} height={14} rx={2} fill="none" stroke={NET} strokeWidth={1.5} />
              <text x={-20} y={4.5} fontSize="12.5" fill="#fff" fontFamily="Geist, sans-serif">Voici la page</text>
            </g>
          </g>
          <Chip x={830} y={top + 88} text={`en attente${dots}`} color={NET} o={wait * (reqIn || respIn || resp >= 1 ? 0 : 1)} />
          <Chip x={170} y={top + 88} text="navigateur" color={APP} o={brow} />
          <Chip x={830} y={top + 118} text="site web" color={NET} o={site} />
        </g>
        <g opacity={same}>
          <Wire x1={500} y1={250} x2={500} y2={290} color="rgba(255,255,255,.2)" o={same} />
          <Device x={500} y={300} kind="laptop" label="Votre ordinateur" glow={same * 0.4} />
          <Chip x={330} y={302} text="client · navigateur" color={APP} o={same} anchor="end" />
          <Chip x={670} y={302} text="serveur · partage de fichiers" color={NET} o={same} anchor="start" />
          <Wire x1={338} y1={302} x2={458} y2={302} color={APP} o={same} width={1.6} />
          <Wire x1={542} y1={302} x2={662} y2={302} color={NET} o={same} width={1.6} />
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 3 — Les adresses                                                    */
/* ------------------------------------------------------------------ */
const HOSTS = [
  { x: 200, kind: 'laptop' as const, label: 'Ordinateur', host: '10', mac: '3C:22:FB:A1:09:10' },
  { x: 500, kind: 'phone' as const, label: 'Téléphone', host: '11', mac: '9A:4E:07:C3:55:11' },
  { x: 800, kind: 'printer' as const, label: 'Imprimante', host: '12', mac: '58:D9:1B:70:E2:12' },
]
const address: Scene = {
  id: 'address', title: 'Les adresses', duration: dur('address'), audio: audio('address'), sync: SYNC.address, narration: narrationOf('address'),
  beats: [
    { on: 'une adresse IP', text: 'Une adresse IP identifie une machine sur le réseau' },
    { on: 'deux parties', text: 'Réseau + machine : comme rue + numéro' },
    { on: 'le DNS', text: 'Le DNS traduit un nom en adresse IP' },
    { on: 'l adresse MAC', text: 'L’adresse MAC identifie la carte réseau (voisin direct)' },
  ],
  cues: (at) => [...cue(at, 'une adresse IP', 0.3, 'appear', { pitch: 0, gain: 0.6 }), ...cue(at, 'une adresse IP', 0.7, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'une adresse IP', 1.1, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'On tape un nom', 0.3, 'move', { gain: 0.6 }), ...cue(at, 'le DNS', 1.8, 'done', { gain: 0.6 }), ...cue(at, 'l adresse MAC', 0.3, 'appear', { pitch: 4, gain: 0.5 })],
  render: ({ progress, at }) => {
    const ip = fade(progress, at, 'une adresse IP', 0, 0.9)
    const parts = fade(progress, at, 'deux parties', 0.4, 0.9)
    const name = fade(progress, at, 'On tape un nom', 0, 0.7)
    const ask = fade(progress, at, 'le DNS', 0, 1.0)
    const back = fade(progress, at, 'le DNS', 1.8, 1.0)
    const mac = fade(progress, at, 'l adresse MAC', 0, 0.9)
    const forget = fade(progress, at, 'personne ne retient', 0, 0.6)
    return (
      <svg {...svgProps} aria-label="Trois machines avec leur adresse IP et leur adresse MAC ; le DNS traduit un nom en adresse IP">
        {HOSTS.map((h, i) => {
          const o = clamp(ip * 3 - i)
          return (
            <g key={h.host}>
              <Device x={h.x} y={95} kind={h.kind} label={h.label} glow={i === 0 ? ip * 0.2 : 0} />
              <g opacity={o}>
                <text x={h.x} y={185} textAnchor="middle" fontSize="19" fontWeight={600} fontFamily="Geist Mono, monospace">
                  <tspan fill={NET}>192.168.1.</tspan><tspan fill={MSG_COLOR}>{h.host}</tspan>
                </text>
              </g>
              <g opacity={mac}>
                <text x={h.x} y={242} textAnchor="middle" fontSize="12" fontFamily="Geist Mono, monospace" fill={LINK}>{h.mac}</text>
              </g>
            </g>
          )
        })}
        {/* parties de l'adresse (au-dessus de la première) */}
        <g opacity={parts}>
          <path d="M131 195 v6 h114 v-6" fill="none" stroke={NET} strokeWidth={2} />
          <text x={188} y={217} textAnchor="middle" fontSize="12" fill={NET} fontFamily="Geist, sans-serif">le réseau</text>
          <path d="M248 195 v6 h22 v-6" fill="none" stroke={MSG_COLOR} strokeWidth={2} />
          <text x={262} y={217} textAnchor="middle" fontSize="12" fill={MSG_COLOR} fontFamily="Geist, sans-serif">la machine</text>
        </g>
        <Caption x={500} y={278} anchor="middle" o={ip * (1 - mac)}>ADRESSE IP</Caption>
        <Caption x={500} y={278} anchor="middle" o={mac} color={LINK}>ADRESSE MAC · ADRESSE PHYSIQUE, GRAVÉE PAR LE FABRICANT</Caption>
        {/* DNS */}
        <g opacity={clamp(name * 1.5)}>
          <Chip x={150} y={340} text="exemple.fr" color={APP} mono />
          <Wire x1={225} y1={340} x2={400} y2={340} draw={ask} o={ask} color={APP} />
          <Device x={470} y={340} kind="dns" label="DNS" sub="l’annuaire" color={APP} glow={ask * (1 - back)} />
          <Wire x1={590} y1={340} x2={600 + 170 * back} y2={340} draw={1} o={back} color={NET} />
          <Chip x={790} y={340} text="93.184.216.34" color={NET} mono o={back} />
          <Chip x={500} y={405} text="Personne ne retient ces chiffres" color={DIM} o={forget * (1 - back)} />
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 4 — Les paquets                                                     */
/* ------------------------------------------------------------------ */
const N_PKT = 6
const TRANSFER = simulateTransfer(N_PKT, { forceLoss: [3], timeout: 3.4 })
const SLOT = (k: number) => 598 + k * 56
const ROW_ARRIVE = 270, ROW_ORDER = 345
const RT = [{ x: 480, y: 68 }, { x: 480, y: 206 }] as const
const QUEUE = (id: number, pitch: number) => ({ x: 48 + (id % 3) * pitch, y: 250 + Math.floor(id / 3) * (pitch * 0.76) })
const TILE = (id: number) => `hsl(${325 + id * 5} 82% ${60 + (id % 3) * 4}%)`
const PKT_ANCHORS: Anchors = [['des chemins différents', 0], ['Le destinataire', 3.3], ['se perd', 3.3], ['on le redemande', 4.3], ['Puis le message', 5.3]]

const packets: Scene = {
  id: 'packets', title: 'Les paquets', duration: dur('packets') + 3, audio: audio('packets'), sync: SYNC.packets, narration: narrationOf('packets'),
  beats: [
    { on: 'coupé en petits morceaux', text: 'Le message est coupé en paquets de taille limitée' },
    { on: 'Chaque paquet porte', text: 'Étiquette : expéditeur, destinataire, numéro' },
    { on: 'des chemins différents', text: 'Deux routes, deux durées : le désordre est possible' },
    { on: 'grâce aux numéros', text: 'Les numéros permettent de remettre dans l’ordre' },
    { on: 'se perd', text: 'Un paquet perdu est détecté, puis renvoyé' },
  ],
  cues: (at) => [...cue(at, 'coupé en petits morceaux', 0.6, 'move', { gain: 0.7 }), ...cue(at, 'Chaque paquet porte', 0.5, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'des chemins différents', 0.1, 'enter', { gain: 0.6 }), ...cue(at, 'grâce aux numéros', 0.3, 'move', { gain: 0.6 }), ...cue(at, 'on le redemande', 0.1, 'enter', { gain: 0.7 }), ...cue(at, 'est reconstitué', 0.5, 'done', { gain: 0.8 })],
  render: ({ progress, at }) => {
    const clock = makeClock(PKT_ANCHORS, at, -1, 5.3)
    const t = clock.t(progress)
    const split = fade(progress, at, 'coupé en petits morceaux', 0.3, 1.0)
    const label = fade(progress, at, 'Chaque paquet porte', 0.2, 0.8) * (1 - fade(progress, at, 'des chemins différents', 0, 0.6))
    const sorted = fade(progress, at, 'grâce aux numéros', 0.1, 1.6)
    const done = fade(progress, at, 'Puis le message', 0.2, 1.0)
    const pitch = mix(40, 46, split)
    const rank = (id: number) => TRANSFER.arrivalOrder.indexOf(id)
    const ordered = (id: number) => ({ x: SLOT(id), y: ROW_ORDER })
    const arrive = (id: number) => ({ x: SLOT(rank(id)), y: ROW_ARRIVE })
    const out = []
    for (const trip of TRANSFER.trips) {
      const dur_ = trip.arriveAt - trip.sentAt
      const u = (t - trip.sentAt) / dur_
      const q = QUEUE(trip.id, pitch)
      if (trip.attempt === 0) {
        if (u <= 0) { out.push(<Pkt key={`${trip.id}-0`} x={q.x} y={q.y} n={split > 0.3 ? trip.id + 1 : undefined} color={TILE(trip.id)} w={pitch - 4} h={pitch * 0.76 - 4} />); continue }
      } else if (u <= 0) continue
      const wp = RT[trip.route]
      const end = trip.attempt > 0 ? ordered(trip.id) : arrive(trip.id)
      const start = trip.attempt > 0 ? { x: 150, y: 150 } : q
      const cu = clamp(u)
      const pos = cu < 0.5 ? { x: mix(start.x, wp.x, sm(cu * 2)), y: mix(start.y, wp.y, sm(cu * 2)) } : { x: mix(wp.x, end.x, sm(cu * 2 - 1)), y: mix(wp.y, end.y, sm(cu * 2 - 1)) }
      if (trip.lost) {
        if (u < 0.55) out.push(<Pkt key={`${trip.id}-0`} x={pos.x} y={pos.y} n={trip.id + 1} color={TILE(trip.id)} />)
        else if (u < 0.85) {
          const p = (u - 0.55) / 0.3
          const lp = cu < 0.5 ? { x: mix(q.x, wp.x, sm(0.55 * 2)), y: mix(q.y, wp.y, sm(0.55 * 2)) } : pos
          out.push(<g key={`${trip.id}-x`} opacity={1 - p} transform={`translate(${lp.x} ${lp.y}) scale(${1 + p * 0.6})`}><circle r={16} fill="rgba(255,107,107,.18)" stroke={BAD} /><path d="M-6 -6L6 6M6 -6L-6 6" stroke={BAD} strokeWidth={2.2} strokeLinecap="round" /></g>)
        }
        continue
      }
      // paquet arrivé : il reste dans la rangée d'arrivée, puis glisse vers sa place numérotée
      const fin = trip.attempt > 0 ? end : { x: mix(end.x, ordered(trip.id).x, sorted), y: mix(end.y, ordered(trip.id).y, sorted) }
      const p2 = cu >= 1 ? fin : pos
      const pw = cu >= 1 ? mix(36, 38 - done * 6, 1) : 36
      out.push(<Pkt key={`${trip.id}-${trip.attempt}`} x={p2.x} y={p2.y} n={trip.id + 1} color={TILE(trip.id)} w={pw} />)
    }
    const lostSlotO = sorted * (1 - clamp((t - 5.0) * 3))
    const arrivedAll = t >= 5.2
    return (
      <svg {...svgProps} aria-label="Un message coupé en six paquets numérotés qui prennent deux routes, arrivent dans le désordre, sont remis dans l'ordre ; un paquet perdu est renvoyé">
        <Wire x1={140} y1={140} x2={RT[0].x} y2={RT[0].y} color="rgba(255,255,255,.14)" />
        <Wire x1={RT[0].x} y1={RT[0].y} x2={740} y2={ROW_ARRIVE - 20} color="rgba(255,255,255,.14)" />
        <Wire x1={140} y1={160} x2={RT[1].x} y2={RT[1].y} color="rgba(255,255,255,.14)" />
        <Wire x1={RT[1].x} y1={RT[1].y} x2={740} y2={ROW_ARRIVE - 20} color="rgba(255,255,255,.14)" />
        <Device x={80} y={110} kind="laptop" label="Émetteur" color={APP} />
        <Device x={RT[0].x} y={RT[0].y} kind="router" label="Route rapide" color={NET} s={0.75} o={clamp(t + 1)} />
        <Device x={RT[1].x} y={RT[1].y} kind="router" label="Route lente" color={LINK} s={0.75} o={clamp(t + 1)} />
        <Device x={920} y={110} kind="laptop" label="Destinataire" color={APP} glow={arrivedAll ? done : 0} />
        <Caption x={48} y={222}>MESSAGE</Caption>
        <Caption x={SLOT(0) - 28} y={ROW_ARRIVE - 28} o={clamp(t * 2)}>ARRIVÉE (DANS L’ORDRE D’ARRIVÉE)</Caption>
        <Caption x={SLOT(0) - 28} y={ROW_ORDER - 28} o={sorted}>REMIS DANS L’ORDRE DES NUMÉROS</Caption>
        <g opacity={sorted}>
          {Array.from({ length: N_PKT }, (_, k) => <rect key={k} x={SLOT(k) - 18} y={ROW_ORDER - 14} width={36} height={28} rx={6} fill="none" stroke="rgba(255,255,255,.18)" strokeDasharray="3 4" />)}
        </g>
        <g opacity={lostSlotO}><text x={SLOT(3)} y={ROW_ORDER + 5} textAnchor="middle" fontSize="15" fill={BAD} fontFamily="Geist Mono, monospace">?</text></g>
        {out}
        {/* étiquette d'un paquet */}
        <g opacity={label}>
          <path d={`M${QUEUE(1, 46).x} ${QUEUE(1, 46).y + 16} L${QUEUE(1, 46).x} 312`} stroke={MSG_COLOR} strokeOpacity=".6" />
          <rect x={30} y={312} width={300} height={74} rx={12} fill="rgba(18,20,42,.95)" stroke={MSG_COLOR} strokeOpacity=".7" />
          <text x={46} y={336} fontSize="12" fill={DIM} fontFamily="Geist Mono, monospace">DE   <tspan fill="#fff">192.168.1.10</tspan></text>
          <text x={46} y={356} fontSize="12" fill={DIM} fontFamily="Geist Mono, monospace">À    <tspan fill="#fff">192.168.1.11</tspan></text>
          <text x={46} y={376} fontSize="12" fill={DIM} fontFamily="Geist Mono, monospace">N°   <tspan fill={MSG_COLOR}>2 sur 6</tspan></text>
        </g>
        <Chip x={SLOT(2) + 28} y={ROW_ORDER + 52} text="message reconstitué" color={OK} o={done} />
        <g opacity={done}><Check x={SLOT(2) + 28 - 90} y={ROW_ORDER + 44} size={16} color={OK} /></g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 5 — Les protocoles                                                  */
/* ------------------------------------------------------------------ */
const DIALOG = [
  { text: 'Bonjour, on se connecte ?', from: 0, kind: 'TCP' }, { text: 'Bonjour, c’est bon.', from: 1, kind: 'TCP' },
  { text: 'GET /index.html', from: 0, kind: 'HTTP' }, { text: '200 OK + la page', from: 1, kind: 'HTTP' }, { text: 'Au revoir', from: 0, kind: 'TCP' },
]
const protocol: Scene = {
  id: 'protocol', title: 'Les protocoles', duration: dur('protocol'), audio: audio('protocol'), sync: SYNC.protocol, narration: narrationOf('protocol'),
  beats: [
    { on: 'mêmes règles', text: 'Sans règles communes : on ne se comprend pas' },
    { on: 'le HTTP', text: 'HTTP : demander une page web' },
    { on: 'Le TCP', text: 'TCP : s’assurer que tout arrive' },
    { on: 'le format des messages', text: 'Un protocole = format + ordre + gestion des problèmes' },
  ],
  cues: (at) => [...cue(at, 'mêmes règles', 0.2, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'le HTTP', 0.2, 'appear', { pitch: 2, gain: 0.6 }), ...cue(at, 'Le TCP', 0.2, 'appear', { pitch: 1, gain: 0.6 }), ...cue(at, 'le format des messages', 0.3, 'done', { gain: 0.6 })],
  render: ({ progress, at }) => {
    const noise = 1 - fade(progress, at, 'Ces règles', 0, 0.8)
    const dlg = fade(progress, at, 'Ces règles', 0.4, 1.0)
    const http = fade(progress, at, 'le HTTP', 0, 0.8)
    const tcp = fade(progress, at, 'Le TCP', 0, 0.8)
    const fmt = fade(progress, at, 'le format des messages', 0, 0.6)
    const order = fade(progress, at, 'l ordre des échanges', 0, 0.6)
    const prob = fade(progress, at, 'en cas de problème', 0, 0.6)
    const garble = ['▓▒░ #@%', '?!? ≈≈ ¿', '░▒▓ ¤¤ ?']
    return (
      <svg {...svgProps} aria-label="Deux machines qui ne se comprennent pas, puis qui suivent un protocole commun">
        <Device x={110} y={110} kind="laptop" label="Machine A" />
        <Device x={890} y={110} kind="server" label="Machine B" />
        <g opacity={noise}>
          {garble.map((g, i) => <Chip key={i} x={mix(300, 700, (i % 2 ? 0.7 : 0.3))} y={90 + i * 34} text={g} color={BAD} bad o={1} />)}
          <Chip x={500} y={235} text="Chacun parle à sa façon : incompréhensible" color={DIM} />
        </g>
        <g opacity={dlg}>
          {DIALOG.map((d, i) => {
            const y = 180 + i * 46
            const colorOf = d.kind === 'HTTP' ? (http > 0.01 ? APP : 'rgba(255,255,255,.4)') : tcp > 0.01 ? TR : 'rgba(255,255,255,.4)'
            const lit = d.kind === 'HTTP' ? http : tcp
            const x = d.from === 0 ? 120 : 600
            const w = d.text.length * 7 + 28
            return (
              <g key={i} opacity={clamp(dlg * 5 - i)}>
                <rect x={x} y={y - 16} width={w} height={32} rx={16} fill="rgba(18,20,42,.95)" stroke={colorOf} strokeOpacity={0.5 + lit * 0.5} />
                <text x={x + w / 2} y={y + 4.5} textAnchor="middle" fontSize="13" fill="#fff" fontFamily="Geist Mono, monospace">{d.text}</text>
                <text x={d.from === 0 ? x + w + 12 : x - 12} y={y + 4} textAnchor={d.from === 0 ? 'start' : 'end'} fontSize="11" fontWeight={600} fill={colorOf} opacity={lit} fontFamily="Geist Mono, monospace">{d.kind}</text>
                <path d={d.from === 0 ? `M${x + w + 54} ${y} h40` : `M${x - 54} ${y} h-40`} stroke={colorOf} strokeOpacity={0.35 + lit * 0.4} strokeWidth={1.6} />
              </g>
            )
          })}
        </g>
        <g>
          <Chip x={250} y={412} text="le format des messages" color={APP} o={fmt} />
          <Chip x={500} y={412} text="l’ordre des échanges" color={TR} o={order} />
          <Chip x={760} y={412} text="que faire en cas de problème" color={NET} o={prob} />
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 6 — Les couches                                                     */
/* ------------------------------------------------------------------ */
const ROW = (i: number) => 62 + i * 78
const SX = [150, 850] // centres des deux piles de couches
const LS = 385, RS = 615, CABLE = 392 // couloirs où circule le message (émetteur, destinataire), ordonnée du câble
const layers: Scene = {
  id: 'layers', title: 'Les couches', duration: dur('layers') + 3, audio: audio('layers'), sync: SYNC.layers, narration: narrationOf('layers'),
  beats: [
    { on: 'on empile', text: 'Quatre couches : chacune ne fait que sa tâche' },
    { on: 'chaque couche ajoute', text: 'À l’envoi : une enveloppe de plus à chaque couche' },
    { on: 'À l arrivée', text: 'À l’arrivée : on les retire, dans l’ordre inverse' },
  ],
  cues: (at) => [...cue(at, 'En haut', 0.2, 'appear', { pitch: 0, gain: 0.6 }), ...cue(at, 'Dessous', 0.2, 'appear', { pitch: 1, gain: 0.6 }), ...cue(at, 'Puis le réseau', 0.2, 'appear', { pitch: 2, gain: 0.6 }), ...cue(at, 'Enfin la liaison', 0.2, 'appear', { pitch: 3, gain: 0.6 }), ...cue(at, 'chaque couche ajoute', 0.3, 'move', { gain: 0.6 }), ...cue(at, 'chaque couche retire', 0.3, 'move', { gain: 0.6 })],
  render: ({ progress, at }) => {
    const stacks = fade(progress, at, 'on empile', 0.3, 1.0)
    const lit = [fade(progress, at, 'En haut', 0, 0.6), fade(progress, at, 'Dessous', 0, 0.6), fade(progress, at, 'Puis le réseau', 0, 0.6), fade(progress, at, 'Enfin la liaison', 0, 0.6)]
    const down = fade(progress, at, 'chaque couche ajoute', 0.2, 3.2)
    const cross = fade(progress, at, 'À l arrivée', 0, 1.6)
    const up = fade(progress, at, 'chaque couche retire', 0.3, 3.4)
    // position du message : pile gauche (descente) → câble → pile droite (montée)
    let cx = LS, cy = ROW(0), wraps = 0
    if (up > 0) { cx = RS; cy = mix(ROW(3), ROW(0), up); wraps = 3 - up * 3 }
    else if (cross > 0) {
      wraps = 3
      const d1 = 0.15, d2 = 0.85
      if (cross < d1) { cx = LS; cy = mix(ROW(3), CABLE, cross / d1) }
      else if (cross < d2) { cy = CABLE; cx = mix(LS, RS, (cross - d1) / (d2 - d1)) }
      else { cx = RS; cy = mix(CABLE, ROW(3), (cross - d2) / (1 - d2)) }
    } else { cy = mix(ROW(0), ROW(3), down); wraps = down * 3 }
    const showMsg = fade(progress, at, 'chaque couche ajoute', 0, 0.4)
    const tags = ['HTTP', 'TCP', 'IP', 'MAC'] as const
    return (
      <svg {...svgProps} aria-label="Pile de quatre couches de l'émetteur et du destinataire ; le message reçoit une enveloppe par couche à l'envoi puis les perd à l'arrivée">
        {SX.map((cxs, side) => (
          <g key={side} opacity={stacks}>
            <Caption x={cxs} y={22} anchor="middle">{side === 0 ? 'ÉMETTEUR' : 'DESTINATAIRE'}</Caption>
            {LAYERS.map((l, i) => {
              const near = showMsg > 0 && (side === 0 ? cx < 500 : cx > 500) && cy < ROW(3) + 40 ? clamp(1 - Math.abs(cy - ROW(i)) / 45) : 0
              const g = Math.max(lit[i], near)
              return (
                <g key={l.id}>
                  <rect x={cxs - 118} y={ROW(i) - 30} width={236} height={60} rx={14} fill={l.color} fillOpacity={0.07 + g * 0.16} stroke={l.color} strokeOpacity={0.35 + g * 0.6} strokeWidth={1.6} />
                  <text x={cxs - 102} y={ROW(i) - 4} fontSize="14.5" fontWeight={600} fill="#fff" fontFamily="Geist Mono, monospace">{l.name}</text>
                  <text x={cxs - 102} y={ROW(i) + 16} fontSize="11.5" fill={DIM} fontFamily="Geist, sans-serif" opacity={0.4 + lit[i] * 0.6}>{l.job}</text>
                  <text x={cxs + 104} y={ROW(i) + 5} textAnchor="end" fontSize="15" fontWeight={700} fill={l.color} fontFamily="Geist Mono, monospace" opacity={0.35 + g * 0.65}>{l.proto}</text>
                </g>
              )
            })}
          </g>
        ))}
        <g opacity={stacks}>
          <path d={`M${LS} ${ROW(3) + 30} V${CABLE} H${RS} V${ROW(3) + 30}`} fill="none" stroke="rgba(255,255,255,.25)" strokeWidth={2} strokeDasharray="2 6" strokeLinecap="round" />
          <text x={500} y={CABLE + 22} textAnchor="middle" fontSize="11.5" fill={DIM} fontFamily="Geist, sans-serif">câble ou Wi-Fi</text>
        </g>
        <Envelope cx={cx} cy={cy} wraps={wraps} colors={[MSG_COLOR, TR, NET, LINK]} labels={tags} o={showMsg} />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 7 — Switch, routeur, box                                            */
/* ------------------------------------------------------------------ */
const devices: Scene = {
  id: 'devices', title: 'Switch et routeur', duration: dur('devices') + 3, audio: audio('devices'), sync: SYNC.devices, narration: narrationOf('devices'),
  beats: [
    { on: 'Un switch', text: 'Switch : relie les machines d’un même réseau' },
    { on: 'au bon port', text: 'Il n’envoie qu’au bon port, grâce aux adresses MAC' },
    { on: 'Un routeur', text: 'Routeur : relie des réseaux différents, lit l’adresse IP' },
    { on: 'Votre box', text: 'La box = un switch + un routeur' },
  ],
  cues: (at) => [...cue(at, 'adresses MAC', 0.4, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'adresses MAC', 1.0, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'adresses MAC', 1.6, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'au bon port', 0.3, 'move', { gain: 0.7 }), ...cue(at, 'prochain saut', 0.1, 'done', { gain: 0.7 }), ...cue(at, 'Votre box', 0.5, 'enter', { gain: 0.7 })],
  render: ({ progress, at }) => {
    const g1 = 1 - fade(progress, at, 'Un routeur', -0.2, 0.7)
    const g2 = fade(progress, at, 'Un routeur', -0.2, 0.7) * (1 - fade(progress, at, 'Votre box', -0.2, 0.7))
    const g3 = fade(progress, at, 'Votre box', -0.2, 0.7)
    // --- switch
    const mac = [fade(progress, at, 'adresses MAC', 0.2, 0.5), fade(progress, at, 'adresses MAC', 0.8, 0.5), fade(progress, at, 'adresses MAC', 1.4, 0.5)]
    const send = fade(progress, at, 'au bon port', 0, 2.2)
    const SW = { x: 440, y: 115 }
    const M = [{ x: 150, y: 320, k: 'laptop' as const, n: 'A' }, { x: 440, y: 320, k: 'phone' as const, n: 'B' }, { x: 730, y: 320, k: 'laptop' as const, n: 'C' }]
    const leg1 = clamp(send * 2), leg2 = clamp(send * 2 - 1)
    // --- routeur
    const lan = fade(progress, at, 'Un routeur', 0.3, 0.9)
    const read = fade(progress, at, 'lit l adresse IP', 0, 0.8)
    const hop = fade(progress, at, 'prochain saut', 0, 3.0)
    const path2 = [{ x: 90, y: 320 }, { x: 190, y: 190 }, { x: 500, y: 190 }, { x: 810, y: 190 }, { x: 910, y: 320 }]
    const seg = clamp(hop * 4, 0, 3.999), si = Math.floor(seg), su = seg - si
    const pp = hop > 0 ? { x: mix(path2[si].x, path2[si + 1].x, su), y: mix(path2[si].y, path2[si + 1].y, su) } : path2[0]
    // --- box
    const boxIn = fade(progress, at, 'Votre box', 0.2, 1.0)
    return (
      <svg {...svgProps} aria-label="Un switch qui envoie au bon port, un routeur qui relie deux réseaux, et la box qui fait les deux">
        {/* 1 · switch */}
        <g opacity={g1}>
          {M.map((m, i) => <Wire key={i} x1={SW.x} y1={SW.y + 25} x2={m.x} y2={m.y - 34} color={i === 2 && send > 0 ? NET : 'rgba(255,255,255,.25)'} width={i === 2 && send > 0 ? 3 : 2} />)}
          <Device x={SW.x} y={SW.y} kind="switch" label="Switch" color={NET} glow={send > 0 && send < 1 ? 1 : 0} />
          {M.map((m, i) => <Device key={i} x={m.x} y={m.y} kind={m.k} label={m.n} color={i === 0 && send < 1 ? MSG_COLOR : '#fff'} glow={i === 2 ? clamp(send * 2 - 1.2) : 0} />)}
          <g opacity={mac[0]}>
            <rect x={650} y={70} width={300} height={104} rx={14} fill="rgba(18,20,42,.95)" stroke={LINK} strokeOpacity=".6" />
            <text x={666} y={94} fontSize="10.5" letterSpacing="1.8" fill={LINK} fontFamily="Geist Mono, monospace">TABLE DU SWITCH</text>
            {[['port 1', '3C:22:FB:A1:09:10'], ['port 2', '9A:4E:07:C3:55:11'], ['port 3', '58:D9:1B:70:E2:12']].map(([p, m], i) => (
              <g key={p} opacity={mac[i]}>
                <text x={666} y={118 + i * 21} fontSize="12" fill={DIM} fontFamily="Geist Mono, monospace">{p}</text>
                <text x={730} y={118 + i * 21} fontSize="12" fill="#fff" fontFamily="Geist Mono, monospace">→ {m}</text>
              </g>
            ))}
          </g>
          {send > 0 && send < 1 && <Pkt x={send < 0.5 ? mix(M[0].x, SW.x, sm(leg1)) : mix(SW.x, M[2].x, sm(leg2))} y={send < 0.5 ? mix(M[0].y - 34, SW.y + 25, sm(leg1)) : mix(SW.y + 25, M[2].y - 34, sm(leg2))} color={MSG_COLOR} n="" w={26} h={20} />}
          <Chip x={440} y={228} text="A envoie à C : B ne reçoit rien" color={NET} o={send > 0.3 ? 1 : 0} />
        </g>
        {/* 2 · routeur */}
        <g opacity={g2}>
          <rect x={30} y={105} width={360} height={290} rx={22} fill="rgba(94,234,212,.04)" stroke={NET} strokeOpacity=".4" strokeDasharray="5 7" opacity={lan} />
          <rect x={610} y={105} width={360} height={290} rx={22} fill="rgba(255,184,77,.04)" stroke={LINK} strokeOpacity=".4" strokeDasharray="5 7" opacity={lan} />
          <Caption x={60} y={130} o={lan} color={NET}>RÉSEAU 192.168.1.0</Caption>
          <Caption x={640} y={130} o={lan} color={LINK}>RÉSEAU 10.0.0.0</Caption>
          {path2.slice(0, -1).map((p, i) => <Wire key={i} x1={p.x} y1={p.y} x2={path2[i + 1].x} y2={path2[i + 1].y} color="rgba(255,255,255,.22)" />)}
          <Device x={190} y={190} kind="switch" label="Switch" color={NET} s={0.8} />
          <Device x={810} y={190} kind="switch" label="Switch" color={LINK} s={0.8} />
          <Device x={500} y={190} kind="router" label="Routeur" color={APP} glow={read} />
          <Device x={90} y={330} kind="laptop" label="10" s={0.8} color={hop > 0 ? MSG_COLOR : '#fff'} />
          <Device x={290} y={330} kind="phone" label="11" s={0.8} />
          <Device x={710} y={330} kind="laptop" label="5" s={0.8} />
          <Device x={910} y={330} kind="server" label="6" s={0.8} />
          {hop > 0 && hop < 1 && <Pkt x={pp.x} y={pp.y} color={MSG_COLOR} w={26} h={20} />}
          <Chip x={500} y={276} text="de 192.168.1.10 à 10.0.0.5 : prochain saut → réseau de droite" color={APP} o={read} />
        </g>
        {/* 3 · box */}
        <g opacity={g3}>
          <rect x={270} y={85} width={460} height={230} rx={26} fill="rgba(139,123,255,.06)" stroke={APP} strokeOpacity=".6" strokeWidth={1.6} opacity={boxIn} />
          <Caption x={500} y={112} anchor="middle" o={boxIn} color={APP}>VOTRE BOX</Caption>
          <Wire x1={140} y1={150} x2={354} y2={215} color="rgba(255,255,255,.25)" o={boxIn} />
          <Wire x1={140} y1={290} x2={354} y2={225} color="rgba(255,255,255,.25)" o={boxIn} />
          <Wire x1={415} y1={220} x2={585} y2={220} color="rgba(255,255,255,.35)" o={boxIn} />
          <Wire x1={646} y1={220} x2={860} y2={220} color="rgba(255,255,255,.25)" o={boxIn} />
          <Device x={110} y={150} kind="laptop" label="Ordinateur" s={0.8} />
          <Device x={110} y={290} kind="phone" label="Téléphone" s={0.8} />
          <Device x={380} y={220} kind="switch" label="switch" sub="pour la maison" color={NET} o={boxIn} />
          <Device x={620} y={220} kind="router" label="routeur" sub="vers Internet" color={APP} o={boxIn} />
          <Device x={890} y={220} kind="cloud" label="Internet" color={NET} s={0.9} />
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 8 — Le voyage complet                                               */
/* ------------------------------------------------------------------ */
const NODE = { L: { x: 90, y: 280 }, D: { x: 260, y: 90 }, B: { x: 300, y: 320 }, R1: { x: 520, y: 320 }, R2: { x: 700, y: 210 }, S: { x: 900, y: 280 } }
const verdict: Scene = {
  id: 'verdict', title: 'Le voyage complet', duration: dur('verdict') + 2, audio: audio('verdict'), sync: SYNC.verdict, narration: narrationOf('verdict'),
  beats: [
    { on: 'Vous tapez un nom', text: 'Le DNS donne l’adresse IP' },
    { on: 'coupée en paquets', text: 'Paquets enveloppés, switch, box' },
    { on: 'traverse des routeurs', text: 'Routeurs jusqu’au serveur, puis retour' },
    { on: 'Tout le réseau tient', text: 'Quatre idées à retenir' },
  ],
  cues: (at) => [...cue(at, 'Vous tapez un nom', 0.4, 'move', { gain: 0.6 }), ...cue(at, 'coupée en paquets', 0.2, 'enter', { gain: 0.7 }), ...cue(at, 'traverse des routeurs', 0.2, 'move', { gain: 0.6 }), ...cue(at, 'qui répond', 0.2, 'done', { gain: 0.7 }), ...cue(at, 'des adresses', 0.1, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'des paquets', 0.1, 'appear', { pitch: 1, gain: 0.5 }), ...cue(at, 'des protocoles', 0.1, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'et des couches', 0.1, 'appear', { pitch: 3, gain: 0.5 })],
  render: ({ progress, at }) => {
    const nm = fade(progress, at, 'Vous tapez un nom', 0.2, 0.7)
    const toDns = fade(progress, at, 'Vous tapez un nom', 1.4, 1.0)
    const ip = fade(progress, at, 'donne l adresse IP', 0, 1.0)
    const cut = fade(progress, at, 'coupée en paquets', 0, 0.8)
    const toBox = fade(progress, at, 'enveloppée', 0.3, 1.8)
    const toR1 = fade(progress, at, 'switch et votre box', 0.5, 1.2)
    const toS = fade(progress, at, 'traverse des routeurs', 0.4, 2.6)
    const back = fade(progress, at, 'qui répond', 0, 2.4)
    const pts = [NODE.L, NODE.B, NODE.R1, NODE.R2, NODE.S]
    const legs = [toBox, toR1, clamp(toS * 2), clamp(toS * 2 - 1)]
    const total = legs.reduce((a, b) => a + b, 0)
    const si = Math.min(3, Math.floor(total - 1e-6)), su = clamp(total - si)
    const pos = total <= 0 ? NODE.L : { x: mix(pts[si].x, pts[si + 1].x, su), y: mix(pts[si].y, pts[si + 1].y, su) }
    const bpos = back > 0 ? { x: mix(NODE.S.x, NODE.L.x, back), y: mix(NODE.S.y, NODE.L.y, back) } : null
    const idea = (k: string) => fade(progress, at, k, 0, 0.6)
    const reach = (k: number) => (total >= k ? 1 : 0)
    return (
      <svg {...svgProps} aria-label="Le trajet complet d'une demande : DNS, paquets, switch et box, routeurs, serveur et retour">
        {pts.slice(0, -1).map((p, i) => <Wire key={i} x1={p.x} y1={p.y} x2={pts[i + 1].x} y2={pts[i + 1].y} color="rgba(255,255,255,.2)" />)}
        <Wire x1={NODE.L.x} y1={NODE.L.y - 34} x2={NODE.D.x - 40} y2={NODE.D.y + 10} color="rgba(167,139,250,.35)" dashed />
        <Device x={NODE.L.x} y={NODE.L.y} kind="laptop" label="Votre ordinateur" glow={nm * (1 - cut)} />
        <Device x={NODE.D.x} y={NODE.D.y} kind="dns" label="DNS" color={APP} glow={clamp(toDns * 2) * (1 - ip)} />
        <Device x={NODE.B.x} y={NODE.B.y} kind="box" label="Box" color={NET} glow={reach(1) * (total < 2 ? 1 : 0)} />
        <Device x={NODE.R1.x} y={NODE.R1.y} kind="router" label="Routeur" color={APP} s={0.85} glow={total > 1.9 && total < 3 ? 1 : 0} />
        <Device x={NODE.R2.x} y={NODE.R2.y} kind="router" label="Routeur" color={APP} s={0.85} glow={total > 2.9 && total < 4 ? 1 : 0} />
        <Device x={NODE.S.x} y={NODE.S.y} kind="server" label="Serveur" color={NET} glow={total >= 3.95 && back < 0.95 ? 1 : 0} />
        <Chip x={NODE.L.x + 20} y={NODE.L.y - 80} text="exemple.fr" mono color={APP} o={nm * (1 - toDns)} />
        <Chip x={mix(NODE.L.x + 40, NODE.D.x - 60, sm(toDns))} y={mix(NODE.L.y - 90, NODE.D.y + 8, sm(toDns))} text="exemple.fr ?" mono color={APP} o={toDns > 0 && ip === 0 ? 1 : 0} />
        <Chip x={NODE.D.x + 140} y={NODE.D.y + 4} text="93.184.216.34" mono color={NET} o={ip} />
        {total > 0 && total < 4 && (
          <g>{[0, 1, 2].map((k) => <Pkt key={k} x={pos.x - k * 18 + 18} y={pos.y - 46 - k * 3} n={k + 1} color={MSG_COLOR} w={28} h={22} o={cut} />)}</g>
        )}
        {cut > 0 && total <= 0 && [0, 1, 2].map((k) => <Pkt key={k} x={NODE.L.x + 70 + k * 34} y={NODE.L.y - 46} n={k + 1} color={MSG_COLOR} w={28} h={22} o={cut} />)}
        {bpos && back < 1 && <Pkt x={bpos.x} y={bpos.y - 46} n="✓" color={OK} w={40} h={22} />}
        <g>
          {([['des adresses', 'adresses', APP], ['des paquets', 'paquets', MSG_COLOR], ['des protocoles', 'protocoles', TR], ['et des couches', 'couches', LINK]] as const).map(([k, label, col], i) => (
            <Chip key={k} x={150 + i * 233} y={412} text={label} color={col} o={idea(k)} />
          ))}
        </g>
      </svg>
    )
  },
}

export const scenes: Scene[] = [why, roles, address, packets, protocol, layers, devices, verdict]
