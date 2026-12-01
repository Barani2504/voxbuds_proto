import React from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import {
  Home,
  Compass,
  Library,
  MessagesSquare,
  AudioLines,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Plus,
  Settings,
  Sun,
  Moon,
  Shuffle,
  Repeat,
  Repeat1,
  ListMusic,
  Mic2,
  MonitorSpeaker,
} from 'lucide-react'

import { AppProvider, Screen, useApp, useHasApp } from '../store'
import { artistById, playlists, friends, songById, fmt } from '../data'
import { chats } from '../chatData'
import { Avatar, Cover, Logo, SongArt } from './Art'
import { EASE, Equalizer, HeartButton, Press } from './Motion'
import { SongMenu } from './SongMenu'
import { VoxOrb } from './VoxOrb'
import { ProfileSheet } from './ProfileSheet'
import { OverlayHost } from './Sheet'
import { useBeatClock } from '../motion/useVox'
import { moodVars } from '../motion/tokens'
import { DropLayer } from '../motion/DropLayer'

export type Tab = 'home' | 'explore' | 'chats' | 'library' | 'sessions'

interface ShellProps {
  tab?: Tab
  children: React.ReactNode
  /** Full-bleed screens (player, lyrics, queue): no tab bar on phones. */
  immersive?: boolean
  /** No chrome at all (onboarding). */
  bare?: boolean
  theme?: 'dark' | 'light'
  scroll?: boolean
  /** Pushed screens (a conversation, group info): no tab bar; the Orb floats above whatever sits at the bottom. */
  hideTabs?: boolean
  /** Clearance the Orb keeps above the bottom edge when tabs are hidden (e.g. a composer). */
  orbBottom?: number
  /** Extra lift for the Orb above the tab bar, when a screen has its own floating button there. */
  orbLift?: number
}

export function Shell(props: ShellProps) {
  const has = useHasApp()
  if (!has)
    return (
      <AppProvider theme={props.theme}>
        <ShellInner {...props} />
      </AppProvider>
    )
  return <ShellInner {...props} />
}

const TABS: { id: Tab; label: string; icon: typeof Home; screen: Screen }[] = [
  { id: 'home', label: 'Home', icon: Home, screen: 'home' },
  { id: 'explore', label: 'Explore', icon: Compass, screen: 'explore' },
  { id: 'chats', label: 'Chats', icon: MessagesSquare, screen: 'chats' },
  { id: 'library', label: 'Library', icon: Library, screen: 'library' },
  { id: 'sessions', label: 'Sessions', icon: AudioLines, screen: 'sessions' },
]

function ShellInner({ tab, children, immersive, bare, scroll = true, hideTabs, orbBottom = 84, orbLift = 0 }: ShellProps) {
  const app = useApp()
  const showTabs = !bare && !immersive && !hideTabs
  const [host, setHost] = React.useState<HTMLDivElement | null>(null)
  const root = React.useRef<HTMLDivElement>(null)
  useBeatClock(root)
  const still = app.motionLevel === 'still'
  return (
    <MotionConfig reducedMotion={still ? 'always' : 'never'}>
    <OverlayHost.Provider value={host}>
    <div
      ref={root}
      data-motion={app.motionLevel}
      style={moodVars(app.mood) as React.CSSProperties}
      className={`vb-root ${app.theme === 'light' ? 'light' : ''} ${still ? 'vm-still' : ''} relative flex h-dvh w-full overflow-hidden bg-bg font-sans text-ink`}
    >
      {!bare && <Sidebar tab={tab} />}
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: EASE }}
          className={`no-scrollbar relative min-h-0 flex-1 ${scroll ? 'overflow-y-auto overflow-x-hidden' : 'overflow-hidden'} ${
            bare || hideTabs ? '' : immersive ? 'lg:pb-24' : 'pb-28 lg:pb-28'
          }`}
        >
          {children}
        </motion.main>
        {showTabs && (
          <div className="absolute inset-x-0 bottom-0 z-30 lg:hidden">
            <TabBar tab={tab} />
          </div>
        )}
        {!bare && !immersive && <VoxOrb bottom={showTabs ? 76 + orbLift : orbBottom} />}
        {!bare && <DesktopPlayer />}
      </div>
      {!bare && <RightPanel />}
      <div ref={setHost} className="pointer-events-none absolute inset-0 z-[60] [&>*]:pointer-events-auto" />
      <SongMenu />
      <ProfileSheet />
      <Toast />
      <FlyToLibrary />
      <DropLayer root={root} />
    </div>
    </OverlayHost.Provider>
    </MotionConfig>
  )
}

