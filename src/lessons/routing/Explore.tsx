import { useEffect, useMemo, useState } from 'react'
import { Lightbulb, Plus, RotateCcw, Send, Trash2 } from 'lucide-react'
import { playSfx } from '../../audio/sfx'
import { Chip, Device, Wire } from '../../components/NetNodes'
import { parseIp } from '../../lib/lan'
import { reducedMotion } from '../../lib/motion'
import { BAD, LAYERS, MSG_COLOR, OK } from '../../lib/network'
import { HOP_MS, type Nat, type Router, TOPOLOGY, cidr, inbound, lookupRoute, newNat, outbound, trace, type NatEntry } from '../../lib/routing'

/**
 * Laboratoire « Routage et NAT » : deux onglets.
 *  - « Trajet » : un paquet traverse la box, le fournisseur, le cœur de réseau… ; le moteur (src/lib/routing.ts) lit les
 *    tables, retire 1 au TTL à chaque saut, et explique pourquoi un paquet arrive ou non (boucle, route absente, TTL).
 *  - « NAT » : des machines de la maison ouvrent des connexions ; la box remplit sa table de ports, rend les réponses,
 *    jette les paquets sans correspondance, et applique des redirections de ports.
 */
const APP = LAYERS[0].color, PRIV = LAYERS[2].color, PUB = LAYERS[3].color
type Tab = 'path' | 'nat'

export function Explore() {
  const [tab, setTab] = useState<Tab>('path')
  return (
    <div className="flex min-h-full flex-col gap-3 lg:h-full lg:min-h-0">
      <div role="tablist" aria-label="Mode du laboratoire" className="flex shrink-0 gap-1.5 self-start rounded-full border border-white/10 bg-white/[.04] p-1">
        {([['path', 'Trajet', 'Routeurs, tables et TTL'], ['nat', 'NAT', 'Table de ports et redirections']] as const).map(([id, name, hint]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} title={hint}
            className="rounded-full px-4 py-1.5 font-display text-[12.5px] transition-colors" style={{ background: tab === id ? 'rgba(139,123,255,.28)' : 'transparent', color: tab === id ? '#fff' : 'rgba(238,240,255,.6)', boxShadow: tab === id ? 'inset 0 0 0 1px rgba(139,123,255,.6)' : undefined }}>{name}</button>
        ))}
      </div>
      <div className="min-h-0 flex-1">{tab === 'path' ? <PathLab /> : <NatLab />}</div>
    </div>
  )
}

/* ================================================================== */
/* Onglet 1 — trajet                                                   */
/* ================================================================== */
const DESTS = [['Serveur 192.0.2.44', '192.0.2.44'], ['Internet 8.8.8.8', '8.8.8.8'], ['Ma maison 192.168.1.50', '192.168.1.50'], ['Inconnue 198.51.100.77', '198.51.100.77']] as const
const NODE_X = [80, 270, 460, 650, 840]
const KIND = ['box', 'router', 'router', 'router', 'router'] as const
type Fault = 'nodefault' | 'loop' | 'cut'
const FAULT_LABEL: Record<Fault, string> = { nodefault: 'La box perd sa route par défaut', loop: 'Boucle entre fournisseur et cœur', cut: 'Le cœur oublie les routes vers l’hébergeur' }

function applyFaults(base: Router[], faults: Fault[]): Router[] {
  return base.map((r) => {
    let table = r.table
    if (faults.includes('nodefault') && r.id === 'box') table = table.filter((x) => x.prefix !== 0)
    if (faults.includes('loop') && r.id === 'r2') table = [...table.filter((x) => x.dest !== '192.0.2.0'), { dest: '192.0.2.0', prefix: 24, via: '198.51.100.1', iface: 'eth0' }]
    if (faults.includes('cut') && r.id === 'r2') table = table.filter((x) => x.dest !== '192.0.2.0' && x.dest !== '8.8.8.0')
    return { ...r, table }
  })
}

