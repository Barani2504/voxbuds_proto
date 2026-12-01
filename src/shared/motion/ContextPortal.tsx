import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import { VM_EASE_INOUT } from './tokens'
import { useVox } from './useVox'

export type PortalSource = { top: number; left: number; width: number; height: number; W: number; H: number }

/** Measure `el` against `container`, in the container's own (unscaled) pixels. */
export function measureSource(el: HTMLElement, container: HTMLElement): PortalSource {
  const c = container.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  const k = c.width / (container.offsetWidth || c.width) || 1
  return { top: (r.top - c.top) / k, left: (r.left - c.left) / k, width: r.width / k, height: r.height / k, W: container.offsetWidth, H: container.offsetHeight }
}

/**
 * Context Portal: a view that opens out of the exact element you tapped, trailing a soft blur,
 * and folds back into it on close. Place it inside a `relative` container that `source` was measured against.
 * Swipe down (or the back control the children render) collapses it home.
 */
export function ContextPortal({ source, color, onClose, children }: { source: PortalSource | null; color: string; onClose: () => void; children: React.ReactNode }) {
  const v = useVox()
  return (
    <AnimatePresence>
      {source && (
        <Portal key="portal" s={source} color={color} onClose={onClose} T={v.dur('expressive')} still={v.still} trails={v.trails}>
          {children}
        </Portal>
      )}
    </AnimatePresence>
  )
}

function Portal({ s, color, onClose, T, still, trails, children }: { s: PortalSource; color: string; onClose: () => void; T: number; still: boolean; trails: boolean; children: React.ReactNode }) {
  const closed = `inset(${s.top}px ${s.W - s.left - s.width}px ${s.H - s.top - s.height}px ${s.left}px round 16px)`
  const openClip = 'inset(0px 0px 0px 0px round 0px)'
  const ghost = { x: s.left, y: s.top, scaleX: s.width / s.W, scaleY: s.height / s.H }
  const move = { duration: T, ease: VM_EASE_INOUT }
  return (
    <div className="absolute inset-0 z-[55]">
      {/* Blur trail: two soft copies that lag the surface a few frames */}
      {!still &&
        trails &&
        [0.05, 0.1].map((lag, i) => (
          <motion.span
            key={lag}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 h-full w-full origin-top-left rounded-[24px]"
            style={{ background: color, filter: 'blur(14px)' }}
            initial={{ ...ghost, opacity: 0.5 - i * 0.18 }}
            animate={{ x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 0 }}
            exit={{ ...ghost, opacity: [0.4 - i * 0.15, 0] }}
            transition={{ ...move, delay: lag }}
          />
        ))}
      <motion.div
        className="absolute inset-0 overflow-hidden bg-bg"
        initial={still ? { opacity: 0 } : { clipPath: closed }}
        animate={still ? { opacity: 1 } : { clipPath: openClip }}
        exit={still ? { opacity: 0 } : { clipPath: closed }}
        transition={still ? { duration: 0.2 } : move}
        drag={still ? false : 'y'}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.6 }}
        onDragEnd={(_, info) => (info.offset.y > 90 || info.velocity.y > 600) && onClose()}
      >
        <motion.div className="h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: T * 0.5, delay: still ? 0 : T * 0.35 }}>
          {children}
        </motion.div>
      </motion.div>
    </div>
  )
}
