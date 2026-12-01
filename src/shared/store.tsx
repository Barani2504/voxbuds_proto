import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { LayoutGroup } from 'framer-motion'

import { Song, songById, playlistById, songs, smartShuffle } from './data'
import { chats } from './chatData'
import { CalmLevel, stricter } from './motion/tokens'

export type Screen =
  | 'onboarding'
  | 'home'
  | 'search'
  | 'explore'
  | 'sonicMap'
  | 'chats'
  | 'chat'
  | 'groupInfo'
  | 'community'
  | 'status'
  | 'contacts'
  | 'chatMedia'
  | 'sessions'
  | 'library'
  | 'playlist'
  | 'createPlaylist'
  | 'sharePlaylist'
  | 'nowPlaying'
  | 'lyrics'
  | 'queue'
  | 'artist'
  | 'addFriend'
  | 'friend'
  | 'room'
  | 'profile'
  | 'settings'
  | 'downloads'
  | 'podcasts'
  | 'states'
  | 'vmDemo'

export type Params = {
  playlistId?: string
  artistId?: string
  friendId?: string
  chatId?: string
  communityId?: string
  /** Which panel of a multi-panel screen to open on (e.g. contacts: requests | blocked). */
  panel?: string
}
export type Mood = { x: number; y: number }
export type ShuffleMode = 'off' | 'on' | 'smart'
export type RepeatMode = 'off' | 'all' | 'one'

export interface AppState {
  screen: Screen
  params: Params
  go: (s: Screen, p?: Params) => void
  back: () => void
  theme: 'dark' | 'light'
  toggleTheme: () => void

  current: Song
  playing: boolean
  progress: number
  toggle: () => void
  seek: (p: number) => void
  next: () => void
  prev: () => void
  playSong: (song: Song, contextIds?: string[], contextName?: string) => void

  userQueue: Song[]
  contextQueue: Song[]
  contextName: string
  autoplayQueue: Song[]
  autoplay: boolean
  setAutoplay: (v: boolean) => void
  addToQueue: (s: Song) => void
  playNext: (s: Song) => void
  removeFromQueue: (id: string) => void
  setUserQueue: (q: Song[]) => void
  clearQueue: () => void

  liked: Set<string>
  toggleLike: (id: string) => void
  shuffle: ShuffleMode
  cycleShuffle: () => void
  repeat: RepeatMode
  cycleRepeat: () => void

  menuSong: Song | null
  openMenu: (s: Song) => void
  closeMenu: () => void
  toast: string | null
  notify: (msg: string) => void
  flyKey: number
  fly: () => void

  /** Avatar sheet: profile, Taste Garden, Vox Journal, privacy, settings. */
  profileOpen: boolean
  setProfileOpen: (v: boolean) => void
  /** Chats the user has opened this session (clears their unread badge). */
  readChats: Set<string>
  markRead: (id: string) => void
  /** Number of chats with unread messages, for the tab badge. */
  unreadChats: number
  drafts: Record<string, string>
  setDraft: (chatId: string, text: string) => void
  /** Mood Compass puck: x = calm→energetic, y = dark→bright, both 0..1. */
  mood: Mood
  setMood: (m: Mood) => void

  /* ── Vox Motion ── */
  /** What the user picked on the Calm Switch. */
  calm: CalmLevel
  setCalm: (c: CalmLevel) => void
  /** What actually runs: the Calm Switch, made stricter by OS reduce-motion, Low Power or Focus Flow. */
  motionLevel: CalmLevel
  /** Why motionLevel is stricter than `calm`, if it is. */
  motionReason: 'os' | 'lowPower' | 'focus' | null
  haptics: boolean
  setHaptics: (v: boolean) => void
  lowPower: boolean
  setLowPower: (v: boolean) => void
  focusFlow: boolean
  setFocusFlow: (v: boolean) => void
  /** True while a waveform is being scrubbed: the BeatClock slows and the UI eases back. */
  scrubbing: boolean
  setScrubbing: (v: boolean) => void
  /** Haptic pulse with the Vibration API, when haptics are on and the device has it. */
  haptic: (pattern: number | number[]) => void
}

const Ctx = createContext<AppState | null>(null)

export function useApp(): AppState {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider> (render your screen inside <Shell>)')
  return ctx
}
export function useHasApp() {
  return useContext(Ctx) !== null
}

