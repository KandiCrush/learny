import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Dices, Lightbulb, Pause, Play, RotateCcw } from 'lucide-react'
import { playSfx } from '../../audio/sfx'
import { Chip, Device } from '../../components/NetNodes'
import { reducedMotion } from '../../lib/motion'
import { BAD, LAYERS, OK } from '../../lib/network'
import { CLIENT_ISN, CONNECTION, SERVER_ISN, tcpTransfer, udpTransfer } from '../../lib/transport'
import { Flow } from './visuals'

/**
 * Laboratoire « TCP et UDP » : deux onglets.
 *  - « Transfert » : le même envoi, avec les mêmes pertes, en TCP puis en UDP. Le moteur (src/lib/transport.ts)
 *    décide des accusés, des renvois, de la fenêtre et du démarrage lent ; le dessin le lit.
 *  - « Connexion » : on déroule pas à pas l'ouverture (SYN, SYN-ACK, ACK), un échange, puis la fermeture, avec les numéros.
 */
const TCP = LAYERS[1].color, UDP = LAYERS[3].color
type Tab = 'transfer' | 'conn'

export function Explore() {
  const [tab, setTab] = useState<Tab>('transfer')
  return (
    <div className="flex min-h-full flex-col gap-3 lg:h-full lg:min-h-0">
      <div role="tablist" aria-label="Mode du laboratoire" className="flex shrink-0 gap-1.5 self-start rounded-full border border-white/10 bg-white/[.04] p-1">
        {([['transfer', 'Transfert', 'TCP contre UDP, mêmes pertes'], ['conn', 'Connexion', 'SYN, SYN-ACK, ACK, FIN pas à pas']] as const).map(([id, name, hint]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} title={hint}
            className="rounded-full px-4 py-1.5 font-display text-[12.5px] transition-colors" style={{ background: tab === id ? 'rgba(139,123,255,.28)' : 'transparent', color: tab === id ? '#fff' : 'rgba(238,240,255,.6)', boxShadow: tab === id ? 'inset 0 0 0 1px rgba(139,123,255,.6)' : undefined }}>{name}</button>
        ))}
      </div>
      <div className="min-h-0 flex-1">{tab === 'transfer' ? <TransferLab /> : <ConnLab />}</div>
    </div>
  )
}

function Stat({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[.03] px-3.5 py-2.5">
      <div className="eyebrow">{label}</div>
      <div className="mt-0.5 font-mono text-[19px]" style={{ color: color ?? '#fff' }}>{value}</div>
      {sub && <div className="text-[11.5px] text-white/45">{sub}</div>}
    </div>
  )
}

