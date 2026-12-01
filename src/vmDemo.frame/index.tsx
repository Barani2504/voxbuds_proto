import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useTransform, animate } from 'framer-motion'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { MoodCompass, moodColor, moodName } from '../shared/components/MoodCompass'
import { CalmSwitch } from '../shared/motion/CalmSwitch'
import { PresenceOrb } from '../shared/motion/PresenceOrb'
import { EqTyping } from '../shared/motion/EqTyping'
import { RingBurst } from '../shared/motion/RingBurst'
import { Ticks } from '../shared/components/Chat'
import { PrismGlass } from '../shared/motion/PrismGlass'
import { launchDrop, orbAnchor, songSink } from '../shared/motion/drop'
import { useBeatClock, useVox } from '../shared/motion/useVox'
import { VM_EASE } from '../shared/motion/tokens'
import { friends, me, songs, artistById } from '../shared/data'
import { SongArt, Avatar } from '../shared/components/Art'
import { EASE } from '../shared/components/Motion'
import type { Tick } from '../shared/chatData'

type Flow = 'pull-steer' | 'drop-send' | 'presence' | 'calm'

export const args = {
  flow: 'pull-steer' as Flow,
}

export const argTypes = {
  flow: { control: 'radio', options: ['pull-steer', 'drop-send', 'presence', 'calm'] },
}

type Props = Partial<typeof args>

export default function VoxMotionDemo(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="home">
      <DemoView {...p} />
    </Shell>
  )
}

