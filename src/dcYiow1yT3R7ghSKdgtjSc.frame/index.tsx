import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X, Send, Music2, Smile, Image as ImageIcon, Type, Mic, ChevronRight, Eye, AtSign, Lock, Plus, ListPlus, Play, Check } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar, Cover, SongArt } from '../shared/components/Art'
import { EASE, Equalizer, Press } from '../shared/components/Motion'
import { Sheet } from '../shared/components/Sheet'
import { MiniWave } from '../shared/components/Chat'
import { artistById, friendById, friends, me, paletteOf, songById, Palette } from '../shared/data'
import { chats, statuses, myStatus, StatusItem, REACTIONS } from '../shared/chatData'

type Props = Partial<typeof args>

export default function VibeStatus(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell immersive scroll={false}>
      {p.who === 'me' ? <Composer {...p} /> : <Viewer {...p} />}
    </Shell>
  )
}

/* ───────────── Viewing a friend's ring ───────────── */

function Viewer({ who, paused: pausedArg }: typeof args) {
  const app = useApp()
  const reduce = useReducedMotion()
  const [ownerIdx, setOwnerIdx] = useState(() => Math.max(0, statuses.findIndex((s) => s.friendId === who)))
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(pausedArg)
  const [reply, setReply] = useState('')
  const [sentReaction, setSentReaction] = useState<string | null>(null)
  useEffect(() => (setOwnerIdx(Math.max(0, statuses.findIndex((s) => s.friendId === who))), setI(0)), [who])
  useEffect(() => setPaused(pausedArg), [pausedArg])

  const owner = statuses[ownerIdx]
  const f = friendById(owner.friendId)
  const item = owner.items[i]
  const song = item.songId ? songById(item.songId) : null
  const chatId = chats.find((c) => c.friendId === f.id)?.id ?? 'c1'

  const next = () => {
    if (i < owner.items.length - 1) return setI(i + 1)
    if (ownerIdx < statuses.length - 1) return setOwnerIdx(ownerIdx + 1), setI(0)
    app.back()
  }
  const prev = () => (i > 0 ? setI(i - 1) : ownerIdx > 0 ? (setOwnerIdx(ownerIdx - 1), setI(0)) : null)

  return (
    <div className="flex h-full items-center justify-center bg-black">
      <div className="relative flex h-full w-full max-w-[460px] flex-col overflow-hidden bg-[#07070d] sm:my-6 sm:h-[calc(100%-48px)] sm:rounded-[32px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={owner.friendId + i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="absolute inset-0">
            <StoryCanvas item={item} />
          </motion.div>
        </AnimatePresence>

        {/* Progress segments */}
        <div className="relative z-10 flex gap-1 px-3 pt-3">
          {owner.items.map((_, k) => (
            <div key={k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
              {k < i && <div className="h-full w-full bg-white" />}
              {k === i && (
                <motion.div
                  key={owner.friendId + k}
                  className="h-full bg-white"
                  initial={{ width: '0%' }}
                  animate={{ width: paused || reduce ? '35%' : '100%' }}
                  transition={{ duration: paused || reduce ? 0 : 6, ease: 'linear' }}
                  onAnimationComplete={() => !paused && !reduce && next()}
                />
              )}
            </div>
          ))}
        </div>

        <header className="relative z-10 flex items-center gap-3 px-3 pt-3">
          <Avatar name={f.name} color={f.color} size={38} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-white">{f.name}</p>
            <p className="text-xs text-white/60">{item.time} ago</p>
          </div>
          <button aria-label="Close" onClick={app.back} className="flex h-11 w-11 items-center justify-center rounded-full text-white">
            <X size={22} />
          </button>
        </header>

        {/* Tap zones: left goes back, right goes on, hold pauses */}
        <div className="relative z-0 flex flex-1">
          <button aria-label="Previous" className="w-1/3" onClick={prev} onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} />
          <button aria-label="Next" className="flex-1" onClick={next} onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} />
        </div>

        {/* The song snippet that plays while the story shows */}
        {song && (
          <div className="relative z-10 mx-3 mb-3 flex items-center gap-3 rounded-2xl bg-black/45 p-2 pr-3 backdrop-blur">
            <SongArt song={song} className="h-11 w-11" rounded="rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 truncate text-sm font-semibold text-white">
                <Equalizer bars={3} playing={!paused} /> {song.title}
              </p>
              <p className="truncate text-xs text-white/60">{artistById(song.artistId).name} · 15s snippet</p>
            </div>
            <button aria-label="Add to queue" onClick={() => app.addToQueue(song)} className="flex h-10 w-10 items-center justify-center rounded-full text-white">
              <ListPlus size={19} />
            </button>
            <Press label="Play full song" onClick={() => app.playSong(song)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0B0B12]">
              <Play size={16} className="ml-0.5 fill-current" />
            </Press>
          </div>
        )}

        {/* Reply: opens in chat */}
        <div className="relative z-10 px-3 pb-4">
          <div className="mb-2 flex justify-center gap-1">
            {REACTIONS.map((r) => (
              <button
                key={r}
                aria-label={`React ${r}`}
                onClick={() => (setSentReaction(r), app.notify(`Reacted ${r} to ${f.name.split(' ')[0]}’s status`))}
                className={`flex h-10 w-10 items-center justify-center rounded-full text-xl transition-transform duration-150 ${sentReaction === r ? 'scale-110 bg-white/20' : ''}`}
              >
                {r}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!reply.trim()) return
              app.notify('Reply sent in chat')
              app.go('chat', { chatId })
            }}
            className="flex items-center gap-2"
          >
            <input
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
              placeholder={`Reply to ${f.name.split(' ')[0]}…`}
              className="h-12 min-w-0 flex-1 rounded-full border border-white/25 bg-black/30 px-4 text-[15px] text-white outline-none placeholder:text-white/50"
            />
            <Press type="submit" label="Send reply" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full vb-grad text-white">
              <Send size={19} />
            </Press>
          </form>
        </div>
      </div>
    </div>
  )
}

