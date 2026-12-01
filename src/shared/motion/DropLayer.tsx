import React, { RefObject, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import { useApp } from '../store'
import { DropEnd, emitOrb, onDrop, orbAnchor } from './drop'
import { VM_EASE } from './tokens'

type Pt = { x: number; y: number }
interface Active {
  id: number
  a: Pt
  b: Pt
  color: string
  toOrb: boolean
  T: number
}

let seq = 0

/**
 * Drop-to-Send: a gooey metaball layer over the whole app. The Orb squeezes out a droplet,
 * it arcs to the target, lands with a ripple and the receiver morphs it into its own shape.
 */
export function DropLayer({ root }: { root: RefObject<HTMLDivElement> }) {
  const app = useApp()
  const [drops, setDrops] = useState<Active[]>([])
  const [ripples, setRipples] = useState<(Pt & { id: number; color: string })[]>([])
  const level = useRef(app.motionLevel)
  level.current = app.motionLevel
  const tempo = useRef(1)
  tempo.current = 1.2 - app.mood.x * 0.4

  useEffect(
    () =>
      onDrop((r) => {
        const rootEl = root.current
        // Still: no droplet. The receiver just fades its result in.
        if (!rootEl || level.current === 'still') return r.onLand?.()
        const box = rootEl.getBoundingClientRect()
        const scale = box.width / (rootEl.offsetWidth || box.width) || 1
        const at = (end: DropEnd): Pt | null => {
          const el = end === 'orb' ? orbAnchor.el : end
          if (!el || !el.isConnected) return null
          const b = el.getBoundingClientRect()
          if (!b.width && !b.height) return null
          return { x: (b.left + b.width / 2 - box.left) / scale, y: (b.top + b.height / 2 - box.top) / scale }
        }
        const a = at(r.from)
        const b = at(r.to)
        if (!a || !b) return r.onLand?.()
        const id = ++seq
        const T = Math.min(0.64, 0.56 * tempo.current) // squeeze + arc, inside the hero token
        if (r.from === 'orb') emitOrb('squeeze')
        setDrops((d) => [...d, { id, a, b, color: r.color, toOrb: r.to === 'orb', T }])
        setTimeout(() => {
          r.onLand?.()
          if (r.to === 'orb') emitOrb('gulp')
          setRipples((rs) => [...rs, { id, ...b, color: r.color }])
          app.haptic(12)
        }, T * 1000)
        setTimeout(() => setDrops((d) => d.filter((x) => x.id !== id)), T * 1000 + 160)
        setTimeout(() => setRipples((rs) => rs.filter((x) => x.id !== id)), T * 1000 + 480)
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [root]
  )

  return (
    <div className="pointer-events-none absolute inset-0 z-[58] overflow-hidden" aria-hidden>
      <svg width="0" height="0" className="absolute">
        <defs>
          {/* Metaball: blur the blobs together, then snap alpha back to a hard edge. */}
          <filter id="vm-goo" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
      <div className="absolute inset-0" style={{ filter: 'url(#vm-goo)' }}>
        {drops.map((d) => (
          <Droplet key={d.id} d={d} />
        ))}
      </div>
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            className="absolute rounded-full border-2"
            style={{ left: r.x - 20, top: r.y - 20, width: 40, height: 40, borderColor: r.color }}
            initial={{ scale: 0.5, opacity: 0.7 }}
            animate={{ scale: 2.2, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: VM_EASE }}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}

function Droplet({ d }: { d: Active }) {
  const { a, b, T, color, toOrb } = d
  const lift = Math.max(70, Math.hypot(b.x - a.x, b.y - a.y) * 0.45)
  const peakY = Math.min(a.y, b.y) - lift
  const midX = a.x + (b.x - a.x) * 0.55
  const squeeze = 0.26 // first 26%: the droplet swells inside the source and necks out
  return (
    <>
      {/* Source mass: the bulge the droplet tears away from */}
      <motion.span
        className="absolute rounded-full"
        style={{ left: a.x - 24, top: a.y - 24, width: 48, height: 48, background: color }}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: [0.5, toOrb ? 1.05 : 0.95, 0.4], opacity: [0, 1, 0] }}
        transition={{ duration: T * 0.6, times: [0, 0.45, 1], ease: 'easeOut' }}
      />
      {/* The droplet, on a ballistic arc */}
      <motion.span
        className="absolute left-0 top-0 rounded-full"
        style={{ width: 24, height: 24, marginLeft: -12, marginTop: -12, background: color }}
        initial={{ x: a.x, y: a.y, scale: 0.6 }}
        animate={{
          x: [a.x, a.x + (midX - a.x) * 0.08, midX, b.x],
          y: [a.y, a.y - 10, peakY, b.y],
          scaleX: [0.6, 0.85, 1, 1.35],
          scaleY: [0.6, 1.15, 1, 0.6],
        }}
        transition={{ duration: T, times: [0, squeeze, 0.62, 1], ease: ['easeOut', 'easeOut', 'easeIn'] }}
      />
      {/* Landing puddle: merges with the droplet as it arrives */}
      <motion.span
        className="absolute rounded-full"
        style={{ left: b.x - 18, top: b.y - 18, width: 36, height: 36, background: color }}
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: [0.4, 0.4, 1, 0.5], opacity: [0, 0, 1, 0] }}
        transition={{ duration: T + 0.16, times: [0, 0.82, 0.9, 1], ease: 'easeOut' }}
      />
    </>
  )
}
