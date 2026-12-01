import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronLeft,
  Phone,
  MoreVertical,
  Headphones,
  Lock,
  Pin,
  ChevronDown,
  ChevronUp,
  X,
  Info,
  Search,
  Image as ImageIcon,
  BellOff,
  Timer,
  Palette as PaletteIcon,
  Ban,
  Users,
} from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { SongArt } from '../shared/components/Art'
import { EASE, Equalizer, Press } from '../shared/components/Motion'
import { Sheet } from '../shared/components/Sheet'
import { ChatAvatar } from '../shared/components/Chat'
import { Message, chatById, messagesFor } from '../shared/chatData'
import { Song, artistById, friendById, songById } from '../shared/data'
import { launchDrop, songSink } from '../shared/motion/drop'
import { EqTyping } from '../shared/motion/EqTyping'
import { ContextPortal, PortalSource, measureSource } from '../shared/motion/ContextPortal'
import { PresenceOrb } from '../shared/motion/PresenceOrb'
import { useVox } from '../shared/motion/useVox'

import { Bubble, SongCardFx } from './components/Bubble'
import { PortalPlayer } from './components/PortalPlayer'
import { Composer } from './components/Composer'
import { MessageMenu, MenuAction } from './components/MessageMenu'

type Props = Partial<typeof args>

export default function Conversation(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="chats" hideTabs scroll={false} orbBottom={150}>
      <ConversationView {...p} />
    </Shell>
  )
}

