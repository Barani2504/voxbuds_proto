import React, { useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'

import { useVox } from './useVox'

/**
 * Singing voice note: bars rise one after another as the note plays and glow in the sender's colour.
 * Tap to seek: the glow wipes away and re-lights outward from where you landed.
 */
export function SingingWave({
  progress,
  playing,
  color,
  onSeek,
  bars = 28,
  seed = 3.3,
  base = 'rgba(255,255,255,.35)',
  lit = '#fff',
}: {
  progress: number
  playing: boolean
  color: string
  onSeek?: (p: number) => void
  bars?: number
  seed?: number
  base?: string
  lit?: string
}) {
  const v = useVox()
  const hs = useMemo(() => Array.from({ length: bars }, (_, i) => 0.22 + Math.abs(Math.sin(i * 0.53 * seed + seed) * Math.cos(i * 0.21 + seed)) * 0.78), [seed, bars])
  const [wipe, setWipe] = useState<{ key: number; at: number }>({ key: 0, at: 0 })
  const ref = useRef<HTMLDivElement>(null)
  const head = progress * bars
  return (
    <div
      ref={ref}
      role="slider"
      aria-label="Seek voice note"
      aria-valuenow={Math.round(progress * 100)}
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation()
        const r = e.currentTarget.getBoundingClientRect()
        const p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
        setWipe((w) => ({ key: w.key + 1, at: p * bars }))
        onSeek?.(p)
      }}
      className="flex h-7 cursor-pointer items-center gap-[2px]"
    >
      {hs.map((h, i) => {
        const on = i < head
        const rising = playing && on && head - i < 1.5
        return (
          <motion.span
            key={i}
            className="relative h-full flex-1 origin-center rounded-full"
            initial={false}
            animate={{ scaleY: on ? h : h * 0.55 }}
            transition={v.still ? { duration: 0.12 } : rising ? { type: 'spring', stiffness: 420, damping: 14 } : { duration: v.dur('standard') }}
            style={{ background: on ? lit : base }}
          >
            {/* Glow layer: re-keyed on every seek so it wipes and re-lights from the landing point */}
            {on && (
              <motion.span
                key={wipe.key}
                aria-hidden
                className="absolute inset-0 rounded-full"
                style={{ boxShadow: `0 0 6px 1px ${color}`, background: color }}
                initial={{ opacity: wipe.key ? 0 : playing ? 0.9 : 0.55 }}
                animate={{ opacity: playing ? 0.9 : 0.55 }}
                transition={{ duration: v.dur('standard'), delay: wipe.key && !v.still ? Math.min(0.24, Math.abs(wipe.at - i) * 0.018) : 0 }}
              />
            )}
          </motion.span>
        )
      })}
    </div>
  )
}
