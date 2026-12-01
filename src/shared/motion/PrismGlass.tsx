import React, { useEffect, useRef } from 'react'
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion'

import { useVox } from './useVox'

/**
 * Prism Glass: a glass card whose edge splits light violet → cyan, and whose specular highlight
 * follows device tilt (or the mouse on desktop) with heavy-spring lag. The light tells you the card is a surface you can touch.
 */
export function PrismGlass({ children, className = '', style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null)
  const v = useVox()
  const mx = useMotionValue(0.28)
  const my = useMotionValue(0.18)
  const sx = useSpring(mx, { stiffness: 140, damping: 22 })
  const sy = useSpring(my, { stiffness: 140, damping: 22 })
  const px = useTransform(sx, (n) => n * 100)
  const py = useTransform(sy, (n) => n * 100)
  const angle = useTransform(sx, [0, 1], [100, 260])
  // Dispersion: violet slips one way, cyan the other, opposite the light.
  const ox = useTransform(sx, [0, 1], [2, -2])
  const oy = useTransform(sy, [0, 1], [2, -2])
  const nox = useTransform(ox, (n) => -n)
  const noy = useTransform(oy, (n) => -n)
  const highlight = useMotionTemplate`radial-gradient(220px circle at ${px}% ${py}%, rgba(255,255,255,0.13), transparent 62%)`
  const edge = useMotionTemplate`linear-gradient(${angle}deg, rgba(167,139,250,0.95), rgba(167,139,250,0) 36%, rgba(34,211,238,0) 64%, rgba(34,211,238,0.9))`
  const disperse = useMotionTemplate`inset ${ox}px ${oy}px 10px -7px rgba(124,58,237,0.55), inset ${nox}px ${noy}px 10px -7px rgba(34,211,238,0.5)`

  const live = v.parallax
  useEffect(() => {
    if (!live) {
      mx.set(0.28)
      my.set(0.18)
      return
    }
    const onMove = (e: PointerEvent) => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      mx.set(clamp((e.clientX - r.left) / r.width))
      my.set(clamp((e.clientY - r.top) / r.height))
    }
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return
      mx.set(clamp(0.5 + e.gamma / 60))
      my.set(clamp(0.5 + (e.beta - 45) / 60))
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('deviceorientation', onTilt)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('deviceorientation', onTilt)
    }
  }, [live, mx, my])

  return (
    <div ref={ref} className={`glass vm-prism ${className}`} style={style}>
      <motion.span aria-hidden className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit]" style={{ background: highlight, boxShadow: disperse }} />
      <motion.span aria-hidden className="vm-prism-edge" style={{ background: edge }} />
      <div className="relative z-[3]">{children}</div>
    </div>
  )
}

const clamp = (n: number) => Math.min(1.25, Math.max(-0.25, n))
