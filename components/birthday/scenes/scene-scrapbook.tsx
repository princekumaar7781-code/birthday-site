'use client'

import { motion } from 'framer-motion'
import { useEffect, useMemo, useState, type ComponentProps } from 'react'
import HTMLFlipBook from 'react-pageflip'
import { buildPages } from '../scrapbook/pages'

interface BookSize {
  pageW: number
  pageH: number
  portrait: boolean
}

function measure(): BookSize {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const portrait = vw < 760
  const maxH = vh * (portrait ? 0.7 : 0.78)
  const maxW = portrait ? vw * 0.84 : Math.min(vw * 0.9, 1280) / 2
  const pageH = Math.min(maxH, maxW / 0.75)
  return { pageW: Math.round(pageH * 0.75), pageH: Math.round(pageH), portrait }
}

const RINGS = 15

function Spiral({ height, closed }: { height: number; closed: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-0 z-[100] flex -translate-x-1/2 flex-col justify-evenly transition-transform duration-500"
      style={{ height, transform: `translateX(${closed ? '0' : '-50%'})` }}
    >
      {Array.from({ length: RINGS }, (_, i) => (
        <div key={i} className="relative flex items-center justify-center" style={{ width: height * 0.075, height: height * 0.03 }}>
          <span className="absolute left-[8%] size-[38%] rounded-full bg-navy-deep shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)]" />
          <span className="absolute right-[8%] size-[38%] rounded-full bg-navy-deep shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)]" />
          <span
            className="absolute inset-x-[16%] top-[-25%] bottom-[-25%] rounded-full"
            style={{
              border: `${Math.max(2, height * 0.0045)}px solid transparent`,
              background:
                'linear-gradient(#0000,#0000) padding-box, linear-gradient(180deg, #f4f5f8 0%, #9aa0ad 35%, #e6e8ee 55%, #5d6270 100%) border-box',
              boxShadow: '0 2px 3px rgba(0,0,0,0.45)',
              clipPath: 'inset(0 0 45% 0)',
            }}
          />
        </div>
      ))}
    </div>
  )
}

type FlipBookProps = ComponentProps<typeof HTMLFlipBook>

export function SceneScrapbook() {
  const [size, setSize] = useState<BookSize | null>(null)
  const [page, setPage] = useState(0)
  const pages = useMemo(() => buildPages(), [])

  useEffect(() => {
    setSize(measure())
    let t = 0
    const onResize = () => {
      window.clearTimeout(t)
      t = window.setTimeout(() => setSize(measure()), 200)
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      window.clearTimeout(t)
    }
  }, [])

  const lastPage = pages.length - 1
  const closedFront = page === 0
  const closedBack = page >= lastPage
  const spreadLabel = closedFront ? 'Front cover' : closedBack ? 'Back cover' : `Pages ${page}–${page + 1}`

  const bookProps = size
    ? ({
        width: size.pageW,
        height: size.pageH,
        size: 'fixed',
        minWidth: 200,
        maxWidth: 2000,
        minHeight: 260,
        maxHeight: 2600,
        showCover: true,
        usePortrait: size.portrait,
        drawShadow: true,
        maxShadowOpacity: 0.55,
        flippingTime: 900,
        mobileScrollSupport: false,
        clickEventForward: true,
        useMouseEvents: true,
        swipeDistance: 30,
        showPageCorners: true,
        disableFlipByClick: false,
        startPage: 0,
        startZIndex: 0,
        autoSize: false,
        style: {},
        className: '',
        onFlip: (e: { data: number }) => setPage(e.data),
      } as unknown as FlipBookProps)
    : null

  const bookWidth = size ? (size.portrait ? size.pageW : size.pageW * 2) : 0
  const spiralOffset = size && !size.portrait ? (closedFront ? size.pageW / 2 : closedBack ? -size.pageW / 2 : 0) : 0

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center gap-6 bg-navy-deep"
      style={{ backgroundImage: 'radial-gradient(ellipse at 50% 45%, rgba(120,140,220,0.16), transparent 62%)' }}
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.45em] text-ivory/45">{'Our sketchbook'}</p>

      {size && bookProps && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative drop-shadow-[0_30px_50px_rgba(0,0,0,0.55)]"
          style={{ width: bookWidth, height: size.pageH, ['--u' as string]: `${size.pageW / 100}px` }}
        >
          <HTMLFlipBook key={`${size.pageW}-${size.portrait}`} {...bookProps}>
            {pages}
          </HTMLFlipBook>
          {!size.portrait && (
            <div
              className="pointer-events-none absolute inset-0 transition-transform duration-700"
              style={{ transform: `translateX(${spiralOffset}px)` }}
            >
              <Spiral height={size.pageH} closed />
            </div>
          )}
        </motion.div>
      )}

      <p className="text-xs text-ivory/50" aria-live="polite">
        <span className="sr-only">{spreadLabel}. </span>
        {'Drag a corner or tap a page to turn it'}
      </p>
    </div>
  )
}
