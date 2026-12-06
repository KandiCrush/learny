/**
 * Moteur du réseau (pur, sans dessin) : les scènes et le laboratoire LISENT ce calcul, ils ne le simulent pas.
 *  - un message de N octets est coupé en paquets de 1 460 octets de données au plus ;
 *  - chaque paquet part à son tour (un toutes les `SPACING` unités de temps) par l'une de deux routes, de durées
 *    différentes → les paquets peuvent arriver dans le désordre ;
 *  - un paquet perdu est renvoyé par l'émetteur après un délai (`timeout`), toujours par la route rapide.
 * Le temps est en unités abstraites (≈ « tics » de simulation), pas en millisecondes.
 */
export const PAYLOAD = 1460
export const packetCount = (bytes: number) => Math.max(1, Math.ceil(bytes / PAYLOAD))

export const SPACING = 0.3
export const ROUTE_DUR: readonly [number, number] = [0.9, 1.6]

export interface Trip {
  id: number
  attempt: number
  route: 0 | 1
  sentAt: number
  arriveAt: number
  lost: boolean
}

export interface Transfer {
  n: number
  trips: Trip[]
  /** numéros des paquets dans l'ordre où ils arrivent */
  arrivalOrder: number[]
  /** instant où le message est complet */
  doneAt: number
  retransmits: number
  /** nombre de paires de paquets arrivées dans le mauvais ordre */
  inversions: number
}

/** Nombre pseudo-aléatoire stable dans [0, 1) pour (graine, paquet, essai) */
export function rand(seed: number, a: number, b: number): number {
  let h = (seed ^ Math.imul(a + 1, 0x9e3779b1) ^ Math.imul(b + 7, 0x85ebca6b)) >>> 0
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}

export interface TransferOptions {
  /** probabilité de perte de chaque envoi, 0 → 1 */
  lossRate?: number
  seed?: number
  /** paquets perdus au premier envoi, quoi qu'il arrive (pour les scènes) */
  forceLoss?: number[]
  /** délai avant renvoi d'un paquet perdu */
  timeout?: number
}

export function simulateTransfer(n: number, o: TransferOptions = {}): Transfer {
  const { lossRate = 0, seed = 1, forceLoss = [], timeout = 2 } = o
  const trips: Trip[] = []
  for (let id = 0; id < n; id++) {
    let sentAt = id * SPACING
    for (let attempt = 0; attempt < 8; attempt++) {
      const route: 0 | 1 = attempt === 0 ? (id % 2 === 0 ? 0 : 1) : 0
      const lost = attempt < 7 && ((attempt === 0 && forceLoss.includes(id)) || rand(seed, id, attempt) < lossRate)
      trips.push({ id, attempt, route, sentAt, arriveAt: sentAt + ROUTE_DUR[route], lost })
      if (!lost) break
      sentAt += timeout
    }
  }
  const delivered = trips.filter((t) => !t.lost).sort((a, b) => a.arriveAt - b.arriveAt)
  const arrivalOrder = delivered.map((t) => t.id)
  let inversions = 0
  for (let i = 0; i < arrivalOrder.length; i++) for (let j = i + 1; j < arrivalOrder.length; j++) if (arrivalOrder[i] > arrivalOrder[j]) inversions++
  return {
    n, trips, arrivalOrder, inversions,
    doneAt: delivered.length ? delivered[delivered.length - 1].arriveAt : 0,
    retransmits: trips.filter((t) => t.attempt > 0).length,
  }
}

/** Les quatre couches du cours, avec leur couleur (réutilisée dans toute la série réseau) */
export const LAYERS = [
  { id: 'app', name: 'Application', proto: 'HTTP', color: '#a78bfa', job: 'navigateur, messagerie' },
  { id: 'transport', name: 'Transport', proto: 'TCP', color: '#60a5fa', job: 'découpe et fiabilise' },
  { id: 'network', name: 'Réseau', proto: 'IP', color: '#5eead4', job: 'adresses et direction' },
  { id: 'link', name: 'Liaison', proto: 'MAC', color: '#ffb84d', job: 'câble ou Wi-Fi' },
] as const

export const MSG_COLOR = '#f472b6'
export const BAD = '#ff6b6b'
export const OK = '#c4f06b'