function StoryCanvas({ item }: { item: StatusItem }) {
  const song = item.songId ? songById(item.songId) : null
  const palette: Palette = item.palette ?? (song ? paletteOf(song) : ['#7C3AED', '#EC4899', '#22D3EE'])
  return (
    <Cover palette={palette} shape={item.kind === 'photo' ? 2 : 0} className="h-full w-full" rounded="rounded-none">
      <div className="absolute inset-0 bg-black/35" />
      <div className="absolute inset-x-6 top-1/2 flex -translate-y-1/2 flex-col items-center text-center">
        {item.kind === 'song' && song && (
          <>
            <SongArt song={song} className="aspect-square w-[62%] shadow-2xl" rounded="rounded-[28px]" />
            <span className="mt-5 flex h-7 items-center gap-1.5 rounded-full bg-white/15 px-3 text-xs font-semibold text-white backdrop-blur">
              <Music2 size={13} /> Now playing
            </span>
            {item.text && <p className="mt-3 font-display text-2xl font-bold leading-tight text-white">{item.text}</p>}
          </>
        )}
        {item.kind === 'mood' && (
          <>
            <span className="text-sm font-medium text-white/70">feeling</span>
            <p className="font-display text-6xl font-bold tracking-tight text-white">{item.mood}</p>
          </>
        )}
        {item.kind === 'text' && <p className="font-display text-3xl font-bold leading-tight text-white">{item.text}</p>}
        {item.kind === 'photo' && <p className="mt-[60%] rounded-full bg-black/40 px-4 py-2 text-[15px] text-white backdrop-blur">{item.text}</p>}
        {item.kind === 'voice' && (
          <>
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur">
              <Mic size={32} />
            </span>
            <MiniWave seed={4} progress={0.4} bars={28} light className="mt-6 h-10 w-full" />
            <p className="mt-2 text-sm text-white/70">{item.text}</p>
          </>
        )}
      </div>
    </Cover>
  )
}

/* ───────────── My status: compose, privacy, viewers ───────────── */

