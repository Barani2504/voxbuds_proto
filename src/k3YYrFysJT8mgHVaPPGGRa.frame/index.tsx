import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useMotionTemplate, useTransform, useVelocity } from 'framer-motion'
import { Bell, Search, Play, Pause, ChevronDown, Sparkles, Radio, Maximize2 } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar, Cover, SongArt } from '../shared/components/Art'
import { EASE, Press, stagger } from '../shared/components/Motion'
import { SectionTitle } from '../shared/components/Ui'
import { MoodCompass, SessionArc, ARC_PRESETS, moodName } from '../shared/components/MoodCompass'
import { artistById, albums, dailyMixes, friendById, me, playlists, playlistById, songById, fmt } from '../shared/data'
import { fromChats, sessions } from '../shared/chatData'
import { PrismGlass } from '../shared/motion/PrismGlass'
import { useVox } from '../shared/motion/useVox'

const OPEN_Y = 380
const THRESHOLD = 96

type Props = Partial<typeof args>

export default function Home(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="home">
      <HomeBody {...p} />
    </Shell>
  )
}

function HomeBody({ state, timeOfDay, compass }: typeof args) {
  const app = useApp()
  const v = useVox()
  const [open, setOpen] = useState(compass === 'open')
  useEffect(() => setOpen(compass === 'open'), [compass])

  /* Pull-to-steer: the page is a rubber sheet. Pull it and its top edge bows toward the compass behind it;
     let go past the threshold and it springs open, short of it and it snaps back with a little wobble. */
  const y = useMotionValue(open ? OPEN_Y : 0)
  const vel = useVelocity(y)
  const [dragging, setDragging] = useState(false)
  const [armed, setArmed] = useState(false)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      y.set(open ? OPEN_Y : 0)
      return
    }
    animate(y, open ? OPEN_Y : 0, v.still ? { duration: 0.2 } : open ? v.spring('soft') : v.spring('snappy'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  const reveal = useTransform(y, [0, 150], [0, 1])
  const compassScale = useTransform(y, [0, OPEN_Y], [0.84, 1])
  const compassY = useTransform(y, [0, OPEN_Y], [-40, 0])
  // Bow of the sheet's top edge: stretch while held, velocity while it settles. Off in Gentle and Still.
  const bow = useTransform([y, vel], ([yy, vv]: number[]) =>
    !v.full ? 0 : dragging ? Math.min(30, (open ? Math.max(0, yy - OPEN_Y) : yy) * 0.12) : Math.max(-18, Math.min(18, vv * 0.018))
  )
  const edgePath = useMotionTemplate`M0 32 Q 50 ${useTransform(bow, (b) => 32 - b * 1.6)} 100 32 L100 40 L0 40 Z`
  const morph = v.tempo < 0.95 ? 'snappier' : v.tempo > 1.05 ? 'slower' : 'steady'
  const [arc, setArc] = useState<keyof typeof ARC_PRESETS>('Party')
  const [why, setWhy] = useState<string | null>(null)
  const loading = state === 'loading'
  const greeting = { morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening', night: 'Up late' }[timeOfDay as 'morning']
  const s = app.current

  return (
    <div className="relative mx-auto max-w-[1100px]">
      {/* Full Mood Compass, revealed behind the page by pulling down */}
      <motion.div
        className="absolute inset-x-0 top-0 flex h-[380px] flex-col items-center justify-center gap-5 px-5"
        style={v.still ? { opacity: reveal } : { opacity: reveal, scale: compassScale, y: compassY }}
        aria-hidden={!open}
      >
        <MoodCompass value={app.mood} onChange={app.setMood} size={208} />
        <div className="mt-2 text-center">
          <p className="font-display text-2xl font-bold text-ink">{open || !dragging ? moodName(app.mood) : armed ? 'Release to steer' : 'Keep pulling'}</p>
          <p className="text-sm text-muted">
            Corners {app.mood.x > 0.6 ? 'crisp' : app.mood.x < 0.4 ? 'soft' : 'balanced'} · motion {morph} · Up Next re-sorts
          </p>
        </div>
      </motion.div>

      <motion.div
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
            animate(y, OPEN_Y, v.still ? { duration: 0.2 } : v.spring('soft'))
          } else animate(y, 0, v.still ? { duration: 0.2 } : { type: 'spring', stiffness: 420, damping: 18 })
        }}
        style={{ y, boxShadow: open ? '0 -20px 40px -20px rgba(0,0,0,.6)' : 'none' }}
        className="relative z-10 min-h-full rounded-t-[calc(28px*var(--vm-r))] bg-bg pb-6 pt-4 lg:pt-8"
      >
        {/* The rubber edge */}
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -top-8 h-10 w-full" aria-hidden>
          <motion.path d={edgePath} fill="var(--vb-bg)" />
        </svg>
        {open && (
          <button onClick={() => setOpen(false)} className="mx-auto -mt-1 mb-2 flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-muted">
            <ChevronDown size={14} className="rotate-180" /> Done
          </button>
        )}

        {/* a. Top bar */}
        <header className="flex items-center gap-1 px-5 lg:px-8">
          <p className="min-w-0 flex-1 truncate text-sm text-muted">
            {greeting}, <span className="font-medium text-ink">{me.name.split(' ')[0]}</span>
          </p>
          <button aria-label="Search" onClick={() => app.go('search')} className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
            <Search size={21} />
          </button>
          <button aria-label="Notifications" onClick={() => app.go('contacts', { panel: 'requests' })} className="relative flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
            <Bell size={21} />
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-magenta ring-2 ring-bg" />
          </button>
          <button aria-label="Profile and settings" onClick={() => app.setProfileOpen(true)} className="ml-1">
            <Avatar name={me.name} color={me.color} size={36} />
          </button>
        </header>

        {/* b. Now Layer: the one thing Home is for */}
        <section className="mt-4 px-5 lg:px-8">
          <PrismGlass className="vm-card vm-glow overflow-hidden">
            <button onClick={() => app.go('nowPlaying')} className="flex w-full items-center gap-4 p-4 text-left">
              <span className="vm-beat shrink-0">
                <SongArt song={s} className="h-20 w-20 sm:h-24 sm:w-24" rounded="rounded-2xl" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-cyan">{app.playing ? 'Playing now' : 'Pick up where you left off'}</p>
                <p className="truncate font-display text-xl font-bold text-ink sm:text-2xl">{s.title}</p>
                <p className="truncate text-sm text-muted">
                  {artistById(s.artistId).name} · {app.contextName}
                </p>
                <div className="mt-2.5 flex items-center gap-2 text-[11px] tabular-nums text-faint">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full vb-grad" style={{ width: `${app.progress * 100}%` }} />
                  </div>
                  {fmt(app.progress * s.duration)} / {fmt(s.duration)}
                </div>
              </div>
              <Press
                label={app.playing ? 'Pause' : 'Resume'}
                onClick={(e) => {
                  e.stopPropagation()
                  app.toggle()
                }}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink text-bg"
              >
                {app.playing ? <Pause size={22} className="fill-current" /> : <Play size={22} className="ml-0.5 fill-current" />}
              </Press>
            </button>
            <div className="grid grid-cols-[auto_1fr] items-center gap-4 border-t border-line p-4">
              <div className="flex items-center gap-3">
                <MoodCompass value={app.mood} onChange={app.setMood} size={72} compact />
                <div className="min-w-0">
                  <p className="text-[11px] text-faint">Mood</p>
                  <p className="font-display text-base font-bold text-ink">{moodName(app.mood)}</p>
                  <button onClick={() => setOpen(true)} className="mt-0.5 flex items-center gap-1 text-xs font-medium text-accent">
                    <Maximize2 size={12} /> Expand
                  </button>
                </div>
              </div>
              <div className="min-w-0">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <p className="text-[11px] text-faint">Next 60 min</p>
                  <div className="no-scrollbar flex gap-1 overflow-x-auto">
                    {(Object.keys(ARC_PRESETS) as (keyof typeof ARC_PRESETS)[]).map((k) => (
                      <button key={k} onClick={() => setArc(k)} className={`h-6 shrink-0 rounded-full px-2 text-[11px] font-medium transition-colors duration-150 ${arc === k ? 'bg-ink text-bg' : 'text-muted'}`}>
                        {k}
                      </button>
                    ))}
                  </div>
                </div>
                <SessionArc points={ARC_PRESETS[arc]} at={app.progress * 0.12 + 0.04} height={48} />
              </div>
            </div>
          </PrismGlass>
          {!open && <p className="mt-2 text-center text-[11px] text-faint">Pull down for the full Mood Compass</p>}
        </section>

        {/* c. From your chats: the bridge between chat and music */}
        <section className="mt-8">
          <SectionTitle title="From your chats" sub="Sent by Buds, not played yet" onAction={() => app.go('chats')} />
          <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto px-5 pb-1 lg:px-8">
            {fromChats.map((f, i) => {
              const sender = friendById(f.from)
              const song = f.songId ? songById(f.songId) : null
              const pl = f.playlistId ? playlistById(f.playlistId) : null
              const ids = song ? [song.id] : pl!.songIds
              return (
                <motion.div key={f.chatId + i} {...stagger(i)} className="glass flex w-[260px] shrink-0 snap-start flex-col rounded-[22px] p-3">
                  <button onClick={() => app.go('chat', { chatId: f.chatId })} className="flex items-start gap-2.5 text-left">
                    <Avatar name={sender.name} color={sender.color} size={28} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-ink">{sender.name.split(' ')[0]} <span className="font-normal text-faint">· {f.time}</span></span>
                      <span className="line-clamp-2 text-[13px] leading-snug text-muted">“{f.note}”</span>
                    </span>
                  </button>
                  <div className="mt-auto flex items-center gap-3 pt-3">
                    {song ? <SongArt song={song} className="h-12 w-12" rounded="rounded-xl" /> : <Cover palette={pl!.palette} shape={pl!.shape} className="h-12 w-12" rounded="rounded-xl" />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{song ? song.title : pl!.title}</p>
                      <p className="truncate text-xs text-muted">{song ? artistById(song.artistId).name : `Playlist · ${pl!.songIds.length} songs`}</p>
                    </div>
                    <Press label="Play" onClick={() => app.playSong(songById(ids[0]), ids, song ? `From ${sender.name.split(' ')[0]}` : pl!.title)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full vb-grad text-white">
                      <Play size={16} className="ml-0.5 fill-white" />
                    </Press>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </section>

        {/* d. Jump back in */}
        <section className="mt-8">
          <SectionTitle title="Jump back in" sub="Your last six" onAction={() => app.go('library')} />
          <div className="grid grid-cols-2 gap-2 px-5 md:grid-cols-3 lg:px-8">
            {playlists.slice(0, 6).map((pl, i) => (
              <motion.button key={pl.id} {...stagger(i)} onClick={() => app.go('playlist', { playlistId: pl.id })} className="glass flex h-14 items-center gap-3 overflow-hidden rounded-2xl pr-2 text-left">
                {loading ? <span className="shimmer h-14 w-14 shrink-0" /> : <Cover palette={pl.palette} shape={pl.shape} className="h-14 w-14" rounded="rounded-none" />}
                <span className="line-clamp-2 min-w-0 flex-1 text-[13px] font-semibold leading-tight text-ink">{pl.title}</span>
              </motion.button>
            ))}
          </div>
        </section>

        {/* e. Made for you */}
        <section className="mt-8">
          <SectionTitle title="Made for you" sub="Three mixes, tuned to your Mood Compass" />
          <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-1 lg:px-8">
            {dailyMixes.slice(0, 3).map((m, i) => (
              <div key={m.id} className="w-[78%] max-w-[320px] shrink-0 snap-start">
                {loading ? (
                  <div className="shimmer aspect-[4/3] w-full rounded-[26px]" />
                ) : (
                  <Cover palette={m.palette} shape={i + 1} className="aspect-[4/3] w-full" rounded="rounded-[26px]">
                    <span className="absolute left-4 top-4 font-display text-2xl font-bold leading-none text-white drop-shadow">{m.title}</span>
                    <button
                      onClick={() => setWhy(why === m.id ? null : m.id)}
                      className="absolute bottom-4 left-4 flex h-8 items-center gap-1.5 rounded-full bg-black/45 px-3 text-xs font-semibold text-white backdrop-blur"
                    >
                      <Sparkles size={13} /> Why this?
                    </button>
                    <Press label={`Play ${m.title}`} onClick={() => app.playSong(songById(m.songIds[0]), m.songIds, m.title)} className="absolute bottom-3 right-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0B0B12] shadow-lg">
                      <Play size={20} className="ml-0.5 fill-current" />
                    </Press>
                  </Cover>
                )}
                <AnimatePresence initial={false}>
                  {why === m.id && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: EASE }}
                      className="overflow-hidden text-[13px] leading-snug text-muted"
                    >
                      <span className="block pt-2">{WHY[i]}</span>
                    </motion.p>
                  )}
                </AnimatePresence>
                <p className="mt-2 line-clamp-1 text-sm text-muted">{m.blurb}</p>
              </div>
            ))}
          </div>
        </section>

        {/* f. Live now */}
        <section className="mt-8">
          <SectionTitle title="Live now" sub="Buds in a session you can join" onAction={() => app.go('sessions')} />
          <div className="flex flex-col gap-1 px-3 lg:px-6">
            {sessions.live.map((l) => {
              const host = friendById(l.host)
              const song = songById(l.songId)
              return (
                <div key={l.id} className="flex items-center gap-3 rounded-2xl px-2 py-2">
                  <div className="relative">
                    {/* Live: a steady ring in the host's colour that brightens on their song's beat (Full only) */}
                    <motion.span
                      aria-hidden
                      className="absolute -inset-1 rounded-full border-2"
                      style={{ borderColor: host.color }}
                      animate={v.beatOn ? { opacity: [0.9, 0.45, 0.9] } : { opacity: 0.8 }}
                      transition={v.beatOn ? { duration: (60 / song.bpm) * 2, repeat: Infinity, ease: 'easeOut' } : { duration: 0.2 }}
                    />
                    <Avatar name={host.name} color={host.color} size={44} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-ink">{l.title}</p>
                    <p className="truncate text-xs text-muted">
                      {host.name.split(' ')[0]} · {l.mode} · {song.title}
                    </p>
                  </div>
                  <div className="hidden -space-x-2 sm:flex">
                    {l.listeners.slice(1, 4).map((id) => {
                      const f = friendById(id)
                      return <Avatar key={id} name={f.name} color={f.color} size={26} ring />
                    })}
                  </div>
                  <Press onClick={() => (app.playSong(song), app.go('room'))} className="h-9 shrink-0 rounded-full bg-ink px-4 text-sm font-semibold text-bg">
                    Join
                  </Press>
                </div>
              )
            })}
          </div>
        </section>

        {/* g. Sonic Map teaser, then new releases */}
        <section className="mt-8 px-5 lg:px-8">
          <button onClick={() => app.go('sonicMap')} className="relative block h-36 w-full overflow-hidden rounded-[26px] border border-line bg-surface text-left">
            <Constellation />
            <span className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
              <span>
                <span className="block font-display text-xl font-bold text-ink">Sonic Map</span>
                <span className="block text-[13px] text-muted">Your library as a sky, clustered by sound</span>
              </span>
              <span className="flex h-10 shrink-0 items-center rounded-full bg-ink px-4 text-sm font-semibold text-bg">Open</span>
            </span>
          </button>
        </section>

        <section className="mt-8">
          <SectionTitle title="New releases" sub="From artists you follow" onAction={() => app.go('explore')} />
          <div className="no-scrollbar flex gap-4 overflow-x-auto px-5 pb-1 lg:px-8">
            {albums
              .filter((a) => a.year === 2025)
              .map((al, i) => (
                <motion.button key={al.id} {...stagger(i)} onClick={() => app.go('artist', { artistId: al.artistId })} className="w-36 shrink-0 text-left">
                  <Cover palette={al.palette} shape={al.shape} className="aspect-square w-full" rounded="rounded-[20px]">
                    <span className="absolute left-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">Human-made</span>
                  </Cover>
                  <p className="mt-2 truncate text-sm font-medium text-ink">{al.title}</p>
                  <p className="truncate text-xs text-muted">
                    {al.type} · {artistById(al.artistId).name}
                  </p>
                </motion.button>
              ))}
          </div>
        </section>

        <p className="mt-8 flex items-center justify-center gap-2 px-5 text-center text-xs text-faint">
          <Radio size={13} /> Mixes follow your Mood Compass: {moodName(app.mood).toLowerCase()} right now.
        </p>
      </motion.div>
    </div>
  )
}

/** A static slice of the Sonic Map for the teaser card. */
function Constellation() {
  const stars = Array.from({ length: 38 }, (_, i) => ({
    x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
    y: (Math.sin(i * 78.233) * 12345.678) % 1,
    c: ['#A78BFA', '#EC4899', '#22D3EE', '#F472B6'][i % 4],
    r: 0.6 + (i % 4) * 0.35,
  }))
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
      {stars.slice(0, 14).map((s, i) => {
        const n = stars[i + 1]
        return <line key={'l' + i} x1={Math.abs(s.x) * 100} y1={Math.abs(s.y) * 26} x2={Math.abs(n.x) * 100} y2={Math.abs(n.y) * 26} stroke={s.c} strokeOpacity="0.25" strokeWidth="0.2" />
      })}
      {stars.map((s, i) => (
        <circle key={i} cx={Math.abs(s.x) * 100} cy={Math.abs(s.y) * 26} r={s.r} fill={s.c} opacity="0.85" />
      ))}
    </svg>
  )
}

const WHY = [
  'Similar tempo to Midnight Frequencies, which you looped 6 times this week. 3 of your Buds play Neon Saints.',
  'You save R&B after 10 PM most nights. Rhea Monroe is a 92% match with your Taste Garden.',
  'Fresh picks: none of these are in your library yet, and they sit near your Mood Compass right now.',
]

export const args = {
  state: 'default',
  timeOfDay: 'evening',
  compass: 'closed',
}

export const argTypes = {
  state: { control: 'radio', options: ['default', 'loading'] },
  timeOfDay: { control: 'select', options: ['morning', 'afternoon', 'evening', 'night'] },
  compass: { control: 'radio', options: ['closed', 'open'] },
}
