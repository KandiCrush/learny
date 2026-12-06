import { useState } from 'react'
import { Lightbulb, RotateCcw } from 'lucide-react'
import { Chip, Device, Wire } from '../../components/NetNodes'
import { bitsOf, ipFromBits, maskBits, nextHop, privateRangeOf, split, subnetOf } from '../../lib/ipv4'
import { parseIp } from '../../lib/lan'
import { BAD, LAYERS, MSG_COLOR, OK } from '../../lib/network'
import { cellX, rowWidth } from './visuals'

/**
 * Atelier IP : deux onglets.
 *  - « Calculatrice » : une adresse et un slash ; cliquer sur un bit le retourne. Le moteur (src/lib/ipv4.ts) donne
 *    masque, réseau, diffusion, plage, privée ou publique, et le découpage en sous-réseaux.
 *  - « Passerelle » : une machine décide, avec son masque, d'envoyer en direct ou à la passerelle (et pourquoi ça échoue).
 */
const APP = LAYERS[0].color, NET = LAYERS[2].color, LINK = LAYERS[3].color, HOST = MSG_COLOR
const fmt = (n: number) => n.toLocaleString('fr-FR').replace(/ | /g, ' ')
type Tab = 'calc' | 'gw'

export function Explore() {
  const [tab, setTab] = useState<Tab>('calc')
  return (
    <div className="flex min-h-full flex-col gap-3 lg:h-full lg:min-h-0">
      <div role="tablist" aria-label="Mode du laboratoire" className="flex shrink-0 gap-1.5 self-start rounded-full border border-white/10 bg-white/[.04] p-1">
        {([['calc', 'Calculatrice', 'Bits, masque, plage, sous-réseaux'], ['gw', 'Passerelle', 'Direct ou via la passerelle ?']] as const).map(([id, name, hint]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} title={hint}
            className="rounded-full px-4 py-1.5 font-display text-[12.5px] transition-colors" style={{ background: tab === id ? 'rgba(139,123,255,.28)' : 'transparent', color: tab === id ? '#fff' : 'rgba(238,240,255,.6)', boxShadow: tab === id ? 'inset 0 0 0 1px rgba(139,123,255,.6)' : undefined }}>{name}</button>
        ))}
      </div>
      <div className="min-h-0 flex-1">{tab === 'calc' ? <Calc /> : <Gateway />}</div>
    </div>
  )
}

function Cell({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[.03] px-3.5 py-2.5">
      <div className="eyebrow">{label}</div>
      <div className="mt-0.5 font-mono text-[15.5px]" style={{ color: color ?? '#fff' }}>{value}</div>
    </div>
  )
}