function Sidebar({ tab }: { tab?: Tab }) {
  const app = useApp()
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-surface/60 px-4 py-6 lg:flex">
      <Logo size={30} className="px-2" />
      <nav className="mt-8 flex flex-col gap-1">
        {TABS.map((t) => {
          const active = t.id === tab
          return (
            <button
              key={t.id}
              onClick={() => app.go(t.screen)}
              className={`flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors duration-150 ${
                active ? 'bg-glass text-ink' : 'text-muted hover:text-ink'
              }`}
            >
              <t.icon size={20} className={active ? 'text-accent' : ''} />
              <span className="flex-1 text-left">{t.label}</span>
              {t.id === 'chats' && app.unreadChats > 0 && <UnreadBadge n={app.unreadChats} />}
            </button>
          )
        })}
      </nav>
      <div className="mt-8 flex items-center justify-between px-3">
        <p className="text-xs font-semibold text-faint">Your playlists</p>
        <button aria-label="Create playlist" onClick={() => app.go('createPlaylist')} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-glass hover:text-ink">
          <Plus size={18} />
        </button>
      </div>
      <div className="no-scrollbar mt-2 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
        {playlists.map((p) => (
          <button
            key={p.id}
            onClick={() => app.go('playlist', { playlistId: p.id })}
            className="flex items-center gap-3 rounded-xl px-2 py-1.5 text-left transition-colors duration-150 hover:bg-glass"
          >
            <Cover palette={p.palette} shape={p.shape} className="h-9 w-9" rounded="rounded-lg" />
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{p.title}</p>
              <p className="truncate text-xs text-faint">{p.collaborators.length ? `Collab · ${p.collaborators.length + 1}` : 'Playlist'}</p>
            </div>
          </button>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-1 border-t border-line pt-4">
        <button onClick={() => app.go('settings')} className="flex h-11 flex-1 items-center gap-3 rounded-xl px-3 text-sm text-muted hover:text-ink">
          <Settings size={18} /> Settings
        </button>
        <button aria-label="Toggle theme" onClick={app.toggleTheme} className="flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-glass hover:text-ink">
          {app.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </aside>
  )
}

function TabBar({ tab }: { tab?: Tab }) {
  const app = useApp()
  return (
    <nav className="glass flex h-16 items-stretch justify-around border-x-0 border-b-0 px-1 pb-1" style={{ background: 'color-mix(in srgb, var(--vb-bg) 82%, transparent)' }}>
      {TABS.map((t) => {
        const active = t.id === tab
        return (
          <Press key={t.id} onClick={() => app.go(t.screen)} className="relative flex min-w-[56px] flex-1 flex-col items-center justify-center gap-1" label={t.label}>
            {active && <motion.span layoutId="tab-dot" className="absolute top-0 h-0.5 w-8 rounded-full" style={{ background: 'var(--vm-mood-color)' }} transition={{ duration: 0.22, ease: EASE }} />}
            <span className="relative">
              <t.icon size={22} className={active ? 'text-ink' : 'text-faint'} strokeWidth={active ? 2.4 : 2} />
              {t.id === 'chats' && app.unreadChats > 0 && <UnreadBadge n={app.unreadChats} className="absolute -right-3 -top-1.5" />}
            </span>
            <span className={`text-[11px] font-medium ${active ? 'text-ink' : 'text-faint'}`}>{t.label}</span>
          </Press>
        )
      })}
    </nav>
  )
}

export function UnreadBadge({ n, className = '' }: { n: number; className?: string }) {
  return (
    <span className={`flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-magenta px-1 text-[10px] font-bold tabular-nums text-white ring-2 ring-bg ${className}`}>
      {n > 99 ? '99+' : n}
    </span>
  )
}

function DesktopPlayer() {
  const app = useApp()
  const s = app.current
  return (
    <div className="glass absolute inset-x-3 bottom-3 z-30 hidden h-20 items-center gap-4 rounded-[24px] px-3 lg:flex" style={{ background: 'color-mix(in srgb, var(--vb-surface) 85%, transparent)' }}>
      <button onClick={() => app.go('nowPlaying')} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <SongArt song={s} className="h-14 w-14" rounded="rounded-xl" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{s.title}</p>
          <p className="truncate text-xs text-muted">{artistById(s.artistId).name}</p>
        </div>
      </button>
      <div className="flex w-[40%] max-w-md flex-col items-center gap-1">
        <div className="flex items-center gap-2">
          <IconToggle active={app.shuffle !== 'off'} label="Shuffle" onClick={app.cycleShuffle}>
            <Shuffle size={18} />
          </IconToggle>
          <Press label="Previous" onClick={app.prev} className="flex h-10 w-10 items-center justify-center text-ink">
            <SkipBack size={20} className="fill-current" />
          </Press>
          <Press label={app.playing ? 'Pause' : 'Play'} onClick={app.toggle} className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-bg">
            {app.playing ? <Pause size={20} className="fill-current" /> : <Play size={20} className="ml-0.5 fill-current" />}
          </Press>
          <Press label="Next" onClick={app.next} className="flex h-10 w-10 items-center justify-center text-ink">
            <SkipForward size={20} className="fill-current" />
          </Press>
          <IconToggle active={app.repeat !== 'off'} label="Repeat" onClick={app.cycleRepeat}>
            {app.repeat === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
          </IconToggle>
        </div>
        <div className="flex w-full items-center gap-2 text-[11px] tabular-nums text-faint">
          <span>{fmt(app.progress * s.duration)}</span>
          <div
            className="h-1 flex-1 cursor-pointer rounded-full bg-line"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              app.seek((e.clientX - r.left) / r.width)
            }}
          >
            <div className="h-full rounded-full vb-grad" style={{ width: `${app.progress * 100}%` }} />
          </div>
          <span>{fmt(s.duration)}</span>
        </div>
      </div>
      <div className="flex flex-1 items-center justify-end gap-1 text-muted">
        <span className="mr-1 rounded-md border border-cyan/40 px-1.5 py-0.5 text-[10px] font-semibold text-cyan">{s.quality.toUpperCase()}</span>
        <IconToggle label="Lyrics" onClick={() => app.go('lyrics')}>
          <Mic2 size={18} />
        </IconToggle>
        <IconToggle label="Queue" onClick={() => app.go('queue')}>
          <ListMusic size={18} />
        </IconToggle>
        <IconToggle label="Devices" onClick={() => app.notify('Playing on this computer')}>
          <MonitorSpeaker size={18} />
        </IconToggle>
      </div>
    </div>
  )
}

function IconToggle({ children, active, label, onClick }: { children: React.ReactNode; active?: boolean; label: string; onClick?: () => void }) {
  return (
    <Press label={label} onClick={onClick} className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-150 ${active ? 'text-accent' : 'text-muted hover:text-ink'}`}>
      {children}
      {active && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-accent" />}
    </Press>
  )
}

function RightPanel() {
  const app = useApp()
  const s = app.current
  const upNext = [...app.userQueue, ...app.contextQueue].slice(0, 5)
  return (
    <aside className="no-scrollbar hidden w-80 shrink-0 flex-col gap-6 overflow-y-auto border-l border-line bg-surface/60 px-5 pb-28 pt-6 xl:flex">
      <div>
        <p className="mb-3 text-sm font-semibold text-muted">Now playing</p>
        <button onClick={() => app.go('nowPlaying')} className="block w-full">
          <SongArt song={s} className="aspect-square w-full" rounded="rounded-[24px]" />
        </button>
        <div className="mt-4 flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lg font-bold">{s.title}</p>
            <button onClick={() => app.go('artist', { artistId: s.artistId })} className="truncate text-sm text-muted hover:text-ink">
              {artistById(s.artistId).name}
            </button>
          </div>
          <HeartButton liked={app.liked.has(s.id)} onToggle={() => app.toggleLike(s.id)} />
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-muted">
          <div className="flex -space-x-2">
            {friends.slice(0, 3).map((f) => (
              <Avatar key={f.id} name={f.name} color={f.color} size={24} ring />
            ))}
          </div>
          Listening with Maya, Leo and Priya
        </div>
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold text-muted">Next in queue</p>
          <button onClick={() => app.go('queue')} className="py-1 text-xs font-medium text-muted hover:text-ink">
            Open queue
          </button>
        </div>
        {upNext.map((q, i) => (
          <button key={q.id + i} onClick={() => app.playSong(q)} className="flex w-full items-center gap-3 rounded-xl px-1 py-1.5 text-left hover:bg-glass">
            <SongArt song={q} className="h-10 w-10" rounded="rounded-lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{q.title}</p>
              <p className="truncate text-xs text-faint">{artistById(q.artistId).name}</p>
            </div>
            {i < app.userQueue.length && <span className="text-[10px] font-semibold text-cyan">QUEUED</span>}
          </button>
        ))}
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold text-muted">Buds are listening</p>
        {friends
          .filter((f) => f.online && f.listening)
          .slice(0, 4)
          .map((f) => {
            const song = songById(f.listening!)
            return (
              <button key={f.id} onClick={() => app.go('chat', { chatId: chats.find((c) => c.friendId === f.id)?.id ?? 'c1' })} className="flex w-full items-center gap-3 rounded-xl px-1 py-1.5 text-left hover:bg-glass">
                <Avatar name={f.name} color={f.color} size={36} online />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{f.name}</p>
                  <p className="truncate text-xs text-faint">
                    {song.title} · {artistById(song.artistId).name}
                  </p>
                </div>
                <Equalizer bars={3} />
              </button>
            )
          })}
      </div>
    </aside>
  )
}

function Toast() {
  const app = useApp()
  return (
    <div className="pointer-events-none absolute inset-x-0 top-4 z-[70] flex justify-center px-4">
      <AnimatePresence>
        {app.toast && (
          <motion.div
            key={app.toast}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="glass max-w-sm rounded-full px-4 py-2.5 text-sm font-medium text-ink shadow-lg"
            style={{ background: 'color-mix(in srgb, var(--vb-raised) 90%, transparent)' }}
          >
            {app.toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** A tiny cover that arcs down into the Library tab after "Add to playlist". */
function FlyToLibrary() {
  const app = useApp()
  return (
    <AnimatePresence>
      {app.flyKey > 0 && (
        <motion.div
          key={app.flyKey}
          className="pointer-events-none fixed left-1/2 top-1/2 z-[80] -ml-8 -mt-8 lg:left-24"
          initial={{ opacity: 1, scale: 1, x: 0, y: 0 }}
          animate={{ opacity: [1, 1, 0], scale: [1, 0.7, 0.25], x: [0, 0, 0], y: [0, -60, 380] }}
          transition={{ duration: 0.3, ease: EASE, times: [0, 0.35, 1] }}
        >
          <SongArt song={app.current} className="h-16 w-16 shadow-2xl" rounded="rounded-xl" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

