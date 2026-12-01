import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useTransform } from 'framer-motion'
import { Reply, Play, Pause, Star, Forward, Ban, ListPlus, ListMusic, Headphones, Bell, BellRing, CalendarDays, MapPin, Eye, Flame } from 'lucide-react'

import { useApp } from '../../shared/store'
import { Avatar, Cover, SongArt } from '../../shared/components/Art'
import { MiniWave, Ticks } from '../../shared/components/Chat'
import { Message } from '../../shared/chatData'
import { Song, artistById, friendById, me, playlistById, songById, fmt } from '../../shared/data'
import { RingBurst } from '../../shared/motion/RingBurst'
import { SingingWave } from '../../shared/motion/SingingWave'
import { useVox } from '../../shared/motion/useVox'

/** What a song card can do with itself: open the player out of its own frame, or pour itself into the Orb. */
export const SongCardFx = createContext<{ open: (el: HTMLElement, s: Song) => void; pull: (el: HTMLElement, s: Song) => void } | null>(null)

export function Bubble({
  msg: m,
  isGroup,
  first,
  last,
  quoted,
  highlight,
  match,
  onQuoteTap,
  onReply,
  onLongPress,
  onVote,
  burst = 0,
  dropped,
  onQuickReact,
}: {
  msg: Message
  isGroup: boolean
  first: boolean
  last: boolean
  quoted?: Message
  highlight: boolean
  match: boolean
  onQuoteTap: () => void
  onReply: () => void
  onLongPress: () => void
  onVote: (i: number) => void
  /** Bumped on each reaction: two echo rings leave the bubble. */
  burst?: number
  /** Arrived as a Drop-to-Send droplet: blooms out of the landing point instead of sliding in. */
  dropped?: boolean
  onQuickReact?: () => void
}) {
  const v = useVox()
  const mine = m.from === 'me'
  const sender = mine ? null : friendById(m.from)
  const x = useMotionValue(0)
  const replyOpacity = useTransform(x, [0, 56], [0, 1])
  const [hold, setHold] = useState<ReturnType<typeof setTimeout> | null>(null)
  const bare = m.type === 'sticker'
  const card = m.type === 'song' || m.type === 'track' || m.type === 'playlist' || m.type === 'poll' || m.type === 'event'

  const meta = (
    <span className={`ml-2 inline-flex translate-y-1 items-center gap-1 whitespace-nowrap align-bottom text-[10.5px] tabular-nums ${mine ? 'text-white/70' : 'text-faint'}`}>
      {m.starred && <Star size={10} className="fill-current" />}
      {m.edited && 'edited ·'}
      {m.time}
      {mine && <Ticks tick={m.tick} onBubble />}
    </span>
  )

  return (
    <div className={`relative flex items-end gap-1.5 ${mine ? 'justify-end' : 'justify-start'} ${first ? 'mt-2.5' : 'mt-[3px]'} ${m.reactions?.length ? 'mb-3.5' : ''}`}>
      <motion.span style={{ opacity: replyOpacity }} className="absolute left-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-raised text-ink">
        <Reply size={16} />
      </motion.span>
      {isGroup && !mine && <div className="w-7 shrink-0">{last && sender && <Avatar name={sender.name} color={sender.color} size={28} />}</div>}

      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0, right: 0.5 }}
        style={{ x }}
        onDragStart={() => hold && clearTimeout(hold)}
        onDragEnd={(_, info) => info.offset.x > 56 && onReply()}
        onPointerDown={() => setHold(setTimeout(onLongPress, 450))}
        onPointerUp={() => hold && clearTimeout(hold)}
        onPointerLeave={() => hold && clearTimeout(hold)}
        onContextMenu={(e) => {
          e.preventDefault()
          onLongPress()
        }}
        onDoubleClick={onQuickReact}
        initial={dropped ? (v.still ? { opacity: 0 } : { clipPath: 'circle(14px at 88% 92%)', scale: 0.92 }) : false}
        animate={
          dropped
            ? v.still
              ? { opacity: 1 }
              : { clipPath: 'circle(220% at 88% 92%)', scale: highlight ? [1, 1.03, 1] : 1 }
            : highlight
              ? { scale: [1, 1.03, 1] }
              : { scale: 1 }
        }
        transition={dropped ? { duration: v.dur('expressive'), ease: [0.23, 1, 0.32, 1] } : { duration: 0.3 }}
        className={`relative max-w-[82%] select-none sm:max-w-[68%] ${card ? 'w-[290px]' : ''}`}
      >
        <RingBurst trigger={burst} color={mine ? '#C4B5FD' : '#22D3EE'} radius="18px" />
        {bare ? (
          <div className="text-right">
            <span className="block text-[84px] leading-none">{m.sticker}</span>
            <span className="text-[10.5px] text-faint">{m.time}</span>
          </div>
        ) : (
          <div
            className={`relative px-3 py-2 text-[15px] leading-snug transition-[box-shadow] duration-200 ${mine ? 'bg-violet text-white' : 'bg-raised text-ink'} ${
              mine ? `rounded-[18px] ${last ? 'rounded-br-[6px]' : ''} ${first ? '' : 'rounded-tr-[8px]'}` : `rounded-[18px] ${last ? 'rounded-bl-[6px]' : ''} ${first ? '' : 'rounded-tl-[8px]'}`
            } ${highlight ? 'ring-2 ring-cyan' : match ? 'ring-2 ring-warn/70' : ''}`}
          >
            {last && (
              <svg width="9" height="13" viewBox="0 0 9 13" className={`absolute bottom-0 ${mine ? '-right-[6px] text-violet' : '-left-[6px] -scale-x-100 text-raised'}`} aria-hidden>
                <path d="M0 0 C0 7 3 11 9 13 L0 13 Z" fill="currentColor" />
              </svg>
            )}
            {isGroup && !mine && first && sender && (
              <p className="mb-0.5 text-[13px] font-semibold" style={{ color: sender.color }}>
                {sender.name.split(' ')[0]}
                {['f2'].includes(m.from) && <span className="ml-1.5 rounded bg-white/10 px-1 text-[9.5px] font-bold uppercase text-muted">Admin</span>}
              </p>
            )}
            {m.forwarded && (
              <p className={`mb-0.5 flex items-center gap-1 text-[11.5px] italic ${mine ? 'text-white/70' : 'text-faint'}`}>
                <Forward size={12} /> Forwarded
              </p>
            )}
            {quoted && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onQuoteTap()
                }}
                className={`mb-1.5 block w-full rounded-lg border-l-[3px] px-2 py-1 text-left ${mine ? 'border-cyan bg-black/20' : 'border-violet bg-black/15'}`}
              >
                <span className={`block text-[12px] font-semibold ${mine ? 'text-cyan' : 'text-accent'}`}>{quoted.from === 'me' ? 'You' : friendById(quoted.from).name.split(' ')[0]}</span>
                <span className={`line-clamp-1 text-[13px] ${mine ? 'text-white/80' : 'text-muted'}`}>{snippet(quoted)}</span>
              </button>
            )}

            {m.deleted ? (
              <p className={`flex items-center gap-1.5 italic ${mine ? 'text-white/70' : 'text-faint'}`}>
                <Ban size={14} /> {mine ? 'You deleted this message' : 'This message was deleted'}
                {meta}
              </p>
            ) : (
              <Body m={m} mine={mine} meta={meta} onVote={onVote} />
            )}
          </div>
        )}
        {/* Reactions */}
        {!!m.reactions?.length && (
          <span className={`absolute -bottom-3.5 flex h-6 items-center gap-0.5 rounded-full border border-line bg-surface px-1.5 text-[13px] shadow ${mine ? 'right-3' : 'left-3'}`}>
            {Array.from(new Set(m.reactions)).map((r) => (
              <span key={r}>{r}</span>
            ))}
            {m.reactions.length > 1 && <span className="ml-0.5 text-[11px] tabular-nums text-muted">{m.reactions.length}</span>}
          </span>
        )}
      </motion.div>
    </div>
  )
}