function PathLab() {
  const [dst, setDst] = useState('192.0.2.44')
  const [ttl, setTtl] = useState(16)
  const [faults, setFaults] = useState<Fault[]>([])
  const [sel, setSel] = useState(0)
  const [run, setRun] = useState<{ dst: string; ttl: number } | null>(null)
  const [shown, setShown] = useState(0)
  const routers = useMemo(() => applyFaults(TOPOLOGY(), faults), [faults])
  const tr = useMemo(() => (run ? trace(routers, 'box', run.dst, run.ttl, '192.168.1.1') : null), [routers, run])
  const valid = !!parseIp(dst)

  const send = () => { setRun({ dst, ttl }); setShown(reducedMotion() ? 99 : 0); playSfx('enter', { gain: 0.6 }) }
  useEffect(() => {
    if (!tr || reducedMotion() || shown >= tr.hops.length + 1) return
    const id = window.setTimeout(() => { setShown((s) => s + 1); playSfx('move', { gain: 0.35 }) }, 650)
    return () => window.clearTimeout(id)
  }, [tr, shown])
  const toggle = (f: Fault) => { setFaults((x) => (x.includes(f) ? x.filter((y) => y !== f) : [...x, f])); setRun(null); setShown(0) }
  const reset = () => { setFaults([]); setRun(null); setShown(0); setDst('192.0.2.44'); setTtl(16); setSel(0) }

  const done = !!tr && shown >= tr.hops.length + 1
  const visible = tr ? tr.hops.slice(0, Math.min(shown, tr.hops.length)) : []
  const last = tr && shown > 0 ? tr.hops[Math.min(shown, tr.hops.length) - 1] : null
  const lookup = valid ? lookupRoute(routers[sel].table, run?.dst ?? dst) : { matches: [], best: null }
  const Y = 110
  const trLines = tr ? tr.hops.map((h, i) => ` ${i + 1}  ${h.ingress.padEnd(14)} ${HOP_MS[Math.min(i, HOP_MS.length - 1)].toFixed(1)} ms`) : []

  return (
    <div className="grid gap-4 lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto scroll-thin">
        <div className="glass p-3">
          <svg viewBox="0 0 1000 250" className="w-full" role="img" aria-label="Le trajet d'un paquet de routeur en routeur">
            {NODE_X.slice(0, -1).map((x, i) => <Wire key={i} x1={x + 42} y1={Y} x2={NODE_X[i + 1] - 42} y2={Y} color={visible.length > i + 1 || (visible.length === i + 1 && last?.action === 'forward' && done) ? MSG_COLOR : 'rgba(255,255,255,.2)'} width={visible.length > i + 1 ? 3 : 2} />)}
            {routers.map((r, i) => {
              const hop = visible.find((h) => h.router.id === r.id)
              const cur = last?.router.id === r.id && !done
              return (
                <g key={r.id} onClick={() => setSel(i)} style={{ cursor: 'pointer' }}>
                  <Device x={NODE_X[i]} y={Y} kind={KIND[i]} label={r.name} color={sel === i ? PRIV : APP} glow={cur ? 0.9 : sel === i ? 0.35 : 0} s={0.88} />
                  {hop && <Chip x={NODE_X[i]} y={Y - 62} text={`TTL ${hop.ttlIn}`} mono color={hop.action === 'drop-ttl' ? BAD : PUB} bad={hop.action === 'drop-ttl'} />}
                </g>
              )
            })}
            {tr && done && tr.delivered && <Chip x={500} y={212} text={`✓ arrivé à ${run!.dst}`} mono color={OK} />}
            {tr && done && !tr.delivered && <Chip x={500} y={212} text={`✕ ${tr.reason}`} color={BAD} bad />}
            {tr && !done && last && <Chip x={500} y={212} text={`${last.router.name} : ${last.route ? cidr(last.route) : 'aucune route'}`} mono color={PUB} />}
            {tr && shown > 0 && !done && last && (() => { const i = routers.findIndex((r) => r.id === last.router.id); return <rect x={NODE_X[i] - 13} y={Y + 58} width={26} height={18} rx={5} fill={MSG_COLOR} fillOpacity={0.45} stroke={MSG_COLOR} /> })()}
            <text x={500} y={238} textAnchor="middle" fontSize="11.5" fill="rgba(255,255,255,.4)" fontFamily="Geist Mono, monospace">cliquez sur un routeur pour voir sa table</text>
          </svg>
        </div>
        <div className="rounded-2xl border px-4 py-3" style={{ borderColor: !done ? 'rgba(255,255,255,.1)' : tr!.delivered ? 'rgba(196,240,107,.5)' : 'rgba(255,107,107,.5)', background: !done ? 'rgba(255,255,255,.03)' : tr!.delivered ? 'rgba(196,240,107,.06)' : 'rgba(255,107,107,.06)' }} aria-live="polite">
          {done && tr ? (
            <><div className="font-display text-[14px]" style={{ color: tr.delivered ? OK : BAD }}>{tr.delivered ? `✓ Paquet livré en ${tr.hops.length} saut${tr.hops.length > 1 ? 's' : ''}` : '✕ Paquet perdu'}</div>
              <p className="mt-1 text-[13.5px] leading-relaxed text-white/80">{tr.delivered ? `La durée de vie est passée de ${run!.ttl} à ${tr.hops[tr.hops.length - 1].ttlIn}. Chaque routeur a décidé seul, avec sa propre table.` : `${tr.reason}.${tr.hops.some((h) => h.action === 'drop-ttl') ? ' Le paquet tournait en rond ou le TTL de départ était trop petit.' : ''}`}</p></>
          ) : <p className="text-[13.5px] text-white/50">{run ? 'Le paquet avance…' : 'Choisissez une destination, une durée de vie, puis envoyez le paquet. Provoquez une panne pour voir comment elle se manifeste.'}</p>}
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow mb-2">Table de {routers[sel].name}</div>
          <div className="overflow-x-auto"><table className="w-full min-w-[420px] text-left text-[12.5px]"><caption className="sr-only">Table de routage</caption>
            <thead className="text-[11px] text-white/40"><tr><th className="py-1 font-medium">Réseau</th><th className="font-medium">Voisin</th><th className="font-medium">Interface</th><th /></tr></thead>
            <tbody>{routers[sel].table.length === 0 && <tr><td colSpan={4} className="py-2 text-white/40">table vide</td></tr>}
              {routers[sel].table.map((r) => {
                const m = lookup.matches.includes(r), best = lookup.best === r
                return <tr key={cidr(r)} className="border-t border-white/[.07] font-mono" style={best ? { background: 'rgba(196,240,107,.1)' } : undefined}>
                  <td className="py-1.5">{cidr(r)}</td><td className="text-white/75">{r.via === 'direct' ? 'directement' : r.via}</td><td className="text-white/55">{r.iface}</td>
                  <td className="text-right text-[11.5px]" style={{ color: best ? OK : m ? PUB : 'transparent' }}>{best ? '✓ choisie' : m ? 'convient aussi' : '·'}</td></tr>
              })}</tbody></table></div>
          <div className="mt-2 flex flex-wrap gap-1.5 text-[11.5px] text-white/45">{routers[sel].ifaces.map((i) => <span key={i.name} className="rounded-lg border border-white/10 px-2 py-0.5 font-mono">{i.name} {i.ip} · {i.label}</span>)}</div>
        </div>
        {trLines.length > 0 && done && (
          <div className="rounded-2xl border border-white/10 bg-white/[.03] p-3.5"><div className="eyebrow mb-1.5">traceroute {run!.dst}</div>
            <pre className="overflow-x-auto font-mono text-[12px] leading-relaxed text-white/80">{trLines.join('\n')}{tr!.delivered ? `\n ${tr!.hops.length + 1}  ${run!.dst.padEnd(14)} ${HOP_MS[Math.min(tr!.hops.length, HOP_MS.length - 1)].toFixed(1)} ms` : '\n * * *'}</pre></div>
        )}
      </div>
      <aside className="glass flex flex-col gap-4 p-5 lg:min-h-0 lg:overflow-y-auto">
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/[.08] px-3.5 py-3 text-[13px] leading-snug"><Lightbulb size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" /><span>Mettez la durée de vie à 2 : le paquet est jeté en route. Créez la boucle : il tourne jusqu’à épuisement du TTL.</span></div>
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <label className="block"><span className="eyebrow">Destination</span>
            <input value={dst} onChange={(e) => setDst(e.target.value)} spellCheck={false} aria-invalid={!valid} className="mt-1 w-full rounded-xl border bg-white/[.05] px-3 py-2 font-mono text-[14px] outline-none focus:border-[var(--accent)]" style={{ borderColor: valid ? 'rgba(255,255,255,.15)' : BAD }} /></label>
          <div className="flex flex-wrap gap-1.5">{DESTS.map(([n, a]) => <button key={a} className="chip hover:bg-white/10" onClick={() => setDst(a)} style={dst === a ? { borderColor: 'rgba(139,123,255,.7)', background: 'rgba(139,123,255,.2)' } : undefined}>{n}</button>)}</div>
          <label className="block"><div className="flex justify-between"><span className="text-[12px] text-white/55">Durée de vie au départ (TTL)</span><b className="font-mono text-[var(--mint)]">{ttl}</b></div>
            <input type="range" className="range mt-1" min={1} max={16} step={1} value={ttl} onChange={(e) => setTtl(Number(e.target.value))} aria-label="Durée de vie au départ" /></label>
          <button className="btn-primary w-full justify-center !h-11" onClick={send} disabled={!valid}><Send size={16} /> Envoyer le paquet</button>
        </div>
        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">Provoquer une panne</div>
          {(Object.keys(FAULT_LABEL) as Fault[]).map((f) => (
            <label key={f} className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/10 px-3 py-1.5 text-[13px]"><span>{FAULT_LABEL[f]}</span>
              <input type="checkbox" checked={faults.includes(f)} onChange={() => toggle(f)} className="h-4 w-4 shrink-0 accent-[var(--accent)]" aria-label={FAULT_LABEL[f]} /></label>
          ))}
          <button className="btn-ghost w-full justify-center !h-10" onClick={reset}><RotateCcw size={16} /> Tout remettre en ordre</button>
        </div>
      </aside>
    </div>
  )
}

