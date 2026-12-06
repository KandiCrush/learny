import type { AckTrip, SegTrip } from '../../lib/transport'
import { BAD, OK } from '../../lib/network'
import { mix } from '../../lib/sceneKit'

/** Couleur d'un segment (dégradé bleu → rose selon son numéro) */
export const segColor = (seg: number, n = 12) => `hsl(${215 + (seg / Math.max(1, n - 1)) * 120} 78% 66%)`

interface FlowProps {
  trips: { seg: number; attempt?: number; sentAt: number; arriveAt: number; lost: boolean }[]
  acks?: AckTrip[]
  t: number
  n: number
  x0?: number
  x1?: number
  /** ordonnée de la voie des données ; la voie des accusés est 38 plus bas */
  y: number
  color?: (seg: number) => string
  /** position de la rangée de cases du destinataire (null = pas de rangée) */
  slotsY?: number | null
  slotsX?: number
  slotW?: number
  /** compteur « reçu dans l'ordre jusqu'à » */
  counter?: boolean
  o?: number
}

const Burst = ({ x, y, o }: { x: number; y: number; o: number }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}><circle r={13} fill="rgba(255,107,107,.18)" stroke={BAD} /><path d="M-5 -5L5 5M5 -5L-5 5" stroke={BAD} strokeWidth={2.2} strokeLinecap="round" /></g>
)

/** Voie de transfert : segments en vol, accusés qui reviennent, cases du destinataire. Pure fonction de `t` (temps simulé). */
export function Flow({ trips, acks = [], t, n, x0 = 120, x1 = 880, y, color = (s) => segColor(s, n), slotsY = null, slotsX, slotW = 30, counter, o = 1 }: FlowProps) {
  const A = x0 + 36, B = x1 - 36
  const received = new Set<number>()
  for (const tr of trips) if (!tr.lost && tr.arriveAt <= t + 1e-9) received.add(tr.seg)
  const ackedTo = acks.filter((a) => a.arriveAt <= t + 1e-9).reduce((m, a) => Math.max(m, a.ack), 0)
  let inOrder = 0
  while (received.has(inOrder)) inOrder++
  const gap = 6
  const sx = slotsX ?? (x0 + x1) / 2 - (n * (slotW + gap) - gap) / 2
  return (
    <g opacity={o}>
      <line x1={A} y1={y} x2={B} y2={y} stroke="rgba(255,255,255,.12)" strokeDasharray="3 6" />
      {acks.length > 0 && <line x1={A} y1={y + 38} x2={B} y2={y + 38} stroke="rgba(196,240,107,.14)" strokeDasharray="3 6" />}
      {trips.map((tr, i) => {
        const u = (t - tr.sentAt) / (tr.arriveAt - tr.sentAt)
        if (u <= 0 || u >= 1) return null
        const yy = y + ((tr.seg % 3) - 1) * 5
        const col = (tr.attempt ?? 0) > 0 ? '#ffb84d' : color(tr.seg)
        if (tr.lost) {
          if (u < 0.55) return <Seg key={i} x={mix(A, B, u)} y={yy} n={tr.seg + 1} col={col} />
          if (u < 0.85) return <Burst key={i} x={mix(A, B, 0.55)} y={yy} o={1 - (u - 0.55) / 0.3} />
          return null
        }
        return <Seg key={i} x={mix(A, B, u)} y={yy} n={tr.seg + 1} col={col} ring={(tr.attempt ?? 0) > 0} />
      })}
      {acks.map((a, i) => {
        const u = (t - a.sentAt) / (a.arriveAt - a.sentAt)
        if (u <= 0 || u >= 1) return null
        const x = mix(B, A, u)
        return (
          <g key={i} transform={`translate(${x} ${y + 38})`}>
            <rect x={-24} y={-10} width={48} height={20} rx={10} fill="rgba(196,240,107,.14)" stroke={OK} />
            <text y={4} textAnchor="middle" fontSize="11" fontWeight={600} fill="#fff" fontFamily="Geist Mono, monospace">ACK {a.ack}</text>
          </g>
        )
      })}
      {slotsY != null && (
        <g>
          {Array.from({ length: n }, (_, s) => {
            const ok = received.has(s)
            const c = color(s)
            return (
              <g key={s}>
                <rect x={sx + s * (slotW + gap)} y={slotsY} width={slotW} height={26} rx={6} fill={ok ? c : 'none'} fillOpacity={0.3} stroke={ok ? c : 'rgba(255,255,255,.2)'} strokeDasharray={ok ? undefined : '3 4'} />
                <text x={sx + s * (slotW + gap) + slotW / 2} y={slotsY + 17} textAnchor="middle" fontSize="11.5" fontWeight={600} fill={ok ? '#fff' : 'rgba(255,255,255,.3)'} fontFamily="Geist Mono, monospace">{s + 1}</text>
              </g>
            )
          })}
          {counter && <text x={sx} y={slotsY + 50} fontSize="12" fill={OK} fontFamily="Geist Mono, monospace">remis dans l’ordre jusqu’au segment {inOrder}{ackedTo !== inOrder && acks.length ? `  ·  dernier accusé reçu : ${ackedTo}` : ''}</text>}
        </g>
      )}
    </g>
  )
}

function Seg({ x, y, n, col, ring }: { x: number; y: number; n: number; col: string; ring?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {ring && <rect x={-19} y={-14} width={38} height={28} rx={8} fill="none" stroke="#ffb84d" strokeDasharray="3 3" />}
      <rect x={-15} y={-11} width={30} height={22} rx={6} fill={col} fillOpacity={0.3} stroke={col} strokeWidth={1.6} />
      <text y={4.5} textAnchor="middle" fontSize="12" fontWeight={700} fill="#fff" fontFamily="Geist Mono, monospace">{n}</text>
    </g>
  )
}

export type { SegTrip }
