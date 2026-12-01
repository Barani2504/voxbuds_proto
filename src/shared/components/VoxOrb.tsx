import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useAnimationControls, useMotionValue } from 'framer-motion'
import { Heart, ListPlus, Send, SkipForward, Pause, Play } from 'lucide-react'

import { useApp } from '../store'
import { SongArt } from './Art'
import { EASE } from './Motion'
import { onOrb, orbAnchor, songSink } from '../motion/drop'
import { useBeatTicks, useVox } from '../motion/useVox'
import { CalmSwitch } from '../motion/CalmSwitch'
import { songEnergy } from '../motion/tokens'

const SIZE = 60
const MARGIN = 12
const HOLD_MS = 420

/**
 * The Vox Orb: a floating circular player whose halo breathes on the BeatClock.
 * Tap opens the player. Hold to FEEL the track: bass rings spread from your finger and the phone pulses on each kick.
 * Let go after a hold and the panel stays: quick actions plus the Calm Switch.
 * It is also the source and sink of Drop-to-Send: it squeezes when it sends, gulps when it receives.
 */
export function VoxOrb({ bottom = 76 }: { bottom?: number }) {
  const app = useApp()
  const v = useVox()
  const box = useRef<HTMLDivElement>(null)
  const core = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const body = useAnimationControls()
  const [ready, setReady] = useState(false)
  const [side, setSide] = useState<'left' | 'right'>('right')
  const [panel, setPanel] = useState(false)
  const [feel, setFeel] = useState<{ x: number; y: number } | null>(null)
  const hold = useRef<ReturnType<typeof setTimeout>>()
  const dragging = useRef(false)
  const held = useRef(false)

  // Place it bottom-right on first measure, and keep it on its edge when the frame resizes.
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const place = (first: boolean) => {
      const { width, height } = el.getBoundingClientRect()
      const k = width / (el.offsetWidth || width) || 1
      const W = width / k
      const H = height / k
      x.set(side === 'right' ? W - SIZE - MARGIN : MARGIN)
      if (first || y.get() > H - SIZE - bottom) y.set(H - SIZE - bottom - 8)
    }
    place(!ready)
    setReady(true)
    const ro = new ResizeObserver(() => place(false))
    ro.observe(el)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bottom, side])

  // Drop-to-Send anchor + the Orb's own reaction to a drop.
  useEffect(() => {
    orbAnchor.el = core.current
    const off = onOrb((e) => {
      if (v.still) return
      body.start(
        e === 'squeeze'
          ? { scaleX: [1, 1.12, 0.94, 1], scaleY: [1, 0.86, 1.06, 1], transition: { duration: 0.42, times: [0, 0.3, 0.65, 1], ease: 'easeOut' } }
          : { scale: [1, 0.9, 1.06, 1], transition: { duration: 0.42, times: [0, 0.25, 0.6, 1], ease: 'easeOut' } }
      )
    })
    return () => {
      off()
      if (orbAnchor.el === core.current) orbAnchor.el = null
    }
  }, [body, v.still])

  useEffect(() => () => clearTimeout(hold.current), [])

  const localPoint = (e: { clientX: number; clientY: number }) => {
    const el = box.current!
    const r = el.getBoundingClientRect()
    const k = r.width / (el.offsetWidth || r.width) || 1
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
  }

  const snap = () => {
    const el = box.current
    if (!el) return
    const W = el.offsetWidth
    const H = el.offsetHeight
    const toRight = x.get() + SIZE / 2 > W / 2
    setSide(toRight ? 'right' : 'left')
    animate(x, toRight ? W - SIZE - MARGIN : MARGIN, v.spring('snappy'))
    animate(y, Math.min(H - SIZE - bottom - 8, Math.max(72, y.get())), v.spring('snappy'))
  }

  const endFeel = () => {
    clearTimeout(hold.current)
    if (held.current) {
      held.current = false
      setFeel(null)
      setPanel(true)
    }
  }

  const p = app.progress
  const r = 28
  const C = 2 * Math.PI * r

  const actions = [
    {
      icon: Heart,
      label: app.liked.has(app.current.id) ? 'Unlike' : 'Like',
      run: () => {
        app.toggleLike(app.current.id)
        app.notify(app.liked.has(app.current.id) ? 'Removed from Liked Songs' : 'Added to Liked Songs')
      },
      active: app.liked.has(app.current.id),
    },
    { icon: SkipForward, label: 'Next', run: app.next },
    { icon: ListPlus, label: 'Queue', run: () => app.go('queue') },
    {
      icon: Send,
      label: songSink.fn ? 'Drop in chat' : 'Send to chat',
      run: () => (songSink.fn ? songSink.fn(app.current) : app.openMenu(app.current)),
    },
  ]
  const dir = side === 'right' ? -1 : 1
  const panelTop = Math.max(16, y.get() - 210)

  return (
    <div ref={box} className="pointer-events-none absolute inset-0 z-40 lg:hidden">
      {/* Scrim: darker and quieter while feeling, so the rings are the only thing moving */}
      <AnimatePresence>
        {(panel || feel) && (
          <motion.div
            key="scrim"
            className="pointer-events-auto absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: v.dur('micro') * 1.4 }}
            onClick={() => setPanel(false)}
          />
        )}
      </AnimatePresence>

      {feel && <FeelRings at={feel} />}

      {/* Calm Switch card, reachable from the Orb */}
      <AnimatePresence>
        {panel && (
          <motion.div
            key="calm"
            className="pointer-events-auto absolute inset-x-4 rounded-3xl border border-line bg-raised p-4 shadow-2xl"
            style={{ top: panelTop }}
            initial={v.still ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={v.still ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: v.dur('standard'), ease: EASE }}
          >
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <p className="text-[15px] font-semibold text-ink">How much should it move?</p>
              <span className="shrink-0 text-[12px] tabular-nums text-muted">{app.current.bpm} BPM</span>
            </div>
            <CalmSwitch compact />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        style={{ x, y, width: SIZE, height: SIZE, opacity: ready ? 1 : 0 }}
        className="pointer-events-auto absolute left-0 top-0 touch-none"
        drag={!panel && !feel}
        dragMomentum={false}
        dragElastic={0}
        onDragStart={() => {
          dragging.current = true
          clearTimeout(hold.current)
        }}
        onDragEnd={() => {
          snap()
          setTimeout(() => (dragging.current = false), 0)
        }}
        onPointerDown={(e) => {
          if (panel) return
          clearTimeout(hold.current)
          const pt = localPoint(e)
          hold.current = setTimeout(() => {
            if (dragging.current) return
            held.current = true
            setFeel(pt)
            app.haptic(20)
          }, HOLD_MS)
        }}
        onPointerMove={(e) => feel && setFeel(localPoint(e))}
        onPointerUp={endFeel}
        onPointerCancel={endFeel}
        onTap={() => {
          if (dragging.current || held.current) return
          if (panel) return setPanel(false)
          app.go('nowPlaying')
        }}
      >
        <AnimatePresence>
          {panel &&
            actions.map((a, i) => {
              const ang = (Math.PI / 2) * (i / (actions.length - 1))
              const dx = dir * Math.cos(ang) * 92
              const dy = -Math.sin(ang) * 92
              return (
                <motion.button
                  key={a.label}
                  aria-label={a.label}
                  initial={v.still ? { opacity: 0, x: dx, y: dy } : { opacity: 0, x: 0, y: 0, scale: 0.96 }}
                  animate={{ opacity: 1, x: dx, y: dy, scale: 1 }}
                  exit={v.still ? { opacity: 0 } : { opacity: 0, x: 0, y: 0, scale: 0.96 }}
                  transition={{ duration: v.dur('standard') * 0.85, ease: EASE, delay: v.still ? 0 : i * 0.03 }}
                  onClick={(e) => {
                    e.stopPropagation()
                    setPanel(false)
                    a.run()
                  }}
                  className="absolute left-[8px] top-[8px] flex h-11 w-11 items-center justify-center rounded-full border border-line bg-raised text-ink shadow-xl"
                >
                  <a.icon size={19} className={a.active ? 'fill-magenta text-magenta' : ''} />
                  <span className="pointer-events-none absolute top-full mt-1 whitespace-nowrap text-[10px] font-semibold text-white">{a.label}</span>
                </motion.button>
              )
            })}
        </AnimatePresence>

        <motion.div animate={body} className="relative h-full w-full">
          {/* BeatClock halo: ≤2% scale, ≤6% glow — it tells you the music is live, nothing more */}
          <span
            aria-hidden
            className="vm-beat absolute -inset-1 rounded-full"
            style={{
              background: 'var(--vm-mood-color)',
              opacity: app.playing ? `calc(0.32 + var(--bass) * 0.06)` : 0.14,
              filter: 'blur(6px)',
              transition: 'opacity 240ms',
            }}
          />
          <div
            ref={core}
            className="vm-beat relative h-full w-full cursor-grab rounded-full bg-surface shadow-2xl shadow-black/50 active:cursor-grabbing"
            role="button"
            aria-label={`Vox Orb: ${app.current.title}. Tap to open, hold to feel the track`}
          >
            <svg viewBox="0 0 60 60" className="absolute inset-0 h-full w-full -rotate-90">
              <defs>
                <linearGradient id="orb-ring" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#7C3AED" />
                  <stop offset="0.55" stopColor="#EC4899" />
                  <stop offset="1" stopColor="#22D3EE" />
                </linearGradient>
              </defs>
              <circle cx="30" cy="30" r={r} stroke="var(--vb-line)" strokeWidth="3" fill="none" />
              <circle cx="30" cy="30" r={r} stroke="url(#orb-ring)" strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} />
            </svg>
            <motion.div layoutId="np-art" className="absolute inset-[6px] overflow-hidden rounded-full" transition={{ duration: 0.3, ease: EASE }}>
              <SongArt song={app.current} className="h-full w-full" rounded="rounded-full" />
            </motion.div>
            <span className="absolute inset-[6px] flex items-center justify-center rounded-full bg-black/25">
              {app.playing ? <Pause size={16} className="fill-white text-white" /> : <Play size={16} className="ml-0.5 fill-white text-white" />}
            </span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}

/**
 * Feel Mode: rings spread from the finger on each kick (capped at 2.5 Hz), sized by the song's bass energy,
 * with a haptic pulse per kick. Gentle: one slow breathing ring, haptics still on. Still: a steady ring.
 */
function FeelRings({ at }: { at: { x: number; y: number } }) {
  const app = useApp()
  const v = useVox()
  const [kicks, setKicks] = useState<number[]>([])
  const energy = songEnergy(app.current)
  const live = app.playing
  useBeatTicks(live ? app.current.bpm : 0, (n) => {
    app.haptic(energy > 0.6 ? 28 : 18)
    if (v.full) setKicks((k) => [...k.slice(-3), n])
  })
  const reach = 90 + energy * 90
  return (
    <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-live="polite">
      <span className="sr-only">Feeling {app.current.title} at {app.current.bpm} BPM</span>
      <span className="absolute h-16 w-16 rounded-full border-2" style={{ left: at.x - 32, top: at.y - 32, borderColor: 'var(--vm-mood-color)', opacity: 0.8 }} />
      {v.gentle && live && (
        <motion.span
          className="absolute h-16 w-16 rounded-full border"
          style={{ left: at.x - 32, top: at.y - 32, borderColor: 'var(--vm-mood-color)' }}
          animate={{ scale: [1, 1.6, 1], opacity: [0.5, 0.15, 0.5] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <AnimatePresence>
        {kicks.map((k) => (
          <motion.span
            key={k}
            className="absolute rounded-full border-2"
            style={{ left: at.x - 32, top: at.y - 32, width: 64, height: 64, borderColor: 'var(--vm-mood-color)' }}
            initial={{ scale: 0.7, opacity: 0.75 }}
            animate={{ scale: reach / 32, opacity: 0 }}
            transition={{ duration: 0.64, ease: [0.23, 1, 0.32, 1] }}
          />
        ))}
      </AnimatePresence>
      <p className="absolute inset-x-0 text-center text-[13px] font-semibold text-white" style={{ top: Math.max(24, at.y - reach - 36) }}>
        Feeling {app.current.bpm} BPM{app.haptics ? ' · haptics on' : ''}
      </p>
    </div>
  )
}
