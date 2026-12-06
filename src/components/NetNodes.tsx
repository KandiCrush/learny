import type { ReactNode } from 'react'

/**
 * Éléments de dessin SVG partagés par les cours de réseau : équipements (en traits fins), fils, paquets, pastilles.
 * Rien ici ne bouge seul : tout est piloté par les paramètres (position, opacité, éclat) que donne la scène.
 */
export type DeviceKind = 'laptop' | 'phone' | 'server' | 'printer' | 'box' | 'switch' | 'router' | 'cloud' | 'dns'

function Glyph({ kind, c }: { kind: DeviceKind; c: string }) {
  const p = { fill: 'none', stroke: c, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (kind) {
    case 'laptop':
      return <g {...p}><rect x={-19} y={-18} width={38} height={24} rx={3} /><path d="M-25 12H25" /></g>
    case 'phone':
      return <g {...p}><rect x={-10} y={-19} width={20} height={36} rx={5} /><path d="M-3 12H3" /></g>
    case 'server':
      return <g {...p}><rect x={-20} y={-19} width={40} height={14} rx={3} /><rect x={-20} y={-1} width={40} height={14} rx={3} /><circle cx={-12} cy={-12} r={1.4} fill={c} /><circle cx={-12} cy={6} r={1.4} fill={c} /></g>
    case 'printer':
      return <g {...p}><rect x={-21} y={-4} width={42} height={19} rx={3} /><path d="M-12 -4V-17H12V-4" /><path d="M-12 15V8H12V15" /></g>
    case 'box':
      return <g {...p}><rect x={-22} y={0} width={44} height={14} rx={4} /><path d="M-12 0V-15M12 0V-15" /><circle cx={-12} cy={7} r={1.4} fill={c} /><circle cx={-6} cy={7} r={1.4} fill={c} /></g>
    case 'switch':
      return <g {...p}><rect x={-26} y={-8} width={52} height={20} rx={3} /><path d="M-16 -2V6M-6 -2V6M4 -2V6M14 -2V6" /></g>
    case 'router':
      return <g {...p}><rect x={-22} y={-2} width={44} height={16} rx={4} /><path d="M-11 -2L-15 -16M11 -2L15 -16" /><path d="M-6 6H6" /></g>
    case 'cloud':
      return <g {...p}><path d="M-17 11A9 9 0 0 1 -15 -6 12 12 0 0 1 8 -10 9 9 0 0 1 16 11Z" /></g>
    case 'dns':
      return <g {...p}><rect x={-15} y={-19} width={30} height={36} rx={3} /><path d="M-8 -9H8M-8 -1H8M-8 7H2" /></g>
  }
}

interface DeviceProps {
  x: number; y: number; kind: DeviceKind
  label?: string; sub?: string; color?: string
  o?: number; s?: number
  /** éclat 0 → 1 (équipement « actif ») */
  glow?: number
}

export function Device({ x, y, kind, label, sub, color = '#ffffff', o = 1, s = 1, glow = 0 }: DeviceProps) {
  if (o <= 0.005) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      {glow > 0 && <rect x={-47} y={-39} width={94} height={78} rx={22} fill={color} opacity={glow * 0.2} />}
      <rect x={-40} y={-32} width={80} height={64} rx={16} fill="rgba(18,20,42,.92)" stroke={color} strokeOpacity={0.32 + glow * 0.55} />
      <Glyph kind={kind} c={color} />
      {label && <text y={53} textAnchor="middle" fontSize="13" fill="#fff" fontFamily="Geist, sans-serif">{label}</text>}
      {sub && <text y={69} textAnchor="middle" fontSize="10.5" fill="rgba(255,255,255,.55)" fontFamily="Geist Mono, monospace">{sub}</text>}
    </g>
  )
}

