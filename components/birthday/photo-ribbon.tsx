'use client'

import { useEffect, useRef } from 'react'
import { sized } from '@/lib/photo'

/**
 * Rollercoaster path in a 1000x700 viewBox: enters bottom-left, sweeps right,
 * climbs into a loop in the middle and exits to the right edge.
 */
const PATH =
  'M -160 740 C 80 700, 300 640, 470 560 C 640 480, 760 330, 680 200 C 610 90, 440 100, 400 220 C 360 340, 470 470, 640 500 C 790 525, 920 470, 1160 380'
const VIEW_W = 1000
const VIEW_H = 700
const SAMPLES = 900
const CARD_W = 72
const CARD_H = 90

interface Sample {
  x: number
  y: number
  angle: number
}

export function PhotoRibbon({ images }: { images: string[] }) {
  const pathRef = useRef<SVGPathElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const hovered = useRef<number | null>(null)

  useEffect(() => {
    const path = pathRef.current
    if (!path) return
    const total = path.getTotalLength()
    const lut: Sample[] = []
    for (let i = 0; i <= SAMPLES; i++) {
      const l = (i / SAMPLES) * total
      const p = path.getPointAtLength(l)
      const q = path.getPointAtLength(Math.min(total, l + 2))
      const b = path.getPointAtLength(Math.max(0, l - 2))
      lut.push({ x: p.x, y: p.y, angle: (Math.atan2(q.y - b.y, q.x - b.x) * 180) / Math.PI })
    }

    const n = images.length
    let offset = 0
    let speed = 0.011
    let last = performance.now()
    let raf = 0

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const target = hovered.current === null ? 0.011 : 0.0015
      speed += (target - speed) * Math.min(1, dt * 4)
      offset = (offset + dt * speed) % 1

      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i]
        if (!el) continue
        const f = (i / n + offset) % 1
        const s = lut[Math.round(f * SAMPLES)]
        const fade = Math.min(1, f / 0.05, (1 - f) / 0.05)
        el.style.transform = `translate3d(${(s.x / VIEW_W) * 100}cqw, ${(s.y / VIEW_H) * 100}cqh, 0) translate(-50%, -50%) rotate(${s.angle}deg)`
        el.style.opacity = String(fade)
        el.style.zIndex = hovered.current === i ? '1000' : String(Math.round(f * 900))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [images.length])

  return (
    <div className="absolute inset-0" style={{ containerType: 'size' }}>
      <svg className="absolute inset-0 size-full" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none" aria-hidden="true">
        <path ref={pathRef} d={PATH} fill="none" stroke="transparent" />
      </svg>
      <ul className="absolute inset-0" aria-label="Photo ribbon">
        {images.map((src, i) => (
          <li
            key={i}
            ref={(el) => {
              cardRefs.current[i] = el as HTMLDivElement | null
            }}
            className="absolute left-0 top-0 will-change-transform"
            style={{ width: `${(CARD_W / VIEW_W) * 100}cqw`, aspectRatio: `${CARD_W} / ${CARD_H}`, opacity: 0 }}
            onPointerEnter={() => {
              hovered.current = i
            }}
            onPointerLeave={() => {
              if (hovered.current === i) hovered.current = null
            }}
          >
            <div className="group size-full rounded-md bg-ivory p-1 shadow-md transition-[transform,box-shadow] duration-500 ease-out hover:scale-108 hover:shadow-[0_24px_40px_-12px_rgba(26,26,26,0.45)]">
              <img
                src={sized(src, 320, 400) || '/placeholder.svg'}
                alt={`Memory ${i + 1}`}
                draggable={false}
                className="size-full rounded-sm object-cover contrast-125 grayscale transition-[filter] duration-500 ease-out group-hover:contrast-100 group-hover:grayscale-0"
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
