'use client'

import { useEffect, useRef, useState } from 'react'
import { sized } from '@/lib/photo'

const PATH =
  'M -160 740 C 80 700, 300 640, 470 560 C 640 480, 760 330, 680 200 C 610 90, 440 100, 400 220 C 360 340, 470 470, 640 500 C 790 525, 920 470, 1160 380'
const VIEW_W = 1000
const VIEW_H = 700
const SAMPLES = 900

interface Sample {
  x: number
  y: number
  angle: number
}

export function PhotoRibbon({ images }: { images: string[] }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const cardRefs = useRef<(HTMLLIElement | null)[]>([])
  const hoveredRef = useRef<number | null>(null)
  const [activeIdx, setActiveIdx] = useState<number | null>(null)
  const [cardW, setCardW] = useState(76)

  useEffect(() => {
    hoveredRef.current = activeIdx
  }, [activeIdx])

  useEffect(() => {
    const container = containerRef.current
    const path = pathRef.current
    if (!container || !path) return

    const total = path.getTotalLength()
    const lut: Sample[] = []
    for (let i = 0; i <= SAMPLES; i++) {
      const l = (i / SAMPLES) * total
      const p = path.getPointAtLength(l)
      const q = path.getPointAtLength(Math.min(total, l + 2))
      const b = path.getPointAtLength(Math.max(0, l - 2))
      lut.push({
        x: p.x,
        y: p.y,
        angle: (Math.atan2(q.y - b.y, q.x - b.x) * 180) / Math.PI,
      })
    }

    let w = container.clientWidth || window.innerWidth
    let h = container.clientHeight || window.innerHeight
    const updateSize = () => {
      w = container.clientWidth || window.innerWidth
      h = container.clientHeight || window.innerHeight
      setCardW(Math.round(Math.max(60, Math.min(92, w * 0.085))))
    }
    updateSize()

    const ro = new ResizeObserver(updateSize)
    ro.observe(container)

    const n = images.length
    let offset = 0
    let speed = 0.011
    let last = performance.now()
    let raf = 0

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const target = hoveredRef.current === null ? 0.011 : 0.0015
      speed += (target - speed) * Math.min(1, dt * 4)
      offset = (offset + dt * speed) % 1

      const isPortrait = h > w
      const yStart = isPortrait ? h * 0.34 : 0
      const yRange = isPortrait ? h * 0.58 : h

      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i]
        if (!el) continue
        const f = (i / n + offset) % 1
        const s = lut[Math.min(SAMPLES, Math.round(f * SAMPLES))]
        const fade = Math.min(1, f / 0.05, (1 - f) / 0.05)
        const px = (s.x / VIEW_W) * w
        const py = yStart + (s.y / VIEW_H) * yRange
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
    <div ref={containerRef} className="absolute inset-0 overflow-hidden">
      <svg
        className="pointer-events-none absolute inset-0 size-full"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path ref={pathRef} d={PATH} fill="none" stroke="transparent" />
      </svg>
      <ul className="absolute inset-0" aria-label="Photo ribbon">
        {images.map((src, i) => {
          const isActive = activeIdx === i
          return (
            <li
              key={i}
              ref={(el) => {
                cardRefs.current[i] = el
              }}
              className="absolute left-0 top-0 cursor-pointer will-change-transform"
              style={{ width: `${cardW}px`, height: `${Math.round(cardW * 1.25)}px`, opacity: 0 }}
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