/* ================================================================== */
/* Onglet 2 — NAT                                                      */
/* ================================================================== */
const MACHINES = [{ n: 'A', ip: '192.168.1.10', kind: 'laptop' as const }, { n: 'B', ip: '192.168.1.11', kind: 'phone' as const }, { n: 'C', ip: '192.168.1.20', kind: 'server' as const }]
const SERVERS = [['Site web', '192.0.2.44', 80], ['Site web sécurisé', '192.0.2.44', 443], ['Autre serveur', '198.51.100.80', 443]] as const
interface Log { text: string; ok: boolean }

function NatLab() {
  const [nat, setNat] = useState<Nat>(() => newNat())
  const [m, setM] = useState(0)
  const [s, setS] = useState(0)
  const [nonce, setNonce] = useState(0)
  const [last, setLast] = useState<{ entry: NatEntry; created: boolean; src: string } | null>(null)
  const [log, setLog] = useState<Log[]>([])
  const [ext, setExt] = useState({ ip: '198.51.100.80', from: '51000', to: '40001' })
  const [fw, setFw] = useState({ out: '8080', ip: MACHINES[2].ip, inn: '80' })
  const push = (text: string, ok: boolean) => setLog((l) => [{ text, ok }, ...l].slice(0, 14))

  const sendOut = () => {
    const srcPort = 50000 + ((nonce * 7919) % 9000)
    const [, dIp, dPort] = SERVERS[s]
    const r = outbound(nat, MACHINES[m].ip, srcPort, dIp, dPort)
    setNat(r.nat); setLast({ entry: r.entry, created: r.created, src: MACHINES[m].ip }); setNonce((n) => n + 1)
    push(`${MACHINES[m].n} ${MACHINES[m].ip}:${srcPort} → ${dIp}:${dPort} · sort sous 203.0.113.7:${r.entry.outPort}`, true)
    playSfx('move', { gain: 0.5 })
  }
  const reply = () => {
    if (!last) return
    const e = last.entry
    const r = inbound(nat, e.dstIp, e.dstPort, e.outPort)
    push(`Réponse de ${e.dstIp}:${e.dstPort} sur le port ${e.outPort} → ${r.ok ? `${r.inIp}:${r.inPort}` : 'jetée'}`, r.ok)
    playSfx(r.ok ? 'done' : 'appear', { gain: 0.6 })
  }
  const sendExt = () => {
    const r = inbound(nat, ext.ip, Number(ext.from), Number(ext.to))
    push(`Extérieur ${ext.ip}:${ext.from} → box:${ext.to} : ${r.ok ? `livré à ${r.inIp}:${r.inPort} (${r.via})` : 'jeté, aucune ligne'}`, r.ok)
    playSfx(r.ok ? 'done' : 'appear', { gain: 0.6, pitch: r.ok ? 2 : 0 })
  }
  const addFw = () => {
    const out = Number(fw.out), inn = Number(fw.inn)
    if (!(out > 0 && out < 65536 && inn > 0 && inn < 65536) || nat.forwards.some((f) => f.outPort === out)) return
    setNat((n) => ({ ...n, forwards: [...n.forwards, { outPort: out, inIp: fw.ip, inPort: inn }] }))
    push(`Redirection ajoutée : port ${out} → ${fw.ip}:${inn}`, true)
  }
  const reset = () => { setNat(newNat()); setLast(null); setLog([]); setNonce(0) }

  const flash = last?.created
  const X = { x: 480, y: 130 }
  return (
    <div className="grid gap-4 lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto scroll-thin">
        <div className="glass p-3">
          <svg viewBox="0 0 1000 260" className="w-full" role="img" aria-label="Machines de la maison, box NAT et serveurs sur Internet">
            {MACHINES.map((x, i) => <Wire key={x.n} x1={130} y1={50 + i * 75} x2={X.x - 44} y2={X.y} color={m === i ? PRIV : 'rgba(255,255,255,.2)'} width={m === i ? 2.8 : 1.8} />)}
            <Wire x1={X.x + 44} y1={X.y} x2={820} y2={X.y} color={last ? PUB : 'rgba(255,255,255,.2)'} width={last ? 2.8 : 1.8} />
            {MACHINES.map((x, i) => <g key={x.n} onClick={() => setM(i)} style={{ cursor: 'pointer' }}><Device x={90} y={50 + i * 75} kind={x.kind} label={`${x.n} · ${x.ip}`} s={0.62} color={m === i ? PRIV : '#ffffff'} glow={m === i ? 0.4 : 0} /></g>)}
            <Device x={X.x} y={X.y} kind="box" label="Box · NAT" sub="203.0.113.7" color={PUB} glow={flash ? 0.7 : 0.2} />
            <Device x={880} y={X.y} kind="cloud" label="Internet" sub={`${SERVERS[s][1]}:${SERVERS[s][2]}`} color={PUB} s={0.95} />
            {last && <>
              <Chip x={270} y={X.y - 62} text={`${last.src}:${last.entry.inPort}`} mono color={PRIV} />
              <Chip x={690} y={X.y - 62} text={`203.0.113.7:${last.entry.outPort}`} mono color={PUB} />
            </>}
          </svg>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow mb-2">Table NAT de la box</div>
          {nat.entries.length === 0 && nat.forwards.length === 0 ? <p className="text-[13px] text-white/40">Vide. Envoyez une connexion depuis une machine.</p> : (
            <div className="overflow-x-auto"><table className="w-full min-w-[460px] text-left text-[12.5px]"><caption className="sr-only">Table de traduction</caption>
              <thead className="text-[11px] text-white/40"><tr><th className="py-1 font-medium">Machine interne</th><th className="font-medium">Port externe</th><th className="font-medium">Serveur</th><th className="font-medium">Origine</th></tr></thead>
              <tbody>{nat.entries.map((e) => <tr key={e.outPort} className="border-t border-white/[.07] font-mono" style={last?.entry.outPort === e.outPort ? { background: 'rgba(255,184,77,.1)' } : undefined}><td className="py-1.5">{e.inIp}:{e.inPort}</td><td style={{ color: PUB }}>{e.outPort}</td><td className="text-white/70">{e.dstIp}:{e.dstPort}</td><td className="text-white/45">connexion sortante</td></tr>)}
                {nat.forwards.map((f) => <tr key={`f${f.outPort}`} className="border-t border-white/[.07] font-mono"><td className="py-1.5">{f.inIp}:{f.inPort}</td><td style={{ color: OK }}>{f.outPort}</td><td className="text-white/70">tout le monde</td>
                  <td style={{ color: OK }}>redirection <button className="ml-2 align-middle text-white/50 hover:text-white" aria-label={`Supprimer la redirection du port ${f.outPort}`} onClick={() => setNat((n) => ({ ...n, forwards: n.forwards.filter((x) => x.outPort !== f.outPort) }))}><Trash2 size={13} /></button></td></tr>)}</tbody></table></div>
          )}
        </div>
        <ol className="space-y-1 rounded-2xl border border-white/10 bg-white/[.03] p-3.5 font-mono text-[12.5px]" aria-label="Journal" aria-live="polite">
          {log.length === 0 && <li className="text-white/35">Le journal apparaîtra ici.</li>}
          {log.map((l, i) => <li key={i} style={{ color: l.ok ? OK : BAD }}>{l.ok ? '✓' : '✕'} <span className="text-white/85">{l.text}</span></li>)}
        </ol>
      </div>
      <aside className="glass flex flex-col gap-4 p-5 lg:min-h-0 lg:overflow-y-auto">
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/[.08] px-3.5 py-3 text-[13px] leading-snug"><Lightbulb size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" /><span>Envoyez depuis A et B vers le même serveur : deux ports externes différents. Puis tentez d’entrer de l’extérieur.</span></div>
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">Depuis la maison</div>
          <div className="flex gap-1.5" role="radiogroup" aria-label="Machine qui envoie">{MACHINES.map((x, i) => <button key={x.n} role="radio" aria-checked={m === i} className="icon-btn !h-8 !w-8 font-mono text-[12.5px]" data-active={m === i} onClick={() => setM(i)}>{x.n}</button>)}</div>
          <select value={s} onChange={(e) => setS(Number(e.target.value))} aria-label="Serveur visé" className="w-full rounded-xl border border-white/15 bg-[#14172e] px-3 py-2 text-[13px]">{SERVERS.map(([n, ip, p], i) => <option key={n} value={i}>{n} · {ip}:{p}</option>)}</select>
          <div className="flex gap-2"><button className="btn-primary flex-1 justify-center !h-11" onClick={sendOut}><Send size={16} /> Envoyer</button><button className="btn-ghost flex-1 justify-center !h-11" onClick={reply} disabled={!last}>Réponse</button></div>
        </div>
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">Depuis l’extérieur (non sollicité)</div>
          <div className="grid grid-cols-3 gap-1.5 text-[12px]">
            <label className="col-span-3"><span className="text-white/55">Expéditeur</span><input value={ext.ip} onChange={(e) => setExt({ ...ext, ip: e.target.value })} className="mt-0.5 w-full rounded-lg border border-white/15 bg-white/[.05] px-2 py-1.5 font-mono text-[12.5px] outline-none" aria-label="Adresse de l’expéditeur" /></label>
            <label><span className="text-white/55">Son port</span><input value={ext.from} onChange={(e) => setExt({ ...ext, from: e.target.value })} className="mt-0.5 w-full rounded-lg border border-white/15 bg-white/[.05] px-2 py-1.5 font-mono text-[12.5px] outline-none" aria-label="Port de l’expéditeur" /></label>
            <label className="col-span-2"><span className="text-white/55">Port de la box visé</span><input value={ext.to} onChange={(e) => setExt({ ...ext, to: e.target.value })} className="mt-0.5 w-full rounded-lg border border-white/15 bg-white/[.05] px-2 py-1.5 font-mono text-[12.5px] outline-none" aria-label="Port de la box visé" /></label>
          </div>
          <button className="btn-ghost w-full justify-center !h-10" onClick={sendExt}>Envoyer vers la box</button>
        </div>
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">Redirection de ports</div>
          <div className="grid grid-cols-3 items-end gap-1.5 text-[12px]">
            <label><span className="text-white/55">Port box</span><input value={fw.out} onChange={(e) => setFw({ ...fw, out: e.target.value })} className="mt-0.5 w-full rounded-lg border border-white/15 bg-white/[.05] px-2 py-1.5 font-mono text-[12.5px] outline-none" aria-label="Port externe de la redirection" /></label>
            <label><span className="text-white/55">Machine</span><select value={fw.ip} onChange={(e) => setFw({ ...fw, ip: e.target.value })} className="mt-0.5 w-full rounded-lg border border-white/15 bg-[#14172e] px-1.5 py-1.5 font-mono text-[12px]" aria-label="Machine visée par la redirection">{MACHINES.map((x) => <option key={x.n} value={x.ip}>{x.n}</option>)}</select></label>
            <label><span className="text-white/55">Port</span><input value={fw.inn} onChange={(e) => setFw({ ...fw, inn: e.target.value })} className="mt-0.5 w-full rounded-lg border border-white/15 bg-white/[.05] px-2 py-1.5 font-mono text-[12.5px] outline-none" aria-label="Port de la machine" /></label>
          </div>
          <div className="flex gap-2"><button className="btn-ghost flex-1 justify-center !h-10" onClick={addFw}><Plus size={15} /> Ajouter la règle</button><button className="icon-btn !h-10 !w-10" onClick={reset} aria-label="Tout réinitialiser" title="Tout réinitialiser"><RotateCcw size={16} /></button></div>
          <p className="text-[11.5px] leading-snug text-white/45">Essai : règle 8080 → C:80, puis « Envoyer vers la box » avec le port 8080 visé.</p>
        </div>
      </aside>
    </div>
  )
}
