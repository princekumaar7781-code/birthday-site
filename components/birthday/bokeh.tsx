import type { CSSProperties } from 'react'
import { seeded } from '@/lib/photo'

const ORBS = Array.from({ length: 24 }, (_, i) => {
  const r = (s: number) => seeded(i, s)
  const size = 40 + r(1) * 200
  const warm = r(2) > 0.5
  const ring = r(3) > 0.6
  const tint = warm ? '255, 226, 178' : '235, 238, 255'
  return {
    left: `${r(4) * 100}%`,
    top: `${r(5) * 100}%`,
    size,
    background: ring
      ? `radial-gradient(circle, rgba(${tint},0.12) 0 52%, rgba(${tint},0.5) 62%, rgba(${tint},0) 70%)`
      : `radial-gradient(circle, rgba(${tint},0.6) 0%, rgba(${tint},0.18) 45%, rgba(${tint},0) 70%)`,
    dx: `${(r(6) - 0.5) * 30}vw`,
    dy: `${-10 - r(7) * 25}vh`,
    duration: 4.5 + r(8) * 4,
    delay: r(9) * 1.6,
    opacity: 0.35 + r(10) * 0.5,
  }
})

export function Bokeh() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {ORBS.map((o, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={
            {
              left: o.left,
              top: o.top,
              width: o.size,
              height: o.size,
              marginLeft: -o.size / 2,
              marginTop: -o.size / 2,
              background: o.background,
              opacity: 0,
              animation: `bokeh-drift ${o.duration}s ${o.delay}s ease-in-out forwards`,
              '--dx': o.dx,
              '--dy': o.dy,
              '--bokeh-opacity': o.opacity,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
