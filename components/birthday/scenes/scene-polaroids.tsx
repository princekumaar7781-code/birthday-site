'use client'

import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { useRef, useState } from 'react'
import { seeded, sized } from '@/lib/photo'
import { polaroids } from '@/src/data/memories'

const PAPER_NOISE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.3 0 0 0 0 0.22 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`

/** Organic scatter: [left %, top %] anchors spread across the board. */
const SPOTS: [number, number][] = [
  [8, 10],
  [31, 6],
  [56, 9],
  [78, 12],
  [14, 50],
  [40, 44],
  [64, 48],
  [84, 54],
  [50, 72],
]

export function ScenePolaroids() {
  const boardRef = useRef<HTMLDivElement>(null)
  const [order, setOrder] = useState(() => polaroids.map((_, i) => i))

  const bringToFront = (i: number) => {
    setOrder((prev) => [...prev.filter((x) => x !== i), i])
  }

  return (
    <div
      ref={boardRef}
      className="relative h-full w-full overflow-hidden bg-taupe"
      style={{ backgroundImage: `${PAPER_NOISE}, radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.35), transparent 70%)` }}
    >
      <header className="pointer-events-none absolute left-6 top-6 z-0 sm:left-10 sm:top-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.4em] text-charcoal/50">{'The memory board'}</p>
        <p className="mt-1 font-script text-2xl text-charcoal/60">{'pick one up, move it around'}</p>
      </header>

      {polaroids.map((p, i) => {
        const [left, top] = SPOTS[i % SPOTS.length]
        const rotate = -12 + seeded(i, 21) * 24
        const z = order.indexOf(i) + 1
        return (
          <motion.figure
            key={i}
            drag
            dragConstraints={boardRef}
            dragElastic={0.12}
            dragTransition={{ power: 0.25, timeConstant: 260, bounceStiffness: 220, bounceDamping: 22 }}
            onPointerDown={() => bringToFront(i)}
            initial={{ opacity: 0, scale: 1.35, rotate: rotate * 2, y: -40 }}
            animate={{ opacity: 1, scale: 1, rotate, y: 0 }}
            transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 0.15 + i * 0.09 }}
            whileHover={{ scale: 1.02 }}
            whileDrag={{
              scale: 1.05,
              rotate: rotate * 0.4,
              boxShadow: '0 40px 60px -15px rgba(40,30,15,0.55), 0 12px 20px -8px rgba(40,30,15,0.35)',
            }}
            className="absolute w-[38vw] max-w-56 cursor-grab touch-none select-none bg-[#fdfcf9] p-2.5 pb-0 shadow-[0_14px_28px_-12px_rgba(40,30,15,0.45),0_3px_6px_-2px_rgba(40,30,15,0.2)] active:cursor-grabbing sm:w-52 sm:p-3 sm:pb-0"
            style={{ left: `${left}%`, top: `${top}%`, zIndex: z }}
          >
            <img
              src={sized(p.src, 480) || '/placeholder.svg'}
              alt={p.caption}
              draggable={false}
              className="pointer-events-none aspect-square w-full object-cover"
            />
            <figcaption className="py-3 text-center font-script text-2xl leading-none text-charcoal sm:py-4 sm:text-[1.7rem]">
              {p.caption}
            </figcaption>
            <span className="absolute -right-3 -top-3 flex size-9 rotate-12 items-center justify-center rounded-full bg-blush shadow-[0_4px_8px_-2px_rgba(120,20,40,0.45)]" aria-hidden="true">
              <Heart className="size-5 fill-ink-red text-ink-red" />
              <span className="absolute left-2 top-1.5 size-2 rounded-full bg-ivory/80" />
            </span>
          </motion.figure>
        )
      })}
    </div>
  )
}
