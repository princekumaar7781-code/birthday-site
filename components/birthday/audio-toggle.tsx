'use client'

import { Volume2, VolumeX } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { ambient } from '@/lib/ambient-audio'

export function AudioToggle() {
  const playing = useSyncExternalStore(ambient.subscribe, ambient.getSnapshot, ambient.getServerSnapshot)

  return (
    <button
      type="button"
      onClick={ambient.toggle}
      aria-pressed={playing}
      aria-label={playing ? 'Mute music' : 'Play music'}
      className="fixed bottom-5 left-5 z-50 flex size-11 items-center justify-center rounded-full border border-ivory/15 bg-navy/45 text-ivory shadow-lg backdrop-blur-md transition hover:bg-navy/70 focus-visible:outline-2 focus-visible:outline-amber"
    >
      {playing ? (
        <span className="flex h-4 items-end gap-0.5" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="w-0.5 rounded-full bg-ivory"
              style={{
                height: '100%',
                animation: `eq-bar 0.9s ${i * 0.15}s ease-in-out infinite alternate`,
              }}
            />
          ))}
        </span>
      ) : (
        <VolumeX className="size-4" aria-hidden="true" />
      )}
      <Volume2 className="sr-only" aria-hidden="true" />
    </button>
  )
}
