import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Dices, Lightbulb, Pause, Play, RotateCcw } from 'lucide-react'
import { playSfx } from '../../audio/sfx'
import { Chip, Device, Envelope, Pkt, Wire } from '../../components/NetNodes'
import { clamp, easeInOut } from '../../lib/math'
import { reducedMotion } from '../../lib/motion'
import { BAD, LAYERS, MSG_COLOR, OK, PAYLOAD, ROUTE_DUR, packetCount, simulateTransfer } from '../../lib/network'
import { mix } from '../../lib/sceneKit'

/**
 * Laboratoire réseau : deux onglets.
 *  - « Paquets » : vous choisissez un message et la fiabilité du réseau ; le moteur (src/lib/network.ts) décide des
 *    routes, des arrivées dans le désordre, des pertes et des renvois, et le dessin le lit.
 *  - « Couches » : on suit pas à pas un message qui descend les quatre couches, traverse le câble, puis remonte.
 */
type Tab = 'packets' | 'layers'

export function Explore() {
  const [tab, setTab] = useState<Tab>('packets')
  return (
    <div className="flex min-h-full flex-col gap-3 lg:h-full lg:min-h-0">
      <div role="tablist" aria-label="Mode du laboratoire" className="flex shrink-0 gap-1.5 self-start rounded-full border border-white/10 bg-white/[.04] p-1">
        {([['packets', 'Paquets', 'Envoyer un message sur un réseau imparfait'], ['layers', 'Couches', 'Suivre les enveloppes pas à pas']] as const).map(([id, name, hint]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} title={hint}
            className="rounded-full px-4 py-1.5 font-display text-[12.5px] transition-colors" style={{ background: tab === id ? 'rgba(139,123,255,.28)' : 'transparent', color: tab === id ? '#fff' : 'rgba(238,240,255,.6)', boxShadow: tab === id ? 'inset 0 0 0 1px rgba(139,123,255,.6)' : undefined }}>{name}</button>
        ))}
      </div>
      <div className="min-h-0 flex-1">{tab === 'packets' ? <PacketLab /> : <LayerLab />}</div>
    </div>
  )
}

function Stat({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[.03] px-3.5 py-2.5">
      <div className="eyebrow">{label}</div>
      <div className="mt-0.5 font-mono text-[20px]" style={{ color: color ?? '#fff' }}>{value}</div>
      {sub && <div className="text-[11.5px] text-white/45">{sub}</div>}
    </div>
  )
}

/* ================================================================== */
/* Onglet 1 — paquets                                                  */
/* ================================================================== */
const MESSAGES = [
  { id: 'msg', name: 'Message court', bytes: 3000, hint: 'quelques lignes de texte' },
  { id: 'page', name: 'Page web', bytes: 12000, hint: 'une page et ses styles' },
  { id: 'photo', name: 'Photo', bytes: 30000, hint: 'une image de taille moyenne' },
] as const

const W = 1000, H = 330
const COLS = 10
const slotXY = (id: number) => ({ x: 560 + (id % COLS) * 40, y: 70 + Math.floor(id / COLS) * 38 })
const hue = (id: number) => `hsl(${(325 + id * 11) % 360} 80% 64%)`