/* ================================================================== */
/* Onglet 1 — calculatrice                                             */
/* ================================================================== */
const PREFIXES = [8, 16, 24, 25, 26, 28]
function Calc() {
  const [ip, setIp] = useState('192.168.1.10')
  const [prefix, setPrefix] = useState(24)
  const [borrow, setBorrow] = useState(1)
  const valid = !!parseIp(ip)
  const s = valid ? subnetOf(ip, prefix) : null
  const b = valid ? bitsOf(ip) : '0'.repeat(32)
  const flip = (i: number) => { if (!valid) return; setIp(ipFromBits(b.slice(0, i) + (b[i] === '1' ? '0' : '1') + b.slice(i + 1))) }
  const priv = valid ? privateRangeOf(ip) : null
  const subs = valid && prefix + borrow <= 30 ? split(ip, prefix, borrow) : []
  const CW = 22, GAP = 3, OG = 12, X0 = (1000 - rowWidth(32, CW, GAP, OG)) / 2
  const col = (i: number) => (i < prefix ? NET : HOST)

  return (
    <div className="grid gap-4 lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto scroll-thin">
        <div className="glass p-3">
          <svg viewBox="0 0 1000 150" className="w-full" role="group" aria-label="Les 32 bits de l'adresse : cliquez sur un bit pour le retourner">
            <text x={X0} y={22} fontSize="11.5" letterSpacing="2.2" fill="rgba(255,255,255,.5)" fontFamily="Geist Mono, monospace">CLIQUEZ SUR UN BIT POUR LE RETOURNER</text>
            {b.split('').map((bit, i) => {
              const x = cellX(X0, i, CW, GAP, OG), c = col(i)
              return (
                <g key={i} role="button" tabIndex={0} aria-label={`Bit ${i + 1} : ${bit}`} onClick={() => flip(i)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), flip(i))} style={{ cursor: valid ? 'pointer' : 'default' }}>
                  <rect x={x} y={40} width={CW} height={30} rx={5} fill={c} fillOpacity={bit === '1' ? 0.38 : 0.1} stroke={c} strokeOpacity={bit === '1' ? 0.95 : 0.45} />
                  <text x={x + CW / 2} y={60} textAnchor="middle" fontSize="13" fontWeight={bit === '1' ? 700 : 500} fill={bit === '1' ? '#fff' : 'rgba(255,255,255,.55)'} fontFamily="Geist Mono, monospace">{bit}</text>
                </g>
              )
            })}
            {valid && <>
              <path d={`M${X0} 80 v6 H${cellX(X0, prefix - 1, CW, GAP, OG) + CW} v-6`} fill="none" stroke={NET} strokeWidth={2} />
              <text x={(X0 + cellX(X0, prefix - 1, CW, GAP, OG) + CW) / 2} y={104} textAnchor="middle" fontSize="12.5" fill={NET} fontFamily="Geist, sans-serif">réseau · {prefix} bits</text>
              <path d={`M${cellX(X0, prefix, CW, GAP, OG)} 80 v6 H${cellX(X0, 31, CW, GAP, OG) + CW} v-6`} fill="none" stroke={HOST} strokeWidth={2} />
              <text x={(cellX(X0, prefix, CW, GAP, OG) + cellX(X0, 31, CW, GAP, OG) + CW) / 2} y={104} textAnchor="middle" fontSize="12.5" fill={HOST} fontFamily="Geist, sans-serif">machine · {32 - prefix} bits</text>
            </>}
            <text x={500} y={136} textAnchor="middle" fontSize="19" fontWeight={700} fill="#fff" fontFamily="Geist Mono, monospace">{valid ? `${ip} / ${prefix}` : 'adresse invalide'}</text>
          </svg>
        </div>
        {s ? (
          <div className="grid grid-cols-2 gap-2 xl:grid-cols-3">
            <Cell label="Masque" value={s.mask} color={NET} />
            <Cell label="Adresse du réseau" value={s.network} color={LINK} />
            <Cell label="Adresse de diffusion" value={s.broadcast} color={HOST} />
            <Cell label="Première machine" value={s.first} />
            <Cell label="Dernière machine" value={s.last} />
            <Cell label="Machines utilisables" value={`${fmt(s.hosts)}  (2^${32 - prefix} − 2)`} color={OK} />
            <div className="col-span-2 rounded-2xl border px-3.5 py-2.5 xl:col-span-3" style={{ borderColor: priv ? 'rgba(94,234,212,.5)' : 'rgba(255,184,77,.5)' }}>
              <div className="eyebrow">Type d’adresse</div>
              <div className="mt-0.5 text-[14px]">{priv ? <><b style={{ color: NET }}>Privée</b> — plage {priv.cidr} ({priv.note}) : invisible sur Internet.</> : <><b style={{ color: LINK }}>Publique</b> (ou spéciale) — hors des trois plages privées.</>}</div>
            </div>
          </div>
        ) : <div className="rounded-2xl border border-[#ff6b6b]/50 bg-[#ff6b6b]/[.06] px-4 py-3 text-[13.5px]">Une adresse IPv4 s’écrit avec quatre nombres de 0 à 255 séparés par des points, par exemple 192.168.1.10.</div>}
        {s && (
          <div className="rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
            <div className="mb-2 flex flex-wrap items-center gap-2"><span className="eyebrow">Découper ce réseau</span>
              {[1, 2, 3].map((k) => <button key={k} className="chip hover:bg-white/10" disabled={prefix + k > 30} onClick={() => setBorrow(k)} style={borrow === k ? { borderColor: 'rgba(139,123,255,.7)', background: 'rgba(139,123,255,.2)' } : undefined}>{2 ** k} sous-réseaux (/{prefix + k})</button>)}</div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-[12.5px]"><caption className="sr-only">Sous-réseaux obtenus</caption>
                <thead className="text-[11px] text-white/40"><tr><th className="py-1 font-medium">Réseau</th><th className="font-medium">Première → dernière machine</th><th className="font-medium">Diffusion</th><th className="font-medium">Machines</th></tr></thead>
                <tbody>{subs.map((x) => {
                  const here = subnetOf(ip, x.prefix)!.network === x.network
                  return <tr key={x.network} className="border-t border-white/[.07] font-mono" style={here ? { background: 'rgba(139,123,255,.12)' } : undefined}><td className="py-1.5">{x.network}/{x.prefix}{here && <span className="ml-1 text-[var(--accent)]">◀ vous</span>}</td><td className="text-white/75">{x.first} → {x.last}</td><td className="text-white/60">{x.broadcast}</td><td>{fmt(x.hosts)}</td></tr>
                })}</tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      <aside className="glass flex flex-col gap-4 p-5 lg:min-h-0 lg:overflow-y-auto">
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/[.08] px-3.5 py-3 text-[13px] leading-snug"><Lightbulb size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" /><span>Faites glisser le slash : le trait entre réseau et machine se déplace, et le nombre de machines change de moitié à chaque bit.</span></div>
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <label className="block"><span className="eyebrow">Adresse IP</span>
            <input value={ip} onChange={(e) => setIp(e.target.value)} spellCheck={false} aria-invalid={!valid} className="mt-1 w-full rounded-xl border bg-white/[.05] px-3 py-2 font-mono text-[14px] outline-none focus:border-[var(--accent)]" style={{ borderColor: valid ? 'rgba(255,255,255,.15)' : BAD }} /></label>
          <label className="block"><div className="flex justify-between"><span className="text-[12px] text-white/55">Slash (bits du réseau)</span><b className="font-mono text-[var(--mint)]">/{prefix}</b></div>
            <input type="range" className="range mt-1" min={8} max={30} step={1} value={prefix} onChange={(e) => setPrefix(Number(e.target.value))} aria-label="Nombre de bits du réseau" /></label>
          <div className="flex flex-wrap gap-1.5">{PREFIXES.map((p) => <button key={p} className="chip hover:bg-white/10" onClick={() => setPrefix(p)} style={prefix === p ? { borderColor: 'rgba(139,123,255,.7)', background: 'rgba(139,123,255,.2)' } : undefined}>/{p}</button>)}</div>
          <p className="font-mono text-[11.5px] text-white/45">masque en binaire : {maskBits(prefix).match(/.{8}/g)!.join('.')}</p>
        </div>
        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">Exemples</div>
          <div className="flex flex-wrap gap-1.5">
            {([['Maison', '192.168.1.10', 24], ['Entreprise', '10.20.30.40', 16], ['Petit service', '192.168.1.130', 26], ['Publique', '8.8.8.8', 24]] as const).map(([n, a, p]) => <button key={n} className="chip hover:bg-white/10" onClick={() => { setIp(a); setPrefix(p); setBorrow(1) }}>{n}</button>)}
          </div>
          <button className="btn-ghost w-full justify-center !h-10" onClick={() => { setIp('192.168.1.10'); setPrefix(24); setBorrow(1) }}><RotateCcw size={16} /> Réinitialiser</button>
        </div>
      </aside>
    </div>
  )
}

