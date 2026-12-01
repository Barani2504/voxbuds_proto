import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Play, Pause, SkipForward, Send, ThumbsUp, Copy, LogOut, Crown } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar, SongArt } from '../shared/components/Art'
import { EASE, MeshBackground, Press, Visualizer } from '../shared/components/Motion'
import { artistById, fmt, friendById, friends, me, paletteOf, songById } from '../shared/data'
import { PresenceOrb } from '../shared/motion/PresenceOrb'
import { EqTyping } from '../shared/motion/EqTyping'
import { useVox } from '../shared/motion/useVox'

type Props = Partial<typeof args>

export default function VoxRoom(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell immersive tab="sessions">
      <Room {...p} />
    </Shell>
  )
}

function Room({ role, mode }: typeof args) {
  const app = useApp()
  const v = useVox()
  const s = app.current
  const host = role === 'host'
  const aux = mode === 'aux'
  const people = friends.filter((f) => f.online)
  // The circle: you first, then whoever's here. The aux travels round it in this order.
  const circle = [{ id: 'me', name: me.name, color: me.color, listening: s.id as string | undefined }, ...people.slice(0, 5)]

  const [msgs, setMsgs] = useState([
    { by: 'f1', text: 'this chorus 😭' },
    { by: 'f5', text: aux ? 'ok whoever has the aux, no pressure' : 'queueing Strobe Saints next, vote it up' },
    { by: 'f2', text: 'synced, sounds perfect' },
  ])
  const [draft, setDraft] = useState('')
  const [floaters, setFloaters] = useState<{ id: number; r: string; x: number; who: string }[]>([])
  const [votes, setVotes] = useState<Record<string, number>>({ s25: 4, s11: 2, s27: 1 })
  const [voted, setVoted] = useState<string[]>([])
  const [holder, setHolder] = useState(0)
  const [myTurns, setMyTurns] = useState(0)
  const [pulses, setPulses] = useState<Record<string, number>>({})
  const [speaking, setSpeaking] = useState<string | null>(null)
  const chatEnd = useRef<HTMLLIElement>(null)

  /** Presence Drift: whoever reacts or speaks, their orb surges toward the stage and glows once. */
  const bump = (id: string) => setPulses((p) => ({ ...p, [id]: (p[id] ?? 0) + 1 }))
  const float = (r: string, who: string) => {
    const id = Date.now() + Math.random()
    setFloaters((f) => [...f, { id, r, x: Math.random() * 30 - 15, who }])
    setTimeout(() => setFloaters((f) => f.filter((x) => x.id !== id)), 900)
  }
  const say = (by: string, text: string) => {
    setMsgs((m) => [...m.slice(-30), { by, text }])
    bump(by)
    setSpeaking(by)
    setTimeout(() => setSpeaking((x) => (x === by ? null : x)), 1400)
  }
  const react = (r: string) => {
    float(r, 'me')
    bump('me')
    app.haptic(8)
  }
  const send = () => {
    if (!draft.trim()) return
    say('me', draft.trim())
    setDraft('')
  }

  // The room is alive: every few seconds someone reacts or says something, and their orb answers.
  useEffect(() => {
    if (!app.playing) return
    const id = setInterval(() => {
      const f = people[Math.floor(Math.random() * Math.min(5, people.length))]
      if (Math.random() < 0.55) {
        float(REACTIONS[Math.floor(Math.random() * REACTIONS.length)], f.id)
        bump(f.id)
      } else {
        say(f.id, CHATTER[Math.floor(Math.random() * CHATTER.length)])
      }
    }, 3400)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.playing])

  // A friend with the aux picks after a moment, then passes it on.
  useEffect(() => {
    if (!aux || holder === 0) return
    const f = circle[holder]
    const t = setTimeout(() => {
      const song = songById(FRIEND_PICKS[(holder + myTurns) % FRIEND_PICKS.length])
      app.playSong(song)
      say(f.id, `on the aux: ${song.title} 🎛️`)
      setHolder((h) => (h + 1) % circle.length)
    }, 5200)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aux, holder])

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ block: 'nearest' })
  }, [msgs.length])

  const pickMine = (id: string) => {
    const song = songById(id)
    app.playSong(song)
    app.haptic(12)
    say('me', `on the aux: ${song.title} 🎛️`)
    setMyTurns((n) => n + 1)
    setHolder(1)
  }
  const myPicks = MY_PICKS.slice(myTurns % 3).concat(MY_PICKS).slice(0, 3).map(songById)
  const holderPerson = circle[holder]
  const holderSong = holderPerson.listening ? songById(holderPerson.listening) : null
  const turnsUntilMe = holder === 0 ? 0 : circle.length - holder

  return (
    <div className="relative flex min-h-full flex-col">
      <MeshBackground palette={paletteOf(s)} />
      <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 pb-5 pt-3 lg:px-8 lg:pt-6">
        <header className="flex items-center gap-2">
          <button aria-label="Minimise room" onClick={app.back} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full">
            <ChevronDown size={26} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-ok">
              <span className="h-1.5 w-1.5 rounded-full bg-ok" /> Live · in sync
            </p>
            <p className="truncate font-display text-lg font-bold">{aux ? 'Pass the Aux · Road Trip' : 'Late Night Drive'}</p>
          </div>
          <Press onClick={() => app.notify('Room code VX-ROOM-82 copied')} className="glass flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium">
            <Copy size={15} /> Invite
          </Press>
          <Press label="Leave room" onClick={() => (app.notify('You left the room'), app.go('sessions'))} className="flex h-10 w-10 items-center justify-center rounded-full text-muted">
            <LogOut size={18} />
          </Press>
        </header>

        <div className="mt-4 grid flex-1 gap-6 lg:grid-cols-[1fr_340px]">
          <div className="flex min-w-0 flex-col">
            {aux ? (
              <>
                {/* The circle: everyone drifts, leans toward the music in the middle, and the aux travels round */}
                <div className="relative mx-auto aspect-square w-full max-w-[330px] lg:max-w-[380px]">
                  <div aria-hidden className="absolute inset-[9%] rounded-full border border-line" />
                  <div className="absolute left-1/2 top-1/2 w-[40%] -translate-x-1/2 -translate-y-1/2">
                    <div className="vm-beat">
                      <SongArt song={s} className="aspect-square w-full shadow-2xl shadow-black/40" rounded="rounded-[22px]" />
                    </div>
                  </div>
                  {circle.map((f, i) => {
                    const a = -Math.PI / 2 + (i * 2 * Math.PI) / circle.length
                    const pos = { left: `${50 + 41 * Math.cos(a)}%`, top: `${50 + 41 * Math.sin(a)}%` }
                    return (
                      <div key={f.id} className="absolute flex w-16 -translate-x-1/2 -translate-y-[22px] flex-col items-center" style={pos}>
                        <PresenceOrb name={f.name} color={f.color} size={44} seed={i} lean={a + Math.PI} pulse={pulses[f.id] ?? 0} speaking={speaking === f.id || holder === i}>
                          {holder === i && (
                            <motion.span
                              layoutId={v.still ? undefined : 'aux-token'}
                              initial={v.still ? { opacity: 0 } : false}
                              animate={{ opacity: 1 }}
                              transition={v.spring('heavy')}
                              className="absolute -bottom-1 -right-3 rounded-full bg-warn px-1.5 py-px text-[9px] font-bold tracking-wide text-black"
                            >
                              AUX
                            </motion.span>
                          )}
                        </PresenceOrb>
                        <span className={`mt-1 max-w-full truncate text-[11px] font-medium ${holder === i ? 'text-ink' : 'text-muted'}`}>{i === 0 ? 'You' : f.name.split(' ')[0]}</span>
                        <AnimatePresence>
                          {floaters
                            .filter((x) => x.who === f.id)
                            .map((x) => (
                              <motion.span
                                key={x.id}
                                aria-hidden
                                initial={{ opacity: 0, y: 0, scale: 0.96 }}
                                animate={{ opacity: [0, 1, 0], y: -56, x: x.x }}
                                transition={{ duration: 0.9, ease: 'linear' }}
                                className="pointer-events-none absolute top-0 text-2xl"
                              >
                                {x.r}
                              </motion.span>
                            ))}
                        </AnimatePresence>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-2 text-center">
                  <p className="truncate font-display text-xl font-bold">{s.title}</p>
                  <p className="truncate text-sm text-muted">{artistById(s.artistId).name}</p>
                </div>

                {/* Whose turn it is */}
                <section className="mt-5 rounded-[22px] border border-line bg-surface/70 p-4 backdrop-blur-xl" aria-live="polite">
                  {holder === 0 ? (
                    <>
                      <h2 className="font-display text-lg font-bold">You’ve got the aux</h2>
                      <p className="text-sm text-muted">Pick what plays next. Then it goes to {circle[1].name.split(' ')[0]}.</p>
                      <ul className="mt-3 space-y-1">
                        {myPicks.map((song) => (
                          <li key={song.id}>
                            <button onClick={() => pickMine(song.id)} className="flex w-full items-center gap-3 rounded-2xl p-1.5 text-left hover:bg-glass">
                              <SongArt song={song} className="h-11 w-11" rounded="rounded-lg" />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[15px] font-medium">{song.title}</span>
                                <span className="block truncate text-xs text-muted">
                                  {artistById(song.artistId).name} · {song.bpm} BPM
                                </span>
                              </span>
                              <span className="shrink-0 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-bg">Play</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <div className="flex items-center gap-3">
                      <EqTyping bpm={holderSong?.bpm} color={holderPerson.color} label={`${holderPerson.name.split(' ')[0]} is picking`} />
                      <p className="min-w-0 flex-1 text-sm">
                        <span className="font-semibold">{holderPerson.name.split(' ')[0]}</span> is picking
                        <span className="block text-xs text-muted">Back to you in {turnsUntilMe} turn{turnsUntilMe > 1 ? 's' : ''}</span>
                      </p>
                    </div>
                  )}
                </section>
              </>
            ) : (
              <>
                {/* Listeners: drifting orbs leaning down toward the song */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <PresenceOrb name={host ? me.name : friendById('f9').name} color={host ? me.color : friendById('f9').color} size={36} seed={0} lean={Math.PI / 2} pulse={pulses[host ? 'me' : 'f9'] ?? 0} />
                    {people.slice(0, 5).map((f, i) => (
                      <PresenceOrb key={f.id} name={f.name} color={f.color} size={36} seed={i + 1} lean={Math.PI / 2} pulse={pulses[f.id] ?? 0} speaking={speaking === f.id} />
                    ))}
                  </div>
                  <p className="min-w-0 truncate text-sm text-muted">
                    <Crown size={13} className="mb-0.5 inline text-warn" /> {host ? 'You’re the DJ' : 'Kofi is DJ'} · {people.length + 1}
                  </p>
                </div>

                <div className="relative mt-6 flex items-center gap-4 sm:gap-6">
                  <SongArt song={s} className="h-28 w-28 shadow-2xl shadow-black/40 sm:h-40 sm:w-40" rounded="rounded-[24px]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-2xl font-bold sm:text-3xl">{s.title}</p>
                    <p className="truncate text-muted">{artistById(s.artistId).name}</p>
                    <Visualizer playing={app.playing} count={32} className="mt-3 h-8" />
                  </div>
                  <div className="pointer-events-none absolute bottom-0 right-6">
                    <AnimatePresence>
                      {floaters
                        .filter((f) => f.who === 'me')
                        .map((f) => (
                          <motion.span
                            key={f.id}
                            initial={{ opacity: 0, y: 0, scale: 0.96 }}
                            animate={{ opacity: [0, 1, 0], y: -120, x: f.x, scale: 1.2 }}
                            transition={{ duration: 0.9, ease: 'linear' }}
                            className="absolute text-3xl"
                          >
                            {f.r}
                          </motion.span>
                        ))}
                    </AnimatePresence>
                  </div>
                </div>
              </>
            )}

            <div className="mt-5">
              <div className="h-1.5 rounded-full bg-white/15">
                <div className="h-full rounded-full vb-grad" style={{ width: `${app.progress * 100}%` }} />
              </div>
              <div className="mt-1.5 flex justify-between text-xs tabular-nums text-muted">
                <span>{fmt(app.progress * s.duration)}</span>
                <span>{fmt(s.duration)}</span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              {host || aux ? (
                <>
                  <Press label={app.playing ? 'Pause for everyone' : 'Play for everyone'} onClick={app.toggle} className="flex h-14 w-14 items-center justify-center rounded-full bg-ink text-bg">
                    {app.playing ? <Pause size={24} className="fill-current" /> : <Play size={24} className="ml-1 fill-current" />}
                  </Press>
                  {!aux && (
                    <Press label="Skip for everyone" onClick={app.next} className="flex h-12 w-12 items-center justify-center text-ink">
                      <SkipForward size={26} className="fill-current" />
                    </Press>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted">Kofi controls playback. Vote below to pick what plays next.</p>
              )}
              <div className="ml-auto flex gap-1">
                {REACTIONS.map((r) => (
                  <Press key={r} label={`React ${r}`} onClick={() => react(r)} className="glass flex h-11 w-11 items-center justify-center rounded-full text-xl">
                    {r}
                  </Press>
                ))}
              </div>
            </div>

            {/* Up next by vote (Sync Room only: in Pass the Aux, the circle decides) */}
            {!aux && (
              <section className="mt-7">
                <h2 className="font-display text-lg font-bold">Up next · by vote</h2>
                <ul className="mt-2 space-y-1">
                  {Object.entries(votes)
                    .sort((a, b) => b[1] - a[1])
                    .map(([id, n]) => {
                      const song = songById(id)
                      const on = voted.includes(id)
                      return (
                        <motion.li layout transition={{ duration: 0.22, ease: EASE }} key={id} className="flex items-center gap-3 rounded-2xl px-1 py-1.5">
                          <SongArt song={song} className="h-11 w-11" rounded="rounded-lg" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15px] font-medium">{song.title}</span>
                            <span className="block truncate text-xs text-muted">{artistById(song.artistId).name}</span>
                          </span>
                          <Press
                            label={`Vote for ${song.title}`}
                            onClick={() => {
                              setVoted((x) => (on ? x.filter((y) => y !== id) : [...x, id]))
                              setVotes((x) => ({ ...x, [id]: x[id] + (on ? -1 : 1) }))
                              bump('me')
                            }}
                            className={`flex h-9 min-w-[60px] items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold ${on ? 'vb-grad text-white' : 'glass text-ink'}`}
                          >
                            <ThumbsUp size={14} /> {n}
                          </Press>
                        </motion.li>
                      )
                    })}
                </ul>
              </section>
            )}
          </div>

          {/* Chat */}
          <aside className="flex h-[320px] min-h-0 flex-col rounded-[24px] border border-line bg-surface/70 backdrop-blur-xl lg:h-auto lg:max-h-[620px]">
            <p className="border-b border-line px-4 py-3 text-sm font-semibold">Room chat</p>
            <ul className="no-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
              {msgs.map((m, i) => {
                const who = m.by === 'me' ? { name: me.name, color: me.color } : friendById(m.by)
                return (
                  <motion.li key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18, ease: EASE }} className="flex gap-2.5">
                    <Avatar name={who.name} color={who.color} size={28} />
                    <div className="min-w-0">
                      <p className="text-xs text-faint">{m.by === 'me' ? 'You' : who.name.split(' ')[0]}</p>
                      <p className="text-sm">{m.text}</p>
                    </div>
                  </motion.li>
                )
              })}
              <li ref={chatEnd} aria-hidden />
            </ul>
            <div className="flex items-center gap-2 border-t border-line p-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && send()}
                placeholder="Say something nice"
                aria-label="Message"
                className="h-11 min-w-0 flex-1 rounded-full bg-raised px-4 text-sm outline-none placeholder:text-faint"
              />
              <Press label="Send" onClick={send} className="flex h-11 w-11 items-center justify-center rounded-full vb-grad text-white">
                <Send size={17} />
              </Press>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

const REACTIONS = ['🔥', '💜', '🙌', '😭', '🕺']
const CHATTER = ['this one!!', 'who picked this, elite', 'volume up pls', 'ok the bridge 😮‍💨', 'adding to my liked', 'road trip anthem fr']
const FRIEND_PICKS = ['s26', 's11', 's27', 's25', 's13', 's10']
const MY_PICKS = ['s16', 's4', 's19']

export const args = {
  role: 'host',
  mode: 'aux',
}

export const argTypes = {
  role: { control: 'radio', options: ['host', 'listener'] },
  mode: { control: 'radio', options: ['aux', 'sync'] },
}
