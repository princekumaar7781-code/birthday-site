'use client'

import { motion } from 'framer-motion'
import { editorial, recipient } from '@/src/data/memories'
import { PhotoRibbon } from '../photo-ribbon'

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: [0.2, 0.8, 0.2, 1] as const },
})

export function SceneGreeting() {
  return (
    <div className="relative h-full w-full bg-editorial text-charcoal">
      <div className="absolute inset-x-6 top-5 z-10 flex items-start justify-between gap-4 sm:inset-x-10 sm:top-8">
        <p className="text-[9px] font-semibold uppercase leading-relaxed tracking-[0.2em] text-charcoal/55 sm:text-[10px] sm:tracking-[0.35em]">
          {editorial.label}
        </p>
        <p className="shrink-0 text-right text-[9px] font-semibold uppercase leading-relaxed tracking-[0.2em] text-charcoal/40 sm:text-[10px] sm:tracking-[0.35em]">
          {'Tap or hover'}
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-0 top-[38%] md:left-[22%] md:top-[6%]">
        <PhotoRibbon images={editorial.ribbon} />
      </div>

      <div className="pointer-events-none relative z-[1001] flex h-full flex-col justify-start px-6 pt-20 sm:px-10 md:justify-center md:pt-0 lg:px-16">
        <h2 className="font-sans font-black leading-[0.88] tracking-tighter" style={{ fontSize: 'clamp(3.25rem, 9vw, 9rem)' }}>
          {editorial.lines.map((line, i) => (
            <motion.span key={line} className="block" {...rise(0.2 + i * 0.12)}>
              {line}
            </motion.span>
          ))}
          <motion.span className="block text-amber" {...rise(0.44)}>
            {recipient.name}
          </motion.span>
        </h2>
        <motion.p className="mt-5 max-w-xs text-pretty text-sm leading-relaxed text-charcoal/55 sm:text-base" {...rise(0.6)}>
          {editorial.subtitle}
        </motion.p>
      </div>
    </div>
  )
}