const DEFAULT_CONTEXT = playlistById('p1')

export function AppProvider({
  children,
  initialScreen = 'home',
  theme: themeProp = 'dark',
  playing: playingProp = true,
  calm: calmProp = 'full',
}: {
  children: React.ReactNode
  initialScreen?: Screen
  theme?: 'dark' | 'light'
  playing?: boolean
  calm?: CalmLevel
}) {
  const [history, setHistory] = useState<{ screen: Screen; params: Params }[]>([{ screen: initialScreen, params: {} }])
  const top = history[history.length - 1]
  const [theme, setTheme] = useState<'dark' | 'light'>(themeProp)
  useEffect(() => setTheme(themeProp), [themeProp])

  const [current, setCurrent] = useState<Song>(songById('s1'))
  const [playing, setPlaying] = useState(playingProp)
  useEffect(() => setPlaying(playingProp), [playingProp])
  const [progress, setProgress] = useState(0.34)
  const [userQueue, setUserQueue] = useState<Song[]>([songById('s10'), songById('s13')])
  const [contextQueue, setContextQueue] = useState<Song[]>(
    DEFAULT_CONTEXT.songIds.slice(1).map(songById)
  )
  const [contextName, setContextName] = useState(DEFAULT_CONTEXT.title)
  const [autoplay, setAutoplay] = useState(true)
  const [liked, setLiked] = useState<Set<string>>(new Set(['s1', 's4', 's10', 's16', 's25', 's29', 's18']))
  const [shuffle, setShuffle] = useState<ShuffleMode>('off')
  const [repeat, setRepeat] = useState<RepeatMode>('off')
  const [menuSong, setMenuSong] = useState<Song | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [flyKey, setFlyKey] = useState(0)
  const [profileOpen, setProfileOpen] = useState(false)
  const [readChats, setReadChats] = useState<Set<string>>(new Set())
  const [drafts, setDrafts] = useState<Record<string, string>>({ c4: 'wait which album was it again' })
  const [mood, setMood] = useState<Mood>({ x: 0.62, y: 0.38 })
  const [calm, setCalm] = useState<CalmLevel>(calmProp)
  useEffect(() => setCalm(calmProp), [calmProp])
  const [haptics, setHaptics] = useState(true)
  const [lowPower, setLowPower] = useState(false)
  const [focusFlow, setFocusFlow] = useState(false)
  const [scrubbing, setScrubbing] = useState(false)
  const osReduce = useOsReduceMotion()
  useLowBattery(setLowPower)
  const motionReason = osReduce && calm !== 'still' ? 'os' : lowPower && calm === 'full' ? 'lowPower' : focusFlow && calm === 'full' ? 'focus' : null
  const motionLevel = stricter(calm, osReduce ? 'still' : lowPower || focusFlow ? 'gentle' : 'full')
  const haptic = useCallback(
    (pattern: number | number[]) => {
      if (haptics && typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern)
    },
    [haptics]
  )
  const unreadChats = chats.filter((c) => !c.archived && c.unread > 0 && !readChats.has(c.id)).length
  const toastTimer = useRef<ReturnType<typeof setTimeout>>()

  const notify = useCallback((msg: string) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2200)
  }, [])

  const autoplayQueue = useMemo(
    () => songs.filter((x) => x.artistId !== current.artistId && !contextQueue.includes(x)).slice(4, 9),
    [current, contextQueue]
  )

  const next = useCallback(() => {
    setProgress(0)
    if (repeat === 'one') return
    // Queue priority: user-added songs always play before the playlist context.
    if (userQueue.length) {
      setCurrent(userQueue[0])
      setUserQueue((q) => q.slice(1))
      return
    }
    if (contextQueue.length) {
      setCurrent(contextQueue[0])
      setContextQueue((q) => (repeat === 'all' ? [...q.slice(1), current] : q.slice(1)))
      return
    }
    if (autoplay) setCurrent(autoplayQueue[0] ?? songs[0])
    else setPlaying(false)
  }, [repeat, userQueue, contextQueue, current, autoplay, autoplayQueue])

  const prev = useCallback(() => {
    if (progress > 0.08) return setProgress(0)
    setContextQueue((q) => [current, ...q])
    setCurrent((c) => songs[(songs.indexOf(c) - 1 + songs.length) % songs.length])
    setProgress(0)
  }, [progress, current])

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      setProgress((p) => {
        const np = p + 0.5 / current.duration
        return np >= 1 ? 1 : np
      })
    }, 500)
    return () => clearInterval(id)
  }, [playing, current])
  useEffect(() => {
    if (progress >= 1) next()
  }, [progress, next])

  const value: AppState = {
    screen: top.screen,
    params: top.params,
    go: (screen, params = {}) => setHistory((h) => [...h.slice(-12), { screen, params }]),
    back: () => setHistory((h) => (h.length > 1 ? h.slice(0, -1) : [{ screen: 'home', params: {} }])),
    theme,
    toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    current,
    playing,
    progress,
    toggle: () => setPlaying((p) => !p),
    seek: (p) => setProgress(Math.min(0.999, Math.max(0, p))),
    next,
    prev,
    playSong: (song, contextIds, name) => {
      setCurrent(song)
      setProgress(0)
      setPlaying(true)
      if (contextIds) {
        let rest = contextIds.filter((id) => id !== song.id).map(songById)
        if (shuffle === 'smart') rest = smartShuffle(rest)
        else if (shuffle === 'on') rest = [...rest].sort(() => Math.random() - 0.5)
        setContextQueue(rest)
        if (name) setContextName(name)
      }
    },
    userQueue,
    contextQueue,
    contextName,
    autoplayQueue,
    autoplay,
    setAutoplay,
    addToQueue: (song) => {
      setUserQueue((q) => [...q, song])
      notify(`Added “${song.title}” to queue`)
    },
    playNext: (song) => {
      setUserQueue((q) => [song, ...q])
      notify(`“${song.title}” plays next`)
    },
    removeFromQueue: (id) => setUserQueue((q) => q.filter((x) => x.id !== id)),
    setUserQueue,
    clearQueue: () => {
      setUserQueue([])
      notify('Queue cleared')
    },
    liked,
    toggleLike: (id) =>
      setLiked((l) => {
        const n = new Set(l)
        n.has(id) ? n.delete(id) : n.add(id)
        return n
      }),
    shuffle,
    cycleShuffle: () => {
      const order: ShuffleMode[] = ['off', 'on', 'smart']
      const nextMode = order[(order.indexOf(shuffle) + 1) % 3]
      setShuffle(nextMode)
      if (nextMode === 'smart') setContextQueue((q) => smartShuffle(q))
      notify(nextMode === 'off' ? 'Shuffle off' : nextMode === 'on' ? 'Shuffle on' : 'Smart Shuffle: no artist back to back')
    },
    repeat,
    cycleRepeat: () => setRepeat((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off')),
    menuSong,
    openMenu: setMenuSong,
    closeMenu: () => setMenuSong(null),
    toast,
    notify,
    flyKey,
    fly: () => setFlyKey((k) => k + 1),
    profileOpen,
    setProfileOpen,
    readChats,
    markRead: (id) => setReadChats((r) => (r.has(id) ? r : new Set(r).add(id))),
    unreadChats,
    drafts,
    setDraft: (id, text) => setDrafts((d) => ({ ...d, [id]: text })),
    mood,
    setMood,
    calm,
    setCalm,
    motionLevel,
    motionReason,
    haptics,
    setHaptics,
    lowPower,
    setLowPower,
    focusFlow,
    setFocusFlow,
    scrubbing,
    setScrubbing,
    haptic,
  }

  return (
    <Ctx.Provider value={value}>
      <LayoutGroup>{children}</LayoutGroup>
    </Ctx.Provider>
  )
}

function useOsReduceMotion() {
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduce(mq.matches)
    const on = () => setReduce(mq.matches)
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])
  return reduce
}

/** Low Power: the Battery API, where a browser has it (under 20% and not charging). The Settings toggle simulates it elsewhere. */
function useLowBattery(set: (v: boolean) => void) {
  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean; addEventListener: (e: string, f: () => void) => void }> }
    if (!nav.getBattery) return
    let alive = true
    nav.getBattery().then((b) => {
      const check = () => alive && b.level < 0.2 && !b.charging && set(true)
      check()
      b.addEventListener('levelchange', check)
      b.addEventListener('chargingchange', check)
    }).catch(() => {})
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
