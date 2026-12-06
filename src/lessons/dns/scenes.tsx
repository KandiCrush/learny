import { Caption, Chip, Device, Wire } from '../../components/NetNodes'
import { type Anchors, makeClock } from '../../lib/clock'
import { NODE_LABEL, type Node, ZONE, emptyCache, fmtDuration, resolve } from '../../lib/dns'
import { clamp } from '../../lib/math'
import { estimateSeconds } from '../../lib/narration'
import { BAD, LAYERS, MSG_COLOR, OK } from '../../lib/network'
import { kit, mix } from '../../lib/sceneKit'
import type { Scene, SceneAudio } from '../types'
import { AUDIO_URL, type SceneKey, narrationOf } from './narration'
import { FILE_DURATION, SEGMENTS, SYNC } from './sync.generated'

/**
 * Huit scènes, UNE histoire : « www.exemple.fr » devient « 203.0.113.10 ». Les résolutions affichées viennent du
 * moteur src/lib/dns.ts (jamais écrites à la main). Couleur de chaque acteur, fixe de bout en bout :
 * ordinateur = violet, résolveur = vert d'eau, racine = ambre, extension = rose, serveur du domaine = vert pomme.
 */
const audio = (k: SceneKey): SceneAudio | undefined => {
  const seg = SEGMENTS[k]
  return seg ? { src: AUDIO_URL, from: seg.from, to: seg.to, fileDuration: FILE_DURATION ?? undefined } : undefined
}
const dur = (k: SceneKey) => estimateSeconds(narrationOf(k)) + 5 // + pauses longues
const { fade, cue } = kit('dns')

const APP = LAYERS[0].color, NET = LAYERS[2].color, LINK = LAYERS[3].color
const DIM = 'rgba(255,255,255,.55)'
const MONO = 'Geist Mono, monospace'
const svgProps = { viewBox: '0 0 1000 440', className: 'h-full w-full', role: 'img' as const }
const COLOR: Record<Node, string> = { client: APP, resolver: NET, root: LINK, tld: MSG_COLOR, auth: OK }
const NAME = 'www.exemple.fr'
const IP = '203.0.113.10'
const NEW_IP = '203.0.113.99'

