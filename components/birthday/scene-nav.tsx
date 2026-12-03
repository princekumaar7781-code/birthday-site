'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SceneNavProps {
  index: number
  total: number
  titles: readonly string[]
  onPrev: () => void
  onNext: () => void
  onGo: (i: number) => void
}

const circle =
  'flex size-10 items-center justify-center rounded-full border border-ivory/15 bg-navy/45 text-ivory backdrop-blur-md transition hover:bg-navy/70 disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-amber'

export function SceneNav({ index, total, titles, onPrev, onNext, onGo }: SceneNavProps) {
  return (
    <nav aria-label="Scenes" className="fixed bottom-5 right-5 z-50 flex items-center gap-3">
      <button type="button" className={circle} onClick={onPrev} disabled={index === 0} aria-label="Previous scene">
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>
      <ol className="hidden items-center gap-1.5 rounded-full border border-ivory/15 bg-navy/45 px-3 py-2.5 backdrop-blur-md sm:flex">
        {titles.map((title, i) => (
          <li key={title} className="flex">
            <button
              type="button"
              onClick={() => onGo(i)}
              aria-label={`Go to scene ${i + 1}: ${title}`}
              aria-current={i === index ? 'step' : undefined}
              className={cn(
                'h-1.5 rounded-full transition-all duration-500',
                i === index ? 'w-5 bg-amber' : 'w-1.5 bg-ivory/40 hover:bg-ivory/70',
              )}
            />
          </li>
        ))}
      </ol>
      <button
        type="button"
        className={circle}
        onClick={onNext}
        disabled={index === total - 1}
        aria-label="Next scene"
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
      <p className="sr-only" aria-live="polite">
        {`Scene ${index + 1} of ${total}: ${titles[index]}`}
      </p>
    </nav>
  )
}