const KINDS = [
  { id: 'song', label: 'Song', icon: Music2 },
  { id: 'mood', label: 'Mood', icon: Smile },
  { id: 'photo', label: 'Photo', icon: ImageIcon },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'voice', label: 'Voice', icon: Mic },
] as const

const MOODS = ['Euphoric', 'Mellow', 'Brooding', 'Dreamy', 'Driving', 'Sunny']
const PRIVACY = [
  { id: 'contacts', label: 'My contacts', sub: 'Everyone you’ve added' },
  { id: 'except', label: 'My contacts except…', sub: 'Hide from a few people' },
  { id: 'only', label: 'Only share with…', sub: 'Pick exactly who sees it' },
] as const

function Composer({ kind: kindArg, sheet: sheetArg, privacy: privacyArg }: typeof args) {
  const app = useApp()
  const [kind, setKind] = useState(kindArg)
  const [sheet, setSheet] = useState(sheetArg)
  const [privacy, setPrivacy] = useState(privacyArg)
  const [picked, setPicked] = useState<string[]>(['f4', 'f8'])
  const [text, setText] = useState('hosting a Pass the Aux at 9, who’s in')
  const [mood, setMood] = useState('Euphoric')
  const [mentions, setMentions] = useState<string[]>(['f1'])
  const [recording, setRecording] = useState(false)
  const [secs, setSecs] = useState(0)
  const timer = useRef<ReturnType<typeof setInterval>>()
  useEffect(() => setKind(kindArg), [kindArg])
  useEffect(() => setSheet(sheetArg), [sheetArg])
  useEffect(() => setPrivacy(privacyArg), [privacyArg])
  useEffect(() => () => clearInterval(timer.current), [])

  const s = app.current
  const preview: StatusItem =
    kind === 'song'
      ? { kind: 'song', songId: s.id, text: 'Now playing', time: 'now' }
      : kind === 'mood'
        ? { kind: 'mood', mood, palette: ['#F472B6', '#FBBF24', '#7C3AED'], time: 'now' }
        : kind === 'photo'
          ? { kind: 'photo', text: 'night walk, headphones on', palette: ['#0EA5E9', '#7C3AED', '#0C0A24'], time: 'now' }
          : kind === 'voice'
            ? { kind: 'voice', text: secs ? `0:${String(secs).padStart(2, '0')} / 0:10` : 'Hold to record up to 10 seconds', time: 'now' }
            : { kind: 'text', text, palette: ['#7C3AED', '#22D3EE', '#1E1B4B'], time: 'now' }

  const startRec = () => {
    setRecording(true)
    setSecs(0)
    timer.current = setInterval(() => setSecs((v) => (v >= 10 ? (clearInterval(timer.current), setRecording(false), 10) : v + 1)), 1000)
  }
  const stopRec = () => (clearInterval(timer.current), setRecording(false))
  const shareLabel = privacy === 'contacts' ? 'My contacts' : privacy === 'except' ? `Contacts except ${picked.length}` : `Only ${picked.length} people`

  return (
    <div className="flex h-full items-center justify-center bg-black">
      <div className="relative flex h-full w-full max-w-[460px] flex-col overflow-hidden bg-[#07070d] sm:my-6 sm:h-[calc(100%-48px)] sm:rounded-[32px]">
        <div className="absolute inset-0">
          <StoryCanvas item={preview} />
        </div>

        <header className="relative z-10 flex items-center gap-2 px-3 pt-3">
          <button aria-label="Close" onClick={app.back} className="flex h-11 w-11 items-center justify-center rounded-full text-white">
            <X size={22} />
          </button>
          <p className="flex-1 font-display text-lg font-bold text-white">New Vibe Status</p>
          <button onClick={() => setSheet('viewers')} className="flex h-10 items-center gap-1.5 rounded-full bg-black/40 px-3 text-xs font-semibold text-white backdrop-blur">
            <Eye size={14} /> {myStatus[0].views?.length} viewed yours
          </button>
        </header>

        {/* Kind-specific input, laid over the preview */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-end px-5 pb-4">
          {kind === 'text' && (
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} aria-label="Status text" className="absolute inset-x-6 top-1/3 resize-none bg-transparent text-center font-display text-3xl font-bold leading-tight text-transparent caret-white outline-none" />
          )}
          {kind === 'mood' && (
            <div className="flex flex-wrap justify-center gap-2">
              {MOODS.map((m) => (
                <button key={m} onClick={() => setMood(m)} className={`h-9 rounded-full px-4 text-sm font-semibold backdrop-blur transition-colors duration-150 ${mood === m ? 'bg-white text-[#0B0B12]' : 'bg-black/40 text-white'}`}>
                  {m}
                </button>
              ))}
            </div>
          )}
          {kind === 'voice' && (
            <button
              onPointerDown={startRec}
              onPointerUp={stopRec}
              onPointerLeave={() => recording && stopRec()}
              aria-label="Hold to record"
              className={`flex h-20 w-20 items-center justify-center rounded-full text-white transition-transform duration-150 ${recording ? 'scale-110 bg-magenta' : 'vb-grad'}`}
            >
              <Mic size={30} />
            </button>
          )}
          {kind === 'song' && (
            <p className="rounded-full bg-black/40 px-4 py-2 text-center text-xs text-white/80 backdrop-blur">Filled in from what’s playing: {s.title}</p>
          )}
          {kind === 'photo' && (
            <button onClick={() => app.notify('Opening your photos')} className="flex h-10 items-center gap-2 rounded-full bg-black/40 px-4 text-sm font-semibold text-white backdrop-blur">
              <ImageIcon size={16} /> Choose another photo
            </button>
          )}
        </div>

        {/* Bottom tray: kind, mentions, privacy, post */}
        <div className="relative z-10 border-t border-white/10 bg-[#0b0b12]/90 px-3 pb-4 pt-3 backdrop-blur">
          <div className="no-scrollbar flex gap-1 overflow-x-auto">
            {KINDS.map((k) => (
              <button key={k.id} onClick={() => setKind(k.id)} className={`flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors duration-150 ${kind === k.id ? 'bg-white text-[#0B0B12]' : 'text-white/70'}`}>
                <k.icon size={15} /> {k.label}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button onClick={() => setSheet('mention')} className="flex h-11 min-w-0 items-center gap-1.5 rounded-full bg-white/10 px-3 text-sm text-white">
              <AtSign size={16} className="shrink-0" />
              <span className="truncate">{mentions.length ? mentions.map((id) => friendById(id).name.split(' ')[0]).join(', ') : 'Mention'}</span>
            </button>
            <button onClick={() => setSheet('privacy')} className="flex h-11 min-w-0 flex-1 items-center gap-1.5 rounded-full bg-white/10 px-3 text-sm text-white">
              <Lock size={15} className="shrink-0" />
              <span className="truncate">{shareLabel}</span>
              <ChevronRight size={15} className="ml-auto shrink-0 text-white/50" />
            </button>
            <Press label="Post status" onClick={() => (app.notify('Vibe Status posted for 24 hours'), app.back())} className="flex h-11 shrink-0 items-center gap-1.5 rounded-full vb-grad px-4 text-sm font-semibold text-white">
              Post <Send size={15} />
            </Press>
          </div>
        </div>
      </div>

      {/* Privacy */}
      <Sheet open={sheet === 'privacy'} onClose={() => setSheet('none')} title="Who sees this status">
        <div className="px-5">
          {PRIVACY.map((p) => (
            <button key={p.id} onClick={() => setPrivacy(p.id)} className="flex min-h-[60px] w-full items-center gap-3 py-2 text-left">
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${privacy === p.id ? 'border-accent' : 'border-line'}`}>{privacy === p.id && <span className="h-2.5 w-2.5 rounded-full bg-accent" />}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] text-ink">{p.label}</span>
                <span className="block text-xs text-muted">{p.sub}</span>
              </span>
            </button>
          ))}
          {privacy !== 'contacts' && (
            <>
              <p className="mb-1 mt-3 text-xs font-semibold text-faint">{privacy === 'except' ? 'Hide from' : 'Share with'}</p>
              <ul>
                {friends.map((f) => {
                  const on = picked.includes(f.id)
                  return (
                    <li key={f.id}>
                      <button onClick={() => setPicked((l) => (on ? l.filter((x) => x !== f.id) : [...l, f.id]))} className="flex h-14 w-full items-center gap-3 text-left">
                        <Avatar name={f.name} color={f.color} size={36} />
                        <span className="flex-1 text-[15px] text-ink">{f.name}</span>
                        <span className={`flex h-6 w-6 items-center justify-center rounded-md border ${on ? 'border-transparent vb-grad text-white' : 'border-line'}`}>{on && <Check size={14} />}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
          <button onClick={() => setSheet('none')} className="mt-4 h-12 w-full rounded-full bg-ink text-sm font-semibold text-bg">
            Done
          </button>
        </div>
      </Sheet>

      {/* Mentions */}
      <Sheet open={sheet === 'mention'} onClose={() => setSheet('none')} title="Mention Buds or groups">
        <ul className="px-5">
          {[...friends.slice(0, 6).map((f) => ({ id: f.id, name: f.name, color: f.color, sub: `@${f.username}` })), ...chats.filter((c) => c.kind === 'group').map((c) => ({ id: c.id, name: c.title, color: c.color, sub: 'Group' }))].map((x) => {
            const on = mentions.includes(x.id)
            return (
              <li key={x.id}>
                <button onClick={() => setMentions((l) => (on ? l.filter((y) => y !== x.id) : [...l, x.id]))} className="flex h-14 w-full items-center gap-3 text-left">
                  <Avatar name={x.name} color={x.color} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] text-ink">{x.name}</span>
                    <span className="block text-xs text-muted">{x.sub}</span>
                  </span>
                  <span className={`flex h-6 w-6 items-center justify-center rounded-md border ${on ? 'border-transparent vb-grad text-white' : 'border-line'}`}>{on && <Check size={14} />}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </Sheet>

      {/* Viewers of my current status */}
      <Sheet open={sheet === 'viewers'} onClose={() => setSheet('none')} title={`Viewed by ${myStatus[0].views?.length}`}>
        <div className="px-5">
          <div className="flex items-center gap-3 rounded-2xl bg-raised p-3">
            <SongArt song={songById(myStatus[0].songId!)} className="h-12 w-12" rounded="rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{songById(myStatus[0].songId!).title}</p>
              <p className="text-xs text-muted">Your status · {myStatus[0].time} ago · disappears in 23h</p>
            </div>
          </div>
          <ul className="mt-2">
            {myStatus[0].views!.map((id, k) => {
              const f = friendById(id)
              const chatId = chats.find((c) => c.friendId === id)?.id ?? 'c1'
              return (
                <li key={id}>
                  <button onClick={() => app.go('chat', { chatId })} className="flex h-14 w-full items-center gap-3 text-left">
                    <Avatar name={f.name} color={f.color} size={38} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] text-ink">{f.name}</span>
                      <span className="block text-xs text-muted">{5 + k * 4}m ago</span>
                    </span>
                    {k === 0 && <span className="text-lg">💜</span>}
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="mt-2 text-center text-xs text-faint">Replies open in your chat with that Bud</p>
        </div>
      </Sheet>
    </div>
  )
}

export const args = {
  who: 'f1',
  paused: false,
  kind: 'song',
  sheet: 'none',
  privacy: 'contacts',
}

export const argTypes = {
  who: { control: 'select', options: ['f1', 'f5', 'f3', 'f2', 'me'] },
  paused: { control: 'boolean' },
  kind: { control: 'select', options: ['song', 'mood', 'photo', 'text', 'voice'] },
  sheet: { control: 'select', options: ['none', 'privacy', 'mention', 'viewers'] },
  privacy: { control: 'radio', options: ['contacts', 'except', 'only'] },
}
