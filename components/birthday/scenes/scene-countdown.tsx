'use client'

import gsap from 'gsap'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { ambient } from '@/lib/ambient-audio'
import { startFireMelt } from '@/lib/fire-melt'
import { intro, recipient } from '@/src/data/memories'
import { Bokeh } from '../bokeh'
import type { SceneProps } from './types'

type Phase = 'intro' | 'rolling' | 'settled' | 'burning' | 'bokeh'

const START = String(recipient.toAge)
const END = String(recipient.fromAge).padStart(START.length, '0')

/** Each column rolls upward through at least one full cycle before landing. */
const COLUMNS = START.split('').map((s, k) => {
  const from = Number(s)
  const to = Number(END[k])
  const steps = 10 * (k === START.length - 1 ? 2 : 1) + ((to - from + 10) % 10)
  return Array.from({ length: steps + 1 }, (_, i) => (from + i) % 10)
})

export function SceneCountdown({ onNext }: SceneProps) {
  const [phase, setPhase] = useState<Phase>('intro')
  const numberRef = useRef<HTMLButtonElement>(null)
  const odometerRef = useRef<HTMLSpanElement>(null)
  const blurRef = useRef<SVGFEGaussianBlurElement>(null)
  const stripRefs = useRef<(HTMLSpanElement | null)[]>([])
  const finalCellRefs = useRef<(HTMLSpanElement | null)[]>([])
  const glCanvasRef = useRef<HTMLCanvasElement>(null)
  const fxCanvasRef = useRef<HTMLCanvasElement>(null)
  const pulseRef = useRef<gsap.core.Tween | null>(null)
  const meltCleanup = useRef<(() => void) | null>(null)

  useEffect(() => {
    const strips = stripRefs.current
    const progress = COLUMNS.map(() => ({ v: 0, last: 0 }))
    const fontPx = () => parseFloat(getComputedStyle(odometerRef.current!).fontSize) || 300

    const tl = gsap.timeline({
      delay: 1.2,
      onStart: () => setPhase('rolling'),
      onComplete: () => {
        blurRef.current?.setAttribute('stdDeviation', '0 0')
        if (odometerRef.current) odometerRef.current.style.textShadow = ''
        setPhase('settled')
      },
    })

    const onUpdate = () => {
      const px = fontPx()
      let speed = 0
      progress.forEach((p, k) => {
        strips[k]?.style.setProperty('transform', `translate3d(0, ${-p.v}em, 0)`)
        speed = Math.max(speed, Math.abs(p.v - p.last) * px)
        p.last = p.v
      })
      const blur = Math.min(16, speed * 0.35)
      blurRef.current?.setAttribute('stdDeviation', `0 ${blur.toFixed(2)}`)
      if (odometerRef.current) {
        const glow = Math.min(1, speed / 40)
        odometerRef.current.style.textShadow = `0 0 ${12 + glow * 40}px rgba(255,255,255,${0.25 + glow * 0.55}), 0 0 ${60 + glow * 80}px rgba(180,200,255,${0.15 + glow * 0.35})`
      }
    }

    COLUMNS.forEach((col, k) => {
      tl.to(
        progress[k],
        { v: col.length - 1, duration: 2.4 + k * 0.45, ease: 'expo.inOut', onUpdate },
        0,
      )
    })

    return () => {
      tl.kill()
    }
  }, [])

  useEffect(() => {
    if (phase !== 'settled' || !numberRef.current) return
    pulseRef.current = gsap.to(numberRef.current, {
      scale: 1.045,
      duration: 1.15,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    })
    return () => {
      pulseRef.current?.kill()
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 'bokeh') return
    const id = window.setTimeout(onNext, 3600)
    return () => window.clearTimeout(id)
  }, [phase, onNext])

  useEffect(() => () => meltCleanup.current?.(), [])

  const ignite = async () => {
    if (phase !== 'settled') return
    ambient.autoStart()
    pulseRef.current?.kill()
    if (numberRef.current) gsap.set(numberRef.current, { scale: 1 })
    setPhase('burning')

    const odo = odometerRef.current!
    const fontFamily = getComputedStyle(odo).fontFamily
    const fontSize = parseFloat(getComputedStyle(odo).fontSize)
    await document.fonts.ready
    const glyphs = finalCellRefs.current.map((el, k) => ({ char: END[k], rect: el!.getBoundingClientRect() }))

    meltCleanup.current = startFireMelt({
      glCanvas: glCanvasRef.current!,
      fxCanvas: fxCanvasRef.current!,
      glyphs,
      fontFamily,
      fontSize,
      onReady: () => {
        odo.style.opacity = '0'
      },
      onDone: () => setPhase('bokeh'),
    })
  }

  const label = phase === 'settled' ? intro.settledLabel : intro.rollingLabel
  const showLabel = phase === 'intro' || phase === 'rolling' || phase === 'settled'

  return (
    <div
      className="relative flex h-full w-full items-center justify-center"
      style={{ background: 'radial-gradient(ellipse at center, var(--navy-glow) 0%, var(--navy) 72%)' }}
    >
      <svg className="absolute size-0" aria-hidden="true">
        <filter id="odometer-blur" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur ref={blurRef} stdDeviation="0 0" />
        </filter>
      </svg>

      <button
        ref={numberRef}
        type="button"
        onClick={ignite}
        disabled={phase !== 'settled'}
        aria-label={phase === 'settled' ? `Let ${recipient.fromAge} go` : `Counting the years`}
        className="relative select-none rounded-3xl text-ivory outline-none focus-visible:ring-2 focus-visible:ring-amber/70 enabled:cursor-pointer disabled:cursor-default"
      >
        <span
          ref={odometerRef}
          className="flex font-sans font-black tabular-nums leading-none tracking-tight"
          style={{ fontSize: 'min(26vw, 62vh)', filter: 'url(#odometer-blur)' }}
          aria-hidden="true"
        >
          {COLUMNS.map((col, k) => (
            <span
              key={k}
              className="relative block overflow-hidden"
              style={{
                height: '1.3em',
                paddingTop: '0.15em',
                maskImage: 'linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)',
              }}
            >
              <span
                ref={(el) => {
                  stripRefs.current[k] = el
                }}
                className="block will-change-transform"
              >
                {col.map((d, i) => (
                  <span
                    key={i}
                    ref={
                      i === col.length - 1
                        ? (el) => {
                            finalCellRefs.current[k] = el
                          }
                        : undefined
                    }
                    className="block text-center"
                    style={{ height: '1em' }}
                  >
                    {d}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </span>
      </button>

      <AnimatePresence mode="wait">
        {showLabel && (
          <motion.p
            key={label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.6 }}
            className="absolute bottom-[14vh] left-1/2 -translate-x-1/2 whitespace-nowrap font-sans text-[10px] font-medium uppercase tracking-[0.55em] text-ivory/60 sm:text-xs"
          >
            {label}
          </motion.p>
        )}
      </AnimatePresence>

      <canvas ref={glCanvasRef} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true" />
      <canvas ref={fxCanvasRef} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true" />

      {phase === 'bokeh' && <Bokeh />}
    </div>
  )
}
