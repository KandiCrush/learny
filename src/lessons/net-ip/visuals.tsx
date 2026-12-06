/** Rangée de bits (32 cases, groupées par octets) : le dessin ne calcule rien, la scène lui donne couleur et visibilité de chaque case. */
export interface BitRowProps {
  x: number
  y: number
  bits: string
  cw?: number
  ch?: number
  gap?: number
  /** espace supplémentaire entre deux octets */
  og?: number
  color: (i: number) => string
  /** opacité de chaque case (0 = cachée) */
  show?: (i: number) => number
  o?: number
  fontSize?: number
}

export const rowWidth = (n: number, cw: number, gap: number, og: number) => n * (cw + gap) - gap + (Math.ceil(n / 8) - 1) * og
export const cellX = (x: number, i: number, cw: number, gap: number, og: number) => x + i * (cw + gap) + Math.floor(i / 8) * og
/** centre horizontal de l'octet k (0 à 3) */
export const groupCenter = (x: number, k: number, cw: number, gap: number, og: number) => cellX(x, k * 8, cw, gap, og) + (8 * (cw + gap) - gap) / 2

export function BitRow({ x, y, bits, cw = 22, ch = 26, gap = 3, og = 12, color, show, o = 1, fontSize = 12 }: BitRowProps) {
  if (o <= 0.005) return null
  return (
    <g opacity={o}>
      {bits.split('').map((b, i) => {
        const a = show ? show(i) : 1
        if (a <= 0.01) return null
        const c = color(i)
        const cx = cellX(x, i, cw, gap, og)
        return (
          <g key={i} opacity={a}>
            <rect x={cx} y={y} width={cw} height={ch} rx={Math.min(6, cw / 4)} fill={c} fillOpacity={b === '1' ? 0.34 : 0.1} stroke={c} strokeOpacity={b === '1' ? 0.95 : 0.45} />
            <text x={cx + cw / 2} y={y + ch / 2 + fontSize * 0.36} textAnchor="middle" fontSize={fontSize} fontWeight={b === '1' ? 700 : 500} fill={b === '1' ? '#fff' : 'rgba(255,255,255,.55)'} fontFamily="Geist Mono, monospace">{b}</text>
          </g>
        )
      })}
    </g>
  )
}
