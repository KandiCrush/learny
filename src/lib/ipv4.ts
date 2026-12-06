/**
 * Moteur IPv4 (pur, sans dessin) : bits, masque, adresse du réseau, diffusion, plage de machines, découpage en
 * sous-réseaux, adresses privées, décision « direct ou passerelle ». Les scènes et la calculatrice LISENT ce calcul.
 */
import { parseIp } from './lan'

export const bitsOf = (ip: string): string => {
  const o = parseIp(ip)
  return o ? o.map((x) => x.toString(2).padStart(8, '0')).join('') : ''
}
export const ipFromBits = (b: string): string => [0, 8, 16, 24].map((i) => parseInt(b.slice(i, i + 8), 2)).join('.')
export const maskBits = (prefix: number): string => '1'.repeat(prefix) + '0'.repeat(32 - prefix)
export const maskOf = (prefix: number): string => ipFromBits(maskBits(prefix))
export const prefixFromMask = (mask: string): number => bitsOf(mask).split('1').length - 1

const and = (a: string, b: string) => a.split('').map((c, i) => (c === '1' && b[i] === '1' ? '1' : '0')).join('')

export interface Subnet {
  prefix: number
  mask: string
  network: string
  broadcast: string
  first: string
  last: string
  /** machines utilisables : 2^(32 − p) − 2 */
  hosts: number
  /** nombre total d'adresses : 2^(32 − p) */
  total: number
}

const addInt = (bits: string, n: number) => ((parseInt(bits, 2) + n) >>> 0).toString(2).padStart(32, '0')

export function subnetOf(ip: string, prefix: number): Subnet | null {
  const b = bitsOf(ip)
  if (!b || prefix < 1 || prefix > 30) return null
  const net = and(b, maskBits(prefix))
  const bcast = net.slice(0, prefix) + '1'.repeat(32 - prefix)
  const total = 2 ** (32 - prefix)
  return { prefix, mask: maskOf(prefix), network: ipFromBits(net), broadcast: ipFromBits(bcast), first: ipFromBits(addInt(net, 1)), last: ipFromBits(addInt(bcast, -1)), hosts: total - 2, total }
}

/** Découpe un réseau en 2^k sous-réseaux égaux (k bits empruntés) */
export function split(ip: string, prefix: number, borrowed: number): Subnet[] {
  const base = subnetOf(ip, prefix)
  if (!base || prefix + borrowed > 30) return []
  const nb = bitsOf(base.network)
  return Array.from({ length: 2 ** borrowed }, (_, i) => {
    const sub = nb.slice(0, prefix) + i.toString(2).padStart(borrowed, '0') + '0'.repeat(32 - prefix - borrowed)
    return subnetOf(ipFromBits(sub), prefix + borrowed)!
  })
}

export const PRIVATE_RANGES = [
  { cidr: '10.0.0.0/8', from: '10.0.0.0', prefix: 8, note: 'grandes organisations' },
  { cidr: '172.16.0.0/12', from: '172.16.0.0', prefix: 12, note: 'réseaux moyens' },
  { cidr: '192.168.0.0/16', from: '192.168.0.0', prefix: 16, note: 'la plupart des box' },
] as const

export function privateRangeOf(ip: string): (typeof PRIVATE_RANGES)[number] | null {
  const b = bitsOf(ip)
  if (!b) return null
  return PRIVATE_RANGES.find((r) => and(b, maskBits(r.prefix)) === bitsOf(r.from)) ?? null
}

export type Route = { kind: 'direct' } | { kind: 'gateway'; ok: boolean; why?: string } | { kind: 'invalid'; why: string }

/** Que fait une machine pour joindre `dst` ? Même réseau → direct ; sinon → passerelle (qui doit être dans SON réseau). */
export function nextHop(src: string, prefix: number, dst: string, gateway: string): Route {
  const a = subnetOf(src, prefix)
  if (!a || !parseIp(dst)) return { kind: 'invalid', why: 'adresse invalide' }
  const same = and(bitsOf(dst), maskBits(prefix)) === bitsOf(a.network)
  if (same) return { kind: 'direct' }
  if (!parseIp(gateway)) return { kind: 'gateway', ok: false, why: 'aucune passerelle configurée : la machine ne sait pas sortir de son réseau' }
  const gwIn = and(bitsOf(gateway), maskBits(prefix)) === bitsOf(a.network)
  return gwIn ? { kind: 'gateway', ok: true } : { kind: 'gateway', ok: false, why: `la passerelle ${gateway} n’est pas dans le réseau ${a.network}/${prefix} : la machine ne peut pas l’atteindre` }
}
