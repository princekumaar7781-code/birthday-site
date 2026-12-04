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
      <p className="absolute left-6 top-6 z-10 text-[10px] font-semibold uppercase tracking-[0.4em] text-charcoal/50 sm:left-10 sm:top-8">
        {editorial.label}
      </p>
      <p className="absolute right-6 top-6 z-10 text-[10px] font-semibold uppercase tracking-[0.4em] text-charcoal/40 sm:right-10 sm:top-8">
        {'Tap or hover a memory'}
      </p>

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