function ConversationView({ chatId, state, typing: typingArg }: typeof args) {
  const app = useApp()
  const v = useVox()
  const chat = chatById(chatId)
  const isGroup = chat.kind !== 'dm'
  const friend = chat.friendId ? friendById(chat.friendId) : null

  const [msgs, setMsgs] = useState<Message[]>(() => messagesFor(chatId))
  const [reply, setReply] = useState<Message | null>(null)
  const [editing, setEditing] = useState<Message | null>(null)
  const [menuFor, setMenuFor] = useState<Message | null>(null)
  const [infoFor, setInfoFor] = useState<Message | null>(null)
  const [highlight, setHighlight] = useState<string | null>(null)
  const [search, setSearch] = useState<string | null>(null)
  const [hit, setHit] = useState(0)
  const [overflow, setOverflow] = useState(false)
  const [sheet, setSheet] = useState<'none' | 'disappearing' | 'wallpaper' | 'block'>('none')
  const [muted, setMuted] = useState(!!chat.muted)
  const [disappear, setDisappear] = useState<string>(chat.disappearing ?? 'Off')
  const [wallpaper, setWallpaper] = useState('Orbit')
  const [typing, setTyping] = useState(typingArg)
  const [atBottom, setAtBottom] = useState(true)
  const [newCount, setNewCount] = useState(0)
  const scroller = useRef<HTMLDivElement>(null)
  const refs = useRef<Record<string, HTMLDivElement | null>>({})
  const rootRef = useRef<HTMLDivElement>(null)
  const landing = useRef<HTMLDivElement>(null)
  const [bursts, setBursts] = useState<Record<string, number>>({})
  const [dropped, setDropped] = useState<Set<string>>(new Set())
  const [pulses, setPulses] = useState<Record<string, number>>({})
  const [portal, setPortal] = useState<{ src: PortalSource; song: Song; from: string } | null>(null)
  const ringOn = (id: string) => setBursts((b) => ({ ...b, [id]: (b[id] ?? 0) + 1 }))
  const bump = (who: string) => setPulses((p) => ({ ...p, [who]: (p[who] ?? 0) + 1 }))
  const unreadFrom = chat.unread > 0 ? Math.max(0, msgs.length - chat.unread) : -1

  // Reset when the prototype opens a different chat; mirror the state control.
  useEffect(() => {
    setMsgs(messagesFor(chatId))
    setReply(null)
  }, [chatId])
  useEffect(() => setTyping(typingArg), [typingArg])
  useEffect(() => {
    const all = messagesFor(chatId)
    setMenuFor(state === 'menu' ? all.find((m) => m.type === 'song' && m.from !== 'me') ?? all[all.length - 1] : null)
    setSearch(state === 'search' ? 'bridge' : null)
    setInfoFor(state === 'info' ? all.find((m) => m.from === 'me' && m.readAt) ?? null : null)
    setReply(state === 'reply' ? all[all.length - 1] : null)
  }, [state, chatId])

  // Open on the unread divider when there is one, otherwise at the bottom.
  useLayoutEffect(() => {
    const el = scroller.current
    if (!el) return
    const div = el.querySelector('[data-unread]') as HTMLElement | null
    if (div) el.scrollTop = div.offsetTop - 80
    else el.scrollTop = el.scrollHeight
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatId])

  const toBottom = () => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
    setNewCount(0)
  }
  const jumpTo = (id: string) => {
    refs.current[id]?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    setHighlight(id)
    setTimeout(() => setHighlight(null), 1400)
  }

  const send = (partial: Partial<Message>, opts: { dropped?: boolean } = {}) => {
    if (editing) {
      setMsgs((l) => l.map((m) => (m.id === editing.id ? { ...m, text: partial.text, edited: true } : m)))
      setEditing(null)
      return
    }
    const id = 'n' + Date.now()
    if (opts.dropped) setDropped((d) => new Set(d).add(id))
    const msg: Message = { id, from: 'me', type: 'text', day: 'Today', time: 'Now', tick: 'sending', replyTo: reply?.id, ...partial }
    setMsgs((l) => [...l, msg])
    setReply(null)
    requestAnimationFrame(toBottom)
    const tick = (t: Message['tick'], ms: number) => setTimeout(() => setMsgs((l) => l.map((m) => (m.id === id ? { ...m, tick: t } : m))), ms)
    tick('sent', 500)
    tick('delivered', 1100)
    tick('read', 1900)
    // A song gets a reaction back once it's read: two rings leave your bubble.
    if (partial.type === 'song') {
      setTimeout(() => {
        setMsgs((l) => l.map((m) => (m.id === id ? { ...m, reactions: [...(m.reactions ?? []), '🔥'] } : m)))
        ringOn(id)
        app.haptic(8)
        if (isGroup && replier) bump(replier.id)
      }, 2500)
    }
    const who = isGroup ? replier : friend
    if (who) {
      setTimeout(() => setTyping(true), 3000)
      setTimeout(() => {
        setTyping(false)
        setMsgs((l) => [...l, { id: id + 'r', from: who.id, type: 'text', day: 'Today', time: 'Now', text: partial.type === 'song' ? 'adding it to the queue rn' : 'haha yes 💜' }])
        if (isGroup) bump(who.id)
        if (!atBottom) setNewCount((c) => c + 1)
        else requestAnimationFrame(toBottom)
      }, 4600)
    }
  }

  /* Drop-to-Send: the Orb squeezes out a droplet that lands on the composer and blooms into a song card. */
  const dropSong = (song: Song) => {
    if (!landing.current) return send({ type: 'song', songId: song.id })
    launchDrop({
      from: 'orb',
      to: landing.current,
      color: 'var(--vm-mood-color)',
      onLand: () => send({ type: 'song', songId: song.id }, { dropped: true }),
    })
  }
  useEffect(() => {
    songSink.fn = dropSong
    return () => {
      if (songSink.fn === dropSong) songSink.fn = null
    }
  })

  const songFx = useMemo(
    () => ({
      open: (el: HTMLElement, s: Song) => {
        if (!rootRef.current) return
        const owner = msgs.find((m) => m.songId === s.id)
        setPortal({ src: measureSource(el, rootRef.current), song: s, from: !owner || owner.from === 'me' ? 'you' : friendById(owner.from).name.split(' ')[0] })
      },
      pull: (el: HTMLElement, s: Song) => launchDrop({ from: el, to: 'orb', color: 'var(--vm-mood-color)', onLand: () => app.playSong(s) }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [msgs, app.playSong]
  )

  const onMenu = (a: MenuAction, m: Message) => {
    setMenuFor(null)
    if (a === 'reply') setReply(m)
    if (a === 'forward') app.notify('Pick a chat to forward to')
    if (a === 'star') setMsgs((l) => l.map((x) => (x.id === m.id ? { ...x, starred: !x.starred } : x)))
    if (a === 'copy') app.notify('Copied')
    if (a === 'pin') setMsgs((l) => l.map((x) => ({ ...x, pinned: x.id === m.id ? !m.pinned : false })))
    if (a === 'edit') setEditing(m)
    if (a === 'info') setInfoFor(m)
    if (a === 'deleteMe') setMsgs((l) => l.filter((x) => x.id !== m.id))
    if (a === 'deleteAll') setMsgs((l) => l.map((x) => (x.id === m.id ? { ...x, deleted: true } : x)))
  }
  const react = (m: Message, emoji: string, echo?: boolean) => {
    setMenuFor(null)
    ringOn(m.id)
    app.haptic(8)
    setMsgs((l) =>
      l.map((x) => (x.id === m.id ? { ...x, reactions: [...(x.reactions ?? []), emoji], echo: echo ? { at: Math.round(m.duration ?? 74), emoji } : x.echo } : x))
    )
    if (echo) app.notify(`Echo pinned at 1:14`)
  }

  const pinned = msgs.find((m) => m.pinned && !m.deleted)
  const hits = useMemo(() => (search ? msgs.filter((m) => m.text?.toLowerCase().includes(search.toLowerCase())).map((m) => m.id) : []), [search, msgs])
  useEffect(() => {
    if (hits.length) jumpTo(hits[Math.min(hit, hits.length - 1)])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hit, hits.length])

  // Status line: typing beats listening beats online.
  const listening = friend?.online && friend.listening ? songById(friend.listening) : null
  const onlineMembers = isGroup ? chat.memberIds!.filter((id) => id !== 'me' && friendById(id).online).map(friendById) : []
  const online = onlineMembers.length
  const replier = onlineMembers[0] ?? null
  const typer = isGroup ? replier : friend
  const typerSong = typer?.listening ? songById(typer.listening) : null
  const status = isGroup
    ? typing
      ? `${replier?.name.split(' ')[0] ?? 'Someone'} is typing…`
      : `${chat.memberIds!.length} members · ${online} online`
    : typing
      ? 'typing…'
      : listening
        ? `listening to ${listening.title}`
        : friend?.online
          ? 'online'
          : `last seen ${friend?.lastSeen ?? 'recently'} ago`
  const capsuleSong = isGroup ? songById('s25') : listening ?? app.current

  return (
    <SongCardFx.Provider value={songFx}>
    <div ref={rootRef} className="relative flex h-full flex-col" style={{ background: WALLPAPERS[wallpaper] }}>
      {/* Header, or the in-chat search bar */}
      <header className="relative z-20 flex h-16 shrink-0 items-center gap-1 border-b border-line px-1.5 backdrop-blur-xl" style={{ background: 'color-mix(in srgb, var(--vb-surface) 88%, transparent)' }}>
        {search !== null ? (
          <>
            <button aria-label="Close search" onClick={() => setSearch(null)} className="flex h-11 w-11 items-center justify-center rounded-full text-ink">
              <X size={21} />
            </button>
            <input autoFocus value={search} onChange={(e) => (setSearch(e.target.value), setHit(0))} placeholder="Search this chat" className="h-10 min-w-0 flex-1 rounded-full bg-raised px-4 text-[15px] text-ink placeholder:text-faint focus:outline-none" />
            <span className="w-12 text-center text-xs tabular-nums text-muted">{hits.length ? `${Math.min(hit, hits.length - 1) + 1}/${hits.length}` : '0'}</span>
            <button aria-label="Previous match" onClick={() => setHit((h) => Math.max(0, h - 1))} className="flex h-10 w-9 items-center justify-center text-muted">
              <ChevronUp size={20} />
            </button>
            <button aria-label="Next match" onClick={() => setHit((h) => Math.min(hits.length - 1, h + 1))} className="flex h-10 w-9 items-center justify-center text-muted">
              <ChevronDown size={20} />
            </button>
          </>
        ) : (
          <>
            <button aria-label="Back" onClick={app.back} className="flex h-11 w-9 items-center justify-center text-ink">
              <ChevronLeft size={24} />
            </button>
            <button onClick={() => (isGroup ? app.go('groupInfo', { chatId }) : app.go('friend', { friendId: chat.friendId }))} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
              <ChatAvatar chat={chat} size={40} />
              <span className="min-w-0">
                <span className="block truncate text-[16px] font-semibold leading-tight text-ink">{chat.title}</span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={status}
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.15 }}
                    className={`block truncate text-xs ${typing ? 'text-accent' : listening ? 'text-cyan' : 'text-muted'}`}
                  >
                    {status}
                  </motion.span>
                </AnimatePresence>
              </span>
            </button>
            <button aria-label="Listen together" onClick={() => app.go('room')} className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-glass">
              <Headphones size={21} />
            </button>
            <button aria-label="Voice call" onClick={() => app.notify(`Calling ${chat.title}…`)} className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-glass">
              <Phone size={20} />
            </button>
            <div className="relative">
              <button aria-label="More" onClick={() => setOverflow(!overflow)} className="flex h-11 w-10 items-center justify-center rounded-full text-ink hover:bg-glass">
                <MoreVertical size={20} />
              </button>
              <AnimatePresence>
                {overflow && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setOverflow(false)} />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.15, ease: EASE }}
                      className="absolute right-0 top-12 z-50 w-60 origin-top-right rounded-2xl border border-line bg-raised py-1.5 shadow-2xl"
                    >
                      {[
                        { icon: isGroup ? Users : Info, label: isGroup ? 'Group info' : 'Contact info', run: () => (isGroup ? app.go('groupInfo', { chatId }) : app.go('friend', { friendId: chat.friendId })) },
                        { icon: Search, label: 'Search', run: () => setSearch('') },
                        { icon: ImageIcon, label: 'Media, songs, links, docs', run: () => app.go('chatMedia', { panel: 'Media', chatId }) },
                        { icon: BellOff, label: muted ? 'Unmute' : 'Mute notifications', run: () => (setMuted(!muted), app.notify(muted ? 'Unmuted' : 'Muted for 8 hours')) },
                        { icon: Timer, label: 'Disappearing messages', run: () => setSheet('disappearing') },
                        { icon: PaletteIcon, label: 'Wallpaper', run: () => setSheet('wallpaper') },
                        { icon: Lock, label: 'Lock chat', run: () => app.notify('Chat moved to Locked chats') },
                        { icon: Ban, label: isGroup ? 'Exit group' : `Block ${chat.title.split(' ')[0]}`, run: () => setSheet('block'), danger: true },
                      ].map((m) => (
                        <button
                          key={m.label}
                          onClick={() => {
                            setOverflow(false)
                            m.run()
                          }}
                          className={`flex h-11 w-full items-center gap-3 px-4 text-left text-[15px] hover:bg-glass ${m.danger ? 'text-danger' : 'text-ink'}`}
                        >
                          <m.icon size={18} className={m.danger ? '' : 'text-muted'} /> {m.label}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </>
        )}
      </header>

      {/* Now Playing capsule: tap to join their song */}
      {search === null && (listening || isGroup || app.playing) && (
        <button
          onClick={() => {
            app.playSong(capsuleSong)
            app.notify(isGroup ? 'Joined the Road Trip session' : listening ? `Listening along with ${friend!.name.split(' ')[0]}` : 'Shared what you’re playing')
          }}
          className="z-10 mx-auto mt-2 flex h-10 max-w-[92%] shrink-0 items-center gap-2 rounded-full border border-line bg-surface/90 pl-1 pr-3 text-left shadow-lg backdrop-blur"
        >
          <SongArt song={capsuleSong} className="h-8 w-8" rounded="rounded-full" />
          {isGroup ? (
            /* Presence Drift: who's here, floating and leaning toward the music; an orb bumps when its person speaks or reacts */
            <span className="flex items-center gap-1 pl-0.5">
              {onlineMembers.slice(0, 4).map((f, i) => (
                <PresenceOrb key={f.id} name={f.name} color={f.color} size={22} seed={i + 2} lean={0} pulse={pulses[f.id] ?? 0} speaking={typing && f.id === replier?.id} />
              ))}
            </span>
          ) : (
            <Equalizer bars={3} className="h-3" />
          )}
          <span className="min-w-0 truncate text-xs text-ink">
            <span className="font-semibold">{isGroup ? `${online} listening` : listening ? friend!.name.split(' ')[0] : 'You'}</span>
            <span className="text-muted"> · {capsuleSong.title} · {artistById(capsuleSong.artistId).name}</span>
          </span>
          <span className="shrink-0 text-xs font-semibold text-cyan">{listening || isGroup ? 'Join' : 'Share'}</span>
        </button>
      )}

      {/* Pinned message */}
      {pinned && search === null && (
        <button onClick={() => jumpTo(pinned.id)} className="z-10 mx-3 mt-2 flex shrink-0 items-center gap-2.5 rounded-2xl border border-line bg-surface/90 px-3 py-2 text-left backdrop-blur">
          <Pin size={15} className="shrink-0 rotate-45 text-accent" />
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-semibold text-accent">Pinned</span>
            <span className="block truncate text-[13px] text-ink">{pinned.text ?? 'Song'}</span>
          </span>
        </button>
      )}

      {/* Messages */}
      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget
          const bottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80
          setAtBottom(bottom)
          if (bottom) setNewCount(0)
        }}
        className="no-scrollbar relative min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-3"
      >
        <div className="mx-auto flex max-w-[720px] flex-col">
          <p className="mx-auto mb-3 flex max-w-[300px] items-start gap-2 rounded-xl bg-warn/10 px-3 py-2 text-center text-[11.5px] leading-snug text-warn">
            <Lock size={12} className="mt-0.5 shrink-0" /> Messages and calls are end-to-end encrypted. Only people in this chat can read, listen to, or share them.
          </p>
          {disappear !== 'Off' && (
            <p className="mx-auto mb-3 flex items-center gap-1.5 rounded-xl bg-raised px-3 py-1.5 text-[11.5px] text-muted">
              <Timer size={12} /> New messages disappear after {disappear}
            </p>
          )}
          {msgs.map((m, i) => {
            const prev = msgs[i - 1]
            const next = msgs[i + 1]
            const newDay = !prev || prev.day !== m.day
            const first = newDay || prev.from !== m.from || i === unreadFrom
            const last = !next || next.from !== m.from || next.day !== m.day || i + 1 === unreadFrom
            const quoted = m.replyTo ? msgs.find((x) => x.id === m.replyTo) : undefined
            return (
              <React.Fragment key={m.id}>
                {newDay && (
                  <p className="sticky top-0 z-10 mx-auto my-2 rounded-full bg-surface/90 px-3 py-1 text-[11px] font-medium text-muted shadow backdrop-blur">{m.day}</p>
                )}
                {i === unreadFrom && (
                  <p data-unread className="my-2 rounded-full bg-violet/15 py-1 text-center text-[11px] font-semibold text-accent">
                    {chat.unread} unread message{chat.unread > 1 ? 's' : ''}
                  </p>
                )}
                <div ref={(el) => (refs.current[m.id] = el)}>
                  <Bubble
                    msg={m}
                    isGroup={isGroup}
                    first={first}
                    last={last}
                    quoted={quoted}
                    highlight={highlight === m.id}
                    match={!!search && hits.includes(m.id)}
                    burst={bursts[m.id] ?? 0}
                    dropped={dropped.has(m.id)}
                    onQuickReact={() => react(m, '💜')}
                    onQuoteTap={() => quoted && jumpTo(quoted.id)}
                    onReply={() => setReply(m)}
                    onLongPress={() => setMenuFor(m)}
                    onVote={(opt) =>
                      setMsgs((l) =>
                        l.map((x) =>
                          x.id === m.id && x.poll
                            ? { ...x, poll: { ...x.poll, options: x.poll.options.map((o, oi) => ({ ...o, votes: oi === opt ? [...o.votes.filter((v) => v !== 'me'), 'me'] : o.votes.filter((v) => v !== 'me') })) } }
                            : x
                        )
                      )
                    }
                  />
                </div>
              </React.Fragment>
            )
          })}
          <AnimatePresence>
            {typing && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: EASE }}
                className="mt-2 flex w-fit items-center gap-2 rounded-[18px] rounded-bl-md bg-raised px-3.5 py-2.5"
              >
                {/* Equalizer typing: bars at the typer's song tempo, neutral sway if they aren't listening */}
                <EqTyping bpm={typerSong?.bpm} color={typer?.color} label={`${typer?.name.split(' ')[0] ?? 'Someone'} is typing`} />
                {typerSong && <span className="text-[11px] tabular-nums text-muted">{typerSong.bpm} BPM</span>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Jump to bottom */}
      <AnimatePresence>
        {!atBottom && (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.15, ease: EASE }} className="absolute bottom-[84px] right-3 z-20">
            <Press label="Jump to latest" onClick={toBottom} className="relative flex h-11 w-11 items-center justify-center rounded-full border border-line bg-raised text-ink shadow-xl">
              <ChevronDown size={22} />
              {(newCount || chat.unread) > 0 && (
                <span className="absolute -top-2 left-1/2 flex h-5 min-w-5 -translate-x-1/2 items-center justify-center rounded-full vb-grad px-1 text-[10px] font-bold text-white">{newCount || chat.unread}</span>
              )}
            </Press>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drop target + the way in: the droplet lands here and blooms into the newest bubble */}
      <div ref={landing} className="pointer-events-none absolute bottom-[72px] right-6 h-6 w-6" aria-hidden />
      {search === null && (
        <div className="relative z-20 flex shrink-0 justify-start px-3 pb-1.5">
          <button
            onClick={() => dropSong(app.current)}
            className="flex h-9 max-w-full items-center gap-2 rounded-full border border-line bg-surface/90 pl-1 pr-3 text-left text-[12.5px] text-ink backdrop-blur"
          >
            <SongArt song={app.current} className="h-7 w-7" rounded="rounded-full" />
            <span className="min-w-0 truncate">
              <span className="font-semibold">Drop what’s playing</span>
              <span className="text-muted"> · {app.current.title}</span>
            </span>
          </button>
        </div>
      )}

      <Composer
        chatId={chatId}
        isGroup={isGroup}
        members={chat.memberIds ?? []}
        reply={reply}
        editing={editing}
        initialMode={state === 'recording' ? 'recording' : state === 'attach' ? 'attach' : state === 'emoji' ? 'emoji' : 'idle'}
        onCancelReply={() => (setReply(null), setEditing(null))}
        onSend={(m) => send(m)}
      />

      {/* Context Portal: the player opens out of the tapped card and folds back into it */}
      <ContextPortal source={portal?.src ?? null} color="var(--vm-mood-color)" onClose={() => setPortal(null)}>
        {portal && <PortalPlayer song={portal.song} from={portal.from} onClose={() => setPortal(null)} />}
      </ContextPortal>

      <MessageMenu msg={menuFor} onClose={() => setMenuFor(null)} onAction={onMenu} onReact={react} />

      {/* Message info */}
      <Sheet open={!!infoFor} onClose={() => setInfoFor(null)} title="Message info">
        {infoFor && (
          <div className="px-5">
            <div className="ml-auto w-fit max-w-[80%] rounded-[18px] rounded-br-md bg-violet px-3.5 py-2 text-[15px] text-white">{infoFor.text}</div>
            <dl className="mt-5 divide-y divide-line">
              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2 text-sm text-ink">
                  <svg width="16" height="11" viewBox="0 0 16 11"><path d="M1.5 6 L4.5 9 L9.5 2 M6.5 6 L9.5 9 L14.5 2" fill="none" stroke="#22D3EE" strokeWidth="1.8" strokeLinecap="round" /></svg> Read
                </dt>
                <dd className="text-sm text-muted">{infoFor.readAt ?? 'Not yet'}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2 text-sm text-ink">
                  <svg width="16" height="11" viewBox="0 0 16 11"><path d="M1.5 6 L4.5 9 L9.5 2 M6.5 6 L9.5 9 L14.5 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg> Delivered
                </dt>
                <dd className="text-sm text-muted">{infoFor.deliveredAt ?? infoFor.time}</dd>
              </div>
            </dl>
          </div>
        )}
      </Sheet>

      <Sheet open={sheet === 'disappearing'} onClose={() => setSheet('none')} title="Disappearing messages">
        <p className="px-5 text-sm text-muted">New messages vanish after the time you pick. Songs saved to a playlist stay saved.</p>
        <div className="mt-3 px-3">
          {['Off', '24 hours', '7 days', '90 days'].map((o) => (
            <button key={o} onClick={() => (setDisappear(o), setSheet('none'))} className="flex h-12 w-full items-center justify-between rounded-2xl px-3 text-left text-[15px] text-ink hover:bg-glass">
              {o}
              <span className={`h-5 w-5 rounded-full border-2 ${disappear === o ? 'border-cyan bg-cyan shadow-[inset_0_0_0_3px_var(--vb-surface)]' : 'border-line'}`} />
            </button>
          ))}
        </div>
      </Sheet>

      <Sheet open={sheet === 'wallpaper'} onClose={() => setSheet('none')} title="Wallpaper">
        <div className="grid grid-cols-3 gap-3 px-5">
          {Object.keys(WALLPAPERS).map((w) => (
            <button key={w} onClick={() => (setWallpaper(w), setSheet('none'))} className={`flex aspect-[3/4] items-end rounded-2xl border p-2 text-left text-xs font-medium text-ink ${wallpaper === w ? 'border-cyan' : 'border-line'}`} style={{ background: WALLPAPERS[w] }}>
              {w}
            </button>
          ))}
        </div>
      </Sheet>

      <Sheet open={sheet === 'block'} onClose={() => setSheet('none')}>
        <div className="px-5 pb-2 pt-4">
          <p className="font-display text-lg font-bold">{isGroup ? `Exit ${chat.title}?` : `Block ${chat.title}?`}</p>
          <p className="mt-1 text-sm text-muted">{isGroup ? 'You won’t get messages or session invites from this group.' : 'They won’t be able to message you, see your Vibe Status, or join your sessions.'}</p>
          <div className="mt-5 flex gap-2">
            <button onClick={() => setSheet('none')} className="h-12 flex-1 rounded-full bg-raised text-[15px] font-semibold text-ink">
              Cancel
            </button>
            <button onClick={() => (setSheet('none'), app.notify(isGroup ? 'You left the group' : 'Blocked'), app.back())} className="h-12 flex-1 rounded-full bg-danger text-[15px] font-semibold text-white">
              {isGroup ? 'Exit' : 'Block'}
            </button>
          </div>
        </div>
      </Sheet>
    </div>
    </SongCardFx.Provider>
  )
}

const WALLPAPERS: Record<string, string> = {
  Orbit: 'radial-gradient(120% 60% at 100% 0%, color-mix(in srgb, #7C3AED 14%, transparent), transparent 60%), var(--vb-bg)',
  Plain: 'var(--vb-bg)',
  Dusk: 'radial-gradient(100% 70% at 0% 100%, color-mix(in srgb, #EC4899 14%, transparent), transparent 60%), var(--vb-bg)',
  Tide: 'radial-gradient(100% 70% at 50% 0%, color-mix(in srgb, #22D3EE 12%, transparent), transparent 60%), var(--vb-bg)',
  Ink: 'var(--vb-surface)',
  Static: 'repeating-linear-gradient(135deg, var(--vb-bg) 0 14px, var(--vb-surface) 14px 15px)',
}

export const args = {
  chatId: 'c1',
  state: 'default',
  typing: false,
}

export const argTypes = {
  chatId: { control: 'select', options: ['c1', 'c2', 'c3', 'c4', 'c6'] },
  state: { control: 'select', options: ['default', 'menu', 'reply', 'recording', 'attach', 'emoji', 'search', 'info'] },
  typing: { control: 'boolean' },
}
