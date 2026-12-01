import React, { useRef } from 'react'
import { motion } from 'framer-motion'

import { Mood } from '../store'
import { EASE } from './Motion'

const GRID = [
  ['Brooding', 'Dark pulse', 'Intense'],
  ['Mellow', 'Steady', 'Driving'],
  ['Dreamy', 'Sunny', 'Euphoric'],
]
/** Plain-language name for a puck position. y = 0 is dark, 1 is bright. */
export function moodName(m: Mood) {
  const col = Math.min(2, Math.floor(m.x * 3))
  const row = Math.min(2, Math.floor(m.y * 3))
  return GRID[row][col]
}

/** Colour of the puck: violet when dark and calm, cyan when bright, magenta when energetic. */
export function moodColor(m: Mood) {
  const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
  const base = mix([124, 58, 237], [236, 72, 153], m.x)
  const out = mix(base, [34, 211, 238], m.y * 0.7)
  return `rgb(${out.join(',')})`
}

/**
 * The Mood Compass: drag the puck. X runs calm → energetic, Y runs dark → bright.
 * `size` sets the diameter; `compact` drops the axis labels.
 */
export function MoodCompass({ value, onChange, size = 96, compact }: { value: Mood; onChange: (m: Mood) => void; size?: number; compact?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const set = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    let nx = (e.clientX - r.left) / r.width - 0.5
    let ny = (e.clientY - r.top) / r.height - 0.5
    const d = Math.hypot(nx, ny)
    if (d > 0.42) {
      nx = (nx / d) * 0.42
      ny = (ny / d) * 0.42
    }
    onChange({ x: nx + 0.5, y: 1 - (ny + 0.5) })
  }
  const color = moodColor(value)
  const puck = compact ? 14 : 26
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        ref={ref}
        role="slider"
        aria-label={`Mood Compass: ${moodName(value)}`}
        aria-valuetext={moodName(value)}
        tabIndex={0}
        onPointerDown={(e) => {
          e.stopPropagation()
          ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
          set(e)
        }}
        onPointerMove={(e) => e.buttons === 1 && set(e)}
        onKeyDown={(e) => {
          const step = 0.05
          const k: Record<string, Mood> = {
            ArrowLeft: { ...value, x: Math.max(0.08, value.x - step) },
            ArrowRight: { ...value, x: Math.min(0.92, value.x + step) },
            ArrowUp: { ...value, y: Math.min(0.92, value.y + step) },
            ArrowDown: { ...value, y: Math.max(0.08, value.y - step) },
          }
          if (k[e.key]) {
            e.preventDefault()
            onChange(k[e.key])
          }
        }}
        className="absolute inset-0 cursor-crosshair touch-none rounded-full border border-line"
        style={{ background: 'radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--vb-raised) 70%, transparent), var(--vb-surface) 72%)' }}
      >
        {/* Rings and crosshair */}
        <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          {[16, 30, 42].map((rr) => (
            <circle key={rr} cx="50" cy="50" r={rr} fill="none" stroke="var(--vb-line)" strokeWidth="0.8" />
          ))}
          <line x1="8" y1="50" x2="92" y2="50" stroke="var(--vb-line)" strokeWidth="0.8" />
          <line x1="50" y1="8" x2="50" y2="92" stroke="var(--vb-line)" strokeWidth="0.8" />
        </svg>
        <motion.span
          className="pointer-events-none absolute rounded-full ring-2 ring-white/80"
          style={{ width: puck, height: puck, marginLeft: -puck / 2, marginTop: -puck / 2, background: color, boxShadow: `0 0 ${compact ? 10 : 24}px ${color}` }}
          animate={{ left: `${value.x * 100}%`, top: `${(1 - value.y) * 100}%` }}
          transition={{ duration: 0.12, ease: EASE }}
        />
      </div>
      {!compact && (
        <>
          <AxisLabel className="left-1/2 top-0 -translate-x-1/2 -translate-y-[130%]">Bright</AxisLabel>
          <AxisLabel className="bottom-0 left-1/2 -translate-x-1/2 translate-y-[130%]">Dark</AxisLabel>
          <AxisLabel className="left-0 top-1/2 -translate-x-[110%] -translate-y-1/2">Calm</AxisLabel>
          <AxisLabel className="right-0 top-1/2 translate-x-[110%] -translate-y-1/2">Energetic</AxisLabel>
        </>
      )}
    </div>
  )
}

function AxisLabel({ children, className }: { children: React.ReactNode; className: string }) {
  return <span className={`pointer-events-none absolute whitespace-nowrap text-[11px] font-medium text-faint ${className}`}>{children}</span>
}

export const ARC_PRESETS: Record<string, number[]> = {
  Workout: [0.35, 0.6, 0.85, 0.95, 0.9, 0.95, 0.7, 0.4],
  Study: [0.35, 0.4, 0.42, 0.4, 0.45, 0.42, 0.4, 0.35],
  Party: [0.4, 0.55, 0.7, 0.85, 0.95, 0.9, 0.98, 0.8],
  'Wind-down': [0.7, 0.6, 0.5, 0.42, 0.35, 0.28, 0.2, 0.12],
}

/** Session Arc: the energy shape of the next 60 minutes, with the playhead at `at` (0..1). */
export function SessionArc({ points, at = 0.18, className = '', height = 44 }: { points: number[]; at?: number; className?: string; height?: number }) {
  const w = 100
  const h = 40
  const pts = points.map((v, i) => [(i / (points.length - 1)) * w, h - v * (h - 6) - 3] as const)
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    const cx = (x0 + x1) / 2
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`
  }
  const idx = Math.min(pts.length - 2, Math.floor(at * (pts.length - 1)))
  const t = at * (pts.length - 1) - idx
  const py = pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * t
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={`w-full ${className}`} style={{ height }} aria-label="Session Arc: energy over the next hour">
      <defs>
        <linearGradient id="arc-stroke" x1="0" x2="1">
          <stop offset="0" stopColor="#7C3AED" />
          <stop offset="0.55" stopColor="#EC4899" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <path d={`${d} L ${w} ${h} L 0 ${h} Z`} fill="var(--vb-glass)" />
      <path d={d} fill="none" stroke="url(#arc-stroke)" strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      <line x1={at * w} x2={at * w} y1="0" y2={h} stroke="var(--vb-ink)" strokeOpacity="0.35" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeDasharray="2 2" />
      <circle cx={at * w} cy={py} r="1.8" fill="#fff" />
    </svg>
  )
}
