'use client'

import { motion } from 'framer-motion'
import { celebration, recipient } from '@/src/data/memories'
import { seeded } from '@/lib/photo'
import { Balloons } from '../balloons'
import type { SceneProps } from './types'

const CONFETTI_COLORS = ['#ffd23f', '#f7a8c4', '#6ec6ff', '#4fcf74', '#ff6b5e', '#f6f2ea']
const CONFETTI = Array.from({ length: 22 }, (_, i) => {
  const angle = -Math.PI * 0.95 + seeded(i, 11) * Math.PI * 0.75
  const dist = 80 + seeded(i, 12) * 140
  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
    rotate: seeded(i, 13) * 720 - 360,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    w: 5 + seeded(i, 14) * 6,
    round: seeded(i, 15) > 0.6,
  }
})

function Letter({ char, index }: { char: string; index: number }) {
  return (
    <motion.span
      className="inline-block"
      initial={{ y: '70vh', opacity: 0, rotate: (index % 2 ? 1 : -1) * 20 }}
      animate={{ y: 0, opacity: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 70, damping: 11, delay: 0.5 + index * 0.07 }}
    >
      <motion.span
        className="inline-block"
        animate={{ y: [0, -14, 0], rotate: [index % 2 ? -4 : 4, index % 2 ? 4 : -4, index % 2 ? -4 : 4] }}
        transition={{ duration: 2.6 + (index % 3) * 0.3, repeat: Infinity, ease: 'easeInOut', delay: index * 0.13 }}
      >
        {char}
      </motion.span>
    </motion.span>
  )
}

export function SceneCelebration({ onNext }: SceneProps) {
  const words = celebration.headline.split(' ')
  let letterIndex = 0

  return (
    <div
      className="relative flex h-full w-full cursor-pointer items-center justify-center"
      style={{ background: 'radial-gradient(ellipse at center, var(--navy-glow) 0%, var(--navy) 72%)' }}
      onClick={onNext}
    >
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute select-none font-sans font-black leading-none tracking-tighter text-ivory"
        style={{ fontSize: 'min(56vw, 88vh)' }}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 0.09, scale: 1 }}
        transition={{ duration: 2.2, ease: 'easeOut' }}
      >
        {recipient.toAge}
      </motion.span>

      <Balloons />

      <div className="relative z-10 flex flex-col items-center gap-2 px-4">
        <div className="relative flex items-end gap-4">
          <motion.img
            src="/stickers/cake.webp"
            alt="Birthday cake with lit candles"
            className="w-28 drop-shadow-[0_10px_30px_rgba(255,200,120,0.35)] sm:w-36"
            initial={{ opacity: 0, y: 40, scale: 0.6 }}
            animate={{ opacity: 1, y: [0, -8, 0], scale: 1 }}
            transition={{
              opacity: { delay: 1.6, duration: 0.6 },
              scale: { delay: 1.6, type: 'spring', stiffness: 120 },
              y: { delay: 2.2, duration: 3, repeat: Infinity, ease: 'easeInOut' },
            }}
          />
          <div className="relative">
            <motion.img
              src="/stickers/popper.webp"
              alt=""
              className="w-16 sm:w-20"
              initial={{ opacity: 0, rotate: -40, x: -20 }}
              animate={{ opacity: 1, rotate: [-8, 6, -8], x: 0 }}
              transition={{
                opacity: { delay: 1.9, duration: 0.4 },
                x: { delay: 1.9, duration: 0.4 },
                rotate: { delay: 2.3, duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
              }}
            />
            {CONFETTI.map((c, i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                className="absolute right-2 top-2"
                style={{
                  width: c.w,
                  height: c.round ? c.w : c.w * 2,
                  background: c.color,
                  borderRadius: c.round ? '50%' : 2,
                }}
                initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
                animate={{ x: c.x, y: [0, c.y, c.y + 120], opacity: [0, 1, 1, 0], rotate: c.rotate }}
                transition={{ delay: 2.1 + (i % 4) * 0.05, duration: 2.4, ease: 'easeOut', repeat: Infinity, repeatDelay: 2.5 }}
              />
            ))}
          </div>
        </div>

        <h2
          className="flex flex-wrap justify-center gap-x-[0.3em] text-center font-sans font-black leading-[0.95] tracking-tight text-ivory"
          style={{
            fontSize: 'clamp(3rem, 11vw, 10rem)',
            textShadow: '0 0 24px rgba(255,255,255,0.45), 0 0 70px rgba(255,214,140,0.35), 0 6px 0 rgba(20,28,61,0.6)',
          }}
          aria-label={celebration.headline}
        >
          {words.map((word, w) => (
            <span key={w} className="flex whitespace-nowrap" aria-hidden="true">
              {word.split('').map((ch) => {
                const idx = letterIndex++
                return <Letter key={idx} char={ch} index={idx} />
              })}
            </span>
          ))}
        </h2>

        <motion.p
          className="font-script text-4xl text-amber sm:text-5xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.2, duration: 0.8 }}
        >
          {`dear ${recipient.name}`}
        </motion.p>
      </div>

      <motion.p
        className="absolute bottom-[12vh] left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.5em] text-ivory/50 sm:text-xs"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0.5, 1] }}
        transition={{ delay: 4, duration: 3, repeat: Infinity, repeatType: 'reverse' }}
      >
        {celebration.hint}
      </motion.p>
    </div>
  )
}
