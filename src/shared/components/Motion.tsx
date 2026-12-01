import React, { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Heart } from 'lucide-react'

export const EASE = [0.23, 1, 0.32, 1] as const
export const SPRING = { type: 'spring', stiffness: 520, damping: 30, mass: 0.8 } as const

/** Spring-press button with a haptic-style squish. */
export function Press({
  children,
  className = '',
  onClick,
  label,
  disabled,
  type = 'button',
}: {
  children: React.ReactNode
  className?: string
  onClick?: (e: React.MouseEvent) => void
  label?: string
  disabled?: boolean
  type?: 'button' | 'submit'
}) {
  return (
    <motion.button
      type={type}
      aria-label={label}
      disabled={disabled}
      whileTap={{ scale: 0.94 }}
      transition={SPRING}
      onClick={onClick}
      className={`select-none disabled:opacity-40 ${className}`}
    >
      {children}
    </motion.button>
  )
}

/** Live equalizer bars, frozen when paused. */
export function Equalizer({ playing = true, bars = 4, className = '', color = 'bg-cyan' }: { playing?: boolean; bars?: number; className?: string; color?: string }) {
  const reduce = useReducedMotion()
  return (
    <div className={`flex h-3.5 items-end gap-[2px] ${className}`} aria-hidden>
      {Array.from({ length: bars }, (_, i) => (
        <motion.span
          key={i}
          className={`w-[3px] origin-bottom rounded-full ${color}`}
          style={{ height: '100%' }}
          animate={playing && !reduce ? { scaleY: [0.3, 1, 0.5, 0.85, 0.3] } : { scaleY: 0.35 }}
          transition={playing ? { duration: 0.9 + i * 0.17, repeat: Infinity, ease: 'linear' } : { duration: 0.2 }}
        />
      ))}
    </div>
  )
}

/** Full-width audio visualizer: a row of bars driven by a pseudo-spectrum. */
export function Visualizer({ playing, count = 48, className = '' }: { playing: boolean; count?: number; className?: string }) {
  const reduce = useReducedMotion()
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => 0.25 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 0.75), [count])
  return (
    <div className={`flex h-10 items-end gap-[3px] ${className}`} aria-hidden>
      {seeds.map((h, i) => (
        <motion.span
          key={i}
          className="flex-1 origin-bottom rounded-full bg-white/70"
          style={{ height: '100%' }}
          animate={playing && !reduce ? { scaleY: [h * 0.4, h, h * 0.6, h * 0.9, h * 0.4] } : { scaleY: h * 0.25 }}
          transition={playing ? { duration: 0.7 + (i % 5) * 0.13, repeat: Infinity, ease: 'linear' } : { duration: 0.25 }}
        />
      ))}
    </div>
  )
}

/** Waveform scrubber: tap anywhere to seek; bars near the playhead breathe while playing. */
/** The waveform scrubber is Vox Motion's ScrubWave: drag it for scrub trails. */
export { ScrubWave as WaveScrubber } from '../motion/ScrubWave'

/** Like button with a particle burst on the way in. */
export function HeartButton({ liked, onToggle, size = 22, className = '' }: { liked: boolean; onToggle: () => void; size?: number; className?: string }) {
  const [burst, setBurst] = useState(0)
  const colors = ['#EC4899', '#7C3AED', '#22D3EE', '#F472B6', '#A78BFA', '#FBBF24']
  return (
    <button
      type="button"
      aria-label={liked ? 'Unlike' : 'Like'}
      aria-pressed={liked}
      onClick={(e) => {
        e.stopPropagation()
        if (!liked) setBurst((b) => b + 1)
        onToggle()
      }}
      className={`relative flex h-11 w-11 shrink-0 items-center justify-center ${className}`}
    >
      <motion.span key={liked ? 'on' : 'off'} initial={{ scale: liked ? 0.6 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 14 }}>
        <Heart size={size} className={liked ? 'fill-magenta text-magenta' : 'text-muted'} strokeWidth={2} />
      </motion.span>
      <AnimatePresence>
        {burst > 0 && (
          <span key={burst} className="pointer-events-none absolute inset-0">
            {Array.from({ length: 10 }, (_, i) => {
              const ang = (i / 10) * Math.PI * 2
              return (
                <motion.span
                  key={i}
                  className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full"
                  style={{ background: colors[i % colors.length], marginLeft: -3, marginTop: -3 }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: Math.cos(ang) * 22, y: Math.sin(ang) * 22, opacity: 0, scale: 0.4 }}
                  transition={{ duration: 0.28, ease: EASE }}
                />
              )
            })}
          </span>
        )}
      </AnimatePresence>
    </button>
  )
}

/** Soft animated mesh drawn from an album's palette. */
export function MeshBackground({ palette, className = '' }: { palette: [string, string, string]; className?: string }) {
  const reduce = useReducedMotion()
  const blobs = [
    { c: palette[0], x: ['-10%', '15%', '-10%'], y: ['-10%', '10%', '-10%'], pos: 'left-[-20%] top-[-10%]' },
    { c: palette[1], x: ['10%', '-15%', '10%'], y: ['0%', '15%', '0%'], pos: 'right-[-25%] top-[20%]' },
    { c: palette[2], x: ['0%', '12%', '0%'], y: ['10%', '-10%', '10%'], pos: 'left-[-10%] bottom-[-20%]' },
  ]
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {blobs.map((b, i) => (
        <motion.div
          key={i + b.c}
          className={`absolute h-[70%] w-[90%] rounded-full opacity-55 blur-[90px] ${b.pos}`}
          style={{ background: b.c }}
          initial={{ opacity: 0 }}
          animate={reduce ? { opacity: 0.5 } : { opacity: 0.5, x: b.x, y: b.y }}
          transition={{ opacity: { duration: 0.3 }, x: { duration: 18 + i * 4, repeat: Infinity, ease: 'linear' }, y: { duration: 22 + i * 3, repeat: Infinity, ease: 'linear' } }}
        />
      ))}
      <div className="absolute inset-0 bg-bg/55" />
    </div>
  )
}

/** Staggered list entrance: 40ms per item, capped. */
export const stagger = (i: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.24, ease: EASE, delay: Math.min(i, 8) * 0.04 },
})
