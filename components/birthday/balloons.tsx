import { seeded } from '@/lib/photo'

/** Balloon palette: [base, highlight, shadow]. Content colors, not UI tokens. */
const PALETTE: [string, string, string][] = [
  ['#f7a8c4', '#ffe1ec', '#c9668c'], // pastel pink
  ['#4fcf74', '#b8f5c8', '#238a45'], // bright green
  ['#ff6b5e', '#ffc2ba', '#c4372c'], // coral red
  ['#6ec6ff', '#d4eeff', '#2b84c4'], // sky blue
  ['#ffd23f', '#fff1b8', '#c79a0e'], // golden yellow
  ['#f6e7c8', '#fffaf0', '#c6ae80'], // warm cream
]

const BALLOONS = Array.from({ length: 15 }, (_, i) => {
  const r = (s: number) => seeded(i + 3, s)
  const size = 64 + r(1) * 54
  const duration = 13 + r(2) * 11
  return {
    left: `${(i / 15) * 100 + (r(3) - 0.5) * 6}%`,
    size,
    color: PALETTE[i % PALETTE.length],
    duration,
    delay: i % 2 === 0 ? -r(4) * duration : r(4) * 3,
    sway: 3.5 + r(5) * 3,
    swayDelay: -r(6) * 4,
    depth: 0.75 + r(7) * 0.35,
  }
})

function Balloon({ size, color }: { size: number; color: [string, string, string] }) {
  const [base, light, dark] = color
  return (
    <div className="flex flex-col items-center" style={{ width: size }}>
      <div
        className="relative"
        style={{
          width: size,
          height: size * 1.2,
          borderRadius: '50% 50% 50% 50% / 56% 56% 44% 44%',
          background: `radial-gradient(circle at 32% 26%, rgba(255,255,255,0.9) 0 5%, ${light} 14%, ${base} 46%, ${dark} 100%)`,
          boxShadow: `inset -${size * 0.08}px -${size * 0.1}px ${size * 0.25}px rgba(0,0,0,0.18), 0 ${size * 0.1}px ${size * 0.35}px rgba(0,0,0,0.25)`,
        }}
      >
        <span
          className="absolute rounded-full"
          style={{
            left: '22%',
            top: '16%',
            width: '16%',
            height: '26%',
            background: 'rgba(255,255,255,0.55)',
            transform: 'rotate(28deg)',
            filter: 'blur(1px)',
          }}
        />
      </div>
      <div
        style={{
          width: 0,
          height: 0,
          marginTop: -2,
          borderLeft: `${size * 0.07}px solid transparent`,
          borderRight: `${size * 0.07}px solid transparent`,
          borderBottom: `${size * 0.09}px solid ${dark}`,
        }}
      />
      <svg width={24} height={size * 1.6} viewBox="0 0 24 100" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M12 0 C 2 18, 22 32, 12 50 S 2 82, 12 100"
          fill="none"
          stroke="rgba(246,242,234,0.45)"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  )
}

export function Balloons() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {BALLOONS.map((b, i) => (
        <div
          key={i}
          className="absolute top-full will-change-transform"
          style={{
            left: b.left,
            zIndex: b.depth > 0.95 ? 20 : 5,
            animation: `balloon-rise ${b.duration}s ${b.delay}s linear infinite`,
          }}
        >
          <div
            style={{
              animation: `balloon-sway ${b.sway}s ${b.swayDelay}s ease-in-out infinite`,
              transform: `scale(${b.depth})`,
            }}
          >
            <Balloon size={b.size} color={b.color} />
          </div>
        </div>
      ))}
    </div>
  )
}
