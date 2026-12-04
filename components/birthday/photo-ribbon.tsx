'use client'

import { useEffect, useRef, useState } from 'react'
import { sized } from '@/lib/photo'

const VIEW_W = 1000
const VIEW_H = 700

const SEGMENTS: [number, number, number, number, number, number, number, number][] = [
  [-120, 620, 100, 600, 300, 560, 470, 490],
  [470, 490, 640, 420, 740, 290, 670, 175],
  [670, 175, 605, 70, 445, 80, 405, 195],
  [405, 195, 365, 310, 470, 435, 640, 465],
  [640, 465, 790, 490, 920, 440, 1120, 355],
]

interface Sample {
  x: number
  y: number
  angle: number
}

function buildLookup(count: number): Sample[] {
  const raw: { x: number; y: number; angle: number; dist: number }[] = []
  let total = 0
  let prevX = SEGMENTS[0][0]
  let prevY = SEGMENTS[0][1]
  let prevAngle: number | null = null

  for (const [x0, y0, x1, y1, x2, y2, x3, y3] of SEGMENTS) {
    const steps = 200
    for (let s = 0; s <= steps; s++) {
      const t = s / steps
      const u = 1 - t
      const x = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3
      const y = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3
      const dx = 3 * u * u * (x1 - x0) + 6 * u * t * (x2 - x1) + 3 * t * t * (x3 - x2)
      const dy = 3 * u * u * (y1 - y0) + 6 * u * t * (y2 - y1) + 3 * t * t * (y3 - y2)
      let angle = (Math.atan2(dy, dx) * 180) / Math.PI
      if (prevAngle !== null) {
        while (angle - prevAngle > 180) angle -= 360
        while (angle - prevAngle < -180) angle += 360
      }
      prevAngle = angle
      total += Math.hypot(x - prevX, y - prevY)
      raw.push({ x, y, angle, dist: total })
      prevX = x
      prevY = y
    }
  }

  const lut: Sample[] = []
  let idx = 0
  for (let i = 0; i <= count; i++) {
    const target = (i / count) * total
    while (idx < raw.length - 2 && raw[idx + 1].dist < target) idx++
    const a = raw[idx]
    const b = raw[idx + 1]
    const span = b.dist - a.dist || 1
    const r = Math.max(0, Math.min(1, (target - a.dist) / span))
    lut.push({
      x: a.x + (b.x - a.x) * r,
      y: a.y + (b.y - a.y) * r,
      angle: a.angle + (b.angle - a.angle) * r,
    })
  }
  return lut
}

const SAMPLES = 1200
const LUT = buildLookup(SAMPLES)

function sampleAt(f: number): Sample {
  const clamped = Math.max(0, Math.min(0.999999, f))
  const pos = clamped * SAMPLES
  const i0 = Math.max(0, Math.min(SAMPLES - 1, Math.floor(pos)))
  const t = pos - i0
  const a = LUT[i0]
  const b = LUT[i0 + 1]
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    angle: a.angle + (b.angle - a.angle) * t,
  }
}

export function PhotoRibbon({ images }: { images: string[] }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLLIElement | null)[]>([])
  const [activeIdx, setActiveIdx] = useState<number | null>(null)
  const [cardSize, setCardSize] = useState(64)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let w = container.clientWidth || window.innerWidth
    let h = container.clientHeight || window.innerHeight * 0.6
    let scale = Math.min(w / VIEW_W, h / VIEW_H)
    let ox = (w - VIEW_W * scale) / 2
    let oy = (h - VIEW_H * scale) / 2

    const updateSize = () => {
      w = container.clientWidth || window.innerWidth
      h = container.clientHeight || window.innerHeight * 0.6
      scale = Math.min(w / VIEW_W, h / VIEW_H)
      ox = (w - VIEW_W * scale) / 2
      oy = (h - VIEW_H * scale) / 2
      setCardSize(Math.round(Math.max(48, Math.min(92, scale * 105))))
    }
    updateSize()

    const ro = new ResizeObserver(updateSize)
    ro.observe(container)

    const n = images.length
    let offset = 0
    const speed = 0.012
    let last = performance.now()
    let raf = 0

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000))
      last = now
      offset = (((offset + dt * speed) % 1) + 1) % 1

      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i]
        if (!el) continue
        const f = (((i / n + offset) % 1) + 1) % 1
        const s = sampleAt(f)
        const fade = Math.min(1, f / 0.06, (1 - f) / 0.06)
        const px = ox + s.x * scale
        const py = oy + s.y * scale
        el.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%) rotate(${s.angle}deg)`
        el.style.opacity = String(fade)
      }
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [images.length])

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      <ul className="absolute inset-0 m-0 list-none p-0" aria-label="Photo ribbon">
        {images.map((src, i) => {
          const isActive = activeIdx === i
          return (
            <li
              key={i}
              ref={(el) => {
                cardRefs.current[i] = el
              }}
              className={`absolute left-0 top-0 cursor-pointer will-change-transform ${
                isActive ? 'z-[1000]' : 'z-10'
              }`}
              style={{ width: `${cardSize}px`, height: `${cardSize}px` }}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setActiveIdx(i)
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse' && activeIdx === i) setActiveIdx(null)
              }}
              onClick={() => setActiveIdx((prev) => (prev === i ? null : i))}
            >
              <div
                className={`size-full rounded-[3px] bg-ivory p-[3px] shadow-sm transition-[transform,box-shadow] duration-500 ease-out ${
                  isActive
                    ? 'scale-110 shadow-[0_20px_35px_-10px_rgba(26,26,26,0.45)]'
                    : ''
                }`}
              >
                <img
                  src={sized(src, 320, 320) || '/placeholder.svg'}
                  alt={`Memory ${i + 1}`}
                  draggable={false}
                  className={`size-full rounded-[2px] object-cover transition-[filter] duration-500 ease-out ${
                    isActive ? 'contrast-100 grayscale-0' : 'contrast-115 grayscale'
                  }`}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
