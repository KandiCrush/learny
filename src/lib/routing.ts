/**
 * Moteur de routage et de NAT (pur, sans dessin) : tables de routage, correspondance la plus précise, trajet saut par
 * saut avec durée de vie (TTL), et une table NAT avec redirections de ports. Les scènes et le laboratoire LISENT ce calcul.
 * Adresses fictives (plages réservées à la documentation).
 */
import { bitsOf, maskBits } from './ipv4'
import { parseIp } from './lan'

export interface Route { dest: string; prefix: number; via: string | 'direct'; iface: string; note?: string }
export interface Iface { name: string; ip: string; label: string }
export interface Router { id: string; name: string; ifaces: Iface[]; table: Route[] }

const and = (a: string, b: string) => a.split('').map((c, i) => (c === '1' && b[i] === '1' ? '1' : '0')).join('')
export const cidr = (r: Route) => `${r.dest}/${r.prefix}`

/** Les lignes de la table qui conviennent pour `dst`, puis la plus précise (masque le plus long) */
export function lookupRoute(table: Route[], dst: string): { matches: Route[]; best: Route | null } {
  const d = bitsOf(dst)
  if (!d) return { matches: [], best: null }
  const matches = table.filter((r) => and(d, maskBits(r.prefix)) === and(bitsOf(r.dest), maskBits(r.prefix)))
  const best = matches.reduce<Route | null>((b, r) => (!b || r.prefix > b.prefix ? r : b), null)
  return { matches, best }
}

export type HopAction = 'forward' | 'deliver' | 'drop-ttl' | 'drop-noroute'
export interface Hop {
  router: Router
  /** adresse de l'interface par laquelle le paquet est arrivé */
  ingress: string
  ttlIn: number
  matches: Route[]
  route: Route | null
  action: HopAction
}
export interface Trace { hops: Hop[]; delivered: boolean; reason?: string }

/** Suit un paquet de routeur en routeur ; chaque routeur retire 1 au TTL (arrivé à 0, le paquet est jeté) */
export function trace(routers: Router[], startId: string, dst: string, ttl: number, firstIngress?: string): Trace {
  const byIp = (ip: string) => routers.find((r) => r.ifaces.some((i) => i.ip === ip))
  const hops: Hop[] = []
  let cur = routers.find((r) => r.id === startId)
  let ingress = firstIngress ?? cur?.ifaces[0]?.ip ?? ''
  let t = ttl
  if (!cur || !parseIp(dst)) return { hops, delivered: false, reason: 'destination invalide' }
  for (let guard = 0; guard < 40 && cur; guard++) {
    const { matches, best } = lookupRoute(cur.table, dst)
    if (t <= 0) { hops.push({ router: cur, ingress, ttlIn: t, matches, route: best, action: 'drop-ttl' }); return { hops, delivered: false, reason: `durée de vie épuisée sur ${cur.name}` } }
    if (!best) { hops.push({ router: cur, ingress, ttlIn: t, matches, route: null, action: 'drop-noroute' }); return { hops, delivered: false, reason: `${cur.name} n’a aucune route vers ${dst}` } }
    if (best.via === 'direct') { hops.push({ router: cur, ingress, ttlIn: t, matches, route: best, action: 'deliver' }); return { hops, delivered: true } }
    hops.push({ router: cur, ingress, ttlIn: t, matches, route: best, action: 'forward' })
    const next = byIp(best.via)
    if (!next) return { hops, delivered: false, reason: `le voisin ${best.via} n’existe pas` }
    ingress = best.via
    cur = next
    t -= 1
  }
  return { hops, delivered: false, reason: 'trajet trop long' }
}

