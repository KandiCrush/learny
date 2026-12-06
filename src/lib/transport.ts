/**
 * Moteur de la couche transport (pur, sans dessin) : transfert TCP (numéros, accusés, renvoi après délai, fenêtre,
 * démarrage lent), transfert UDP (aucune garantie), et la conversation d'ouverture / fermeture d'une connexion TCP.
 * Le temps est en unités abstraites : un trajet simple dure ONE_WAY, un aller-retour 2 × ONE_WAY. Les accusés ne se perdent pas.
 */
import { rand } from './network'

export const ONE_WAY = 1
export const TX_GAP = 0.2
const DT = 0.05

export interface SegTrip { seg: number; attempt: number; sentAt: number; arriveAt: number; lost: boolean }
export interface AckTrip { ack: number; sentAt: number; arriveAt: number }

export interface TcpOptions {
  /** fenêtre maximale annoncée par le destinataire (segments en vol) */
  window?: number
  /** démarrage lent : la fenêtre d'envoi part de 1 et grandit */
  slowStart?: boolean
  lossRate?: number
  seed?: number
  /** segments perdus au premier envoi, quoi qu'il arrive (pour les scènes) */
  forceLoss?: number[]
  /** délai avant renvoi d'un segment sans accusé */
  rto?: number
}

export interface TcpTransfer {
  n: number
  trips: SegTrip[]
  acks: AckTrip[]
  /** valeur de la fenêtre d'envoi au cours du temps */
  cwnd: { t: number; w: number }[]
  timeouts: { t: number; seg: number }[]
  retransmits: number
  /** instant où le dernier accusé arrive */
  doneAt: number
  arrivalOrder: number[]
}

export function tcpTransfer(n: number, o: TcpOptions = {}): TcpTransfer {
  const { window: rwnd = 8, slowStart = true, lossRate = 0, seed = 1, forceLoss = [], rto = 3 } = o
  const trips: SegTrip[] = [], acks: AckTrip[] = [], timeouts: { t: number; seg: number }[] = []
  let cwnd = slowStart ? 1 : rwnd
  let ssthresh = 8
  const cw = [{ t: 0, w: Math.floor(cwnd) }]
  const lastSent = new Map<number, number>(), attempts = new Map<number, number>()
  const received = new Set<number>(), arrivalOrder: number[] = []
  let base = 0, next = 0, nextAllowed = 0, expected = 0, doneAt = 0
  const handledTrips = new Set<SegTrip>(), handledAcks = new Set<AckTrip>()

  const send = (seg: number, t: number) => {
    const attempt = attempts.get(seg) ?? 0
    attempts.set(seg, attempt + 1)
    const lost = attempt < 6 && ((attempt === 0 && forceLoss.includes(seg)) || rand(seed, seg, attempt) < lossRate)
    const tr: SegTrip = { seg, attempt, sentAt: t, arriveAt: t + ONE_WAY, lost }
    trips.push(tr); lastSent.set(seg, t)
  }

  for (let k = 0; k < 4000 && base < n; k++) {
    const t = Math.round(k * DT * 1000) / 1000
    // 1. le destinataire reçoit
    for (const tr of trips) {
      if (tr.lost || handledTrips.has(tr) || tr.arriveAt > t + 1e-9) continue
      handledTrips.add(tr)
      if (!received.has(tr.seg)) { received.add(tr.seg); arrivalOrder.push(tr.seg) }
      while (received.has(expected)) expected++
      acks.push({ ack: expected, sentAt: tr.arriveAt, arriveAt: tr.arriveAt + ONE_WAY })
    }
    // 2. l'émetteur reçoit les accusés
    for (const a of acks) {
      if (handledAcks.has(a) || a.arriveAt > t + 1e-9) continue
      handledAcks.add(a)
      if (a.ack > base) {
        for (let i = base; i < a.ack; i++) {
          if (slowStart) cwnd = cwnd < ssthresh ? cwnd + 1 : cwnd + 1 / cwnd
        }
        base = a.ack
        doneAt = a.arriveAt
        const w = Math.floor(cwnd)
        if (w !== cw[cw.length - 1].w) cw.push({ t: a.arriveAt, w })
      }
    }
    if (base >= n) break
    // 3. délai dépassé : renvoi du plus ancien segment sans accusé
    const ls = lastSent.get(base)
    // un accusé qui couvre déjà ce segment est en route : inutile de le renvoyer
    const ackOnItsWay = acks.some((a) => !handledAcks.has(a) && a.ack > base)
    if (ls != null && !ackOnItsWay && t - ls >= rto - 1e-9) {
      send(base, t); timeouts.push({ t, seg: base })
      if (slowStart) { ssthresh = Math.max(2, Math.floor(cwnd / 2)); cwnd = 1; cw.push({ t, w: 1 }) }
    }
    // 4. nouveaux envois, dans la limite de la fenêtre
    if (next < n && next - base < Math.max(1, Math.min(Math.floor(cwnd), rwnd)) && t >= nextAllowed - 1e-9) {
      send(next, t); next++; nextAllowed = t + TX_GAP
    }
  }
  return { n, trips, acks, cwnd: cw, timeouts, retransmits: trips.filter((x) => x.attempt > 0).length, doneAt, arrivalOrder }
}