/* ================================================================== */
/* Onglet 1 — transfert                                                */
/* ================================================================== */
function TransferLab() {
  const [n, setN] = useState(14)
  const [loss, setLoss] = useState(15)
  const [win, setWin] = useState(8)
  const [slow, setSlow] = useState(true)
  const [seed, setSeed] = useState(3)
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(true)
  const tcp = useMemo(() => tcpTransfer(n, { window: win, slowStart: slow, lossRate: loss / 100, seed }), [n, win, slow, loss, seed])
  const udp = useMemo(() => udpTransfer(n, { lossRate: loss / 100, seed }), [n, loss, seed])
  const end = Math.max(tcp.doneAt, udp.doneAt) + 0.6

  const raf = useRef(0)
  useEffect(() => {
    if (!playing) return
    if (reducedMotion()) { setT(end); setPlaying(false); return }
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now
      setT((v) => { const nv = v + dt; if (nv >= end) { setPlaying(false); return end } return nv })
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [playing, end])

  const cfg = `${n}|${loss}|${win}|${slow}|${seed}`
  const [seen, setSeen] = useState(cfg)
  if (seen !== cfg) { setSeen(cfg); setT(0); setPlaying(true) }
  const restart = (s?: number) => { if (s != null) setSeed(s); setT(0); setPlaying(true); playSfx('enter', { gain: 0.6 }) }

  const tcpDone = t >= tcp.doneAt
  const udpLost = udp.lost.length
  // graphe de la fenêtre
  const CH = { x: 30, y: 8, w: 520, h: 64 }
  const maxW = Math.max(2, ...tcp.cwnd.map((c) => c.w)) + 1
  const pts = tcp.cwnd.flatMap((c, i) => { const p = tcp.cwnd[i - 1]; return p ? [[p.t, p.w], [c.t, p.w], [c.t, c.w]] : [[c.t, c.w]] }).concat([[tcp.doneAt, tcp.cwnd[tcp.cwnd.length - 1].w]])
  const px = (v: number) => CH.x + (v / Math.max(0.1, tcp.doneAt)) * CH.w, py = (v: number) => CH.y + CH.h - (v / maxW) * CH.h

  return (
    <div className="grid gap-4 lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto scroll-thin">
        <div className="glass p-3">
          <svg viewBox="0 0 1000 400" className="w-full" role="img" aria-label={`Envoi de ${n} segments en TCP puis en UDP`}>
            <text x={30} y={22} fontSize="12.5" letterSpacing="2" fill={TCP} fontFamily="Geist Mono, monospace">TCP · {tcpDone ? 'terminé ✓' : 'en cours…'}</text>
            <Device x={60} y={96} kind="laptop" s={0.55} color={TCP} /><Device x={940} y={96} kind="server" s={0.55} color={TCP} />
            <Flow trips={tcp.trips} acks={tcp.acks} t={t} n={n} y={84} slotsY={150} x0={90} x1={910} slotW={Math.min(34, 780 / n - 6)} />
            <line x1={30} y1={206} x2={970} y2={206} stroke="rgba(255,255,255,.1)" />
            <text x={30} y={232} fontSize="12.5" letterSpacing="2" fill={UDP} fontFamily="Geist Mono, monospace">UDP · {t >= udp.doneAt ? 'terminé' : 'en cours…'}</text>
            <Device x={60} y={286} kind="laptop" s={0.55} color={UDP} /><Device x={940} y={286} kind="server" s={0.55} color={UDP} />
            <Flow trips={udp.trips} t={t} n={n} y={282} color={() => UDP} slotsY={340} x0={90} x1={910} slotW={Math.min(34, 780 / n - 6)} />
            <text x={500} y={392} textAnchor="middle" fontSize="12.5" fill={udpLost ? BAD : OK} fontFamily="Geist Mono, monospace">{t >= udp.doneAt ? `UDP : ${udp.delivered.length} livrés sur ${n}${udpLost ? ` · ${udpLost} perdus, jamais renvoyés` : ''}` : ' '}</text>
          </svg>
        </div>
        <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
          <Stat label="TCP · durée" value={`${tcp.doneAt.toFixed(1)} u.`} color={TCP} sub="jusqu’au dernier accusé" />
          <Stat label="TCP · renvois" value={String(tcp.retransmits)} color={tcp.retransmits ? '#ffb84d' : undefined} sub={`${tcp.timeouts.length} délai${tcp.timeouts.length > 1 ? 's' : ''} dépassé${tcp.timeouts.length > 1 ? 's' : ''}`} />
          <Stat label="UDP · durée" value={`${udp.doneAt.toFixed(1)} u.`} color={UDP} sub="dernier arrivé" />
          <Stat label="UDP · livrés" value={`${udp.delivered.length} / ${n}`} color={udpLost ? BAD : OK} sub={udpLost ? `${udpLost} perdu${udpLost > 1 ? 's' : ''}` : 'rien perdu cette fois'} />
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow mb-1">Fenêtre d’envoi du TCP{slow ? ' (démarrage lent)' : ` (fixe : ${win})`}</div>
          <svg viewBox="0 0 580 90" className="w-full" role="img" aria-label="Taille de la fenêtre d'envoi du TCP au cours du temps">
            <line x1={CH.x} y1={CH.y + CH.h} x2={CH.x + CH.w} y2={CH.y + CH.h} stroke="rgba(255,255,255,.25)" />
            <polyline fill="none" stroke={TCP} strokeWidth={2.4} strokeLinejoin="round" points={pts.map((p) => `${px(p[0])},${py(p[1])}`).join(' ')} />
            {tcp.timeouts.map((x, i) => <line key={i} x1={px(x.t)} y1={CH.y} x2={px(x.t)} y2={CH.y + CH.h} stroke={BAD} strokeDasharray="3 4" />)}
            <line x1={px(Math.min(t, tcp.doneAt))} y1={CH.y} x2={px(Math.min(t, tcp.doneAt))} y2={CH.y + CH.h} stroke="#fff" strokeOpacity=".5" />
            <text x={CH.x + CH.w + 8} y={CH.y + 12} fontSize="11" fill="rgba(255,255,255,.5)" fontFamily="Geist Mono, monospace">max {maxW - 1}</text>
          </svg>
          <p className="mt-1 text-[11.5px] leading-snug text-white/45">Les traits rouges : un délai dépassé (segment perdu), la fenêtre repart de 1. {win < 8 && !slow ? 'Une petite fenêtre limite la vitesse : essayez 8.' : ''}</p>
        </div>
      </div>
      <aside className="glass flex flex-col gap-4 p-5 lg:min-h-0 lg:overflow-y-auto">
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/[.08] px-3.5 py-3 text-[13px] leading-snug"><Lightbulb size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" /><span>Mettez de la perte : le TCP renvoie et finit complet, mais plus tard. L’UDP finit vite, avec des trous.</span></div>
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <label className="block"><div className="flex justify-between"><span className="text-[12px] text-white/55">Segments à envoyer</span><b className="font-mono text-[var(--mint)]">{n}</b></div>
            <input type="range" className="range mt-1" min={6} max={24} step={1} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Nombre de segments" /></label>
          <label className="block"><div className="flex justify-between"><span className="text-[12px] text-white/55">Chance de perte</span><b className="font-mono text-[#ff6b6b]">{loss} %</b></div>
            <input type="range" className="range mt-1" min={0} max={40} step={5} value={loss} onChange={(e) => setLoss(Number(e.target.value))} aria-label="Chance de perte" /></label>
          <button className="btn-ghost w-full justify-center !h-10" onClick={() => restart(seed + 1)}><Dices size={16} /> Autre tirage</button>
        </div>
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">Réglages du TCP</div>
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 px-3 py-1.5 text-[13px]"><span>Démarrage lent</span>
            <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" aria-label="Démarrage lent" /></label>
          <label className="block"><div className="flex justify-between"><span className="text-[12px] text-white/55">Fenêtre maximale</span><b className="font-mono text-[var(--mint)]">{win}</b></div>
            <div className="mt-1 flex gap-1.5" role="radiogroup" aria-label="Fenêtre maximale">{[1, 2, 4, 8].map((w) => <button key={w} role="radio" aria-checked={win === w} className="icon-btn !h-8 !w-9 font-mono text-[12.5px]" data-active={win === w} onClick={() => setWin(w)}>{w}</button>)}</div></label>
          <p className="text-[11.5px] leading-snug text-white/45">Fenêtre 1 : un segment à la fois, très lent. Avec le démarrage lent, la fenêtre part de 1 et grandit.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-primary flex-1 justify-center !h-11" onClick={() => (playing ? setPlaying(false) : t >= end ? restart() : setPlaying(true))}>{playing ? <Pause size={16} /> : <Play size={16} fill="currentColor" />} {playing ? 'Pause' : t >= end ? 'Rejouer' : 'Reprendre'}</button>
          <button onClick={() => restart()} className="icon-btn !h-11 !w-11" aria-label="Recommencer" title="Recommencer"><RotateCcw size={18} /></button>
        </div>
        <input type="range" className="range" min={0} max={end} step={0.05} value={Math.min(t, end)} onChange={(e) => { setPlaying(false); setT(Number(e.target.value)) }} aria-label="Avancement de l’envoi" />
        <span className="sr-only" aria-live="polite">{tcpDone ? `Le TCP a tout livré en ${tcp.doneAt.toFixed(1)} unités de temps.` : ''}</span>
      </aside>
    </div>
  )
}

/* ================================================================== */
/* Onglet 2 — connexion                                                */
/* ================================================================== */
const PHASES = ['Ouverture', 'Ouverture', 'Ouverture', 'Échange', 'Échange', 'Échange', 'Fermeture', 'Fermeture', 'Fermeture', 'Fermeture']
function ConnLab() {
  const [step, setStep] = useState(0)
  const [auto, setAuto] = useState(false)
  useEffect(() => {
    if (!auto) return
    if (step >= CONNECTION.length - 1) { setAuto(false); return }
    const id = window.setTimeout(() => { setStep((s) => s + 1); playSfx('move', { gain: 0.4 }) }, 900)
    return () => window.clearTimeout(id)
  }, [auto, step])
  const go = (k: number) => { setStep(Math.max(0, Math.min(CONNECTION.length - 1, k))); playSfx('move', { gain: 0.5 }) }
  const cur = CONNECTION[step]
  const CX = 250, SX = 750, RY = (i: number) => 70 + i * 30
  const col = (f: string) => (f.includes('SYN') ? TCP : f === 'FIN' ? BAD : f === 'ACK' ? OK : '#f472b6')
  return (
    <div className="grid gap-4 lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto scroll-thin">
        <div className="glass p-3">
          <svg viewBox="0 0 1000 400" className="w-full" role="img" aria-label={`Étape ${step + 1} sur ${CONNECTION.length} : ${cur.flags}`}>
            <Device x={CX} y={34} kind="laptop" s={0.45} color={TCP} /><Device x={SX} y={34} kind="server" s={0.45} color={TCP} />
            <text x={CX - 40} y={39} textAnchor="end" fontSize="13" fontWeight={600} fill="#fff" fontFamily="Geist Mono, monospace">Client</text>
            <text x={SX + 40} y={39} fontSize="13" fontWeight={600} fill="#fff" fontFamily="Geist Mono, monospace">Serveur</text>
            <line x1={CX} y1={58} x2={CX} y2={RY(9) + 24} stroke="rgba(255,255,255,.25)" strokeWidth={2} /><line x1={SX} y1={58} x2={SX} y2={RY(9) + 24} stroke="rgba(255,255,255,.25)" strokeWidth={2} />
            <defs><marker id="ah2" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 z" fill="rgba(255,255,255,.85)" /></marker></defs>
            {CONNECTION.map((s, i) => {
              if (i > step) return null
              const y = RY(i), a = s.from === 'client' ? CX : SX, b = s.from === 'client' ? SX : CX
              const c = col(s.flags), hot = i === step
              return (
                <g key={i} opacity={hot ? 1 : 0.55}>
                  <path d={`M${a} ${y - 9} L${b} ${y + 9}`} stroke={c} strokeWidth={hot ? 3 : 2} strokeLinecap="round" markerEnd="url(#ah2)" />
                  <text x={500} y={y - 7} textAnchor="middle" fontSize="12" fontWeight={600} fill={c} fontFamily="Geist Mono, monospace">{s.flags}  seq={s.seq}{s.ack ? `  ack=${s.ack}` : ''}{s.len ? `  · ${s.len} octets` : ''}</text>
                </g>
              )
            })}
            <Chip x={CX - 140} y={96} text={cur.client} mono color={TCP} /><Chip x={SX + 140} y={96} text={cur.server} mono color="#5eead4" />
          </svg>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[.03] px-4 py-3" aria-live="polite">
          <div className="eyebrow">{PHASES[step]} · étape {step + 1} sur {CONNECTION.length}</div>
          <div className="mt-1 font-display text-[15px]" style={{ color: col(cur.flags) }}>{cur.from === 'client' ? 'Client → serveur' : 'Serveur → client'} : {cur.flags}</div>
          <p className="mt-1 text-[13.5px] leading-relaxed text-white/80">{cur.text}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[.03] p-3.5 text-[13px] leading-relaxed text-white/70">
          <b className="text-white">Numéros de séquence.</b> Chaque côté choisit un numéro de départ (ici {CLIENT_ISN} pour le client, {SERVER_ISN} pour le serveur). Le SYN « consomme » un numéro, d’où le <span className="font-mono">ack={CLIENT_ISN + 1}</span>. Ensuite, <span className="font-mono">ack=N</span> signifie « j’ai tout reçu jusqu’à N − 1, envoie-moi la suite à partir de N ».
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow mb-1.5">La connexion = deux sockets</div>
          <div className="font-mono text-[12.5px] text-white/85">192.168.1.10:51234 <span className="text-white/40">↔</span> 192.0.2.44:443</div>
          <p className="mt-1 text-[11.5px] text-white/45">Un autre onglet du même navigateur utiliserait un autre port client : c’est une autre connexion.</p>
        </div>
      </div>
      <aside className="glass flex flex-col gap-4 p-5 lg:min-h-0 lg:overflow-y-auto">
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/[.08] px-3.5 py-3 text-[13px] leading-snug"><Lightbulb size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" /><span>Avancez étape par étape et observez les états de chaque côté changer : LISTEN, SYN_SENT, ESTABLISHED…</span></div>
        <div className="flex gap-2">
          <button className="btn-ghost flex-1 justify-center !h-11" disabled={step === 0} onClick={() => go(step - 1)}><ChevronLeft size={16} /> Précédent</button>
          <button className="btn-primary flex-1 justify-center !h-11" disabled={step === CONNECTION.length - 1} onClick={() => go(step + 1)}>Suivant <ChevronRight size={16} /></button>
        </div>
        <label className="block"><div className="flex justify-between"><span className="text-[12px] text-white/55">Étape</span><b className="font-mono text-[var(--mint)]">{step + 1} / {CONNECTION.length}</b></div>
          <input type="range" className="range mt-1" min={0} max={CONNECTION.length - 1} step={1} value={step} onChange={(e) => setStep(Number(e.target.value))} aria-label="Étape de la connexion" /></label>
        <div className="flex gap-2">
          <button className="btn-ghost flex-1 justify-center !h-10" onClick={() => { if (step >= CONNECTION.length - 1) setStep(0); setAuto((a) => !a) }}>{auto ? <Pause size={15} /> : <Play size={15} />} {auto ? 'Pause' : 'Tout dérouler'}</button>
          <button className="icon-btn !h-10 !w-10" onClick={() => { setStep(0); setAuto(false) }} aria-label="Recommencer" title="Recommencer"><RotateCcw size={16} /></button>
        </div>
        <div className="space-y-1.5 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">États</div>
          <div className="flex justify-between font-mono text-[12.5px]"><span className="text-white/50">client</span><span style={{ color: TCP }}>{cur.client}</span></div>
          <div className="flex justify-between font-mono text-[12.5px]"><span className="text-white/50">serveur</span><span style={{ color: '#5eead4' }}>{cur.server}</span></div>
        </div>
      </aside>
    </div>
  )
}
