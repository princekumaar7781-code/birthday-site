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
  const raw: { x: number; y: number; dist: number }[] = []
  let total = 0
  let prevX = SEGMENTS[0][0]
  let prevY = SEGMENTS[0][1]

  for (const [x0, y0, x1, y1, x2, y2, x3, y3] of SEGMENTS) {
    const steps = 120
    for (let s = 0; s <= steps; s++) {
      const t = s / steps
      const u = 1 - t
      const x = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3
      const y = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3
      total += Math.hypot(x - prevX, y - prevY)
      raw.push({ x, y, dist: total })
      prevX = x
      prevY = y
    }
  }

  const lut: Sample[] = []
  let idx = 0
  for (let i = 0; i <= count; i++) {
    const target = (i / count) * total
    while (idx < raw.length - 2 && raw[idx + 1].dist < target) idx++
    const p = raw[idx]
    const next = raw[Math.min(raw.length - 1, idx + 3)]
    const prev = raw[Math.max(0, idx - 3)]
    lut.push({
      x: p.x,
      y: p.y,
      angle: (Math.atan2(next.y - prev.y, next.x - prev.x) * 180) / Math.PI,
    })
  }
  return lut
}

const SAMPLES = 600
const LUT = buildLookup(SAMPLES)

export function PhotoRibbon({ images }: { images: string[] }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLLIElement | null)[]>([])
  const hoveredRef = useRef<number | null>(null)
  const [activeIdx, setActiveIdx] = useState<number | null>(null)
  const [cardW, setCardW] = useState(68)

  useEffect(() => {
    hoveredRef.current = activeIdx
  }, [activeIdx])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let w = container.clientWidth || window.innerWidth
    let h = container.clientHeight || window.innerHeight * 0.6
    const updateSize = () => {
      w = container.clientWidth || window.innerWidth
      h = container.clientHeight || window.innerHeight * 0.6
      setCardW(Math.round(Math.max(58, Math.min(92, w * 0.14))))
    }
    updateSize()

    const ro = new ResizeObserver(updateSize)
    ro.observe(container)

    const n = images.length
    let offset = 0
    let speed = 0.014
    let last = performance.now()
    let raf = 0

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const target = hoveredRef.current === null ? 0.014 : 0.002
      speed += (target - speed) * Math.min(1, dt * 4)
      offset = (offset + dt * speed) % 1

      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i]
        if (!el) continue
        const f = (i / n + offset) % 1
        const s = LUT[Math.min(SAMPLES, Math.round(f * SAMPLES))]
        const fade = Math.min(1, f / 0.06, (1 - f) / 0.06)
        const px = (s.x / VIEW_W) * w
        const py = (s.y / VIEW_H) * h
        el.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%) rotate(${s.angle}deg)`
        el.style.opacity = String(fade)
        el.style.zIndex = hoveredRef.current === i ? '1000' : String(Math.round(f * 900))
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
              className="absolute left-0 top-0 cursor-pointer will-change-transform"
              style={{ width: `${cardW}px`, height: `${Math.round(cardW * 1.25)}px` }}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setActiveIdx(i)
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse' && activeIdx === i) setActiveIdx(null)
              }}
              onClick={() => setActiveIdx((prev) => (prev === i ? null : i))}
            >
              <div
                className={`size-full rounded-md bg-ivory p-1 shadow-md transition-[transform,box-shadow] duration-500 ease-out ${
                  isActive
                    ? 'scale-110 shadow-[0_24px_40px_-12px_rgba(26,26,26,0.45)]'
                    : ''
                }`}
              >
                <img
                  src={sized(src, 320, 400) || '/placeholder.svg'}
                  alt={`Memory ${i + 1}`}
                  draggable={false}
                  className={`size-full rounded-sm object-cover transition-[filter] duration-500 ease-out ${
                    isActive ? 'contrast-100 grayscale-0' : 'contrast-125 grayscale'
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