function DemoView({ flow: flowProp }: typeof args) {
  const [flow, setFlow] = useState<Flow>(flowProp)
  useEffect(() => setFlow(flowProp), [flowProp])

  const tabs: { id: Flow; label: string; emoji: string }[] = [
    { id: 'pull-steer', label: 'Pull•Steer', emoji: '🧲' },
    { id: 'drop-send', label: 'Drop•Send', emoji: '💧' },
    { id: 'presence', label: 'Presence', emoji: '🌊' },
    { id: 'calm', label: 'Calm', emoji: '🎚' },
  ]

  return (
    <div className="relative mx-auto max-w-[460px] pb-10">
      {/* Header */}
      <div className="px-5 pb-4 pt-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-faint">Vox Motion</p>
        <h1 className="font-display text-[26px] font-bold tracking-tight text-ink">Interactive Demo</h1>
        <p className="mt-1 text-sm text-muted">Four signature effects, all alive.</p>
      </div>

      {/* Tab pill strip */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            aria-label={`Show ${t.label} demo`}
            aria-pressed={flow === t.id}
            onClick={() => setFlow(t.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors duration-150 ${
              flow === t.id ? 'bg-ink text-bg' : 'bg-raised text-muted hover:text-ink'
            }`}
          >
            <span>{t.emoji}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* Flow area */}
      <div className="px-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={flow}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE }}
          >
            {flow === 'pull-steer' && <PullSteerFlow />}
            {flow === 'drop-send' && <DropSendFlow />}
            {flow === 'presence' && <PresenceFlow />}
            {flow === 'calm' && <CalmFlow />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   FLOW 1: Pull-to-Steer → Mood Morph
   ───────────────────────────────────────────────────────────── */

const OPEN_Y = 250
const THRESHOLD = 72

function PullSteerFlow() {
  const app = useApp()
  const v = useVox()
  const [open, setOpen] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [armed, setArmed] = useState(false)
  const y = useMotionValue(0)

  // Rubber-band sheet: compass lives behind it
  const compassReveal = useTransform(y, [0, 120], [0, 1])
  const compassScale = useTransform(y, [0, OPEN_Y], [0.84, 1])
  const compassY = useTransform(y, [0, OPEN_Y], [-28, 0])
  // Bow effect: top edge curves upward toward the compass while pulling (Full only)
  const bow = useTransform(y, (yy) => (!v.full ? 0 : dragging ? Math.min(24, yy * 0.14) : 0))
  const edgePath = useTransform(bow, (b) => `M0 32 Q 50 ${32 - b * 1.4} 100 32 L100 40 L0 40 Z`)

  const openCompass = () => animate(y, OPEN_Y, v.still ? { duration: 0.2 } : v.spring('soft'))
  const closeCompass = () => animate(y, 0, v.still ? { duration: 0.2 } : v.spring('snappy'))

  return (
    <div>
      <FlowHeader
        title="1 — Pull to Steer"
        hint={open ? 'Drag the compass puck to morph radius, hue and glow over 600ms' : 'Pull the sheet downward to reveal the Mood Compass'}
      />

      <div className="relative mt-3 overflow-hidden rounded-[24px] bg-surface" style={{ height: 470 }}>
        {/* Compass behind */}
        <motion.div
          className="absolute inset-x-0 top-0 flex h-[250px] flex-col items-center justify-center px-5"
          style={v.still ? { opacity: compassReveal } : { opacity: compassReveal, scale: compassScale, y: compassY }}
          aria-hidden={!open}
        >
          <MoodCompass value={app.mood} onChange={app.setMood} size={160} />
          <div className="mt-3 text-center">
            <p className="font-display text-lg font-bold text-ink">{open || !dragging ? moodName(app.mood) : armed ? 'Release to steer' : 'Keep pulling'}</p>
            <p className="mt-0.5 text-xs text-muted">
              Radius {app.mood.x > 0.6 ? 'crisp' : app.mood.x < 0.4 ? 'soft' : 'balanced'} ·{' '}
              Hue {Math.round(295 + app.mood.x * 60)}° · Glow {Math.round(16 + app.mood.x * 30)}px
            </p>
          </div>
        </motion.div>

        {/* The pullable sheet */}
        <motion.div
          className="relative z-10 h-full rounded-t-[calc(28px*var(--vm-r,1))] bg-raised"
          style={{ y, boxShadow: open ? '0 -18px 36px -18px rgba(0,0,0,0.65)' : 'none' }}
          drag={open ? false : 'y'}
          dragDirectionLock
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.55 }}
          dragMomentum={false}
          onDragStart={() => setDragging(true)}
          onDrag={(_, info) => {
            const a = info.offset.y > THRESHOLD
            if (a !== armed) {
              setArmed(a)
              if (a) app.haptic(10)
            }
          }}
          onDragEnd={(_, info) => {
            setDragging(false)
            setArmed(false)
            if (info.offset.y > THRESHOLD) {
              setOpen(true)
              openCompass()
            } else {
              setOpen(false)
              closeCompass()
            }
          }}
        >
          {/* Rubber-band bow SVG edge */}
          {v.full && (
            <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -top-8 h-10 w-full" aria-hidden>
              <motion.path d={edgePath} fill="var(--vb-raised)" />
            </svg>
          )}

          {/* Handle bar / Done control */}
          <div className="flex items-center justify-center pt-3 pb-2">
            {open ? (
              <button
                aria-label="Close Mood Compass"
                onClick={() => { setOpen(false); closeCompass() }}
                className="rounded-full bg-surface px-4 py-1 text-xs font-semibold text-muted hover:text-ink"
              >
                Done ↑
              </button>
            ) : (
              <span className="h-1 w-10 rounded-full bg-line" />
            )}
          </div>

          {/* Mini card preview with Mood-Morph applied from .vb-root */}
          <div className="px-5 pb-5">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-faint">Mood Morph preview</p>
            <PrismGlass className="vm-card vm-glow glass p-4">
              <div className="flex items-center gap-3">
                <SongArt song={app.current} className="h-12 w-12" rounded="rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{app.current.title}</p>
                  <p className="truncate text-xs text-muted">{artistById(app.current.artistId).name}</p>
                </div>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${app.progress * 100}%`,
                    background: `var(--vm-mood-color)`,
                    boxShadow: `0 0 calc(var(--vm-glow) * 0.5px) var(--vm-mood-color)`,
                  }}
                />
              </div>
            </PrismGlass>
            <div className="mt-4 flex flex-col items-center gap-2">
              <p className="text-center text-xs text-faint">
                {!open ? (armed ? 'Release to steer' : 'Drag down on this sheet to reveal the compass') : 'Drag the compass puck — corners, hue & glow morph smoothly'}
              </p>
              {!open && (
                <button
                  aria-label="Open Mood Compass"
                  onClick={() => { setOpen(true); openCompass() }}
                  className="rounded-full bg-surface px-4 py-2 text-xs font-semibold text-muted hover:text-ink"
                >
                  Or tap to steer ↓
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   FLOW 2: Drop-to-Send → Echo Ripple → React
   ───────────────────────────────────────────────────────────── */

type MockMessage = {
  id: string
  text?: string
  song?: typeof songs[0]
  tick: Tick
  burst: number
  dropped: boolean
  reactions: { emoji: string; count: number }[]
}

function DropSendFlow() {
  const app = useApp()
  const v = useVox()
  const sourceRef = useRef<HTMLDivElement>(null)
  const landingRef = useRef<HTMLDivElement>(null)
  const [messages, setMessages] = useState<MockMessage[]>([
    { id: 'm1', text: 'Hey! Check this out 👀', tick: 'read', burst: 0, dropped: false, reactions: [] },
    { id: 'm2', text: 'Sounds amazing, send it!', tick: 'read', burst: 0, dropped: false, reactions: [] },
  ])
  const [sending, setSending] = useState(false)

  const dropSong = (songToDrop = app.current, fromOrb = false) => {
    if (sending) return
    setSending(true)
    const newId = `m-${Date.now()}`
    const useRealOrb = fromOrb && orbAnchor.el && orbAnchor.el.isConnected
    const from: HTMLElement | 'orb' = useRealOrb ? 'orb' : (sourceRef.current ?? document.body)

    // Fire the Drop-to-Send animation from the Orb down into the composer area
    launchDrop({
      from,
      to: landingRef.current ?? document.body,
      color: moodColor(app.mood),
      onLand: () => {
        setMessages((msgs) => [
          ...msgs.slice(-4),
          { id: newId, song: songToDrop, tick: 'sending', burst: 0, dropped: true, reactions: [] },
        ])
        app.haptic(14)
        setTimeout(() => updateTick(newId, 'sent'), 600)
        setTimeout(() => updateTick(newId, 'delivered'), 1400)
        setTimeout(() => updateTick(newId, 'read'), 2600)
        setSending(false)
      },
    })
  }

  useEffect(() => {
    songSink.fn = (s) => dropSong(s, true)
    return () => {
      songSink.fn = null
    }
  })

  const updateTick = (id: string, tick: Tick) =>
    setMessages((msgs) => msgs.map((m) => (m.id === id ? { ...m, tick } : m)))

  const addReaction = (id: string, emoji: string) => {
    setMessages((msgs) =>
      msgs.map((m) => {
        if (m.id !== id) return m
        const existing = m.reactions.find((r) => r.emoji === emoji)
        const reactions = existing
          ? m.reactions.map((r) => (r.emoji === emoji ? { ...r, count: r.count + 1 } : r))
          : [...m.reactions, { emoji, count: 1 }]
        return { ...m, burst: m.burst + 1, reactions }
      })
    )
    app.haptic(8)
  }

  const pullToOrb = (el: HTMLElement, s: typeof songs[0]) => {
    const to: HTMLElement | 'orb' = orbAnchor.el && orbAnchor.el.isConnected ? 'orb' : (sourceRef.current ?? document.body)
    launchDrop({
      from: el,
      to,
      color: moodColor(app.mood),
      onLand: () => {
        app.playSong(s)
        app.notify(`Pulled "${s.title}" into Vox Orb`)
      },
    })
  }

  return (
    <div>
      <FlowHeader
        title="2 — Drop to Send"
        hint="Tap 'Drop song' to squeeze a droplet into the composer. Watch ticks cycle & tap a reaction."
      />

      <div className="relative mt-3 rounded-[24px] bg-surface">
        {/* Mini Orb header bar (source of the drop so arc travels cleanly across the chat) */}
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <SongArt song={app.current} className="h-8 w-8 shrink-0" rounded="rounded-full" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">{app.current.title}</p>
              <p className="truncate text-[11px] text-muted">Ready in Vox Orb</p>
            </div>
          </div>
          <div ref={sourceRef}>
            <motion.button
              aria-label="Send current song with Drop-to-Send"
              whileTap={v.still ? undefined : { scale: 0.92 }}
              transition={v.spring('snappy')}
              onClick={() => dropSong(app.current, true)}
              disabled={sending}
              className="flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-bg disabled:opacity-50"
              style={{ background: moodColor(app.mood) }}
            >
              Drop song 💧
            </motion.button>
          </div>
        </div>

        {/* Chat scroll area */}
        <div className="flex flex-col gap-2 px-4 py-4">
          {messages.map((msg, i) => (
            <MockBubble
              key={msg.id}
              msg={msg}
              mine={msg.song != null || i === 0}
              onReact={(emoji) => addReaction(msg.id, emoji)}
              onPull={(el, s) => pullToOrb(el, s)}
            />
          ))}
        </div>

        {/* Composer / landing zone */}
        <div
          ref={landingRef}
          className="mx-4 mb-4 flex items-center gap-2 rounded-2xl bg-raised px-4 py-3"
        >
          <span className="flex-1 text-sm text-faint">Composer landing zone…</span>
          <span className="text-[11px] font-medium text-muted">Lands here</span>
        </div>
      </div>

      <p className="mt-2 text-center text-xs text-faint">
        Droplet arcs from Orb → lands in composer → blooms into card. Tap the song card to pull it back.
      </p>
    </div>
  )
}

function MockBubble({
  msg,
  mine,
  onReact,
  onPull,
}: {
  msg: MockMessage
  mine: boolean
  onReact: (emoji: string) => void
  onPull?: (el: HTMLElement, s: typeof songs[0]) => void
}) {
  const v = useVox()
  const cardRef = useRef<HTMLDivElement>(null)

  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div className="relative max-w-[80%]">
        {/* Ring bursts on reaction */}
        <div className="pointer-events-none absolute inset-0 z-10">
          <RingBurst trigger={msg.burst} color="#EC4899" count={2} radius="16px" />
        </div>

        <motion.div
          ref={cardRef}
          onClick={() => msg.song && cardRef.current && onPull?.(cardRef.current, msg.song)}
          className={`relative rounded-2xl px-3 py-2.5 ${msg.song ? 'cursor-pointer' : ''} ${mine ? 'bg-accent text-bg' : 'bg-raised text-ink'}`}
          initial={msg.dropped && !v.still ? { scale: 0.75, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={msg.dropped ? v.spring('snappy') : undefined}
        >
          {msg.song ? (
            <div className="flex items-center gap-2.5">
              <SongArt song={msg.song} className="h-10 w-10 shrink-0" rounded="rounded-xl" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{msg.song.title}</p>
                <p className="truncate text-xs opacity-70">{artistById(msg.song.artistId).name}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm">{msg.text}</p>
          )}

          {/* Tick + time */}
          <div className="mt-1 flex items-center justify-end gap-1">
            <span className="text-[10px] opacity-60">now</span>
            <Ticks tick={msg.tick} onBubble={mine} />
          </div>
        </motion.div>

        {/* Reaction strip */}
        {msg.reactions.length > 0 && (
          <div className={`mt-1 flex gap-1 ${mine ? 'justify-end' : 'justify-start'}`}>
            {msg.reactions.map((r) => (
              <span key={r.emoji} className="rounded-full bg-raised px-2 py-0.5 text-xs">
                {r.emoji} {r.count}
              </span>
            ))}
          </div>
        )}

        {/* Quick react */}
        <div className={`mt-1.5 flex gap-1 ${mine ? 'justify-end' : 'justify-start'}`}>
          {['❤️', '🔥', '😮'].map((e) => (
            <button
              key={e}
              aria-label={`React with ${e}`}
              onClick={() => onReact(e)}
              className="rounded-full bg-raised px-2 py-0.5 text-xs hover:bg-line"
            >
              {e}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   FLOW 3: Pass the Aux → Presence Drift
   ───────────────────────────────────────────────────────────── */

function PresenceFlow() {
  const app = useApp()
  const v = useVox()
  const crew = friends.slice(0, 5)
  const [pulses, setPulses] = useState<Record<string, number>>({})
  const [speaking, setSpeaking] = useState<string | null>(null)
  const [floaters, setFloaters] = useState<{ id: number; emoji: string; x: number; who: string }[]>([])
  const orbRef = useRef<HTMLDivElement>(null)
  useBeatClock(orbRef)

  const bump = (id: string) => setPulses((p) => ({ ...p, [id]: (p[id] ?? 0) + 1 }))

  const react = (emoji: string, id: string) => {
    const uid = Date.now() + Math.random()
    setFloaters((f) => [...f, { id: uid, emoji, x: Math.random() * 40 - 20, who: id }])
    setTimeout(() => setFloaters((f) => f.filter((x) => x.id !== uid)), 900)
    bump(id)
    app.haptic(8)
  }

  const speak = (id: string) => {
    bump(id)
    setSpeaking(id)
    setTimeout(() => setSpeaking((s) => (s === id ? null : s)), 1600)
  }

  return (
    <div>
      <FlowHeader
        title="3 — Presence Drift"
        hint="Orbs float and lean to the music. Tap React or Speak — their orb surges and glows."
      />

      <div ref={orbRef} className="relative mt-3 overflow-hidden rounded-[24px] bg-surface px-5 py-6">
        {/* Floating emoji reactions */}
        <AnimatePresence>
          {floaters.map((f) => (
            <motion.span
              key={f.id}
              className="pointer-events-none absolute bottom-20 left-1/2 text-2xl"
              initial={{ opacity: 1, y: 0, x: f.x }}
              animate={{ opacity: 0, y: -80 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: VM_EASE }}
            >
              {f.emoji}
            </motion.span>
          ))}
        </AnimatePresence>

        {/* Session arc label */}
        <div className="mb-4 flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-ok" />
          <p className="text-xs font-semibold text-muted">Pass the Aux · Road Trip crew · 5 online</p>
        </div>

        {/* Orbs: floating crew */}
        <div className="flex items-end justify-around">
          <PresenceOrb
            name={me.name}
            color={me.color}
            size={48}
            pulse={pulses['me'] ?? 0}
            speaking={speaking === 'me'}
            lean={0}
            seed={0}
          />
          {crew.map((f, i) => (
            <PresenceOrb
              key={f.id}
              name={f.name}
              color={f.color}
              size={42}
              pulse={pulses[f.id] ?? 0}
              speaking={speaking === f.id}
              lean={Math.PI}
              seed={i + 1}
            />
          ))}
        </div>

        {/* Names */}
        <div className="mt-2 flex items-end justify-around">
          <span className="text-center text-[10px] font-semibold text-muted w-12 truncate">{me.name.split(' ')[0]}</span>
          {crew.map((f) => (
            <span key={f.id} className="text-center text-[10px] text-faint w-12 truncate">{f.name.split(' ')[0]}</span>
          ))}
        </div>

        {/* Controls */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <div>
            <p className="mb-2 text-[11px] font-semibold text-muted">React</p>
            <div className="flex flex-wrap gap-1.5">
              {['🔥', '❤️', '😮', '👏'].map((e) => (
                <button
                  key={e}
                  aria-label={`React with ${e}`}
                  onClick={() => react(e, 'me')}
                  className="rounded-full bg-raised px-3 py-1.5 text-sm hover:bg-line"
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-[11px] font-semibold text-muted">Speak as</p>
            <div className="flex flex-col gap-1">
              {crew.slice(0, 3).map((f) => (
                <button
                  key={f.id}
                  aria-label={`Simulate ${f.name} speaking`}
                  onClick={() => speak(f.id)}
                  className="flex items-center gap-2 rounded-xl bg-raised px-3 py-1.5 text-left text-xs font-medium hover:bg-line"
                >
                  <Avatar name={f.name} color={f.color} size={18} />
                  {f.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-faint">
          {v.beatOn ? `♪ Drifting at ${app.current.bpm} BPM` : 'Play music to see beat-driven drift'}
        </p>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   FLOW 4: Calm Switch
   ───────────────────────────────────────────────────────────── */

function CalmFlow() {
  const app = useApp()
  const v = useVox()
  const previewRef = useRef<HTMLDivElement>(null)
  useBeatClock(previewRef)
  const [previewPulse, setPreviewPulse] = useState(0)

  return (
    <div>
      <FlowHeader
        title="4 — Calm Switch"
        hint="Choose how much the app moves. Changes apply to the entire interface instantly."
      />

      {/* The switch */}
      <div className="mt-3 rounded-[24px] bg-surface px-5 py-5">
        <CalmSwitch />
      </div>

      {/* Live motion preview */}
      <div
        ref={previewRef}
        className="mt-3 rounded-[24px] bg-surface px-5 py-5"
      >
        <p className="mb-4 text-[11px] font-semibold uppercase tracking-widest text-faint">Live preview</p>
        <div className="grid grid-cols-3 gap-3">
          {/* EqTyping */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-10 items-center justify-center">
              <EqTyping bpm={app.playing ? app.current.bpm : null} color="var(--vb-accent)" label="Equalizer typing" />
            </div>
            <p className="text-center text-[10px] text-faint">Typing indicator</p>
          </div>

          {/* Presence orb */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-10 items-center justify-center">
              <PresenceOrb name={me.name} color={me.color} size={36} pulse={previewPulse} seed={2} lean={-Math.PI / 2} />
            </div>
            <button
              onClick={() => setPreviewPulse((n) => n + 1)}
              className="text-center text-[10px] text-cyan underline"
            >
              Tap to react
            </button>
          </div>

          {/* BeatClock card */}
          <div className="flex flex-col items-center gap-2">
            <div className="vm-beat vm-glow flex h-10 w-10 items-center justify-center rounded-full bg-raised">
              <span
                className="h-5 w-5 rounded-full"
                style={{ background: 'var(--vm-mood-color)' }}
              />
            </div>
            <p className="text-center text-[10px] text-faint">Beat pulse</p>
          </div>
        </div>

        {/* Tokens display */}
        <div className="mt-5 grid grid-cols-2 gap-2">
          {[
            { label: 'Micro', val: `${v.dur('micro') * 1000 | 0}ms` },
            { label: 'Standard', val: `${v.dur('standard') * 1000 | 0}ms` },
            { label: 'Expressive', val: `${v.dur('expressive') * 1000 | 0}ms` },
            { label: 'Hero', val: `${v.dur('hero') * 1000 | 0}ms` },
          ].map((t) => (
            <div key={t.label} className="flex items-center justify-between rounded-xl bg-raised px-3 py-2.5">
              <span className="text-xs text-muted">{t.label}</span>
              <span className="font-mono text-xs font-semibold text-ink">{t.val}</span>
            </div>
          ))}
        </div>

        {app.motionReason && app.motionLevel !== app.calm && (
          <p className="mt-3 text-[12px] leading-snug text-warn">
            ⚠ Running at <strong>{app.motionLevel}</strong>:{' '}
            {{ os: 'Reduce Motion is on', lowPower: 'Low Power Mode is on', focus: 'Focus Flow is on' }[app.motionReason]}
          </p>
        )}
      </div>

      {/* Haptics toggle */}
      <div className="mt-3 flex items-center justify-between rounded-[20px] bg-surface px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-ink">Haptics</p>
          <p className="text-xs text-muted">Feel kick drums in Feel Mode</p>
        </div>
        <button
          aria-label={app.haptics ? 'Disable haptics' : 'Enable haptics'}
          aria-pressed={app.haptics}
          onClick={() => {
            app.setHaptics(!app.haptics)
            if (!app.haptics) navigator.vibrate?.(12)
          }}
          className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${app.haptics ? 'bg-ok' : 'bg-raised'}`}
        >
          <motion.span
            className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow"
            animate={{ left: app.haptics ? '1.375rem' : '0.125rem' }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        </button>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   Shared helpers
   ───────────────────────────────────────────────────────────── */

function FlowHeader({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="mb-1">
      <h2 className="font-display text-[18px] font-bold text-ink">{title}</h2>
      <p className="mt-0.5 text-sm leading-snug text-muted">{hint}</p>
    </div>
  )
}
