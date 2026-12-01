import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import { VM_EASE } from './tokens'
import { useVox } from './useVox'

/**
 * Echo rings: `count` outlines that grow out of their parent's shape and fade, once per `trigger` change.
 * Reactions use two; a read receipt uses one. Never repeats on its own, so it can't flash.
 */
export function RingBurst({ trigger, color = '#22D3EE', count = 2, radius = 'inherit', spread = 1.22 }: { trigger: number; color?: string; count?: number; radius?: string; spread?: number }) {
  const v = useVox()
  if (v.still) return null
  return (
    <AnimatePresence>
      {trigger > 0 && (
        <span key={trigger} className="pointer-events-none absolute inset-0" style={{ borderRadius: radius }} aria-hidden>
          {Array.from({ length: count }, (_, i) => (
            <motion.span
              key={i}
              className="absolute inset-0 border-2"
              style={{ borderColor: color, borderRadius: radius }}
              initial={{ scale: 1, opacity: 0.7 }}
              animate={{ scale: spread + i * 0.14, opacity: 0 }}
              transition={{ duration: v.dur('expressive'), ease: VM_EASE, delay: i * 0.09 }}
            />
          ))}
        </span>
      )}
    </AnimatePresence>
  )
}