/* ------------------------------------------------------------------ */
/* 1 — Pourquoi un annuaire                                            */
/* ------------------------------------------------------------------ */
const WALL = ['198.51.100.7', '203.0.113.10', '192.0.2.44', '198.51.100.53', '203.0.113.25', '192.0.2.8', '198.51.100.99', '203.0.113.77', '192.0.2.131', '198.51.100.12', '203.0.113.5', '192.0.2.200']
const why: Scene = {
  id: 'why', title: 'Pourquoi un annuaire ?', duration: dur('why') + 2, audio: audio('why'), sync: SYNC.why, narration: narrationOf('why'),
  beats: [
    { on: 'des adresses IP', text: 'Les machines ne comprennent que les adresses IP' },
    { on: 'des noms', text: 'Les humains retiennent des noms' },
    { on: 'Le DNS', text: 'Le DNS : un annuaire nom → adresse IP' },
    { on: 'Sans lui', text: 'Sans annuaire : des chiffres à retenir par cœur' },
    { on: 'seule l entrée', text: 'Le nom ne change pas, seule l’entrée change' },
  ],
  cues: (at) => [...cue(at, 'des adresses IP', 0.3, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'des noms', 0.3, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'Le DNS', 0.3, 'enter', { gain: 0.7 }), ...cue(at, 'on lui donne un nom', 0.6, 'move', { gain: 0.7 }), ...cue(at, 'il rend une adresse', 0.3, 'done', { gain: 0.7 }), ...cue(at, 'seule l entrée', 0.2, 'appear', { pitch: 4, gain: 0.7 })],
  render: ({ progress, at }) => {
    const ip = fade(progress, at, 'des adresses IP', 0, 0.8)
    const nm = fade(progress, at, 'des noms', 0, 0.8)
    const dns = fade(progress, at, 'Le DNS', 0, 0.8)
    const ask = fade(progress, at, 'on lui donne un nom', 0, 1.6)
    const give = fade(progress, at, 'il rend une adresse', 0, 1.4)
    const wall = fade(progress, at, 'Sans lui', 0, 1.2) * (1 - fade(progress, at, 'Et si un site', 0, 0.8))
    const flip = fade(progress, at, 'seule l entrée', 0, 1.0)
    const sw = fade(progress, at, 'Et si un site', 0.3, 1.0)
    const X = { name: 170, dns: 500, ip: 830 }, Y = 130
    return (
      <svg {...svgProps} aria-label="Un nom, un annuaire DNS et une adresse IP ; si le serveur change, seule l'entrée de l'annuaire change">
        <Wire x1={X.name + 80} y1={Y} x2={X.dns - 60} y2={Y} draw={ask} o={dns} color={APP} width={2.5} />
        <Wire x1={X.dns + 60} y1={Y} x2={X.ip - 70} y2={Y} draw={give} o={dns} color={NET} width={2.5} />
        <g opacity={nm}>
          <rect x={X.name - 110} y={Y - 30} width={220} height={60} rx={30} fill="rgba(167,139,250,.12)" stroke={APP} strokeWidth={1.8} />
          <text x={X.name} y={Y + 7} textAnchor="middle" fontSize="19" fontWeight={700} fill="#fff" fontFamily={MONO}>{NAME}</text>
          <text x={X.name} y={Y + 58} textAnchor="middle" fontSize="12.5" fill={APP} fontFamily="Geist, sans-serif">ce que nous retenons</text>
        </g>
        <g opacity={ip}>
          <rect x={X.ip - 100} y={Y - 30} width={200} height={60} rx={30} fill="rgba(94,234,212,.1)" stroke={NET} strokeWidth={1.8} />
          <text x={X.ip} y={Y + 7} textAnchor="middle" fontSize="19" fontWeight={700} fill={sw > 0.5 ? LINK : '#fff'} fontFamily={MONO}>{sw > 0.5 ? NEW_IP : IP}</text>
          <text x={X.ip} y={Y + 58} textAnchor="middle" fontSize="12.5" fill={NET} fontFamily="Geist, sans-serif">ce que les machines utilisent</text>
        </g>
        <Device x={X.dns} y={Y} kind="dns" label="DNS" sub="l’annuaire" color={NET} o={dns} glow={ask * (1 - give) * 0.7} />
        {/* l'entrée de l'annuaire */}
        <g opacity={dns}>
          <rect x={360} y={226} width={280} height={52} rx={14} fill="rgba(18,20,42,.92)" stroke="rgba(255,255,255,.2)" />
          <text x={378} y={248} fontSize="11" letterSpacing="1.8" fill={DIM} fontFamily={MONO}>ENTRÉE DE L’ANNUAIRE</text>
          <text x={378} y={268} fontSize="13.5" fill="#fff" fontFamily={MONO}>{NAME}  →  <tspan fill={sw > 0.5 ? LINK : NET}>{sw > 0.5 ? NEW_IP : IP}</tspan></text>
        </g>
        <Chip x={830} y={226} text="nouveau serveur, nouvelle adresse" color={LINK} o={sw} />
        <Chip x={170} y={226} text="le nom reste identique" color={APP} o={flip} />
        {/* mur de chiffres */}
        <g opacity={wall}>
          {WALL.map((w, i) => <text key={w} x={90 + (i % 4) * 225} y={340 + Math.floor(i / 4) * 34} fontSize="16" fill="rgba(255,255,255,.4)" fontFamily={MONO} opacity={clamp(wall * 4 - i * 0.2)}>{w}</text>)}
          <Chip x={500} y={420} text="des centaines de chiffres à connaître par cœur ?" bad />
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 2 — Lire un nom                                                     */
/* ------------------------------------------------------------------ */
const PARTS = [
  { text: '.', color: LINK, role: 'la racine', who: 'gérée à l’échelle mondiale', on: 'la racine' },
  { text: 'fr', color: MSG_COLOR, role: 'l’extension', who: '.fr : l’AFNIC (autres extensions, autres gestionnaires)', on: 'l extension' },
  { text: 'exemple', color: NET, role: 'le domaine', who: 'choisi par le propriétaire', on: 'Ensuite le nom' },
  { text: 'www', color: APP, role: 'le sous-domaine', who: 'géré par le propriétaire', on: 'un sous domaine' },
]
const names: Scene = {
  id: 'names', title: 'Lire un nom', duration: dur('names') + 3, audio: audio('names'), sync: SYNC.names, narration: narrationOf('names'),
  beats: [
    { on: 'de droite à gauche', text: 'On lit de droite à gauche : du plus général au plus précis' },
    { on: 'la racine', text: 'La racine : le point final, invisible' },
    { on: 'Ensuite le nom', text: 'Le domaine, choisi par le propriétaire' },
    { on: 'Chaque niveau', text: 'Chaque niveau a son gestionnaire : pas d’annuaire unique' },
  ],
  cues: (at) => [...cue(at, 'de droite à gauche', 0.3, 'move', { gain: 0.6 }), ...PARTS.flatMap((p, i) => cue(at, p.on, 0.2, 'appear', { pitch: i, gain: 0.6 })), ...cue(at, 'Chaque niveau', 0.3, 'enter', { gain: 0.6 })],
  render: ({ progress, at }) => {
    const nameIn = fade(progress, at, 'Un nom de domaine', 0, 0.9)
    const arrow = fade(progress, at, 'de droite à gauche', 0, 1.6)
    const lit = PARTS.map((p) => fade(progress, at, p.on, 0, 0.7))
    const mgr = fade(progress, at, 'Chaque niveau', 0, 1.0)
    // « www.exemple.fr. » en mono 46 px : 27,6 px par caractère
    const CWD = 27.6, text = 'www.exemple.fr.', x0 = 500 - (text.length * CWD) / 2
    const seg = [{ s: 0, n: 3, p: 3 }, { s: 3, n: 1, p: -1 }, { s: 4, n: 7, p: 2 }, { s: 11, n: 1, p: -1 }, { s: 12, n: 2, p: 1 }, { s: 14, n: 1, p: 0 }]
    const colorOfChar = (i: number) => { const g = seg.find((q) => i >= q.s && i < q.s + q.n)!; return g.p < 0 ? 'rgba(255,255,255,.5)' : PARTS[g.p].color }
    const centerOf = (p: number) => { const g = seg.find((q) => q.p === p)!; return x0 + (g.s + g.n / 2) * CWD }
    return (
      <svg {...svgProps} aria-label="Le nom www.exemple.fr se lit de droite à gauche : racine, extension, domaine, sous-domaine">
        <g opacity={nameIn}>
          {text.split('').map((c, i) => <text key={i} x={x0 + i * CWD} y={100} fontSize="46" fontWeight={700} fill={colorOfChar(i)} fontFamily={MONO}>{c}</text>)}
        </g>
        <g opacity={arrow}>
          <path d={`M${x0 + text.length * CWD} 128 H${x0}`} stroke="#fff" strokeOpacity=".55" strokeWidth={2} markerEnd="url(#arr)" />
          <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="rgba(255,255,255,.7)" /></marker></defs>
          <text x={500} y={152} textAnchor="middle" fontSize="12.5" fill={DIM} fontFamily="Geist, sans-serif">sens de lecture : du plus général au plus précis</text>
        </g>
        {PARTS.map((p, i) => {
          const x = 40 + i * 240, o = lit[i]
          const cx = i === 0 ? x0 + 14.5 * CWD : centerOf(i)
          return (
            <g key={p.role} opacity={o}>
              <path d={`M${cx} 112 C${cx} 190 ${x + 105} 170 ${x + 105} 214`} fill="none" stroke={p.color} strokeOpacity=".55" strokeDasharray="4 5" />
              <rect x={x} y={214} width={210} height={150} rx={18} fill={p.color} fillOpacity={0.07} stroke={p.color} strokeOpacity={0.7} strokeWidth={1.6} />
              <circle cx={x + 28} cy={244} r={14} fill={p.color} fillOpacity={0.25} stroke={p.color} />
              <text x={x + 28} y={249} textAnchor="middle" fontSize="14" fontWeight={700} fill="#fff" fontFamily={MONO}>{i + 1}</text>
              <text x={x + 52} y={249} fontSize="16" fontWeight={600} fill="#fff" fontFamily={MONO}>{p.role}</text>
              <text x={x + 18} y={286} fontSize="21" fontWeight={700} fill={p.color} fontFamily={MONO}>{i === 0 ? '.' : i === 1 ? '.fr' : i === 2 ? 'exemple.fr' : 'www.exemple.fr'}</text>
              <g opacity={mgr}>
                <text x={x + 18} y={322} fontSize="11" letterSpacing="1.6" fill={DIM} fontFamily={MONO}>GÉRÉ PAR</text>
                <text x={x + 18} y={342} fontSize="12" fill="#fff" fontFamily="Geist, sans-serif">{p.who.length > 34 ? p.who.slice(0, p.who.lastIndexOf(' ', 34)) : p.who}</text>
                {p.who.length > 34 && <text x={x + 18} y={357} fontSize="12" fill="#fff" fontFamily="Geist, sans-serif">{p.who.slice(p.who.lastIndexOf(' ', 34) + 1)}</text>}
              </g>
            </g>
          )
        })}
        <Chip x={500} y={410} text="chaque niveau délègue au suivant : personne ne détient tout l’annuaire" color={APP} o={mgr} />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 3 — Les caches de l'ordinateur                                      */
/* ------------------------------------------------------------------ */
const LAYER_CARDS = [
  { on: 'la mémoire du navigateur', title: 'Mémoire du navigateur', sub: 'les noms visités récemment' },
  { on: 'celle du système', title: 'Mémoire du système', sub: 'partagée par toutes les applications' },
  { on: 'hosts', title: 'Fichier hosts', sub: 'texte modifiable à la main' },
]
const cache: Scene = {
  id: 'cache', title: 'Les caches', duration: dur('cache') + 3, audio: audio('cache'), sync: SYNC.cache, narration: narrationOf('cache'),
  beats: [
    { on: 'regarde', text: 'D’abord : est-ce que je connais déjà la réponse ?' },
    { on: 'la mémoire du navigateur', text: 'Trois endroits, consultés dans l’ordre' },
    { on: 'la réponse est immédiate', text: 'Trouvé : zéro seconde, zéro réseau' },
  ],
  cues: (at) => [...LAYER_CARDS.flatMap((c, i) => cue(at, c.on, 0.3, 'appear', { pitch: i * 2, gain: 0.6 })), ...cue(at, 'la réponse est immédiate', 0.2, 'done', { gain: 0.8 })],
  render: ({ progress, at }) => {
    const ask = fade(progress, at, 'regarde', 0, 0.9)
    const chk = LAYER_CARDS.map((c) => fade(progress, at, c.on, 0, 0.9))
    const hit = fade(progress, at, 'la réponse est immédiate', 0, 0.9)
    const Y = (i: number) => 70 + i * 100
    return (
      <svg {...svgProps} aria-label="L'ordinateur consulte trois caches avant d'interroger le réseau">
        <Device x={110} y={170} kind="laptop" label="Votre ordinateur" color={APP} glow={ask * 0.5} />
        <Chip x={110} y={252} text={`${NAME} ?`} mono color={APP} o={ask} />
        {LAYER_CARDS.map((c, i) => {
          const o = clamp(chk[i] * 1.4)
          const winner = i === 1 && hit > 0
          const cur = chk[i] * (1 - (chk[i + 1] ?? 0))
          return (
            <g key={c.title} opacity={clamp(ask * 3 - i * 0.4)}>
              <Wire x1={160} y1={170} x2={350} y2={Y(i) + 34} color={chk[i] > 0 ? APP : 'rgba(255,255,255,.18)'} width={chk[i] > 0 ? 2.4 : 1.6} />
              <rect x={350} y={Y(i)} width={560} height={68} rx={16} fill={winner ? OK : '#fff'} fillOpacity={winner ? 0.1 : 0.03 + cur * 0.06} stroke={winner ? OK : APP} strokeOpacity={winner ? 0.9 : 0.25 + cur * 0.5} strokeWidth={1.6} />
              <text x={372} y={Y(i) + 28} fontSize="16" fontWeight={600} fill="#fff" fontFamily={MONO}>{c.title}</text>
              <text x={372} y={Y(i) + 50} fontSize="12.5" fill={DIM} fontFamily="Geist, sans-serif">{c.sub}</text>
              <text x={890} y={Y(i) + 40} textAnchor="end" fontSize="14" fontWeight={600} fill={winner ? OK : DIM} fontFamily={MONO} opacity={o}>{winner ? `✓ ${IP}` : '✕ pas ici'}</text>
              {i === 2 && <text x={890} y={Y(i) + 58} textAnchor="end" fontSize="11" fill={DIM} fontFamily={MONO} opacity={chk[2]}>ex. : 127.0.0.1  mon-site.test</text>}
            </g>
          )
        })}
        <g opacity={hit}>
          <Chip x={500} y={392} text="si la réponse est en mémoire : 0 ms, le réseau n’est pas utilisé" color={OK} />
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 4 — La résolution                                                   */
/* ------------------------------------------------------------------ */
const RUN = resolve(ZONE, NAME, 'A', emptyCache(), 0)
const POS: Record<Node, { x: number; y: number }> = { client: { x: 100, y: 150 }, resolver: { x: 390, y: 150 }, root: { x: 800, y: 50 }, tld: { x: 800, y: 150 }, auth: { x: 800, y: 250 } }
const R_ANCH: Anchors = [['un résolveur', 0], ['serveur racine', 1], ['La racine', 2], ['Elle renvoie', 3], ['Ceux ci', 4], ['mais savent', 5], ['Le serveur de', 6], ['détient la réponse', 7], ['Le résolveur la renvoie', 8], ['prochaine fois', 9]]
const resolveScene: Scene = {
  id: 'resolve', title: 'La résolution', duration: dur('resolve') + 3, audio: audio('resolve'), sync: SYNC.resolve, narration: narrationOf('resolve'),
  beats: [
    { on: 'un résolveur', text: 'Le résolveur mène l’enquête à votre place' },
    { on: 'serveur racine', text: 'Étape 1 : la racine, qui oriente vers l’extension' },
    { on: 'Ceux ci', text: 'Étape 2 : l’extension, qui oriente vers le domaine' },
    { on: 'détient la réponse', text: 'Étape 3 : le serveur du domaine connaît l’adresse' },
    { on: 'la garde en mémoire', text: 'Le résolveur garde la réponse pour la prochaine fois' },
  ],
  cues: (at) => [...cue(at, 'un résolveur', 0.3, 'move', { gain: 0.6 }), ...cue(at, 'serveur racine', 0.4, 'move', { gain: 0.6 }), ...cue(at, 'La racine', 0.4, 'move', { gain: 0.6 }), ...cue(at, 'mais savent', 0.1, 'move', { gain: 0.6 }), ...cue(at, 'Le serveur de', 0.1, 'move', { gain: 0.6 }), ...cue(at, 'détient la réponse', 0.4, 'appear', { pitch: 3, gain: 0.7 }), ...cue(at, 'Le résolveur la renvoie', 0.6, 'done', { gain: 0.8 })],
  render: ({ progress, at }) => {
    const t = makeClock(R_ANCH, at, 0, 9).t(progress)
    const steps = RUN.res.steps
    const mem = fade(progress, at, 'la garde en mémoire', 0, 0.9)
    const pos = (n: Node) => POS[n]
    const callouts: [number, Node, string][] = [[3, 'root', '.fr → serveurs du .fr'], [5, 'tld', 'exemple.fr → ns1.exemple.fr'], [7, 'auth', `A ${IP}`], [8, 'client', IP]]
    return (
      <svg {...svgProps} aria-label="Résolution de www.exemple.fr : ordinateur, résolveur, racine, extension, serveur du domaine, et retour">
        {(['root', 'tld', 'auth'] as Node[]).map((n) => <Wire key={n} x1={pos('resolver').x + 40} y1={pos('resolver').y} x2={pos(n).x - 40} y2={pos(n).y} color="rgba(255,255,255,.18)" />)}
        <Wire x1={pos('client').x + 40} y1={pos('client').y} x2={pos('resolver').x - 40} y2={pos('resolver').y} color="rgba(255,255,255,.18)" />
        {(Object.keys(POS) as Node[]).map((n) => {
          const active = steps.some((s, k) => (s.from === n || s.to === n) && t >= k && t < k + 1)
          const kind = n === 'client' ? 'laptop' : n === 'resolver' ? 'box' : 'server'
          return <Device key={n} x={pos(n).x} y={pos(n).y} kind={kind} label={NODE_LABEL[n]} color={COLOR[n]} glow={active ? 0.9 : 0} s={n === 'resolver' ? 1.05 : 0.95} />
        })}
        {callouts.map(([k, n, text]) => {
          const o = clamp((t - k + 0.2) * 2)
          const p = pos(n)
          return n === 'client'
            ? <Chip key={k} x={p.x + 20} y={p.y + 108} text={text} mono color={COLOR[n]} o={o} />
            : <Chip key={k} x={p.x - 52} y={p.y + 4} text={text} mono color={COLOR[n]} o={o} anchor="end" />
        })}
        {/* message en route */}
        {steps.map((s, k) => {
          const u = clamp(t - k)
          if (u <= 0 || u >= 1) return null
          const a = pos(s.from), b = pos(s.to)
          const col = s.kind === 'query' ? '#ffffff' : s.kind === 'referral' ? LINK : OK
          return <g key={k} transform={`translate(${mix(a.x, b.x, u)} ${mix(a.y, b.y, u)})`}><circle r={13} fill="rgba(18,20,42,.95)" stroke={col} strokeWidth={2} /><text y={4.5} textAnchor="middle" fontSize="13" fontWeight={700} fill={col} fontFamily={MONO}>{s.kind === 'query' ? '?' : s.kind === 'referral' ? '→' : '✓'}</text></g>
        })}
        <Chip x={390} y={82} text="mémoire du résolveur : exemple.fr → 203.0.113.10" mono color={NET} o={mem} />
        {/* journal */}
        <g>
          <Caption x={40} y={330}>JOURNAL</Caption>
          {steps.map((s, k) => {
            const col = k < 4 ? 0 : 1, row = k % 4
            return (
              <text key={k} x={40 + col * 480} y={354 + row * 20} fontSize="11.5" fill={s.kind === 'query' ? '#fff' : s.kind === 'referral' ? LINK : OK} fontFamily={MONO} opacity={clamp((t - k) * 3)}>
                {k + 1}. {s.from === 'client' ? 'ordinateur' : s.from === 'resolver' ? 'résolveur' : s.from === 'root' ? 'racine' : s.from === 'tld' ? '.fr' : 'domaine'} → {s.to === 'client' ? 'ordinateur' : s.to === 'resolver' ? 'résolveur' : s.to === 'root' ? 'racine' : s.to === 'tld' ? '.fr' : 'domaine'} : {s.text.length > 40 ? `${s.text.slice(0, 38)}…` : s.text}
              </text>
            )
          })}
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 5 — Les enregistrements                                             */
/* ------------------------------------------------------------------ */
const REC_ROWS = [
  { rec: ZONE[0], on: 'L enregistrement A', role: 'un nom → une adresse IPv4', color: NET },
  { rec: ZONE[1], on: 'Le AAAA', role: 'un nom → une adresse IPv6, plus longue', color: '#5eead4' },
  { rec: ZONE[4], on: 'Le CNAME', role: 'un nom est un alias d’un autre nom', color: APP },
  { rec: ZONE[2], on: 'Le MX', role: 'qui reçoit les courriers (le 10 : la priorité)', color: LINK },
  { rec: ZONE[3], on: 'le TXT', role: 'du texte libre : propriété, anti-usurpation', color: MSG_COLOR },
]
const records: Scene = {
  id: 'records', title: 'Les enregistrements', duration: dur('records') + 3, audio: audio('records'), sync: SYNC.records, narration: narrationOf('records'),
  beats: [
    { on: 'plusieurs sortes', text: 'Un nom, plusieurs types d’informations' },
    { on: 'L enregistrement A', text: 'A : adresse IPv4' },
    { on: 'Le CNAME', text: 'CNAME : alias' },
    { on: 'Le MX', text: 'MX : serveur de courrier' },
  ],
  cues: (at) => REC_ROWS.flatMap((r, i) => cue(at, r.on, 0.2, 'appear', { pitch: i, gain: 0.6 })),
  render: ({ progress, at }) => {
    const head = fade(progress, at, 'plusieurs sortes', 0, 0.8)
    const rows = REC_ROWS.map((r) => fade(progress, at, r.on, 0, 0.7))
    return (
      <svg {...svgProps} aria-label="Types d'enregistrements DNS : A, AAAA, CNAME, MX, TXT">
        <g opacity={head}>
          <Caption x={60} y={44}>TYPE</Caption><Caption x={190} y={44}>NOM</Caption><Caption x={450} y={44}>VALEUR</Caption><Caption x={870} y={44} anchor="end">DURÉE DE VIE</Caption>
        </g>
        {REC_ROWS.map((r, i) => {
          const y = 62 + i * 72, o = rows[i], cur = o * (1 - (rows[i + 1] ?? 0))
          return (
            <g key={r.rec.type} opacity={o} transform={`translate(0 ${(1 - o) * 8})`}>
              <rect x={40} y={y} width={920} height={62} rx={14} fill={r.color} fillOpacity={0.05 + cur * 0.09} stroke={r.color} strokeOpacity={0.3 + cur * 0.5} strokeWidth={1.5} />
              <rect x={58} y={y + 14} width={76} height={34} rx={17} fill={r.color} fillOpacity={0.22} stroke={r.color} />
              <text x={96} y={y + 36} textAnchor="middle" fontSize="15" fontWeight={700} fill="#fff" fontFamily={MONO}>{r.rec.type}</text>
              <text x={190} y={y + 28} fontSize="15" fill="#fff" fontFamily={MONO}>{r.rec.name}</text>
              <text x={450} y={y + 28} fontSize="15" fontWeight={600} fill={r.color} fontFamily={MONO}>{r.rec.value}</text>
              <text x={870} y={y + 28} textAnchor="end" fontSize="13" fill={DIM} fontFamily={MONO}>{fmtDuration(r.rec.ttl)}</text>
              <text x={190} y={y + 49} fontSize="12.5" fill={DIM} fontFamily="Geist, sans-serif">{r.role}</text>
            </g>
          )
        })}
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 6 — Durée de vie et propagation                                     */
/* ------------------------------------------------------------------ */
const T1 = resolve(ZONE, 'exemple.fr', 'A', emptyCache(), 0)
const T2 = resolve(ZONE, 'exemple.fr', 'A', T1.cache, 10)
const TTL = T1.res.answer[0].ttl
const ttl: Scene = {
  id: 'ttl', title: 'Durée de vie', duration: dur('ttl') + 3, audio: audio('ttl'), sync: SYNC.ttl, narration: narrationOf('ttl'),
  beats: [
    { on: 'durée de vie', text: 'Chaque réponse porte une date de péremption' },
    { on: 'La deuxième visite', text: 'Deuxième visite : la réponse vient du cache' },
    { on: 'Mais si l adresse', text: 'Changement d’adresse : les caches gardent l’ancienne un moment' },
    { on: 'la propagation', text: 'Propagation : au plus la durée de vie' },
  ],
  cues: (at) => [...cue(at, 'durée de vie', 0.3, 'appear', { pitch: 2, gain: 0.6 }), ...cue(at, 'La deuxième visite', 0.3, 'done', { gain: 0.8 }), ...cue(at, 'Mais si l adresse', 0.6, 'appear', { pitch: 4, gain: 0.7 }), ...cue(at, 'jusqu à la fin', 2.2, 'done', { gain: 0.6 })],
  render: ({ progress, at }) => {
    const bar = fade(progress, at, 'durée de vie', 0, 0.9)
    const keep = fade(progress, at, 'en cache', 0, 0.8)
    const v1 = fade(progress, at, 'durée de vie', 0.3, 0.8), v2 = fade(progress, at, 'La deuxième visite', 0, 0.9)
    const change = fade(progress, at, 'Mais si l adresse', 0, 0.9)
    const drain = fade(progress, at, 'jusqu à la fin', 0, 2.8)
    const expired = drain > 0.97
    const left = 1 - drain * (change > 0 ? 1 : 0)
    const BX = 100, BW = 800
    return (
      <svg {...svgProps} aria-label="Une réponse DNS gardée en cache pendant sa durée de vie ; un changement d'adresse se propage progressivement">
        <g opacity={v1}>
          <rect x={40} y={30} width={440} height={70} rx={16} fill="rgba(18,20,42,.92)" stroke={LINK} strokeOpacity=".6" />
          <text x={60} y={58} fontSize="14" fontWeight={600} fill={LINK} fontFamily={MONO}>1re visite</text>
          <text x={60} y={82} fontSize="13" fill="#fff" fontFamily="Geist, sans-serif">{T1.res.steps.length} échanges · {T1.res.ms} ms</text>
        </g>
        <g opacity={v2}>
          <rect x={520} y={30} width={440} height={70} rx={16} fill="rgba(196,240,107,.07)" stroke={OK} strokeOpacity=".7" />
          <text x={540} y={58} fontSize="14" fontWeight={600} fill={OK} fontFamily={MONO}>2e visite</text>
          <text x={540} y={82} fontSize="13" fill="#fff" fontFamily="Geist, sans-serif">depuis le cache de l’ordinateur · {T2.res.ms} ms</text>
        </g>
        {/* barre de durée de vie */}
        <g opacity={bar}>
          <Caption x={BX} y={152}>DURÉE DE VIE RESTANTE · {fmtDuration(TTL)}</Caption>
          <rect x={BX} y={166} width={BW} height={30} rx={15} fill="rgba(255,255,255,.07)" />
          <rect x={BX} y={166} width={Math.max(0, BW * left)} height={30} rx={15} fill={left > 0.02 ? NET : 'transparent'} fillOpacity={0.7} />
          <text x={BX + BW / 2} y={187} textAnchor="middle" fontSize="13" fill="#fff" fontFamily={MONO} opacity={keep}>{left > 0.02 ? 'en cache : la question n’est pas reposée' : 'expirée : il faut redemander'}</text>
        </g>
        {/* ancienne / nouvelle adresse */}
        <g opacity={change}>
          <rect x={60} y={238} width={420} height={90} rx={16} fill="rgba(18,20,42,.92)" stroke={LINK} strokeOpacity=".7" />
          <Caption x={80} y={262} color={LINK}>SERVEUR DU DOMAINE</Caption>
          <text x={80} y={298} fontSize="18" fontWeight={700} fill="#fff" fontFamily={MONO}>exemple.fr → <tspan fill={LINK}>{NEW_IP}</tspan></text>
          <text x={80} y={318} fontSize="12" fill={DIM} fontFamily="Geist, sans-serif">nouvelle adresse, déjà à jour</text>
          <rect x={520} y={238} width={420} height={90} rx={16} fill="rgba(18,20,42,.92)" stroke={expired ? OK : NET} strokeOpacity=".7" />
          <Caption x={540} y={262} color={expired ? OK : NET}>CACHE DE VOTRE RÉSOLVEUR</Caption>
          <text x={540} y={298} fontSize="18" fontWeight={700} fill="#fff" fontFamily={MONO}>exemple.fr → <tspan fill={expired ? OK : DIM} textDecoration={expired ? undefined : 'line-through'}>{expired ? NEW_IP : IP}</tspan></text>
          <text x={540} y={318} fontSize="12" fill={DIM} fontFamily="Geist, sans-serif">{expired ? 'mis à jour à l’expiration' : 'ancienne adresse, tant que la durée n’est pas écoulée'}</text>
        </g>
        <Chip x={500} y={392} text="« propagation » = le temps que tous les caches expirent" color={APP} o={fade(progress, at, 'la propagation', 0, 0.8)} />
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 7 — Outils et pannes                                                */
/* ------------------------------------------------------------------ */
const A1 = T1.res.answer[0]
const tools: Scene = {
  id: 'tools', title: 'Outils et pannes', duration: dur('tools') + 3, audio: audio('tools'), sync: SYNC.tools, narration: narrationOf('tools'),
  beats: [
    { on: 'des commandes', text: 'Interroger le DNS à la main' },
    { on: 'Sur macOS', text: 'dig ou host (macOS, Linux) · nslookup (Windows)' },
    { on: 'un signe ne trompe pas', text: 'Adresse IP OK + nom KO = problème de DNS' },
    { on: 'changer de résolveur', text: 'Essayer un autre résolveur' },
  ],
  cues: (at) => [...cue(at, 'des commandes', 0.4, 'appear', { pitch: 2, gain: 0.5 }), ...cue(at, 'Sur macOS', 0.3, 'appear', { pitch: 0, gain: 0.5 }), ...cue(at, 'un signe ne trompe pas', 0.3, 'appear', { pitch: 1, gain: 0.6 }), ...cue(at, 'mais le ping vers un nom', 0.5, 'appear', { pitch: 0, gain: 0.6 }), ...cue(at, 'changer de résolveur', 0.3, 'done', { gain: 0.7 })],
  render: ({ progress, at }) => {
    const term = fade(progress, at, 'des commandes', 0, 0.8)
    const out = fade(progress, at, 'des commandes', 0.8, 1.6)
    const os = [fade(progress, at, 'Sur macOS', 0, 0.6), fade(progress, at, 'Sur macOS', 0.5, 0.6), fade(progress, at, 'Sur Windows', 0, 0.6)]
    const diag = fade(progress, at, 'un signe ne trompe pas', 0, 0.8)
    const ok = fade(progress, at, 'le ping vers une adresse', 0.5, 0.6)
    const ko = fade(progress, at, 'mais le ping vers un nom', 0, 0.6)
    const swap = fade(progress, at, 'changer de résolveur', 0, 1.0)
    const lines = ['$ dig exemple.fr', '', ';; ANSWER SECTION:', `exemple.fr.   ${A1.ttl}   IN   A   ${A1.value}`, '', `;; Query time: ${T1.res.ms} msec`, ';; SERVER: 192.168.1.1#53']
    return (
      <svg {...svgProps} aria-label="Commandes dig, host et nslookup ; ping vers une adresse qui marche et vers un nom qui échoue ; changement de résolveur">
        <g opacity={term}>
          <rect x={30} y={26} width={520} height={206} rx={16} fill="rgba(10,12,28,.95)" stroke="rgba(255,255,255,.18)" />
          {[0, 1, 2].map((i) => <circle key={i} cx={52 + i * 18} cy={46} r={5} fill={['#ff6b6b', '#ffb84d', '#c4f06b'][i]} opacity={0.8} />)}
          {lines.map((l, i) => <text key={i} x={52} y={84 + i * 20} fontSize="13" fill={i === 0 ? '#fff' : l.startsWith(';;') ? DIM : NET} fontFamily={MONO} opacity={i === 0 ? 1 : out}>{l}</text>)}
        </g>
        {[{ n: 'macOS', c: 'dig exemple.fr   ·   host exemple.fr' }, { n: 'Linux', c: 'dig exemple.fr   ·   host exemple.fr' }, { n: 'Windows', c: 'nslookup exemple.fr' }].map((o, i) => (
          <g key={o.n} opacity={os[i]}>
            <rect x={580} y={26 + i * 72} width={390} height={62} rx={14} fill="rgba(18,20,42,.92)" stroke={APP} strokeOpacity=".5" />
            <text x={598} y={52 + i * 72} fontSize="13.5" fontWeight={600} fill={APP} fontFamily={MONO}>{o.n}</text>
            <text x={598} y={74 + i * 72} fontSize="12.5" fill="#fff" fontFamily={MONO}>{o.c}</text>
          </g>
        ))}
        <g opacity={diag}>
          <rect x={30} y={262} width={620} height={150} rx={18} fill="rgba(255,107,107,.05)" stroke={BAD} strokeOpacity=".5" />
          <Caption x={52} y={288} color={BAD}>PANNE TYPIQUE</Caption>
          <text x={52} y={322} fontSize="14" fill="#fff" fontFamily={MONO} opacity={ok}>$ ping 203.0.113.10        <tspan fill={OK}>✓ réponse reçue</tspan></text>
          <text x={52} y={352} fontSize="14" fill="#fff" fontFamily={MONO} opacity={ko}>$ ping exemple.fr          <tspan fill={BAD}>✕ nom introuvable</tspan></text>
          <text x={52} y={390} fontSize="13" fill={DIM} fontFamily="Geist, sans-serif" opacity={ko}>le réseau fonctionne : c’est la traduction du nom qui est en panne</text>
        </g>
        <g opacity={swap}>
          <rect x={680} y={262} width={290} height={150} rx={18} fill="rgba(94,234,212,.06)" stroke={NET} strokeOpacity=".6" />
          <Caption x={700} y={288} color={NET}>RÉSOLVEUR</Caption>
          <text x={700} y={320} fontSize="13" fill={DIM} fontFamily={MONO} textDecoration="line-through">192.168.1.1  (box)</text>
          <text x={700} y={346} fontSize="13" fill="#fff" fontFamily={MONO}>8.8.8.8       (Google)</text>
          <text x={700} y={370} fontSize="13" fill="#fff" fontFamily={MONO}>1.1.1.1       (Cloudflare)</text>
          <text x={700} y={396} fontSize="11.5" fill={DIM} fontFamily="Geist, sans-serif">à régler dans les réglages réseau</text>
        </g>
      </svg>
    )
  },
}

/* ------------------------------------------------------------------ */
/* 8 — À retenir                                                       */
/* ------------------------------------------------------------------ */
const CARDS = [
  { on: 'Le DNS traduit', title: 'Nom → adresse IP', sub: 'l’annuaire d’Internet', color: NET },
  { on: 'de droite à gauche', title: 'Droite → gauche', sub: 'racine, extension, domaine', color: MSG_COLOR },
  { on: 'Le résolveur interroge', title: 'Résolveur', sub: 'racine → extension → domaine', color: LINK },
  { on: 'gardées en cache', title: 'Cache + durée de vie', sub: 'répondre sans réseau', color: OK },
  { on: 'alors que les adresses', title: 'Noms KO, IP OK', sub: 'regarder le DNS', color: BAD },
]
const verdict: Scene = {
  id: 'verdict', title: 'À retenir', duration: dur('verdict') + 2, audio: audio('verdict'), sync: SYNC.verdict, narration: narrationOf('verdict'),
  beats: [
    { on: 'Récapitulons', text: 'Cinq idées, un nom' },
    { on: 'Le résolveur interroge', text: 'Racine, puis extension, puis domaine' },
    { on: 'alors que les adresses', text: 'Premier réflexe en cas de panne de noms' },
  ],
  cues: (at) => CARDS.flatMap((c, i) => cue(at, c.on, 0.15, 'appear', { pitch: i, gain: 0.5 })),
  render: ({ progress, at }) => {
    const top = fade(progress, at, 'Récapitulons', 0, 0.9)
    const c = CARDS.map((k) => fade(progress, at, k.on, 0, 0.6))
    return (
      <svg {...svgProps} aria-label="Récapitulatif : DNS, lecture d'un nom, résolveur, cache, panne">
        <g opacity={top}>
          <rect x={250} y={34} width={190} height={50} rx={25} fill="rgba(167,139,250,.12)" stroke={APP} />
          <text x={345} y={66} textAnchor="middle" fontSize="16" fontWeight={700} fill="#fff" fontFamily={MONO}>{NAME}</text>
          <path d="M452 59 H540" stroke={NET} strokeWidth={2.5} markerEnd="url(#a2)" /><defs><marker id="a2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill={NET} /></marker></defs>
          <rect x={552} y={34} width={190} height={50} rx={25} fill="rgba(94,234,212,.1)" stroke={NET} />
          <text x={647} y={66} textAnchor="middle" fontSize="16" fontWeight={700} fill="#fff" fontFamily={MONO}>{IP}</text>
        </g>
        {CARDS.map((k, i) => {
          const x = 40 + (i % 3) * 320, y = 130 + Math.floor(i / 3) * 130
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

export const scenes: Scene[] = [why, names, cache, resolveScene, records, ttl, tools, verdict]
