import React from 'react'
import { motion } from 'framer-motion'

import { useVox } from './useVox'
import { safeBeatDivisor } from './tokens'

/**
 * Equalizer typing: three bars bouncing at the typer's song BPM, in their colour.
 * Not listening (or Gentle): a slow, even sway, so it still reads as "typing" without claiming a beat.
 */
export function EqTyping({ bpm, color = 'var(--vb-muted)', label = 'typing' }: { bpm?: number | null; color?: string; label?: string }) {
  const v = useVox()
  const onBeat = !!bpm && v.full
  const period = onBeat ? (60 / bpm!) * safeBeatDivisor(bpm!) : 1.2
  return (
    <span className="flex h-3.5 items-end gap-[3px]" role="status" aria-label={label}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-[3px] origin-bottom rounded-full"
          style={{ height: '100%', background: color }}
          animate={v.still ? { scaleY: 0.55 } : onBeat ? { scaleY: [0.3, 1, 0.45, 0.3] } : { scaleY: [0.4, 0.62, 0.4] }}
          transition={
            v.still
              ? { duration: 0.12 }
              : { duration: period, repeat: Infinity, ease: 'easeOut', times: onBeat ? [0, 0.12, 0.5, 1] : undefined, delay: onBeat ? i * (period / 6) : i * 0.2 }
          }
        />
      ))}
    </span>
  )
}