/* ================================================================== */
/* Onglet 2 — passerelle                                               */
/* ================================================================== */
function Gateway() {
  const [ip, setIp] = useState('192.168.1.10')
  const [prefix, setPrefix] = useState(24)
  const [gw, setGw] = useState('192.168.1.1')
  const [dst, setDst] = useState('8.8.8.8')
  const mine = subnetOf(ip, prefix)
  const r = mine ? nextHop(ip, prefix, dst, gw) : null
  const ok = r && (r.kind === 'direct' || (r.kind === 'gateway' && r.ok))
  const A = { x: 130, y: 150 }, B = { x: 480, y: 70 }, G = { x: 480, y: 230 }, S = { x: 860, y: 230 }
  const tone = !r ? '#fff' : r.kind === 'direct' ? NET : r.kind === 'gateway' && r.ok ? APP : BAD
  return (
    <div className="grid gap-4 lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto scroll-thin">
        <div className="glass p-3">
          <svg viewBox="0 0 1000 320" className="w-full" role="img" aria-label="Chemin d'un message : direct ou via la passerelle">
            <Wire x1={A.x + 40} y1={A.y - 10} x2={B.x - 40} y2={B.y} color={r?.kind === 'direct' ? NET : 'rgba(255,255,255,.2)'} width={r?.kind === 'direct' ? 3.5 : 2} />
            <Wire x1={A.x + 40} y1={A.y + 10} x2={G.x - 40} y2={G.y} color={r?.kind === 'gateway' ? tone : 'rgba(255,255,255,.2)'} width={r?.kind === 'gateway' ? 3.5 : 2} dashed={r?.kind === 'gateway' && !r.ok} />
            <Wire x1={G.x + 40} y1={G.y} x2={S.x - 40} y2={S.y} color={r?.kind === 'gateway' && r.ok ? APP : 'rgba(255,255,255,.2)'} width={r?.kind === 'gateway' && r.ok ? 3.5 : 2} dashed />
            <Device x={A.x} y={A.y} kind="laptop" label="Votre machine" sub={`${ip}/${prefix}`} color={APP} glow={0.4} />
            <Device x={B.x} y={B.y} kind="laptop" label="Même réseau" sub={mine ? `${mine.first} → ${mine.last}` : ''} color={NET} s={0.85} glow={r?.kind === 'direct' ? 0.8 : 0} />
            <Device x={G.x} y={G.y} kind="box" label="Passerelle" sub={gw || 'aucune'} color={APP} s={0.9} glow={r?.kind === 'gateway' && r.ok ? 0.8 : 0} />
            <Device x={S.x} y={S.y} kind="cloud" label="Autres réseaux" color={APP} s={0.9} />
            {r && <Chip x={500} y={300} text={r.kind === 'direct' ? 'envoi direct' : r.kind === 'gateway' && r.ok ? 'envoi à la passerelle' : 'impossible'} color={tone} bad={!ok} />}
          </svg>
        </div>
        <div className="rounded-2xl border px-4 py-3" style={{ borderColor: ok ? 'rgba(196,240,107,.5)' : 'rgba(255,107,107,.5)', background: ok ? 'rgba(196,240,107,.06)' : 'rgba(255,107,107,.06)' }} aria-live="polite">
          {!mine ? <p className="text-[13.5px]">Adresse de la machine invalide.</p> : r?.kind === 'invalid' ? <p className="text-[13.5px]">Destination invalide.</p> : r?.kind === 'direct' ? (
            <><div className="font-display text-[14px]" style={{ color: OK }}>✓ Même réseau : envoi direct</div><p className="mt-1 text-[13.5px] leading-relaxed text-white/80">{dst} ET {mine.mask} = {subnetOf(dst, prefix)?.network}, comme {ip} ET {mine.mask} = {mine.network}. Le message part directement, sans passerelle.</p></>
          ) : r?.kind === 'gateway' && r.ok ? (
            <><div className="font-display text-[14px]" style={{ color: OK }}>✓ Autre réseau : envoi à la passerelle</div><p className="mt-1 text-[13.5px] leading-relaxed text-white/80">{dst} est dans le réseau {subnetOf(dst, prefix)?.network}, pas dans {mine.network}. La machine confie le message à la passerelle {gw}, qui est bien dans son réseau.</p></>
          ) : (
            <><div className="font-display text-[14px]" style={{ color: BAD }}>✕ Le message ne peut pas partir</div><p className="mt-1 text-[13.5px] leading-relaxed text-white/80">{r?.kind === 'gateway' ? r.why : ''}</p></>
          )}
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[.03] p-3.5 text-[13px] leading-relaxed text-white/70">
          <b className="text-white">La règle de la machine :</b> elle applique son masque à l’adresse visée. Même résultat que pour sa propre adresse → même réseau → envoi direct. Sinon → passerelle. Et la passerelle doit elle-même être dans le même réseau que la machine.
        </div>
      </div>
      <aside className="glass flex flex-col gap-4 p-5 lg:min-h-0 lg:overflow-y-auto">
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/[.08] px-3.5 py-3 text-[13px] leading-snug"><Lightbulb size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" /><span>Changez la destination, puis cassez la passerelle (une adresse hors du réseau) pour voir l’erreur classique.</span></div>
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          {([['Adresse de la machine', ip, setIp], ['Passerelle', gw, setGw], ['Destination', dst, setDst]] as const).map(([label, v, set]) => (
            <label key={label} className="block"><span className="eyebrow">{label}</span>
              <input value={v} onChange={(e) => set(e.target.value)} spellCheck={false} aria-invalid={v !== '' && !parseIp(v)} className="mt-1 w-full rounded-xl border bg-white/[.05] px-3 py-2 font-mono text-[14px] outline-none focus:border-[var(--accent)]" style={{ borderColor: v === '' || parseIp(v) ? 'rgba(255,255,255,.15)' : BAD }} /></label>
          ))}
          <label className="block"><div className="flex justify-between"><span className="text-[12px] text-white/55">Slash du réseau</span><b className="font-mono text-[var(--mint)]">/{prefix}</b></div>
            <input type="range" className="range mt-1" min={8} max={30} step={1} value={prefix} onChange={(e) => setPrefix(Number(e.target.value))} aria-label="Nombre de bits du réseau" /></label>
        </div>
        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">Destinations types</div>
          <div className="flex flex-wrap gap-1.5">
            {([['Voisin', '192.168.1.20'], ['Internet', '8.8.8.8'], ['Autre sous-réseau', '192.168.2.5']] as const).map(([n, a]) => <button key={n} className="chip hover:bg-white/10" onClick={() => setDst(a)}>{n}</button>)}
          </div>
          <div className="eyebrow pt-1">Passerelles</div>
          <div className="flex flex-wrap gap-1.5">
            {([['Correcte', '192.168.1.1'], ['Hors du réseau', '10.0.0.1'], ['Aucune', '']] as const).map(([n, a]) => <button key={n} className="chip hover:bg-white/10" onClick={() => setGw(a)}>{n}</button>)}
          </div>
          <button className="btn-ghost w-full justify-center !h-10" onClick={() => { setIp('192.168.1.10'); setPrefix(24); setGw('192.168.1.1'); setDst('8.8.8.8') }}><RotateCcw size={16} /> Réinitialiser</button>
        </div>
      </aside>
    </div>
  )
}