export interface UdpTransfer {
  n: number
  trips: { seg: number; sentAt: number; arriveAt: number; lost: boolean }[]
  delivered: number[]
  lost: number[]
  doneAt: number
}

export function udpTransfer(n: number, o: { lossRate?: number; seed?: number; forceLoss?: number[] } = {}): UdpTransfer {
  const { lossRate = 0, seed = 1, forceLoss = [] } = o
  const trips = Array.from({ length: n }, (_, i) => ({ seg: i, sentAt: i * TX_GAP, arriveAt: i * TX_GAP + ONE_WAY, lost: forceLoss.includes(i) || rand(seed, i, 0) < lossRate }))
  const ok = trips.filter((x) => !x.lost)
  return { n, trips, delivered: ok.map((x) => x.seg), lost: trips.filter((x) => x.lost).map((x) => x.seg), doneAt: ok.length ? Math.max(...ok.map((x) => x.arriveAt)) : (n - 1) * TX_GAP }
}

/* ------------------------------------------------------------------ */
/* Ouverture et fermeture d'une connexion TCP                          */
/* ------------------------------------------------------------------ */
export interface Seg {
  from: 'client' | 'server'
  flags: string
  seq: number
  ack?: number
  len?: number
  text: string
  client: string
  server: string
}
export const CLIENT_ISN = 1000, SERVER_ISN = 5000
export const CONNECTION: Seg[] = [
  { from: 'client', flags: 'SYN', seq: CLIENT_ISN, text: 'Je voudrais parler. Voici mon numéro de départ.', client: 'SYN_SENT', server: 'LISTEN' },
  { from: 'server', flags: 'SYN-ACK', seq: SERVER_ISN, ack: CLIENT_ISN + 1, text: 'D’accord. Voici le mien, et j’ai bien reçu le tien.', client: 'SYN_SENT', server: 'SYN_RECEIVED' },
  { from: 'client', flags: 'ACK', seq: CLIENT_ISN + 1, ack: SERVER_ISN + 1, text: 'Reçu. La connexion est ouverte.', client: 'ESTABLISHED', server: 'ESTABLISHED' },
  { from: 'client', flags: 'PSH', seq: CLIENT_ISN + 1, ack: SERVER_ISN + 1, len: 100, text: 'Donnée : 100 octets (« GET / »).', client: 'ESTABLISHED', server: 'ESTABLISHED' },
  { from: 'server', flags: 'ACK', seq: SERVER_ISN + 1, ack: CLIENT_ISN + 101, text: 'J’ai bien reçu jusqu’à l’octet 1100.', client: 'ESTABLISHED', server: 'ESTABLISHED' },
  { from: 'server', flags: 'PSH', seq: SERVER_ISN + 1, ack: CLIENT_ISN + 101, len: 500, text: 'Réponse : 500 octets (la page).', client: 'ESTABLISHED', server: 'ESTABLISHED' },
  { from: 'client', flags: 'FIN', seq: CLIENT_ISN + 101, ack: SERVER_ISN + 501, text: 'J’ai fini d’envoyer. Je ferme mon côté.', client: 'FIN_WAIT_1', server: 'CLOSE_WAIT' },
  { from: 'server', flags: 'ACK', seq: SERVER_ISN + 501, ack: CLIENT_ISN + 102, text: 'Compris.', client: 'FIN_WAIT_2', server: 'CLOSE_WAIT' },
  { from: 'server', flags: 'FIN', seq: SERVER_ISN + 501, ack: CLIENT_ISN + 102, text: 'Moi aussi, j’ai fini.', client: 'FIN_WAIT_2', server: 'LAST_ACK' },
  { from: 'client', flags: 'ACK', seq: CLIENT_ISN + 102, ack: SERVER_ISN + 502, text: 'Compris. Connexion fermée.', client: 'TIME_WAIT', server: 'CLOSED' },
]