function Body({ m, mine, meta, onVote }: { m: Message; mine: boolean; meta: React.ReactNode; onVote: (i: number) => void }) {
  if (m.type === 'song' || m.type === 'track') return <SongCard m={m} mine={mine} meta={meta} />
  if (m.type === 'playlist') return <PlaylistCard m={m} mine={mine} meta={meta} />
  if (m.type === 'voice') return <VoiceNote m={m} mine={mine} meta={meta} />
  if (m.type === 'viewOnce') return <ViewOnce mine={mine} meta={meta} />
  if (m.type === 'poll') return <Poll m={m} mine={mine} meta={meta} onVote={onVote} />
  if (m.type === 'event') return <EventCard m={m} mine={mine} meta={meta} />
  if (m.type === 'gif' || m.type === 'photo')
    return (
      <div className="-mx-1.5 -mt-0.5">
        <Cover palette={m.palette ?? ['#7C3AED', '#EC4899', '#22D3EE']} shape={2} className="aspect-[4/3] w-60" rounded="rounded-xl">
          {m.type === 'gif' && <span className="absolute left-2 top-2 rounded bg-black/50 px-1.5 text-[10px] font-bold text-white">GIF</span>}
        </Cover>
        <p className="px-1.5 pt-1 text-right">{meta}</p>
      </div>
    )
  if (m.type === 'link' && m.link)
    return (
      <div>
        <a href="#" onClick={(e) => e.preventDefault()} className={`-mx-1.5 -mt-0.5 mb-1.5 block overflow-hidden rounded-xl ${mine ? 'bg-black/20' : 'bg-black/15'}`}>
          <Cover palette={m.link.palette} shape={0} className="h-28 w-full" rounded="rounded-none" />
          <span className="block px-2.5 py-2">
            <span className="block text-[13px] font-semibold">{m.link.title}</span>
            <span className={`line-clamp-2 block text-[12px] ${mine ? 'text-white/75' : 'text-muted'}`}>{m.link.desc}</span>
            <span className={`mt-0.5 block text-[11px] ${mine ? 'text-white/60' : 'text-faint'}`}>{m.link.host}</span>
          </span>
        </a>
        <p className="whitespace-pre-wrap break-words">
          <span className="text-cyan underline decoration-cyan/40">{m.link.host}</span> {m.text}
          {meta}
        </p>
      </div>
    )
  return (
    <p className="whitespace-pre-wrap break-words">
      <Mentions text={m.text ?? ''} />
      {meta}
    </p>
  )
}