/** Fil entre deux points ; `draw` (0 → 1) le trace progressivement */
export function Wire({ x1, y1, x2, y2, o = 1, draw = 1, color = 'rgba(255,255,255,.28)', width = 2, dashed }: { x1: number; y1: number; x2: number; y2: number; o?: number; draw?: number; color?: string; width?: number; dashed?: boolean }) {
  if (o <= 0.005 || draw <= 0) return null
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * draw} y2={y1 + (y2 - y1) * draw} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '5 6' : undefined} opacity={o} />
}

/** Pastille de texte (étiquette) */
export function Chip({ x, y, text, color = '#fff', o = 1, anchor = 'middle', bad, mono }: { x: number; y: number; text: string; color?: string; o?: number; anchor?: 'start' | 'middle' | 'end'; bad?: boolean; mono?: boolean }) {
  if (o <= 0.005) return null
  const w = text.length * (mono ? 7.4 : 6.9) + 24
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  return (
    <g opacity={o} transform={`translate(0 ${(1 - o) * 6})`}>
      <rect x={x0} y={y - 14} width={w} height={28} rx={14} fill={bad ? 'rgba(255,107,107,.14)' : 'rgba(18,20,42,.95)'} stroke={bad ? '#ff6b6b' : color} strokeOpacity=".8" />
      <text x={x0 + w / 2} y={y + 4.5} textAnchor="middle" fontSize="12.5" fill={bad ? '#ff6b6b' : '#fff'} fontFamily={mono ? 'Geist Mono, monospace' : 'Geist, sans-serif'}>{text}</text>
    </g>
  )
}

/** Un paquet numéroté */
export function Pkt({ x, y, n, color, o = 1, s = 1, w = 36, h = 28 }: { x: number; y: number; n?: number | string; color: string; o?: number; s?: number; w?: number; h?: number }) {
  if (o <= 0.005) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={color} fillOpacity={0.24} stroke={color} strokeWidth={1.6} />
      {n != null && <text y={4.5} textAnchor="middle" fontSize="12.5" fontWeight={600} fill="#fff" fontFamily="Geist Mono, monospace">{n}</text>}
    </g>
  )
}

/** Petit titre en capitales espacées, comme dans les autres cours */
export function Caption({ x, y, children, o = 1, anchor = 'start', color = 'rgba(255,255,255,.5)' }: { x: number; y: number; children: ReactNode; o?: number; anchor?: 'start' | 'middle' | 'end'; color?: string }) {
  if (o <= 0.005) return null
  return <text x={x} y={y} textAnchor={anchor} fontSize="11.5" letterSpacing="2.2" fontFamily="Geist Mono, monospace" fill={color} opacity={o}>{children}</text>
}

/** Message emballé : le texte au centre, entouré d'une enveloppe par couche traversée (1 = transport … 3 = liaison) */
export function Envelope({ cx, cy, wraps, colors, text = 'Bonjour', labels, o = 1 }: { cx: number; cy: number; wraps: number; colors: readonly string[]; text?: string; labels?: readonly string[]; o?: number }) {
  const bw = 104, bh = 28
  return (
    <g opacity={o}>
      {[3, 2, 1].map((k) => {
        const a = Math.max(0, Math.min(1, wraps - (k - 1)))
        if (a <= 0.01) return null
        const grow = 1 + (1 - a) * 0.25
        const w = (bw + 26 * k) * grow, h = (bh + 8 * k) * grow
        return (
          <g key={k} opacity={a}>
            <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={8} fill={colors[k]} fillOpacity={0.12} stroke={colors[k]} strokeWidth={1.8} />
            {labels && <text x={cx - w / 2 + 6} y={cy - h / 2 - 3.5} fontSize="9.5" fontWeight={600} fill={colors[k]} fontFamily="Geist Mono, monospace">{labels[k]}</text>}
          </g>
        )
      })}
      <rect x={cx - bw / 2} y={cy - bh / 2} width={bw} height={bh} rx={7} fill={colors[0]} fillOpacity={0.3} stroke={colors[0]} strokeWidth={1.8} />
      <text x={cx} y={cy + 4.5} textAnchor="middle" fontSize="12.5" fill="#fff" fontFamily="Geist, sans-serif">{text}</text>
    </g>
  )
}
