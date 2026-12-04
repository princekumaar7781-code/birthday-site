'use client'

import { AnimatePresence, motion } from 'framer-motion'
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { photos, sceneTitles } from '@/src/data/memories'
import { AudioToggle } from './audio-toggle'
import { SceneNav } from './scene-nav'
import { SceneCountdown } from './scenes/scene-countdown'
import { SceneCelebration } from './scenes/scene-celebration'
import { SceneGreeting } from './scenes/scene-greeting'
import { ScenePolaroids } from './scenes/scene-polaroids'
import type { SceneProps } from './scenes/types'

const SceneScrapbook = dynamic<SceneProps>(() => import('./scenes/scene-scrapbook').then((m) => m.SceneScrapbook), {
  ssr: false,
})
const SceneGalaxy = dynamic<SceneProps>(() => import('./scenes/scene-galaxy').then((m) => m.SceneGalaxy), {
  ssr: false,
})

const SCENES: ComponentType<SceneProps>[] = [
  SceneCountdown,
  SceneCelebration,
  SceneGreeting,
  ScenePolaroids,
  SceneScrapbook,
  SceneGalaxy,
]

const STICKERS = [
  '/stickers/cake.webp',
  '/stickers/popper.webp',
  '/stickers/camera.webp',
  '/stickers/moon.webp',
  '/stickers/bow.webp',
  '/stickers/cherries.webp',
  '/stickers/bouquet.webp',
  '/stickers/butterfly.webp',
  '/stickers/kitten-fluffy.webp',
  '/stickers/bow-red.webp',
  '/stickers/map-scrap.webp',
  '/stickers/news-scrap.webp',
  '/stickers/emblem.webp',
  '/stickers/kitten-ginger.webp',
  '/stickers/meadow.webp',
  '/stickers/sheet-music.webp',
  '/stickers/wildflowers.webp',
]

/** Scenes where the wheel belongs to the scene itself (e.g. 3D zoom). */
const WHEEL_OWNED = new Set([5])

export function Experience() {
  const [index, setIndex] = useState(0)
  const lastWheel = useRef(0)

  const go = useCallback((i: number) => {
    setIndex(Math.max(0, Math.min(SCENES.length - 1, i)))
  }, [])
  const next = useCallback(() => setIndex((i) => Math.min(SCENES.length - 1, i + 1)), [])
  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), [])

  // Preload all stickers, all 15 photos, and heavy scene bundles silently during Scene 1
  useEffect(() => {
    const imgs = [...STICKERS, ...photos].map((src) => {
      const img = new window.Image()
      img.decoding = 'async'
      img.src = src
      img.decode?.().catch(() => {})
      return img
    })
    const t = window.setTimeout(() => {
      void import('./scenes/scene-scrapbook')
      void import('./scenes/scene-galaxy')
    }, 500)
    return () => {
      window.clearTimeout(t)
      imgs.length = 0
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') next()
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (WHEEL_OWNED.has(index)) return
      const now = performance.now()
      if (now - lastWheel.current < 1400 || Math.abs(e.deltaY) < 40) return
      lastWheel.current = now
      if (e.deltaY > 0) next()
      else prev()
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => window.removeEventListener('wheel', onWheel)
  }, [index, next, prev])

  const Scene = SCENES[index]

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-navy">
      <h1 className="sr-only">{'A birthday celebration'}</h1>
      <AnimatePresence initial={false}>
        <motion.section
          key={index}
          aria-label={sceneTitles[index]}
          className="absolute inset-0 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
        >
          <Scene onNext={next} />
        </motion.section>
      </AnimatePresence>
      <AudioToggle />
      <SceneNav
        index={index}
        total={SCENES.length}
        titles={sceneTitles}
        onPrev={prev}
        onNext={next}
        onGo={go}
      />
    </main>
  )
}