function Mentions({ text }: { text: string }) {
  return (
    <>
      {text.split(/(@\w+)/g).map((part, i) =>
        part.startsWith('@') ? (
          <span key={i} className="font-semibold text-cyan">
            {part}
          </span>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  )
}

function SongCard({ m, mine, meta }: { m: Message; mine: boolean; meta: React.ReactNode }) {
  const app = useApp()
  const fx = useContext(SongCardFx)
  const s = songById(m.songId ?? 's1')
  const cardRef = useRef<HTMLDivElement>(null)
  const playBtn = useRef<HTMLButtonElement>(null)
  const isNow = app.current.id === s.id
  const p = isNow ? app.progress : 0
  const sub = mine ? 'text-white/70' : 'text-muted'
  return (
    <div>
      <div ref={cardRef} className={`-mx-1.5 -mt-0.5 rounded-xl p-2 ${mine ? 'bg-black/20' : 'bg-black/15'}`}>
        {/* Tap the head: the player opens out of this exact card */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            cardRef.current && fx?.open(cardRef.current, s)
          }}
          className="flex w-full items-center gap-2.5 text-left"
          aria-label={`Open ${s.title} in the player`}
        >
          <SongArt song={s} className="h-14 w-14" rounded="rounded-lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold">{s.title}</p>
            <p className={`truncate text-[12px] ${sub}`}>{artistById(s.artistId).name}</p>
            {m.type === 'track' && <p className="mt-0.5 text-[11px] font-semibold text-cyan">From {fmt(m.at ?? 0)}</p>}
          </div>
        </button>
        <div className="mt-2 flex items-center gap-2">
          {/* Play: the card pours itself into the Orb as a droplet and starts there */}
          <button
            ref={playBtn}
            aria-label={isNow && app.playing ? 'Pause' : `Play ${s.title} in the Orb`}
            onClick={(e) => {
              e.stopPropagation()
              if (isNow) return app.toggle()
              playBtn.current && fx ? fx.pull(playBtn.current, s) : app.playSong(s)
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#0B0B12]"
          >
            {isNow && app.playing ? <Pause size={15} className="fill-current" /> : <Play size={15} className="ml-0.5 fill-current" />}
          </button>
          <div className="relative min-w-0 flex-1">
            <MiniWave seed={Number(s.id.slice(1))} progress={p} light={mine} />
            {m.echo && (
              <span className="absolute -top-3 flex -translate-x-1/2 flex-col items-center" style={{ left: `${Math.min(92, (m.echo.at / s.duration) * 100 * 2.4)}%` }} title={`Echo at ${fmt(m.echo.at)}`}>
                <span className="text-[13px] leading-none">{m.echo.emoji}</span>
                <span className="mt-0.5 h-3 w-px bg-cyan" />
              </span>
            )}
          </div>
          <span className={`w-9 text-right text-[11px] tabular-nums ${sub}`}>{isNow ? fmt(p * s.duration) : fmt(s.duration)}</span>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-1">
          {[
            { icon: ListPlus, label: 'Queue', run: () => app.addToQueue(s) },
            { icon: ListMusic, label: 'Playlist', run: () => app.openMenu(s) },
            { icon: Headphones, label: 'Together', run: () => (app.playSong(s), app.go('room')) },
          ].map((a) => (
            <button key={a.label} onClick={a.run} className={`flex h-8 items-center justify-center gap-1 rounded-lg text-[11.5px] font-semibold ${mine ? 'bg-white/10 text-white' : 'bg-white/5 text-ink'}`}>
              <a.icon size={13} /> {a.label}
            </button>
          ))}
        </div>
      </div>
      <p className="pt-1.5">
        {m.text && <Mentions text={m.text} />}
        {meta}
      </p>
    </div>
  )
}

function PlaylistCard({ m, mine, meta }: { m: Message; mine: boolean; meta: React.ReactNode }) {
  const app = useApp()
  const pl = playlistById(m.playlistId ?? 'p1')
  return (
    <div>
      <button onClick={() => app.go('playlist', { playlistId: pl.id })} className={`-mx-1.5 -mt-0.5 flex w-[calc(100%+12px)] items-center gap-2.5 rounded-xl p-2 text-left ${mine ? 'bg-black/20' : 'bg-black/15'}`}>
        <Cover palette={pl.palette} shape={pl.shape} className="h-14 w-14" rounded="rounded-lg" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-semibold">{pl.title}</span>
          <span className={`block truncate text-[12px] ${mine ? 'text-white/70' : 'text-muted'}`}>Playlist · {pl.songIds.length} songs</span>
        </span>
        <span
          role="button"
          aria-label="Play playlist"
          onClick={(e) => {
            e.stopPropagation()
            app.playSong(songById(pl.songIds[0]), pl.songIds, pl.title)
          }}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0B0B12]"
        >
          <Play size={15} className="ml-0.5 fill-current" />
        </span>
      </button>
      <p className="pt-1.5">
        {m.text}
        {meta}
      </p>
    </div>
  )
}

function VoiceNote({ m, mine, meta }: { m: Message; mine: boolean; meta: React.ReactNode }) {
  const [playing, setPlaying] = useState(false)
  const [p, setP] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [played, setPlayed] = useState(!!m.played || mine)
  const [transcript, setTranscript] = useState(false)
  const dur = m.duration ?? 20
  const color = mine ? me.color : friendById(m.from).color
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setP((v) => (v >= 1 ? (setPlaying(false), 0) : v + (0.2 * speed) / dur)), 200)
    return () => clearInterval(id)
  }, [playing, speed, dur])
  return (
    <div className="w-[230px]">
      <div className="flex items-center gap-2">
        <button
          aria-label={playing ? 'Pause voice note' : 'Play voice note'}
          onClick={() => {
            setPlaying(!playing)
            setPlayed(true)
          }}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${mine ? 'bg-white text-violet' : 'bg-ink text-bg'}`}
        >
          {playing ? <Pause size={15} className="fill-current" /> : <Play size={15} className="ml-0.5 fill-current" />}
        </button>
        <div className="min-w-0 flex-1">
          <SingingWave
            progress={p}
            playing={playing}
            color={color}
            onSeek={(np) => {
              setP(np)
              setPlayed(true)
            }}
            base={mine ? 'rgba(255,255,255,.35)' : 'var(--vb-line)'}
            lit={mine ? '#fff' : 'var(--vb-ink)'}
          />
          <div className={`mt-0.5 flex items-center gap-1.5 text-[11px] tabular-nums ${mine ? 'text-white/70' : 'text-faint'}`}>
            {!played && <span className="h-1.5 w-1.5 rounded-full bg-cyan" aria-label="Not played yet" />}
            {fmt(playing || p ? p * dur : dur)}
          </div>
        </div>
        <button onClick={() => setSpeed(speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1)} className={`h-7 shrink-0 rounded-full px-2 text-[11px] font-bold tabular-nums ${mine ? 'bg-white/15 text-white' : 'bg-white/10 text-ink'}`}>
          {speed}×
        </button>
      </div>
      {m.transcript && (
        <button onClick={() => setTranscript(!transcript)} className={`mt-1.5 block text-left text-[12px] ${mine ? 'text-white/80' : 'text-muted'}`}>
          {transcript ? m.transcript : 'View transcript'}
        </button>
      )}
      <p className="text-right">{meta}</p>
    </div>
  )
}

function ViewOnce({ mine, meta }: { mine: boolean; meta: React.ReactNode }) {
  const [opened, setOpened] = useState(false)
  return (
    <button onClick={() => setOpened(true)} disabled={opened} className="flex items-center gap-2 text-left">
      <span className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-dashed ${opened ? 'border-faint text-faint' : 'border-cyan text-cyan'}`}>
        {opened ? <Eye size={14} /> : <Flame size={14} />}
      </span>
      <span className={`text-[14px] font-medium ${opened ? (mine ? 'text-white/60' : 'text-faint') : ''}`}>{opened ? 'Opened' : 'Photo · view once'}</span>
      {meta}
    </button>
  )
}

