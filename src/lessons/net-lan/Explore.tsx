import { useEffect, useMemo, useState } from 'react'
import { Lightbulb, RotateCcw, Send } from 'lucide-react'
import { playSfx } from '../../audio/sfx'
import { Chip, Device, Pkt, Wire } from '../../components/NetNodes'
import { type Host, OS_LABEL, type OS, type PingResult, type Topology, commands, networkOf, parseIp, ping, validMask } from '../../lib/lan'
import { clamp } from '../../lib/math'
import { reducedMotion } from '../../lib/motion'
import { BAD, LAYERS, MSG_COLOR, OK } from '../../lib/network'
import { mix } from '../../lib/sceneKit'

/**
 * Atelier réseau : vous montez un petit réseau (2 ordinateurs en câble direct, ou 3 sur un switch), vous réglez les
 * adresses, le masque, les câbles, le pare-feu, puis vous lancez un ping. Le moteur (src/lib/lan.ts) décide du résultat
 * ET en explique la cause ; le dessin le lit. Les commandes réelles (macOS, Linux, Windows) se mettent à jour.
 */
const NET = LAYERS[2].color, LINK = LAYERS[3].color, APP = LAYERS[0].color
const MASKS = ['255.255.255.0', '255.255.0.0', '255.255.255.128', '255.255.255.192']
const mk = (name: string, host: number): Host => ({ name, ip: `192.168.1.${host}`, mask: '255.255.255.0', cable: true, firewall: false, on: true })
const fresh = (): Host[] => [mk('A', 10), mk('B', 11), mk('C', 12)]

const POS: Record<Topology, { x: number; y: number }[]> = {
  direct: [{ x: 250, y: 190 }, { x: 750, y: 190 }],
  switch: [{ x: 170, y: 270 }, { x: 500, y: 270 }, { x: 830, y: 270 }],
}
const SWITCH = { x: 500, y: 80 }

const FAULTS: { id: string; label: string; apply: (h: Host[]) => Host[] }[] = [
  { id: 'net', label: 'B dans un autre réseau', apply: (h) => h.map((x, i) => (i === 1 ? { ...x, ip: '192.168.2.11' } : x)) },
  { id: 'cable', label: 'Câble de B débranché', apply: (h) => h.map((x, i) => (i === 1 ? { ...x, cable: false } : x)) },
  { id: 'dup', label: 'Même adresse pour A et B', apply: (h) => h.map((x, i) => (i === 1 ? { ...x, ip: h[0].ip } : x)) },
  { id: 'fw', label: 'Pare-feu sur B', apply: (h) => h.map((x, i) => (i === 1 ? { ...x, firewall: true } : x)) },
  { id: 'mask', label: 'Masque différent sur B', apply: (h) => h.map((x, i) => (i === 1 ? { ...x, ip: '192.168.1.200', mask: '255.255.255.192' } : x)) },
]

interface Run { from: number; to: number; res: PingResult; t0: number }