function PacketLab() {
  const [msg, setMsg] = useState<(typeof MESSAGES)[number]['id']>('page')
  const [loss, setLoss] = useState(10)
  const [seed, setSeed] = useState(7)
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(true)
  const bytes = MESSAGES.find((m) => m.id === msg)!.bytes
  const n = packetCount(bytes)
  const tr = useMemo(() => simulateTransfer(n, { lossRate: loss / 100, seed, timeout: 2 }), [n, loss, seed])
  const end = tr.doneAt + 0.5

  // l'horloge de la simulation : 1 unité de temps simulé = 1 seconde
  const raf = useRef(0)
  useEffect(() => {
    if (!playing) return
    if (reducedMotion()) { setT(end); setPlaying(false); return }
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      setT((v) => { const nv = v + dt; if (nv >= end) { setPlaying(false); return end } return nv })
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [playing, end])

  const restart = (nextSeed?: number) => { if (nextSeed != null) setSeed(nextSeed); setT(0); setPlaying(true); playSfx('enter', { gain: 0.7 }) }
  // toute modification des paramètres relance l'envoi
  const cfg = `${msg}|${loss}|${seed}`
  const [seen, setSeen] = useState(cfg)
  if (seen !== cfg) { setSeen(cfg); setT(0); setPlaying(true) }

  const sw = [{ x: 330, y: 70 }, { x: 330, y: 250 }]
  const lostSoFar = tr.trips.filter((x) => x.lost && t >= x.sentAt + ROUTE_DUR[x.route] * 0.55).length
  const arrived = tr.trips.filter((x) => !x.lost && t >= x.arriveAt)
  const received = new Set(arrived.map((x) => x.id))
  const complete = received.size === n
  const order = arrived.sort((a, b) => a.arriveAt - b.arriveAt).map((x) => x.id + 1)

  return (
    <div className="grid gap-4 lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto scroll-thin">
        <div className="glass p-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Envoi de ${n} paquets sur deux routes`}>
            <Device x={70} y={160} kind="laptop" label="Émetteur" color="#a78bfa" />
            <Wire x1={110} y1={150} x2={sw[0].x} y2={sw[0].y} color="rgba(255,255,255,.14)" />
            <Wire x1={110} y1={170} x2={sw[1].x} y2={sw[1].y} color="rgba(255,255,255,.14)" />
            <Wire x1={sw[0].x} y1={sw[0].y} x2={530} y2={150} color="rgba(255,255,255,.14)" />
            <Wire x1={sw[1].x} y1={sw[1].y} x2={530} y2={170} color="rgba(255,255,255,.14)" />
            <Device x={sw[0].x} y={sw[0].y} kind="router" label="Route rapide" color="#5eead4" s={0.7} />
            <Device x={sw[1].x} y={sw[1].y} kind="router" label="Route lente" color="#ffb84d" s={0.7} />
            {/* grille du destinataire : une case par paquet */}
            <text x={560} y={38} fontSize="11.5" letterSpacing="2.2" fill="rgba(255,255,255,.5)" fontFamily="Geist Mono, monospace">DESTINATAIRE · {received.size} / {n}</text>
            {Array.from({ length: n }, (_, id) => {
              const p = slotXY(id)
              const ok = received.has(id)
              return (
                <g key={id}>
                  <rect x={p.x - 16} y={p.y - 13} width={32} height={26} rx={6} fill={ok ? hue(id) : 'none'} fillOpacity={0.28} stroke={ok ? hue(id) : 'rgba(255,255,255,.2)'} strokeDasharray={ok ? undefined : '3 4'} />
                  {ok && <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="#fff" fontFamily="Geist Mono, monospace">{id + 1}</text>}
                </g>
              )
            })}
            {/* paquets en vol */}
            {tr.trips.map((x, i) => {
              const u = (t - x.sentAt) / (x.arriveAt - x.sentAt)
              if (u <= 0 || u >= 1) return null
              const wp = sw[x.route]
              const dest = slotXY(x.id)
              const cu = easeInOut(u)
              const start = { x: 110, y: x.route ? 170 : 150 }
              const pos = u < 0.5 ? { x: mix(start.x, wp.x, cu * 2 > 1 ? 1 : cu * 2), y: mix(start.y, wp.y, cu * 2 > 1 ? 1 : cu * 2) } : { x: mix(wp.x, dest.x, clamp(cu * 2 - 1)), y: mix(wp.y, dest.y, clamp(cu * 2 - 1)) }
              if (x.lost && u > 0.55) return <g key={i} transform={`translate(${pos.x} ${pos.y})`} opacity={clamp(1 - (u - 0.55) / 0.2)}><circle r={13} fill="rgba(255,107,107,.18)" stroke={BAD} /><path d="M-5 -5L5 5M5 -5L-5 5" stroke={BAD} strokeWidth={2} strokeLinecap="round" /></g>
              return <Pkt key={i} x={pos.x} y={pos.y} n={x.id + 1} color={x.attempt ? '#ffb84d' : hue(x.id)} w={30} h={22} />
            })}
            <Chip x={800} y={H - 30} text={complete ? 'message complet ✓' : playing ? 'en cours…' : 'interrompu'} color={complete ? OK : '#fff'} o={1} />
          </svg>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
          <Stat label="Paquets" value={String(n)} sub={`${PAYLOAD} octets de données max`} />
          <Stat label="Envois perdus" value={String(tr.trips.filter((x) => x.lost).length)} color={tr.trips.some((x) => x.lost) ? BAD : undefined} sub={`${lostSoFar} constatés`} />
          <Stat label="Renvois" value={String(tr.retransmits)} color={tr.retransmits ? '#ffb84d' : undefined} sub="paquets renvoyés" />
          <Stat label="Désordres" value={String(tr.inversions)} sub="paires dans le mauvais ordre" />
          <Stat label="Durée" value={`${tr.doneAt.toFixed(1)} u.`} color={MSG_COLOR} sub="temps jusqu’au message complet" />
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow mb-1.5">Ordre d’arrivée</div>
          <div className="flex flex-wrap gap-1.5 font-mono text-[13px]" aria-live="off">
            {order.length === 0 && <span className="text-white/35">Aucun paquet arrivé pour l’instant.</span>}
            {order.map((id, i) => <span key={i} className="rounded-lg border px-2 py-0.5" style={{ borderColor: i > 0 && id < order[i - 1] ? '#ffb84d' : 'rgba(255,255,255,.15)', color: i > 0 && id < order[i - 1] ? '#ffb84d' : '#fff' }}>{id}</span>)}
          </div>
          <p className="mt-2 text-[11.5px] leading-snug text-white/45">En orange : un paquet arrivé avant l’un de ses prédécesseurs. Le destinataire le range grâce à son numéro. Les paquets renvoyés sont dessinés en orange en vol.</p>
        </div>
      </div>
      <aside className="glass flex flex-col gap-4 p-5 lg:min-h-0 lg:overflow-y-auto">
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/[.08] px-3.5 py-3 text-[13px] leading-snug"><Lightbulb size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" /><span>Augmentez la perte : les renvois s’allongent, mais le message arrive <b>toujours complet</b>. C’est le rôle du TCP.</span></div>
        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">Message</div>
          <div className="grid gap-1.5" role="radiogroup" aria-label="Taille du message">
            {MESSAGES.map((m) => <button key={m.id} role="radio" aria-checked={msg === m.id} className="seg" data-active={msg === m.id} onClick={() => setMsg(m.id)}><b>{m.name}</b><span>{m.hint} · {packetCount(m.bytes)} paquets</span></button>)}
          </div>
        </div>
        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">Réseau</div>
          <label className="block"><div className="flex justify-between"><span className="text-[12px] text-white/55">Chance de perte d’un paquet</span><b className="font-mono text-[#ff6b6b]">{loss} %</b></div>
            <input type="range" className="range mt-1" min={0} max={40} step={5} value={loss} onChange={(e) => setLoss(Number(e.target.value))} aria-label="Chance de perte d’un paquet" /></label>
          <button className="btn-ghost w-full justify-center !h-10" onClick={() => restart(seed + 1)}><Dices size={16} /> Autre tirage</button>
        </div>
        <div className="flex gap-2">
          <button className="btn-primary flex-1 justify-center !h-11" onClick={() => (playing ? setPlaying(false) : t >= end ? restart() : setPlaying(true))}>{playing ? <Pause size={16} /> : <Play size={16} fill="currentColor" />} {playing ? 'Pause' : t >= end ? 'Rejouer' : 'Reprendre'}</button>
          <button onClick={() => restart()} className="icon-btn !h-11 !w-11" aria-label="Recommencer l’envoi" title="Recommencer"><RotateCcw size={18} /></button>
        </div>
        <input type="range" className="range" min={0} max={end} step={0.05} value={Math.min(t, end)} onChange={(e) => { setPlaying(false); setT(Number(e.target.value)) }} aria-label="Avancement de l’envoi" />
        <span className="sr-only" aria-live="polite">{complete ? 'Le message est arrivé complet.' : ''}</span>
      </aside>
    </div>
  )
}

/* ================================================================== */
/* Onglet 2 — couches                                                  */
/* ================================================================== */
const STEPS = [
  { where: 'Émetteur', layer: 0, wraps: 0, text: 'Le navigateur (ou la messagerie) écrit le message.' },
  { where: 'Émetteur', layer: 1, wraps: 1, text: 'Le TCP numérote le paquet et note le port de l’application visée.' },
  { where: 'Émetteur', layer: 2, wraps: 2, text: 'L’IP ajoute l’adresse de départ et l’adresse d’arrivée : elles ne changeront pas pendant tout le voyage.' },
  { where: 'Émetteur', layer: 3, wraps: 3, text: 'La liaison ajoute les adresses MAC du voisin direct (ici la box) et envoie sur le câble ou le Wi-Fi.' },
  { where: 'Câble ou Wi-Fi', layer: -1, wraps: 3, text: 'Le message voyage tel quel. À chaque saut, un routeur remplace l’enveloppe MAC : l’adresse IP, elle, reste la même.' },
  { where: 'Destinataire', layer: 3, wraps: 2, text: 'La liaison retire son enveloppe MAC : le message était bien pour cette carte réseau.' },
  { where: 'Destinataire', layer: 2, wraps: 1, text: 'L’IP retire la sienne : l’adresse d’arrivée est bien celle de cette machine.' },
  { where: 'Destinataire', layer: 1, wraps: 0, text: 'Le TCP retire la sienne, remet les paquets dans l’ordre et donne le message à l’application.' },
] as { where: string; layer: number; wraps: number; text: string }[]

function LayerLab() {
  const [step, setStep] = useState(0)
  const [text, setText] = useState('Bonjour')
  const [wraps, setWraps] = useState<number>(STEPS[0].wraps)
  const s = STEPS[step]
  // les enveloppes glissent vers leur nombre cible (fondu), sans état parasite
  useEffect(() => {
    if (reducedMotion()) { setWraps(s.wraps); return }
    let raf = 0, last = performance.now()
    const tick = (now: number) => {
      const dt = (now - last) / 1000; last = now
      let done = false
      setWraps((w) => { const d = s.wraps - w; if (Math.abs(d) < 0.02) { done = true; return s.wraps } return w + Math.sign(d) * Math.min(Math.abs(d), dt * 3) })
      if (!done) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [s.wraps])
  const go = (k: number) => { setStep(clamp(k, 0, STEPS.length - 1)); playSfx('move', { gain: 0.5 }) }
  const colors = [MSG_COLOR, ...LAYERS.slice(1).map((l) => l.color)]
  const headers: { label: string; body: string }[] = [
    { label: 'HTTP', body: text.trim() || '…' },
    { label: 'TCP', body: 'port 51234 → 80 · paquet 1 sur 1' },
    { label: 'IP', body: '192.168.1.10 → 93.184.216.34' },
    { label: 'MAC', body: '3C:22:FB:A1:09:10 → 5E:7A:90:2B:11:C4 (la box)' },
  ]
  const present = (i: number) => (i === 0 ? true : wraps > i - 0.5)
  return (
    <div className="grid gap-4 lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto scroll-thin">
        <div className="glass p-3">
          <svg viewBox="0 0 1000 250" className="w-full" role="img" aria-label={`Étape ${step + 1} sur ${STEPS.length} : ${s.where}`}>
            <Device x={110} y={125} kind="laptop" label="Émetteur" color={step < 4 ? '#a78bfa' : '#ffffff'} glow={step < 4 ? 0.7 : 0} />
            <Device x={890} y={125} kind="server" label="Destinataire" color={step > 4 ? '#5eead4' : '#ffffff'} glow={step > 4 ? 0.7 : 0} />
            <Wire x1={160} y1={125} x2={840} y2={125} color="rgba(255,255,255,.18)" dashed />
            <Envelope cx={step < 4 ? mix(250, 430, step / 3) : step === 4 ? 500 : mix(570, 740, (step - 5) / 2)} cy={125} wraps={wraps} colors={colors} labels={['', 'TCP', 'IP', 'MAC']} text={text.trim().slice(0, 14) || '…'} />
            <Chip x={500} y={215} text={s.where} color={s.layer >= 0 ? (LAYERS[s.layer]?.color ?? '#ffffff') : '#ffffff'} />
          </svg>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow mb-2">Ce que contient le message à cette étape</div>
          <ul className="space-y-1.5 font-mono text-[12.5px]">
            {LAYERS.map((l, i) => (
              <li key={l.id} className="flex flex-wrap items-baseline gap-2 rounded-xl border px-3 py-1.5 transition-opacity" style={{ borderColor: l.color, opacity: present(i) ? 1 : 0.25 }}>
                <b style={{ color: l.color }} className="w-14">{headers[i].label}</b>
                <span className="text-white/45 w-24">{l.name}</span>
                <span className="text-white/90">{headers[i].body}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <aside className="glass flex flex-col gap-4 p-5 lg:min-h-0 lg:overflow-y-auto">
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/[.08] px-3.5 py-3 text-[13px] leading-snug"><Lightbulb size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" /><span>{s.text}</span></div>
        <div className="flex gap-2">
          <button className="btn-ghost flex-1 justify-center !h-11" disabled={step === 0} onClick={() => go(step - 1)}><ChevronLeft size={16} /> Précédent</button>
          <button className="btn-primary flex-1 justify-center !h-11" disabled={step === STEPS.length - 1} onClick={() => go(step + 1)}>Suivant <ChevronRight size={16} /></button>
        </div>
        <label className="block"><div className="flex justify-between"><span className="text-[12px] text-white/55">Étape</span><b className="font-mono text-[var(--mint)]">{step + 1} / {STEPS.length}</b></div>
          <input type="range" className="range mt-1" min={0} max={STEPS.length - 1} step={1} value={step} onChange={(e) => setStep(Number(e.target.value))} aria-label="Étape du voyage" /></label>
        <label className="block space-y-1"><span className="eyebrow">Votre message</span>
          <input value={text} maxLength={24} onChange={(e) => setText(e.target.value)} className="w-full rounded-xl border border-white/15 bg-white/[.05] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]" aria-label="Texte du message" /></label>
        <button className="btn-ghost justify-center !h-10" onClick={() => setStep(0)}><RotateCcw size={16} /> Recommencer</button>
      </aside>
    </div>
  )
}