function Poll({ m, mine, meta, onVote }: { m: Message; mine: boolean; meta: React.ReactNode; onVote: (i: number) => void }) {
  const poll = m.poll!
  const total = poll.options.reduce((a, o) => a + o.votes.length, 0)
  return (
    <div>
      <p className="font-semibold">{poll.q}</p>
      <p className={`text-[11.5px] ${mine ? 'text-white/70' : 'text-faint'}`}>Tap to vote · {total} votes</p>
      <div className="mt-2 flex flex-col gap-1.5">
        {poll.options.map((o, i) => {
          const pct = total ? o.votes.length / total : 0
          const voted = o.votes.includes('me')
          return (
            <button key={o.label} onClick={() => onVote(i)} className="relative overflow-hidden rounded-lg bg-black/20 px-2.5 py-2 text-left text-[13.5px]">
              <motion.span className={`absolute inset-y-0 left-0 ${voted ? 'bg-cyan/35' : 'bg-white/10'}`} animate={{ width: `${pct * 100}%` }} transition={{ duration: 0.25 }} />
              <span className="relative flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  <span className={`h-3.5 w-3.5 rounded-full border-2 ${voted ? 'border-cyan bg-cyan' : 'border-current opacity-60'}`} />
                  {o.label}
                </span>
                <span className="flex items-center gap-1 tabular-nums">
                  <span className="flex -space-x-1.5">
                    {o.votes.slice(0, 3).map((v) => (v === 'me' ? null : <Avatar key={v} name={friendById(v).name} color={friendById(v).color} size={16} />))}
                  </span>
                  {o.votes.length}
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <p className="pt-1 text-right">{meta}</p>
    </div>
  )
}

function EventCard({ m, mine, meta }: { m: Message; mine: boolean; meta: React.ReactNode }) {
  const app = useApp()
  const e = m.event!
  const [rsvp, setRsvp] = useState<'Going' | 'Maybe' | 'Can’t'>(e.going.includes('me') ? 'Going' : 'Maybe')
  const [remind, setRemind] = useState(true)
  return (
    <div>
      <div className={`-mx-1.5 -mt-0.5 rounded-xl p-3 ${mine ? 'bg-black/20' : 'bg-black/15'}`}>
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan">
          <CalendarDays size={12} /> Listening party
        </p>
        <p className="mt-1 text-[16px] font-semibold">{e.title}</p>
        <p className={`text-[12.5px] ${mine ? 'text-white/75' : 'text-muted'}`}>{e.when}</p>
        <p className={`flex items-center gap-1 text-[12.5px] ${mine ? 'text-white/75' : 'text-muted'}`}>
          <MapPin size={12} /> {e.where}
        </p>
        <div className="mt-2 flex items-center gap-2">
          <span className="flex -space-x-1.5">
            {e.going.filter((g) => g !== 'me').map((g) => (
              <Avatar key={g} name={friendById(g).name} color={friendById(g).color} size={20} ring />
            ))}
          </span>
          <span className={`text-[12px] ${mine ? 'text-white/75' : 'text-muted'}`}>{e.going.length} going · {e.maybe.length} maybe</span>
          <button aria-label={remind ? 'Reminder on' : 'Reminder off'} onClick={() => (setRemind(!remind), app.notify(remind ? 'Reminder off' : 'We’ll remind you 15 min before'))} className="ml-auto flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
            {remind ? <BellRing size={14} className="text-cyan" /> : <Bell size={14} />}
          </button>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-full bg-black/20 p-1">
          {(['Going', 'Maybe', 'Can’t'] as const).map((r) => (
            <button key={r} onClick={() => setRsvp(r)} className={`h-8 rounded-full text-[12.5px] font-semibold transition-colors duration-150 ${rsvp === r ? 'bg-white text-[#0B0B12]' : ''}`}>
              {r}
            </button>
          ))}
        </div>
      </div>
      <p className="pt-1 text-right">{meta}</p>
    </div>
  )
}

export function snippet(m: Message) {
  if (m.type === 'song' || m.type === 'track') return `Song · ${songById(m.songId ?? 's1').title}`
  if (m.type === 'voice') return `Voice note · ${fmt(m.duration ?? 0)}`
  if (m.type === 'playlist') return `Playlist · ${playlistById(m.playlistId ?? 'p1').title}`
  if (m.type === 'poll') return `Poll: ${m.poll?.q}`
  if (m.type === 'event') return `Event: ${m.event?.title}`
  if (m.type === 'viewOnce') return 'Photo'
  return m.text ?? ''
}
