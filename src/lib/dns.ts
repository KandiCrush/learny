/**
 * Moteur DNS (pur, sans dessin) : une petite zone fictive, un résolveur avec caches et durées de vie, et la trace
 * pas à pas d'une résolution (client → résolveur → racine → extension → serveur du domaine → retour).
 * Les scènes et le laboratoire LISENT ce calcul. Domaines et adresses sont fictifs (plages réservées à la documentation).
 */
export type RType = 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT'
export const RTYPES: RType[] = ['A', 'AAAA', 'CNAME', 'MX', 'TXT']

export interface Rec { name: string; type: RType; value: string; ttl: number }

export const ZONE: Rec[] = [
  { name: 'exemple.fr', type: 'A', value: '203.0.113.10', ttl: 3600 },
  { name: 'exemple.fr', type: 'AAAA', value: '2001:db8::10', ttl: 3600 },
  { name: 'exemple.fr', type: 'MX', value: '10 mail.exemple.fr', ttl: 3600 },
  { name: 'exemple.fr', type: 'TXT', value: '"v=spf1 mx -all"', ttl: 3600 },
  { name: 'www.exemple.fr', type: 'CNAME', value: 'exemple.fr', ttl: 300 },
  { name: 'mail.exemple.fr', type: 'A', value: '203.0.113.25', ttl: 3600 },
  { name: 'ecole.exemple.org', type: 'A', value: '198.51.100.7', ttl: 600 },
  { name: 'exemple.com', type: 'A', value: '192.0.2.44', ttl: 1800 },
]

/** Serveur de noms de chaque domaine fictif */
export const AUTH: Record<string, string> = {
  'exemple.fr': 'ns1.exemple.fr (198.51.100.53)',
  'exemple.org': 'ns1.exemple.org (198.51.100.54)',
  'exemple.com': 'ns1.exemple.com (198.51.100.55)',
}
export const TLDS = ['fr', 'org', 'com']

export type Node = 'client' | 'resolver' | 'root' | 'tld' | 'auth'

export interface Step {
  from: Node
  to: Node
  kind: 'query' | 'referral' | 'answer' | 'error'
  text: string
}

export type Where = 'ordinateur' | 'résolveur' | 'réseau'

export interface Resolution {
  name: string
  type: RType
  steps: Step[]
  answer: Rec[]
  rcode: 'NOERROR' | 'NXDOMAIN'
  /** qui a répondu : le cache de l'ordinateur, celui du résolveur, ou la résolution complète */
  where: Where
  ms: number
  note?: string
}

export interface CacheEntry { recs: Rec[]; expires: number }
export interface Cache {
  /** cache de l'ordinateur */
  client: Record<string, CacheEntry>
  /** cache du résolveur */
  resolver: Record<string, CacheEntry>
  /** serveurs de noms déjà connus du résolveur : « fr », « exemple.fr » → date d'expiration */
  ns: Record<string, number>
}
export const emptyCache = (): Cache => ({ client: {}, resolver: {}, ns: {} })

export const NS_TTL = { tld: 172800, domain: 86400 }
const MS = { local: 5, root: 22, tld: 18, auth: 28 }

export const norm = (s: string) => s.trim().toLowerCase().replace(/\.$/, '')
const key = (name: string, type: RType) => `${name}|${type}`
const domainOf = (name: string) => name.split('.').slice(-2).join('.')
const tldOf = (name: string) => name.split('.').slice(-1)[0]

/** Cherche la réponse dans la zone, en suivant les alias (CNAME) */
function lookup(zone: Rec[], name: string, type: RType): { recs: Rec[]; exists: boolean } {
  const out: Rec[] = []
  let cur = name
  let exists = false
  for (let i = 0; i < 5; i++) {
    const here = zone.filter((r) => r.name === cur)
    if (here.length) exists = true
    const direct = here.filter((r) => r.type === type)
    if (direct.length) { out.push(...direct); return { recs: out, exists } }
    const alias = here.find((r) => r.type === 'CNAME')
    if (!alias || type === 'CNAME') break
    out.push(alias)
    cur = alias.value
  }
  return { recs: out.some((r) => r.type !== 'CNAME') ? out : [], exists }
}

const fmt = (r: Rec) => (r.type === 'MX' ? r.value : r.value)
const show = (recs: Rec[]) => recs.map((r) => `${r.type} ${fmt(r)}`).join(' · ')
const minTtl = (recs: Rec[]) => Math.min(...recs.map((r) => r.ttl))
const live = (e: CacheEntry | undefined, now: number) => (e && e.expires > now ? e : undefined)