export function Explore() {
  const [topo, setTopo] = useState<Topology>('switch')
  const [hosts, setHosts] = useState<Host[]>(fresh)
  const [sel, setSel] = useState(0)
  const [from, setFrom] = useState(0)
  const [to, setTo] = useState(1)
  const [os, setOs] = useState<OS>('macos')
  const [run, setRun] = useState<Run | null>(null)
  const [u, setU] = useState(1)

  const n = topo === 'direct' ? 2 : 3
  const active = hosts.slice(0, n)
  const edit = (i: number, patch: Partial<Host>) => { setHosts((h) => h.map((x, k) => (k === i ? { ...x, ...patch } : x))); setRun(null) }
  const reset = () => { setHosts(fresh()); setRun(null); setSel(0); setFrom(0); setTo(1) }
  const changeTopo = (t: Topology) => { setTopo(t); setRun(null); if (t === 'direct') { setSel((s) => Math.min(s, 1)); setFrom((f) => Math.min(f, 1)); setTo((x) => Math.min(x, 1)) } }
  const fixTo = (f: number) => { setFrom(f); if (to === f) setTo((f + 1) % n); setRun(null) }

  const go = () => {
    const res = ping(active, topo, from, to)
    setRun({ from, to, res, t0: performance.now() })
    setU(reducedMotion() ? 1 : 0)
    playSfx(res.ok ? 'done' : 'appear', { gain: 0.7, pitch: res.ok ? 2 : 0 })
  }
  useEffect(() => {
    if (!run || reducedMotion()) return
    let raf = 0
    const tick = (now: number) => {
      const k = clamp((now - run.t0) / 1800)
      setU(k)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run])

  const P = POS[topo]
  const path = (i: number, j: number) => (topo === 'direct' ? [P[i], P[j]] : [P[i], SWITCH, P[j]])
  const along = (pts: { x: number; y: number }[], d: number) => {
    const L = pts.slice(1).map((p, k) => Math.hypot(p.x - pts[k].x, p.y - pts[k].y)), tot = L.reduce((a, b) => a + b, 0)
    let r = clamp(d) * tot
    for (let k = 0; k < L.length; k++) { if (r <= L[k] || k === L.length - 1) { const f = L[k] ? r / L[k] : 0; return { x: mix(pts[k].x, pts[k + 1].x, f), y: mix(pts[k].y, pts[k + 1].y, f) } } r -= L[k] }
    return pts[0]
  }
  // où s'arrête le message quand le ping échoue (fraction du trajet aller)
  const stopAt = (res: PingResult) => {
    if (res.ok) return 1
    switch (res.reason) {
      case 'cable-src': case 'bad-config': case 'src-off': case 'other-network': return topo === 'switch' && res.reason === 'cable-src' ? 0.25 : 0
      case 'cable-dst': return topo === 'switch' ? 0.75 : 1
      default: return 1
    }
  }
  const ex = run?.res
  const pts = run ? path(run.from, run.to) : []
  let pkt: { x: number; y: number; back: boolean } | null = null
  let cross: { x: number; y: number } | null = null
  if (run && ex) {
    const stop = stopAt(ex)
    if (ex.ok) pkt = u < 0.5 ? { ...along(pts, u * 2), back: false } : { ...along(pts, 1 - (u - 0.5) * 2), back: true }
    else { const d = Math.min(stop, clamp(u * 2) * stop || 0); if (stop === 0) cross = { x: P[run.from].x, y: P[run.from].y - 52 }; else if (u >= 0.5) cross = along(pts, stop); else pkt = { ...along(pts, d), back: false } }
    if (!ex.ok && stop > 0 && u >= 0.5) pkt = null
  }
  const showResult = run && u >= 0.99
  const h = active[sel] ?? active[0]
  const target = active[to]?.ip ?? ''
  const cmd = commands(os, h.ip, h.mask, target)
  const dup = useMemo(() => new Set(active.filter((x, i) => active.some((y, k) => k !== i && y.ip.trim() === x.ip.trim())).map((x) => x.name)), [active])
  const bad = (i: number) => run && !run.res.ok && run.res.blame && ((run.res.blame === 'src' || run.res.blame === 'link-src') ? i === run.from : i === run.to)

  const wireColor = (i: number) => (!active[i].cable ? BAD : 'rgba(255,255,255,.35)')

  return (
    <div className="grid gap-4 lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto scroll-thin">
        <div className="glass p-3">
          <svg viewBox="0 0 1000 360" className="w-full" role="img" aria-label={`Petit réseau de ${n} ordinateurs`}>
            {topo === 'direct' ? (
              <>
                <Wire x1={P[0].x + 45} y1={P[0].y} x2={P[1].x - 45} y2={P[1].y} color={active[0].cable && active[1].cable ? LINK : BAD} width={3.5} dashed={!(active[0].cable && active[1].cable)} />
                {!(active[0].cable && active[1].cable) && <Chip x={500} y={P[0].y - 30} text="câble débranché" bad />}
              </>
            ) : (
              <>
                {P.map((p, i) => <Wire key={i} x1={SWITCH.x} y1={SWITCH.y + 28} x2={p.x} y2={p.y - 36} color={wireColor(i)} width={2.4} dashed={!active[i].cable} />)}
                <Device x={SWITCH.x} y={SWITCH.y} kind="switch" label="Switch" color={NET} />
              </>
            )}
            {P.map((p, i) => (
              <g key={i} onClick={() => setSel(i)} style={{ cursor: 'pointer' }}>
                <Device x={p.x} y={p.y} kind="laptop" label={`Ordinateur ${active[i].name}`} color={active[i].on ? (sel === i ? APP : '#ffffff') : '#6b7090'} glow={sel === i ? 0.5 : bad(i) ? 0.8 : 0} o={active[i].on ? 1 : 0.55} />
                <text x={p.x} y={p.y + 88} textAnchor="middle" fontSize="15" fontWeight={600} fontFamily="Geist Mono, monospace" fill={dup.has(active[i].name) ? BAD : '#fff'}>{active[i].ip}</text>
                <text x={p.x} y={p.y + 106} textAnchor="middle" fontSize="11.5" fontFamily="Geist Mono, monospace" fill="rgba(255,255,255,.5)">{active[i].mask}</text>
                {active[i].firewall && <text x={p.x + 52} y={p.y - 28} fontSize="18">🛡</text>}
              </g>
            ))}
            {pkt && <Pkt x={pkt.x} y={pkt.y} n={pkt.back ? '↩' : '?'} color={pkt.back ? OK : MSG_COLOR} w={30} h={22} />}
            {cross && <g transform={`translate(${cross.x} ${cross.y})`}><circle r={14} fill="rgba(255,107,107,.18)" stroke={BAD} /><path d="M-5 -5L5 5M5 -5L-5 5" stroke={BAD} strokeWidth={2.2} strokeLinecap="round" /></g>}
            {showResult && ex?.ok && <Chip x={500} y={topo === 'direct' ? 130 : 160} text={`✓ réponse en ${String(ex.ms).replace('.', ',')} ms`} mono color={OK} />}
          </svg>
        </div>
        <div className="rounded-2xl border px-4 py-3" style={{ borderColor: !showResult ? 'rgba(255,255,255,.1)' : ex?.ok ? 'rgba(196,240,107,.5)' : 'rgba(255,107,107,.5)', background: !showResult ? 'rgba(255,255,255,.03)' : ex?.ok ? 'rgba(196,240,107,.06)' : 'rgba(255,107,107,.06)' }} aria-live="polite">
          {showResult && ex ? (
            <><div className="font-display text-[14px]" style={{ color: ex.ok ? OK : BAD }}>{ex.ok ? '✓ ' : '✕ '}{ex.title}</div><p className="mt-1 text-[13.5px] leading-relaxed text-white/80">{ex.explain}</p></>
          ) : (
            <p className="text-[13.5px] text-white/50">{run ? 'Le message est en route…' : 'Réglez le réseau à droite, choisissez qui ping qui, puis lancez le ping. Chaque échec est expliqué.'}</p>
          )}
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="mb-2 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Système d’exploitation">
            <span className="eyebrow mr-2">Commandes pour {h.name}</span>
            {(Object.keys(OS_LABEL) as OS[]).map((k) => (
              <button key={k} role="tab" aria-selected={os === k} onClick={() => setOs(k)} className="chip hover:bg-white/10" style={os === k ? { borderColor: 'rgba(139,123,255,.7)', background: 'rgba(139,123,255,.2)' } : undefined}>{OS_LABEL[k]}</button>
            ))}
          </div>
          <dl className="space-y-2 font-mono text-[12.5px]">
            {([['Voir son adresse', cmd.showIp], ['Régler l’adresse à la main', cmd.setIp], ['Tester le voisin', cmd.ping], ['Voir les voisins connus', cmd.neighbours]] as const).map(([label, c]) => (
              <div key={label}><dt className="text-[11.5px] text-white/45" style={{ fontFamily: 'var(--font-sans, Geist, sans-serif)' }}>{label}</dt><dd className="mt-0.5 overflow-x-auto whitespace-nowrap rounded-lg bg-white/[.05] px-2.5 py-1.5 text-white/90">{c}</dd></div>
            ))}
          </dl>
        </div>
      </div>
      <aside className="glass flex flex-col gap-4 p-5 lg:min-h-0 lg:overflow-y-auto">
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/[.08] px-3.5 py-3 text-[13px] leading-snug"><Lightbulb size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" /><span>Cliquez sur un ordinateur pour le régler. Essayez les pannes proposées : chacune a une cause différente.</span></div>
        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">Branchement</div>
          <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Type de branchement">
            <button role="radio" aria-checked={topo === 'direct'} className="seg" data-active={topo === 'direct'} onClick={() => changeTopo('direct')}><b>2 machines</b><span>câble direct</span></button>
            <button role="radio" aria-checked={topo === 'switch'} className="seg" data-active={topo === 'switch'} onClick={() => changeTopo('switch')}><b>3 machines</b><span>avec un switch</span></button>
          </div>
        </div>
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="flex items-center justify-between"><div className="eyebrow">Ordinateur {h.name}</div>
            <div className="flex gap-1" role="tablist" aria-label="Ordinateur à régler">{active.map((x, i) => <button key={x.name} role="tab" aria-selected={sel === i} onClick={() => setSel(i)} className="icon-btn !h-7 !w-7 font-mono text-[12px]" data-active={sel === i}>{x.name}</button>)}</div></div>
          <label className="block"><span className="text-[12px] text-white/55">Adresse IP</span>
            <input value={h.ip} onChange={(e) => edit(sel, { ip: e.target.value })} spellCheck={false} aria-invalid={!parseIp(h.ip)} className="mt-1 w-full rounded-xl border bg-white/[.05] px-3 py-2 font-mono text-[13.5px] outline-none focus:border-[var(--accent)]" style={{ borderColor: parseIp(h.ip) ? 'rgba(255,255,255,.15)' : BAD }} /></label>
          <label className="block"><span className="text-[12px] text-white/55">Masque de sous-réseau</span>
            <select value={h.mask} onChange={(e) => edit(sel, { mask: e.target.value })} className="mt-1 w-full rounded-xl border border-white/15 bg-[#14172e] px-3 py-2 font-mono text-[13.5px] outline-none focus:border-[var(--accent)]">{MASKS.map((m) => <option key={m}>{m}</option>)}{!MASKS.includes(h.mask) && <option>{h.mask}</option>}</select></label>
          <p className="font-mono text-[11.5px] text-white/45">{validMask(h.mask) && parseIp(h.ip) ? `réseau de ${h.name} : ${networkOf(h.ip, h.mask)}` : 'adresse ou masque invalide'}</p>
          <div className="grid gap-1.5">
            {([['cable', 'Câble branché'], ['on', 'Machine allumée'], ['firewall', 'Pare-feu actif']] as const).map(([k, label]) => (
              <label key={k} className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 px-3 py-1.5 text-[13px]"><span>{label}</span>
                <input type="checkbox" checked={h[k]} onChange={(e) => edit(sel, { [k]: e.target.checked })} className="h-4 w-4 accent-[var(--accent)]" aria-label={label} /></label>
            ))}
          </div>
        </div>
        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">Ping</div>
          <div className="flex items-center gap-2 text-[13px]">
            <select value={from} onChange={(e) => fixTo(Number(e.target.value))} aria-label="Machine qui envoie" className="flex-1 rounded-xl border border-white/15 bg-[#14172e] px-2 py-2">{active.map((x, i) => <option key={x.name} value={i}>{x.name}</option>)}</select>
            <span className="text-white/45">→</span>
            <select value={to} onChange={(e) => { setTo(Number(e.target.value)); setRun(null) }} aria-label="Machine visée" className="flex-1 rounded-xl border border-white/15 bg-[#14172e] px-2 py-2">{active.map((x, i) => i !== from && <option key={x.name} value={i}>{x.name}</option>)}</select>
          </div>
          <button className="btn-primary w-full justify-center !h-11" onClick={go} disabled={from === to}><Send size={16} /> Lancer le ping</button>
        </div>
        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">Provoquer une panne</div>
          <div className="flex flex-wrap gap-1.5">
            {FAULTS.map((f) => <button key={f.id} className="chip hover:bg-white/10" onClick={() => { setHosts((x) => f.apply(x)); setRun(null) }}>{f.label}</button>)}
          </div>
          <button className="btn-ghost w-full justify-center !h-10" onClick={reset}><RotateCcw size={16} /> Tout remettre en ordre</button>
        </div>
      </aside>
    </div>
  )
}
