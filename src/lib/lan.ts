/**
 * Moteur du petit réseau local (pur, sans dessin) : adresses IPv4, masque, « même réseau ? », et un `ping` qui
 * explique POURQUOI il réussit ou échoue. Les scènes et l'atelier lisent ce calcul, ils ne le simulent pas.
 */
export type Topology = 'direct' | 'switch'

export interface Host {
  name: string
  ip: string
  mask: string
  /** câble branché (vers l'autre machine, ou vers le switch) */
  cable: boolean
  firewall: boolean
  on: boolean
}

export const parseIp = (s: string): number[] | null => {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s.trim())
  if (!m) return null
  const o = m.slice(1).map(Number)
  return o.every((x) => x <= 255) ? o : null
}
const toInt = (o: number[]) => ((o[0] << 24) | (o[1] << 16) | (o[2] << 8) | o[3]) >>> 0
const fromInt = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]

/** Un masque valide est une suite de 1 puis de 0 (255.255.255.0, 255.255.0.0…) */
export const validMask = (s: string): boolean => {
  const o = parseIp(s)
  if (!o) return false
  const n = toInt(o)
  const inv = (~n) >>> 0
  return (inv & (inv + 1)) === 0 && n !== 0
}
/** Nombre de bits à 1 du masque (24 pour 255.255.255.0) */
export const prefixOf = (mask: string): number => {
  const o = parseIp(mask)
  return o ? toInt(o).toString(2).split('').filter((b) => b === '1').length : 0
}
/** Adresse du réseau : l'IP « ET » le masque */
export const networkOf = (ip: string, mask: string): string | null => {
  const a = parseIp(ip), m = parseIp(mask)
  if (!a || !m || !validMask(mask)) return null
  return fromInt(toInt(a) & toInt(m)).join('.')
}
export const sameNetwork = (ip1: string, ip2: string, mask: string): boolean => {
  const a = networkOf(ip1, mask), b = networkOf(ip2, mask)
  return a != null && a === b
}

export type PingFail = 'bad-config' | 'src-off' | 'dst-off' | 'cable-src' | 'cable-dst' | 'other-network' | 'reply-lost' | 'duplicate' | 'firewall'

export interface PingResult {
  ok: boolean
  reason?: PingFail
  /** durée aller-retour affichée (ms), seulement si ok */
  ms: number
  /** élément à pointer sur le dessin : 'src' | 'dst' | 'link-src' | 'link-dst' */
  blame?: 'src' | 'dst' | 'link-src' | 'link-dst'
  title: string
  explain: string
}

const fail = (reason: PingFail, title: string, explain: string, blame?: PingResult['blame']): PingResult => ({ ok: false, reason, ms: 0, title, explain, blame })

export function ping(hosts: Host[], topology: Topology, from: number, to: number): PingResult {
  const a = hosts[from], b = hosts[to]
  if (!a.on) return fail('src-off', `${a.name} est éteint`, 'Une machine éteinte n’envoie rien.', 'src')
  if (!parseIp(a.ip) || !validMask(a.mask)) return fail('bad-config', `${a.name} : adresse ou masque invalide`, 'Une adresse IP s’écrit avec quatre nombres de 0 à 255 séparés par des points, et le masque doit être du type 255.255.255.0.', 'src')
  if (!a.cable) return fail('cable-src', `${a.name} : pas de câble`, topology === 'switch' ? `Le câble de ${a.name} vers le switch est débranché : aucun signal ne part.` : `Le câble de ${a.name} est débranché : aucun signal ne part.`, topology === 'switch' ? 'link-src' : 'src')
  if (!parseIp(b.ip) || !validMask(b.mask)) return fail('bad-config', `${b.name} : adresse ou masque invalide`, 'La machine visée n’a pas de configuration réseau correcte.', 'dst')
  if (!sameNetwork(a.ip, b.ip, a.mask)) {
    return fail('other-network', 'Pas dans le même réseau', `Avec le masque ${a.mask}, ${a.name} est dans le réseau ${networkOf(a.ip, a.mask)} et ${b.name} dans ${networkOf(b.ip, a.mask)}. ${a.name} ne sait pas comment l’atteindre directement (il faudrait un routeur).`, 'src')
  }
  if (!b.on) return fail('dst-off', `${b.name} est éteint`, 'Le message part, mais personne ne répond.', 'dst')
  if (!b.cable) return fail('cable-dst', `${b.name} : pas de câble`, topology === 'switch' ? `Le câble de ${b.name} vers le switch est débranché : le message n’arrive pas.` : `Le câble de ${b.name} est débranché : le message n’arrive pas.`, topology === 'switch' ? 'link-dst' : 'dst')
  if (hosts.some((h, i) => i !== to && h.ip.trim() === b.ip.trim())) return fail('duplicate', 'Deux machines ont la même adresse', `Plusieurs machines répondent à ${b.ip} : les messages se perdent ou arrivent au mauvais endroit. Chaque machine doit avoir une adresse unique.`, 'dst')
  if (b.firewall) return fail('firewall', `Le pare-feu de ${b.name} bloque le ping`, 'Tout est bien branché et bien configuré, mais le pare-feu refuse la demande. Ce n’est pas une panne du réseau.', 'dst')
  if (!sameNetwork(b.ip, a.ip, b.mask)) return fail('reply-lost', `${b.name} ne sait pas répondre`, `${b.name} reçoit la demande, mais avec son masque ${b.mask} l’adresse de ${a.name} lui paraît être dans un autre réseau : sa réponse ne revient pas. Les masques doivent être cohérents.`, 'dst')
  return { ok: true, ms: topology === 'direct' ? 0.4 : 0.7, title: 'Réponse reçue', explain: `${a.name} et ${b.name} sont dans le même réseau (${networkOf(a.ip, a.mask)}), les liens sont établis : le ping aboutit.` }
}

export type OS = 'macos' | 'linux' | 'windows'
export const OS_LABEL: Record<OS, string> = { macos: 'macOS', linux: 'Linux', windows: 'Windows' }

/** Les commandes utiles, par système (les valeurs d'exemple viennent de la machine choisie) */
export function commands(os: OS, ip: string, mask: string, target: string) {
  const bits = prefixOf(mask) || 24
  return {
    showIp: { macos: 'ifconfig  (ou : ipconfig getifaddr en0)', linux: 'ip addr', windows: 'ipconfig' }[os],
    setIp: {
      macos: `sudo networksetup -setmanual "Ethernet" ${ip} ${mask}`,
      linux: `sudo ip addr add ${ip}/${bits} dev eth0`,
      windows: `netsh interface ip set address "Ethernet" static ${ip} ${mask}`,
    }[os],
    ping: os === 'windows' ? `ping ${target}` : `ping -c 4 ${target}`,
    neighbours: 'arp -a',
  }
}