export function resolve(zone: Rec[], rawName: string, type: RType, cache: Cache, now: number): { res: Resolution; cache: Cache } {
  const name = norm(rawName)
  const k = key(name, type)
  const next: Cache = { client: { ...cache.client }, resolver: { ...cache.resolver }, ns: { ...cache.ns } }
  const base = { name, type }

  const c = live(cache.client[k], now)
  if (c) return { cache: next, res: { ...base, steps: [{ from: 'client', to: 'client', kind: 'answer', text: `déjà en mémoire : ${show(c.recs)}` }], answer: c.recs, rcode: 'NOERROR', where: 'ordinateur', ms: 0 } }

  const steps: Step[] = [{ from: 'client', to: 'resolver', kind: 'query', text: `${name} ? (${type})` }]
  const r = live(cache.resolver[k], now)
  if (r) {
    steps.push({ from: 'resolver', to: 'client', kind: 'answer', text: `depuis sa mémoire : ${show(r.recs)}` })
    next.client[k] = { recs: r.recs, expires: Math.min(r.expires, now + minTtl(r.recs)) }
    return { cache: next, res: { ...base, steps, answer: r.recs, rcode: 'NOERROR', where: 'résolveur', ms: MS.local } }
  }

  let ms = MS.local
  const tld = tldOf(name), dom = domainOf(name)
  const fail = (from: Node, text: string, note: string): { res: Resolution; cache: Cache } => {
    steps.push({ from, to: 'resolver', kind: 'error', text }, { from: 'resolver', to: 'client', kind: 'error', text: 'NXDOMAIN : ce nom n’existe pas' })
    return { cache: next, res: { ...base, steps, answer: [], rcode: 'NXDOMAIN', where: 'réseau', ms, note } }
  }

  if (!(cache.ns[tld] > now)) {
    steps.push({ from: 'resolver', to: 'root', kind: 'query', text: `${name} ?` })
    ms += MS.root
    if (!TLDS.includes(tld)) return fail('root', `l’extension .${tld} m’est inconnue`, `Dans ce modèle, seules .fr, .org et .com existent.`)
    steps.push({ from: 'root', to: 'resolver', kind: 'referral', text: `je ne sais pas, mais demandez aux serveurs de .${tld}` })
    next.ns[tld] = now + NS_TTL.tld
  }
  if (!(cache.ns[dom] > now)) {
    steps.push({ from: 'resolver', to: 'tld', kind: 'query', text: `${name} ?` })
    ms += MS.tld
    if (!AUTH[dom]) return fail('tld', `je ne connais pas ${dom}`, `Le domaine ${dom} n’est pas enregistré dans ce modèle.`)
    steps.push({ from: 'tld', to: 'resolver', kind: 'referral', text: `demandez à ${AUTH[dom]}` })
    next.ns[dom] = now + NS_TTL.domain
  }
  steps.push({ from: 'resolver', to: 'auth', kind: 'query', text: `${name} ? (${type})` })
  ms += MS.auth
  const { recs, exists } = lookup(zone, name, type)
  if (!exists) return fail('auth', 'ce nom n’existe pas chez moi', `Le domaine existe, mais pas le nom « ${name} ».`)
  if (!recs.length) {
    steps.push({ from: 'auth', to: 'resolver', kind: 'answer', text: `le nom existe, mais sans enregistrement ${type}` }, { from: 'resolver', to: 'client', kind: 'answer', text: 'réponse vide (le nom existe, pas ce type)' })
    return { cache: next, res: { ...base, steps, answer: [], rcode: 'NOERROR', where: 'réseau', ms, note: `Aucun enregistrement ${type} pour ${name}.` } }
  }
  steps.push({ from: 'auth', to: 'resolver', kind: 'answer', text: show(recs) }, { from: 'resolver', to: 'client', kind: 'answer', text: show(recs) })
  const ttl = minTtl(recs)
  next.resolver[k] = { recs, expires: now + ttl }
  next.client[k] = { recs, expires: now + ttl }
  return { cache: next, res: { ...base, steps, answer: recs, rcode: 'NOERROR', where: 'réseau', ms } }
}

export const NODE_LABEL: Record<Node, string> = { client: 'Votre ordinateur', resolver: 'Résolveur', root: 'Serveur racine', tld: 'Serveurs de l’extension', auth: 'Serveur du domaine' }
export const fmtDuration = (s: number) => (s >= 86400 ? `${Math.round(s / 86400)} j` : s >= 3600 ? `${Math.round(s / 3600)} h` : s >= 60 ? `${Math.round(s / 60)} min` : `${Math.max(0, Math.round(s))} s`)
