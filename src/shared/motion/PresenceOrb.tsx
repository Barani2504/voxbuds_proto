import React from 'react'
import { motion } from 'framer-motion'

import { Avatar } from '../components/Art'
import { useVox } from './useVox'

/**
 * Presence Drift: a member as a small orb that floats on its own slow current and leans toward the stage on every beat.
 * Bump `pulse` when they react or speak: the orb surges forward and glows once in their colour.
 * `lean` is the direction of the stage (radians), so everyone visibly leans toward the music.
 */
export function PresenceOrb({
  name,
  color,
  size = 40,
  pulse = 0,
  speaking,
  lean = -Math.PI / 2,
  seed = 0,
  children,
}: {
  name: string
  color: string
  size?: number
  pulse?: number
  speaking?: boolean
  lean?: number
  seed?: number
  children?: React.ReactNode
}) {
  const v = useVox()
  const lx = Math.cos(lean) * 3
  const ly = Math.sin(lean) * 3
  const drift = 2.6 + (seed % 5) * 0.45
  return (
    <motion.div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      animate={v.beatOn ? { y: [0, -3, 0, 2, 0], x: [0, 1.5, 0, -1.5, 0] } : { x: 0, y: 0 }}
      transition={v.beatOn ? { duration: drift * 2, repeat: Infinity, ease: 'easeInOut', delay: (seed % 7) * 0.3 } : { duration: 0.24 }}
    >
      {/* Lean toward the stage on the beat: BeatClock-driven, ≤3px and ≤2% scale */}
      <div
        className="absolute inset-0"
        style={v.beatOn ? { transform: `translate(calc(var(--beat) * ${lx}px), calc(var(--beat) * ${ly}px)) scale(calc(1 + var(--beat) * 0.02))` } : undefined}
      >
        <motion.div
          key={pulse}
          className="absolute inset-0"
          initial={false}
          animate={pulse && !v.still ? { x: [0, Math.cos(lean) * 7, 0], y: [0, Math.sin(lean) * 7, 0], scale: [1, 1.12, 1] } : { x: 0, y: 0, scale: 1 }}
          transition={{ duration: v.dur('expressive'), ease: [0.23, 1, 0.32, 1], times: [0, 0.3, 1] }}
        >
          {/* Steady halo while speaking */}
          <span
            aria-hidden
            className="absolute -inset-1 rounded-full transition-opacity duration-200"
            style={{ boxShadow: `0 0 0 2px ${color}, 0 0 14px 2px ${color}`, opacity: speaking ? 0.85 : 0 }}
          />
          {/* One glow per bump */}
          {pulse > 0 && (
            <motion.span
              aria-hidden
              className="absolute -inset-1 rounded-full"
              style={{ boxShadow: `0 0 18px 4px ${color}` }}
              initial={{ opacity: 0.9 }}
              animate={{ opacity: 0 }}
              transition={{ duration: v.dur('hero'), ease: 'easeOut' }}
            />
          )}
          <Avatar name={name} color={color} size={size} ring />
          {children}
        </motion.div>
      </div>
    </motion.div>
  )
}
