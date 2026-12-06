import { useEffect, useMemo, useRef, useState } from 'react'
import { Lightbulb, RotateCcw, Search, Trash2 } from 'lucide-react'
import { playSfx } from '../../audio/sfx'
import { Chip, Device, Wire } from '../../components/NetNodes'
import { type Cache, NODE_LABEL, type Node, RTYPES, type RType, type Rec, type Resolution, ZONE, emptyCache, fmtDuration, norm, resolve } from '../../lib/dns'
import { reducedMotion } from '../../lib/motion'
import { BAD, LAYERS, MSG_COLOR, OK } from '../../lib/network'
import { mix } from '../../lib/sceneKit'

/**
 * Laboratoire DNS : vous interrogez un petit annuaire fictif. Le moteur (src/lib/dns.ts) décide de TOUT : les caches
 * (ordinateur, résolveur, serveurs de noms), les durées de vie, les étapes (racine → extension → domaine), les erreurs.
 * Avancez l'horloge pour voir expirer les caches ; changez l'adresse du serveur pour voir la propagation.
 */
const APP = LAYERS[0].color, NET = LAYERS[2].color, LINK = LAYERS[3].color
const COLOR: Record<Node, string> = { client: APP, resolver: NET, root: LINK, tld: MSG_COLOR, auth: OK }
const POS: Record<Node, { x: number; y: number }> = { client: { x: 90, y: 150 }, resolver: { x: 380, y: 150 }, root: { x: 860, y: 45 }, tld: { x: 860, y: 150 }, auth: { x: 860, y: 255 } }
const PRESETS = ['www.exemple.fr', 'exemple.fr', 'mail.exemple.fr', 'ecole.exemple.org', 'exemple.com', 'inconnu.exemple.fr', 'exemple.net']
const NEW_IP = '203.0.113.99'
const MOVED: Rec = { name: 'exemple.fr', type: 'A', value: NEW_IP, ttl: 3600 }

