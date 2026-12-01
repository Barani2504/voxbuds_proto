import React, { useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const COLORS = ['#7C3AED', '#EC4899', '#22D3EE', '#FBBF24', '#A78BFA', '#F472B6']

/** One-shot confetti burst from the top-centre. Remount with a new key to fire again. */
export function Confetti({ count = 44 }: { count?: number }) {
  const reduce = useReducedMotion()
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (Math.random() - 0.5) * 380,
        y: 220 + Math.random() * 320,
        r: Math.random() * 540 - 270,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 10,
        c: COLORS[i % COLORS.length],
        d: Math.random() * 0.12,
      })),
    [count]
  )
  if (reduce) return null
  return (
    <div className="pointer-events-none absolute inset-0 z-[70] overflow-hidden" aria-hidden>
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className="absolute left-1/2 top-[18%] rounded-[2px]"
          style={{ width: b.w, height: b.h, background: b.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: b.x, y: b.y, opacity: 0, rotate: b.r }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1], delay: b.d, opacity: { duration: 0.3, delay: 0.25 + b.d } }}
        />
      ))}
    </div>
  )
}