/** Réseau d'exemple : maison (box) → fournisseur → cœur de réseau → hébergeur / reste d'Internet */
export const TOPOLOGY = (): Router[] => [
  { id: 'box', name: 'Votre box', ifaces: [{ name: 'eth0', ip: '192.168.1.1', label: 'côté maison' }, { name: 'eth1', ip: '203.0.113.7', label: 'côté Internet' }], table: [
    { dest: '192.168.1.0', prefix: 24, via: 'direct', iface: 'eth0' },
    { dest: '0.0.0.0', prefix: 0, via: '203.0.113.1', iface: 'eth1', note: 'route par défaut' },
  ] },
  { id: 'r1', name: 'Fournisseur', ifaces: [{ name: 'eth0', ip: '203.0.113.1', label: 'clients' }, { name: 'eth1', ip: '198.51.100.1', label: 'vers le cœur' }], table: [
    { dest: '203.0.113.0', prefix: 24, via: 'direct', iface: 'eth0' },
    { dest: '0.0.0.0', prefix: 0, via: '198.51.100.2', iface: 'eth1', note: 'route par défaut' },
  ] },
  { id: 'r2', name: 'Cœur de réseau', ifaces: [{ name: 'eth0', ip: '198.51.100.2', label: 'vers le fournisseur' }, { name: 'eth1', ip: '198.51.100.5', label: 'vers l’hébergeur' }], table: [
    { dest: '203.0.113.0', prefix: 24, via: '198.51.100.1', iface: 'eth0' },
    { dest: '192.0.2.0', prefix: 24, via: '198.51.100.6', iface: 'eth1' },
    { dest: '8.8.8.0', prefix: 24, via: '198.51.100.6', iface: 'eth1' },
  ] },
  { id: 'r3', name: 'Hébergeur', ifaces: [{ name: 'eth0', ip: '198.51.100.6', label: 'vers le cœur' }, { name: 'eth1', ip: '192.0.2.1', label: 'serveurs' }, { name: 'eth2', ip: '198.51.100.9', label: 'vers d’autres réseaux' }], table: [
    { dest: '192.0.2.0', prefix: 24, via: 'direct', iface: 'eth1' },
    { dest: '203.0.113.0', prefix: 24, via: '198.51.100.5', iface: 'eth0' },
    { dest: '8.8.8.0', prefix: 24, via: '198.51.100.10', iface: 'eth2' },
  ] },
  { id: 'r4', name: 'Autres réseaux', ifaces: [{ name: 'eth0', ip: '198.51.100.10', label: 'vers l’hébergeur' }, { name: 'eth1', ip: '8.8.8.1', label: 'réseau 8.8.8.0' }], table: [
    { dest: '8.8.8.0', prefix: 24, via: 'direct', iface: 'eth1' },
    { dest: '0.0.0.0', prefix: 0, via: '198.51.100.9', iface: 'eth0', note: 'route par défaut' },
  ] },
]

/** Temps de réponse affichés par traceroute (ms), par saut : croissants, fixes */
export const HOP_MS = [1.2, 8.4, 12.1, 14.9, 15.7, 16.3]

/* ------------------------------------------------------------------ */
/* NAT                                                                  */
/* ------------------------------------------------------------------ */
export interface NatEntry { inIp: string; inPort: number; outPort: number; dstIp: string; dstPort: number }
export interface Forward { outPort: number; inIp: string; inPort: number }
export interface Nat { publicIp: string; entries: NatEntry[]; next: number; forwards: Forward[] }
export const newNat = (publicIp = '203.0.113.7'): Nat => ({ publicIp, entries: [], next: 40001, forwards: [] })

/** Une connexion sort : la box choisit un port externe (réutilisé si la connexion existe déjà) */
export function outbound(nat: Nat, inIp: string, inPort: number, dstIp: string, dstPort: number): { nat: Nat; entry: NatEntry; created: boolean } {
  const hit = nat.entries.find((e) => e.inIp === inIp && e.inPort === inPort && e.dstIp === dstIp && e.dstPort === dstPort)
  if (hit) return { nat, entry: hit, created: false }
  const entry: NatEntry = { inIp, inPort, outPort: nat.next, dstIp, dstPort }
  return { nat: { ...nat, entries: [...nat.entries, entry], next: nat.next + 1 }, entry, created: true }
}

export interface Inbound { ok: boolean; inIp?: string; inPort?: number; via: 'table' | 'redirection' | null; reason: string }
/** Un paquet arrive de l'extérieur sur le port `toPort` de la box */
export function inbound(nat: Nat, fromIp: string, fromPort: number, toPort: number): Inbound {
  const e = nat.entries.find((x) => x.outPort === toPort && x.dstIp === fromIp && x.dstPort === fromPort)
  if (e) return { ok: true, inIp: e.inIp, inPort: e.inPort, via: 'table', reason: `la table dit : le port ${toPort} correspond à ${e.inIp}:${e.inPort}` }
  const f = nat.forwards.find((x) => x.outPort === toPort)
  if (f) return { ok: true, inIp: f.inIp, inPort: f.inPort, via: 'redirection', reason: `redirection de ports : le port ${toPort} est envoyé vers ${f.inIp}:${f.inPort}` }
  return { ok: false, via: null, reason: `aucune ligne ne correspond au port ${toPort} : la box ne sait pas à qui donner le paquet, elle le jette` }
}