export function Explore() {
  const [name, setName] = useState('www.exemple.fr')
  const [type, setType] = useState<RType>('A')
  const [cache, setCache] = useState<Cache>(emptyCache)
  const [now, setNow] = useState(0)
  const [moved, setMoved] = useState(false)
  const [run, setRun] = useState<Resolution | null>(null)
  const [shown, setShown] = useState(0)
  const timer = useRef<number>(0)

  const zone = useMemo(() => (moved ? ZONE.map((r) => (r.name === 'exemple.fr' && r.type === 'A' ? MOVED : r)) : ZONE), [moved])

  const ask = () => {
    const out = resolve(zone, name, type, cache, now)
    setCache(out.cache)
    setRun(out.res)
    playSfx('enter', { gain: 0.6 })
    setShown(reducedMotion() ? out.res.steps.length : 0)
  }
  useEffect(() => {
    if (!run || reducedMotion() || shown >= run.steps.length) return
    timer.current = window.setTimeout(() => { setShown((s) => s + 1); playSfx('move', { gain: 0.4 }) }, 650)
    return () => window.clearTimeout(timer.current)
  }, [run, shown])

  const advance = (s: number) => setNow((n) => n + s)
  const reset = () => { setCache(emptyCache()); setNow(0); setRun(null); setShown(0); setMoved(false); setName('www.exemple.fr'); setType('A') }

  const done = !!run && shown >= run.steps.length
  const live = (c: Record<string, { recs: Rec[]; expires: number }>) => Object.entries(c).filter(([, e]) => e.expires > now)
  const nsLive = Object.entries(cache.ns).filter(([, e]) => e > now)
  const final = run?.answer.filter((r) => r.type !== 'CNAME').map((r) => r.value).join(', ')

  const ms = run ? (done ? run.ms : 0) : 0
  const sample = run && run.rcode === 'NOERROR' && run.answer.length ? run.answer : null
  const cmds = [
    { tool: 'dig', os: 'macOS · Linux', text: sample ? [`$ dig ${run!.name} ${run!.type}`, ';; ANSWER SECTION:', ...sample.map((r) => `${r.name}.  ${r.ttl}  IN  ${r.type}  ${r.value}`), `;; Query time: ${run!.ms} msec`, ';; SERVER: 192.168.1.1#53'] : [`$ dig ${run?.name ?? name} ${run?.type ?? type}`, run ? `;; status: ${run.rcode}` : '(lancez une résolution)'] },
    { tool: 'host', os: 'macOS · Linux', text: sample ? [`$ host ${run!.name}`, ...sample.map((r) => (r.type === 'A' ? `${r.name} has address ${r.value}` : r.type === 'AAAA' ? `${r.name} has IPv6 address ${r.value}` : r.type === 'CNAME' ? `${r.name} is an alias for ${r.value}.` : r.type === 'MX' ? `${r.name} mail is handled by ${r.value}.` : `${r.name} descriptive text ${r.value}`))] : [`$ host ${run?.name ?? name}`, run ? `Host ${run.name} not found: 3(NXDOMAIN)` : '(lancez une résolution)'] },
    { tool: 'nslookup', os: 'Windows · tous', text: sample ? [`> nslookup ${run!.name}`, 'Server:  192.168.1.1', 'Address: 192.168.1.1#53', '', run!.where === 'réseau' ? 'Non-authoritative answer:' : 'Answer (cache) :', ...sample.map((r) => `Name: ${r.name}  ${r.type}  ${r.value}`)] : [`> nslookup ${run?.name ?? name}`, run ? `** server can't find ${run.name}: NXDOMAIN` : '(lancez une résolution)'] },
  ]

  return (
    <div className="grid gap-4 lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto scroll-thin">
        <div className="glass p-3">
          <svg viewBox="0 0 1000 300" className="w-full" role="img" aria-label="Trajet d'une résolution DNS : ordinateur, résolveur, racine, extension, serveur du domaine">
            {(['root', 'tld', 'auth'] as Node[]).map((n) => <Wire key={n} x1={POS.resolver.x + 40} y1={POS.resolver.y} x2={POS[n].x - 40} y2={POS[n].y} color="rgba(255,255,255,.16)" />)}
            <Wire x1={POS.client.x + 40} y1={POS.client.y} x2={POS.resolver.x - 40} y2={POS.resolver.y} color="rgba(255,255,255,.16)" />
            {run && run.steps.slice(0, shown).map((s, k) => {
              if (s.from === s.to) return null
              return <Wire key={k} x1={POS[s.from].x + (POS[s.to].x > POS[s.from].x ? 40 : -40)} y1={POS[s.from].y + (k % 2 ? 8 : -8)} x2={POS[s.to].x + (POS[s.to].x > POS[s.from].x ? -40 : 40)} y2={POS[s.to].y + (k % 2 ? 8 : -8)} color={s.kind === 'error' ? BAD : s.kind === 'referral' ? LINK : s.kind === 'answer' ? OK : '#ffffff'} width={2.4} />
            })}
            {(Object.keys(POS) as Node[]).map((n) => {
              const cur = run && shown > 0 && shown <= run.steps.length ? run.steps[shown - 1] : null
              const active = !!cur && (cur.to === n || (cur.from === n && cur.to === n))
              const skipped = run && done && !run.steps.some((s) => s.from === n || s.to === n)
              return <Device key={n} x={POS[n].x} y={POS[n].y} kind={n === 'client' ? 'laptop' : n === 'resolver' ? 'box' : 'server'} label={NODE_LABEL[n]} color={COLOR[n]} glow={active ? 0.9 : 0} s={0.92} o={skipped ? 0.35 : 1} />
            })}
            {run && done && (
              <Chip x={POS.client.x + 10} y={246} text={run.rcode === 'NXDOMAIN' ? 'NXDOMAIN' : run.answer.length ? (final || run.answer[0].value) : 'réponse vide'} mono color={run.rcode === 'NXDOMAIN' ? BAD : OK} bad={run.rcode === 'NXDOMAIN'} />
            )}
            {run && shown > 0 && !done && (() => {
              const s = run.steps[shown - 1]; const a = POS[s.from], b = POS[s.to]
              return <circle cx={mix(a.x, b.x, 0.5)} cy={mix(a.y, b.y, 0.5)} r={9} fill={s.kind === 'query' ? '#fff' : s.kind === 'referral' ? LINK : s.kind === 'error' ? BAD : OK} opacity={0.9} />
            })()}
            {run && run.where === 'ordinateur' && <Chip x={POS.client.x} y={60} text="0 ms : trouvé sur l’ordinateur" color={OK} />}
            {run && done && run.where === 'résolveur' && <Chip x={POS.resolver.x} y={60} text="réponse depuis le cache du résolveur" color={NET} />}
          </svg>
        </div>
        <div className="rounded-2xl border px-4 py-3" style={{ borderColor: !done ? 'rgba(255,255,255,.1)' : run!.rcode === 'NXDOMAIN' ? 'rgba(255,107,107,.5)' : 'rgba(196,240,107,.5)', background: !done ? 'rgba(255,255,255,.03)' : run!.rcode === 'NXDOMAIN' ? 'rgba(255,107,107,.06)' : 'rgba(196,240,107,.06)' }} aria-live="polite">
          {done && run ? (
            <><div className="font-display text-[14px]" style={{ color: run.rcode === 'NXDOMAIN' ? BAD : OK }}>{run.rcode === 'NXDOMAIN' ? '✕ Ce nom n’existe pas (NXDOMAIN)' : run.answer.length ? `✓ ${run.name} → ${final || run.answer.map((r) => r.value).join(', ')}` : '∅ Réponse vide'}</div>
              <p className="mt-1 text-[13.5px] leading-relaxed text-white/80">
                {run.where === 'ordinateur' ? 'Réponse immédiate : l’ordinateur la connaissait déjà, aucun message n’est parti.' : run.where === 'résolveur' ? `Le résolveur la connaissait : ${run.steps.length} échanges seulement, ${run.ms} ms.` : `Résolution complète : ${run.steps.length} échanges, ${run.ms} ms.`}
                {run.note ? ` ${run.note}` : ''}
              </p></>
          ) : <p className="text-[13.5px] text-white/50">{run ? 'Résolution en cours…' : 'Choisissez un nom et lancez la résolution. Refaites-la : le cache répond plus vite. Avancez l’horloge pour le voir expirer.'}</p>}
        </div>
        {run && (
          <ol className="space-y-1 rounded-2xl border border-white/10 bg-white/[.03] p-3.5 font-mono text-[12.5px]" aria-label="Étapes de la résolution">
            {run.steps.slice(0, shown).map((s, i) => (
              <li key={i} className="flex gap-2" style={{ color: s.kind === 'error' ? BAD : s.kind === 'referral' ? LINK : s.kind === 'answer' ? OK : '#fff' }}>
                <span className="w-5 text-white/35">{i + 1}.</span><span className="w-[7.5rem] shrink-0 text-white/55">{short(s.from)} → {short(s.to)}</span><span>{s.text}</span>
              </li>
            ))}
          </ol>
        )}
        <div className="grid gap-2 sm:grid-cols-3">
          <CacheBox title="Cache de l’ordinateur" color={APP} rows={live(cache.client).map(([k, e]) => [k.replace('|', ' '), `${e.recs.filter((r) => r.type !== 'CNAME').map((r) => r.value).join(', ') || e.recs[0].value}`, e.expires - now])} />
          <CacheBox title="Cache du résolveur" color={NET} rows={live(cache.resolver).map(([k, e]) => [k.replace('|', ' '), `${e.recs.filter((r) => r.type !== 'CNAME').map((r) => r.value).join(', ') || e.recs[0].value}`, e.expires - now])} />
          <CacheBox title="Serveurs de noms connus" color={LINK} rows={nsLive.map(([k, e]) => [k.includes('.') ? k : `.${k}`, 'serveurs connus', e - now])} />
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow mb-2">Les commandes qui donneraient ce résultat</div>
          <div className="grid gap-2 lg:grid-cols-3">
            {cmds.map((c) => (
              <div key={c.tool}><div className="mb-1 text-[11.5px] text-white/45">{c.tool} <span className="text-white/30">· {c.os}</span></div>
                <pre className="overflow-x-auto rounded-lg bg-white/[.05] p-2.5 font-mono text-[11.5px] leading-snug text-white/85">{c.text.join('\n')}</pre></div>
            ))}
          </div>
        </div>
      </div>
      <aside className="glass flex flex-col gap-4 p-5 lg:min-h-0 lg:overflow-y-auto">
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/[.08] px-3.5 py-3 text-[13px] leading-snug"><Lightbulb size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" /><span>Résolvez deux fois le même nom, puis un autre nom du même domaine : la racine et l’extension ne sont plus interrogées.</span></div>
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <label className="block"><span className="eyebrow">Nom à résoudre</span>
            <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ask()} spellCheck={false} className="mt-1 w-full rounded-xl border border-white/15 bg-white/[.05] px-3 py-2 font-mono text-[14px] outline-none focus:border-[var(--accent)]" /></label>
          <div className="flex flex-wrap gap-1.5">{PRESETS.map((p) => <button key={p} className="chip hover:bg-white/10" onClick={() => setName(p)} style={norm(name) === p ? { borderColor: 'rgba(139,123,255,.7)', background: 'rgba(139,123,255,.2)' } : undefined}>{p}</button>)}</div>
          <div className="flex items-center gap-2"><span className="text-[12px] text-white/55">Type</span>
            <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Type d’enregistrement">{RTYPES.map((t) => <button key={t} role="radio" aria-checked={type === t} className="icon-btn !h-8 !w-auto px-2.5 font-mono text-[12px]" data-active={type === t} onClick={() => setType(t)}>{t}</button>)}</div></div>
          <button className="btn-primary w-full justify-center !h-11" onClick={ask} disabled={!name.trim()}><Search size={16} /> Résoudre</button>
        </div>
        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="flex items-center justify-between"><div className="eyebrow">Horloge</div><b className="font-mono text-[var(--mint)]">+ {fmtDuration(now)}</b></div>
          <div className="grid grid-cols-3 gap-1.5">{([['+ 1 min', 60], ['+ 1 h', 3600], ['+ 1 jour', 86400]] as const).map(([l, s]) => <button key={l} className="chip justify-center hover:bg-white/10" onClick={() => advance(s)}>{l}</button>)}</div>
          <p className="text-[11.5px] leading-snug text-white/45">Les caches expirent à la fin de la durée de vie de chaque réponse (exemple.fr : 1 h, www : 5 min).</p>
        </div>
        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[.03] p-3.5">
          <div className="eyebrow">Côté propriétaire du site</div>
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 px-3 py-2 text-[13px]"><span>exemple.fr déménage ({NEW_IP})</span>
            <input type="checkbox" checked={moved} onChange={(e) => setMoved(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" aria-label="Changer l’adresse d’exemple.fr" /></label>
          <p className="text-[11.5px] leading-snug text-white/45">Cochez, puis résolvez exemple.fr : si un cache est encore valide, il répond avec l’ancienne adresse. Avancez l’horloge d’une heure : la nouvelle apparaît.</p>
          <div className="flex gap-2">
            <button className="btn-ghost flex-1 justify-center !h-10" onClick={() => { setCache(emptyCache()); setRun(null); setShown(0) }}><Trash2 size={15} /> Vider les caches</button>
            <button className="icon-btn !h-10 !w-10" onClick={reset} aria-label="Tout réinitialiser" title="Tout réinitialiser"><RotateCcw size={16} /></button>
          </div>
        </div>
        <span className="sr-only" aria-live="polite">{ms ? `Durée ${ms} millisecondes` : ''}</span>
      </aside>
    </div>
  )
}

const short = (n: Node) => (n === 'client' ? 'ordinateur' : n === 'resolver' ? 'résolveur' : n === 'root' ? 'racine' : n === 'tld' ? 'extension' : 'domaine')

function CacheBox({ title, color, rows }: { title: string; color: string; rows: (string | number)[][] }) {
  return (
    <div className="rounded-2xl border bg-white/[.03] p-3" style={{ borderColor: `${color}55` }}>
      <div className="eyebrow mb-1.5" style={{ color }}>{title}</div>
      {rows.length === 0 ? <p className="text-[12px] text-white/35">vide</p> : (
        <ul className="space-y-1 font-mono text-[11.5px]">{rows.map(([k, v, ttl]) => <li key={String(k)} className="flex flex-wrap items-baseline justify-between gap-x-2"><span className="text-white/90">{k}</span><span className="text-white/50">{v}</span><span style={{ color }}>{fmtDuration(Number(ttl))}</span></li>)}</ul>
      )}
    </div>
  )
}
