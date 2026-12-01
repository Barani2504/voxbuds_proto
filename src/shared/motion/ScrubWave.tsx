import React, { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import { useApp } from '../store'
import { VM_EASE } from './tokens'
import { useVox } from './useVox'

/**
 * Scrub trails: a waveform you drag. Each move leaves a ghost of colour where the playhead just was
 * (violet at the start of the song, cyan at the end), so you can see how far you travelled.
 * While dragging, the app is told it's scrubbing: the BeatClock halves and the player around it eases back.
 * Gentle and Still keep the scrubbing, drop the trails.
 */
export function ScrubWave({
  progress,
  onSeek,
  playing,
  seed = 1,
  className = '',
}: {
  progress: number
  onSeek: (p: number) => void
  playing: boolean
  seed?: number
  className?: string
}) {
  const app = useApp()
  const v = useVox()
  const ref = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<number | null>(null)
  const [trails, setTrails] = useState<{ id: number; x: number }[]>([])
  const lastSpawn = useRef(0)
  const nextId = useRef(0)
  const n = 64
  const bars = useMemo(
    () => Array.from({ length: n }, (_, i) => 0.18 + Math.abs(Math.sin(i * 0.37 * seed + seed) * Math.sin(i * 0.11 + seed * 2)) * 0.82),
    [seed]
  )
  const p = drag ?? progress
  const head = Math.floor(p * n)

  const at = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect()
    return Math.min(0.999, Math.max(0, (clientX - r.left) / r.width))
  }
  const end = () => {
    if (drag === null) return
    onSeek(drag)
    setDrag(null)
    app.setScrubbing(false)
  }

  return (
    <div
      ref={ref}
      role="slider"
      aria-label="Seek"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(p * 100)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') onSeek(progress + 0.02)
        if (e.key === 'ArrowLeft') onSeek(progress - 0.02)
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setDrag(at(e.clientX))
        app.setScrubbing(true)
        app.haptic(6)
      }}
      onPointerMove={(e) => {
        if (drag === null) return
        const x = at(e.clientX)
        setDrag(x)
        onSeek(x)
        const now = performance.now()
        if (v.trails && now - lastSpawn.current > 32) {
          lastSpawn.current = now
          const id = nextId.current++
          setTrails((t) => [...t.slice(-15), { id, x }])
        }
      }}
      onPointerUp={end}
      onPointerCancel={end}
      className={`relative flex h-12 cursor-pointer touch-none items-center gap-[2px] ${className}`}
    >
      {/* Ghost trails: cheap radial smudges, no filters, fading in 420ms */}
      <AnimatePresence>
        {trails.map((t) => (
          <motion.span
            key={t.id}
            aria-hidden
            className="pointer-events-none absolute inset-y-[-6px] w-5 -translate-x-1/2"
            style={{ left: `${t.x * 100}%`, background: `radial-gradient(closest-side, color-mix(in oklch, #22d3ee ${Math.round(t.x * 100)}%, #a78bfa) , transparent)` }}
            initial={{ opacity: 0.7, scaleX: 1 }}
            animate={{ opacity: 0, scaleX: 2.4 }}
            transition={{ duration: 0.42, ease: VM_EASE }}
            onAnimationComplete={() => setTrails((all) => all.filter((x) => x.id !== t.id))}
          />
        ))}
      </AnimatePresence>

      {bars.map((h, i) => {
        const played = i <= head
        const near = Math.abs(i - head) < 4
        return (
          <motion.span
            key={i}
            className="relative flex-1 rounded-full"
            style={{
              height: `${h * 100}%`,
              background: played ? 'linear-gradient(180deg,#22D3EE,#EC4899 60%,#7C3AED)' : 'var(--vb-line)',
            }}
            animate={drag !== null && near && !v.still ? { scaleY: 1.18 } : playing && near && v.beatOn ? { scaleY: [1, 1.2, 0.92, 1] } : { scaleY: 1 }}
            transition={drag !== null ? v.spring('snappy') : playing && near && v.beatOn ? { duration: 0.8, repeat: Infinity, ease: 'linear' } : v.spring('snappy')}
          />
        )
      })}

      {/* Playhead while dragging */}
      {drag !== null && (
        <span aria-hidden className="pointer-events-none absolute inset-y-[-4px] w-[2px] -translate-x-1/2 rounded-full bg-ink" style={{ left: `${drag * 100}%` }} />
      )}
    </div>
  )
}
