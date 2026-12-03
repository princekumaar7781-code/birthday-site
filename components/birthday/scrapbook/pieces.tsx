import type { CSSProperties, ReactNode } from 'react'
import { sized } from '@/lib/photo'

/** Size relative to page width so the whole collage scales with the book. */
export const u = (n: number) => `calc(var(--u) * ${n})`

interface PieceProps {
  x: number
  y: number
  w?: number
  rot?: number
  z?: number
  children: ReactNode
  className?: string
  style?: CSSProperties
}

/** Absolutely positioned collage element; x/y/w are percentages of the page. */
export function Piece({ x, y, w, rot = 0, z = 1, children, className, style }: PieceProps) {
  return (
    <div
      className={`absolute ${className ?? ''}`}
      style={{ left: `${x}%`, top: `${y}%`, width: w ? `${w}%` : undefined, transform: `rotate(${rot}deg)`, zIndex: z, ...style }}
    >
      {children}
    </div>
  )
}

export function Sticker({ name, alt = '', shadow = true }: { name: string; alt?: string; shadow?: boolean }) {
  return (
    <img
      src={`/stickers/${name}.webp`}
      alt={alt}
      draggable={false}
      className="block h-auto w-full select-none"
      style={{ filter: shadow ? 'drop-shadow(0 3px 4px rgba(40,25,10,0.28))' : undefined }}
    />
  )
}

export function Tape({ rot = -4, color = 'rgba(243,236,223,0.75)' }: { rot?: number; color?: string }) {
  return (
    <span
      aria-hidden="true"
      className="absolute left-1/2 top-0 block -translate-x-1/2 -translate-y-1/2"
      style={{
        width: '42%',
        height: u(5),
        background: color,
        transform: `translate(-50%, -50%) rotate(${rot}deg)`,
        boxShadow: '0 1px 2px rgba(0,0,0,0.12)',
        clipPath: 'polygon(3% 0, 97% 4%, 100% 50%, 96% 100%, 2% 96%, 0 50%)',
      }}
    />
  )
}

export function MiniPolaroid({
  src,
  caption,
  tape = true,
  bottom = 9,
}: {
  src: string
  caption?: string
  tape?: boolean
  bottom?: number
}) {
  return (
    <div className="relative bg-[#fdfcf9]" style={{ padding: u(2), paddingBottom: u(bottom), boxShadow: '0 4px 10px -3px rgba(40,25,10,0.4)' }}>
      <img src={sized(src, 400) || '/placeholder.svg'} alt={caption ?? 'Memory'} draggable={false} className="block aspect-square w-full object-cover" />
      {caption && (
        <p className="absolute inset-x-0 text-center font-script leading-none text-charcoal" style={{ bottom: u(2), fontSize: u(4.6) }}>
          {caption}
        </p>
      )}
      {tape && <Tape />}
    </div>
  )
}

export function Gingham({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        backgroundColor: '#fbe3ea',
        backgroundImage:
          'linear-gradient(90deg, rgba(232,128,160,0.55) 50%, transparent 50%), linear-gradient(rgba(232,128,160,0.55) 50%, transparent 50%)',
        backgroundSize: `${u(4)} ${u(4)}`,
        ...style,
      }}
    />
  )
}

export function Stamp({ src, label }: { src: string; label: string }) {
  return (
    <div
      className="relative bg-[#fdfcf9]"
      style={{
        padding: u(1.4),
        border: `${u(0.9)} dotted #efe6d3`,
        boxShadow: '0 3px 6px -2px rgba(40,25,10,0.35)',
      }}
    >
      <div className="relative">
        <img src={sized(src, 200, 240) || '/placeholder.svg'} alt="" draggable={false} className="block aspect-[5/6] w-full object-cover sepia-[0.35]" />
        <span className="absolute bottom-[4%] right-[6%] font-serif font-semibold text-ivory" style={{ fontSize: u(3.2) }}>
          {label}
        </span>
      </div>
    </div>
  )
}

export function Vinyl({ label = '#f2b8c6', children }: { label?: string; children?: ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className="relative aspect-square w-full rounded-full"
      style={{
        background:
          'repeating-radial-gradient(circle, #141414 0 1.2%, #1f1f1f 1.4% 2%), radial-gradient(circle, #222 0%, #0a0a0a 100%)',
        boxShadow: '0 10px 24px -8px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.05)',
      }}
    >
      <span
        className="absolute inset-0 rounded-full"
        style={{ background: 'conic-gradient(from 30deg, transparent 0 10%, rgba(255,255,255,0.1) 14%, transparent 20% 60%, rgba(255,255,255,0.08) 64%, transparent 70%)' }}
      />
      <span className="absolute left-1/2 top-1/2 flex size-[34%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full" style={{ background: label }}>
        {children}
        <span className="absolute size-[10%] rounded-full bg-[#0b0f29]" />
      </span>
    </div>
  )
}

export function RedStar({ size = 5 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" style={{ width: u(size), height: u(size) }} aria-hidden="true">
      <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z" fill="#c0262d" />
    </svg>
  )
}

const RANSOM_STYLES: CSSProperties[] = [
  { background: '#1a1a1a', color: '#f6f2ea', fontFamily: 'var(--font-sans)', fontWeight: 900 },
  { background: '#f5d9a8', color: '#1a1a1a', fontFamily: 'var(--font-serif)', fontWeight: 600, fontStyle: 'italic' },
  { background: '#c0262d', color: '#f6f2ea', fontFamily: 'var(--font-serif)', fontWeight: 600 },
  { background: '#fdfcf9', color: '#1a1a1a', fontFamily: 'var(--font-sans)', fontWeight: 800 },
  { background: '#f2b8c6', color: '#1a1a1a', fontFamily: 'var(--font-script)', fontWeight: 700 },
  { background: '#e9e2cf', color: '#6b4a2b', fontFamily: 'var(--font-serif)', fontWeight: 500 },
  { background: '#2b4b7e', color: '#fdfcf9', fontFamily: 'var(--font-sans)', fontWeight: 700 },
]

/** Magazine cut-out letters, each with its own paper, font and tilt. */
export function RansomWord({ text, size = 11 }: { text: string; size?: number }) {
  return (
    <span className="inline-flex flex-wrap justify-center" style={{ gap: u(0.8) }} aria-label={text} role="img">
      {text.split('').map((ch, i) => {
        const s = RANSOM_STYLES[(i * 3 + 1) % RANSOM_STYLES.length]
        const rot = ((i * 37) % 17) - 8
        const scale = 0.85 + ((i * 53) % 30) / 100
        return (
          <span
            key={i}
            aria-hidden="true"
            className="inline-flex items-center justify-center leading-none"
            style={{
              ...s,
              fontSize: u(size * scale),
              padding: `${u(0.9)} ${u(1.4)}`,
              transform: `rotate(${rot}deg) translateY(${i % 2 ? u(0.8) : u(-0.6)})`,
              boxShadow: '0 2px 3px rgba(40,25,10,0.3)',
              clipPath: 'polygon(2% 4%, 98% 0, 100% 92%, 4% 100%)',
            }}
          >
            {i === 0 || s.fontFamily === 'var(--font-sans)' ? ch.toUpperCase() : ch}
          </span>
        )
      })}
    </span>
  )
}
