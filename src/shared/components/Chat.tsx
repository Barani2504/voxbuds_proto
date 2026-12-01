import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Mic, Image as ImageIcon, Music2, ListMusic, BarChart3, CalendarDays, Sticker, Users, Boxes } from 'lucide-react'

import { Tick, PreviewKind, Chat } from '../chatData'
import { Avatar } from './Art'
import { useVox } from '../motion/useVox'

/**
 * Echo Ripple ticks. Sending: a tiny travelling wave (the message is still in the air).
 * Sent: the wave settles into one tick. Delivered: a second tick draws in. Read: both turn cyan and one soft ring pulses out.
 * Ticks that arrive already read (history) simply sit there: only live changes animate.
 */
export function Ticks({ tick, className = '', onBubble }: { tick?: Tick; className?: string; onBubble?: boolean }) {
  const v = useVox()
  const live = useRef(tick === 'sending')
  const prev = useRef(tick)
  const [ring, setRing] = useState(0)
  useEffect(() => {
    if (tick === 'sending') live.current = true
    if (prev.current !== 'read' && tick === 'read' && live.current) setRing((r) => r + 1)
    prev.current = tick
  }, [tick])
  if (!tick) return null
  const dim = onBubble ? 'text-white/70' : 'text-faint'
  const draw = (d: number) => ({
    initial: live.current && !v.still ? { pathLength: 0 } : false,
    animate: { pathLength: 1 },
    transition: { duration: v.dur('micro') * 1.5, ease: [0.23, 1, 0.32, 1] as const, delay: d },
  })
  if (tick === 'sending')
    return (
      <span className={`relative inline-flex h-[11px] w-4 shrink-0 overflow-hidden ${dim} ${className}`} role="img" aria-label="Sending">
        <motion.svg width="32" height="11" viewBox="0 0 32 11" className="absolute left-0 top-0" animate={v.still ? { x: 0 } : { x: [0, -8] }} transition={{ duration: 0.5, repeat: Infinity, ease: 'linear' }}>
          <path d="M0 5.5 Q2 2.5 4 5.5 T8 5.5 T12 5.5 T16 5.5 T20 5.5 T24 5.5 T28 5.5 T32 5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </motion.svg>
      </span>
    )
  const read = tick === 'read'
  const color = read ? '#22D3EE' : 'currentColor'
  return (
    <span className={`relative inline-flex shrink-0 ${read ? '' : dim} ${className}`}>
      <svg width="16" height="11" viewBox="0 0 16 11" role="img" aria-label={tick}>
        <motion.path d="M1.5 6 L4.5 9 L9.5 2" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'stroke 240ms' }} {...draw(0)} />
        {tick !== 'sent' && (
          <motion.path d="M6.5 6 L9.5 9 L14.5 2" fill="none" stroke={read ? (onBubble ? '#A5F3FC' : '#22D3EE') : color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'stroke 240ms' }} {...draw(0.04)} />
        )}
      </svg>
      {ring > 0 && !v.still && (
        <motion.span
          key={ring}
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 -ml-3 -mt-3 h-6 w-6 rounded-full border-2 border-cyan"
          initial={{ scale: 0.4, opacity: 0.9 }}
          animate={{ scale: 1.9, opacity: 0 }}
          transition={{ duration: v.dur('expressive'), ease: [0.23, 1, 0.32, 1] }}
        />
      )}
    </span>
  )
}

const PREVIEW_ICON: Partial<Record<PreviewKind, typeof Mic>> = {
  voice: Mic,
  photo: ImageIcon,
  song: Music2,
  playlist: ListMusic,
  poll: BarChart3,
  event: CalendarDays,
  sticker: Sticker,
}
export function PreviewIcon({ kind, className = '' }: { kind: PreviewKind; className?: string }) {
  const I = PREVIEW_ICON[kind]
  if (!I) return null
  return <I size={14} className={`shrink-0 ${kind === 'song' || kind === 'playlist' ? 'text-accent' : ''} ${className}`} />
}

/** Avatar for any chat: round for people, a rounded square for groups, a stacked tile for communities. */
export function ChatAvatar({ chat, size = 52, online }: { chat: Chat; size?: number; online?: boolean }) {
  if (chat.kind === 'dm') return <Avatar name={chat.title} color={chat.color} size={size} online={online || undefined} />
  const Icon = chat.kind === 'group' ? Users : Boxes
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      {chat.kind === 'community' && <span className="absolute -right-1 -top-1 h-full w-full rounded-[30%] opacity-40" style={{ background: chat.color }} />}
      <div
        className="relative flex h-full w-full items-center justify-center rounded-[30%] text-[#0B0B12]"
        style={{ background: `linear-gradient(145deg, ${chat.color}, color-mix(in srgb, ${chat.color} 55%, #ffffff))` }}
      >
        <Icon size={size * 0.42} strokeWidth={2.2} />
      </div>
    </div>
  )
}

/** Vibe Status ring: segmented when someone posted several, dimmed once seen. */
export function StatusRing({ name, color, size = 60, segments = 1, seen, children }: { name: string; color: string; size?: number; segments?: number; seen?: boolean; children?: React.ReactNode }) {
  const r = size / 2 - 2
  const C = 2 * Math.PI * r
  const gap = segments > 1 ? 6 : 0
  const seg = C / segments - gap
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden>
        <defs>
          <linearGradient id="status-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7C3AED" />
            <stop offset="0.55" stopColor="#EC4899" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={seen ? 'var(--vb-line)' : 'url(#status-ring)'} strokeWidth="2.5" strokeDasharray={`${seg} ${gap}`} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-[5px]">
        <Avatar name={name} color={color} size={size - 10} />
      </div>
      {children}
    </div>
  )
}

/** A Sound Sigil: a radial waveform drawn from a 6-character code. Each code makes a different shape. */
export function SoundSigil({ code, size = 160, spin = true }: { code: string; size?: number; spin?: boolean }) {
  const reduce = useReducedMotion()
  const bars = useMemo(() => {
    const seed = code.split('').map((c) => c.charCodeAt(0))
    return Array.from({ length: 48 }, (_, i) => {
      const a = seed[i % seed.length]
      const b = seed[(i * 7 + 3) % seed.length]
      return 0.25 + (Math.abs(Math.sin(a * 0.37 + i * 0.61) * Math.cos(b * 0.11 + i * 0.23))) * 0.75
    })
  }, [code])
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-label={`Sound Sigil ${code}`}
      animate={spin && !reduce ? { rotate: 360 } : undefined}
      transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
    >
      <defs>
        <linearGradient id={`sig-${code}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7C3AED" />
          <stop offset="0.55" stopColor="#EC4899" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      {bars.map((h, i) => {
        const ang = (i / bars.length) * Math.PI * 2
        const r0 = 20
        const r1 = 20 + h * 26
        return (
          <line
            key={i}
            x1={50 + Math.cos(ang) * r0}
            y1={50 + Math.sin(ang) * r0}
            x2={50 + Math.cos(ang) * r1}
            y2={50 + Math.sin(ang) * r1}
            stroke={`url(#sig-${code})`}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )
      })}
      <circle cx="50" cy="50" r="13" fill="none" stroke={`url(#sig-${code})`} strokeWidth="1.5" />
    </motion.svg>
  )
}

/** Compact waveform for voice notes and song cards. */
export function MiniWave({ seed = 1, progress = 0, bars = 32, className = '', light }: { seed?: number; progress?: number; bars?: number; className?: string; light?: boolean }) {
  const hs = useMemo(() => Array.from({ length: bars }, (_, i) => 0.2 + Math.abs(Math.sin(i * 0.53 * seed + seed) * Math.cos(i * 0.21 + seed)) * 0.8), [seed, bars])
  return (
    <div className={`flex h-7 items-center gap-[2px] ${className}`} aria-hidden>
      {hs.map((h, i) => (
        <span
          key={i}
          className="flex-1 rounded-full"
          style={{ height: `${h * 100}%`, background: i / bars <= progress ? (light ? '#fff' : '#22D3EE') : light ? 'rgba(255,255,255,.35)' : 'var(--vb-line)' }}
        />
      ))}
    </div>
  )
}
