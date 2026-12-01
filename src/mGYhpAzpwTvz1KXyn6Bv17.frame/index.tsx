import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, Sparkles, ArrowRight, Play, Mic, BarChart3, BadgeCheck, Radio, ChevronDown } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { ArtistImage, Cover, SongArt } from '../shared/components/Art'
import { EASE, Press, stagger } from '../shared/components/Motion'
import { SectionTitle, Toggle } from '../shared/components/Ui'
import { MiniWave } from '../shared/components/Chat'
import { artists, artistById, genres, songs, songById, Song, fmt } from '../shared/data'
import { channels } from '../shared/chatData'

type Props = Partial<typeof args>

export default function Explore(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="explore">
      <ExploreBody {...p} />
    </Shell>
  )
}

function ExploreBody({ prompt: promptArg, described, dial: dialArg, humanOnly: humanArg }: typeof args) {
  const app = useApp()
  const [prompt, setPrompt] = useState(promptArg)
  const [result, setResult] = useState<string | null>(described ? promptArg : null)
  const [dial, setDial] = useState(dialArg)
  const [humanOnly, setHumanOnly] = useState(humanArg)
  const [from, setFrom] = useState('a1')
  const [to, setTo] = useState('a12')
  const [openChannel, setOpenChannel] = useState<string | null>('ch1')
  useEffect(() => setPrompt(promptArg), [promptArg])
  useEffect(() => setResult(described ? promptArg : null), [described, promptArg])
  useEffect(() => setDial(dialArg), [dialArg])
  useEffect(() => setHumanOnly(humanArg), [humanArg])

  const pool = humanOnly ? songs.filter((s) => !AI_ASSISTED.includes(s.artistId)) : songs
  const mix = useMemo(() => (result ? describeMix(result, pool) : []), [result, pool])
  const dialPicks = useMemo(() => {
    const sorted = [...pool].sort((a, b) => b.plays - a.plays)
    const start = Math.round((dial / 100) * (sorted.length - 4))
    return sorted.slice(start, start + 4)
  }, [dial, pool])
  const bridge = useMemo(() => buildBridge(from, to, pool), [from, to, pool])

  return (
    <div className="mx-auto max-w-[1100px] pb-8 pt-3 lg:pt-6">
      <header className="flex items-center gap-3 px-5 lg:px-8">
        <h1 className="flex-1 font-display text-[28px] font-bold tracking-tight">Explore</h1>
        <label className="flex h-11 items-center gap-2.5 rounded-full px-1 text-sm text-muted">
          <BadgeCheck size={17} className={humanOnly ? 'text-cyan' : ''} />
          <span className="whitespace-nowrap">Human-made only</span>
          <Toggle on={humanOnly} onChange={(v) => (setHumanOnly(v), app.notify(v ? 'Showing human-made music only' : 'Showing everything'))} label="Human-made only" />
        </label>
      </header>

      <button onClick={() => app.go('search')} className="glass mx-5 mt-3 flex h-12 w-[calc(100%-40px)] items-center gap-3 rounded-full px-4 text-left text-[15px] text-faint lg:mx-8 lg:w-[calc(100%-64px)]">
        <Search size={19} /> Artists, songs, Buds, channels
      </button>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6 lg:px-8">
        <div className="min-w-0">
          {/* Describe it: the main way in */}
          <section className="px-5 lg:px-0">
            <div className="rounded-[28px] border border-line bg-surface p-5">
              <h2 className="font-display text-2xl font-bold tracking-tight text-ink">Describe it</h2>
              <p className="mt-1 text-sm text-muted">Say what it should feel like. We’ll build the mix.</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (prompt.trim()) setResult(prompt.trim())
                }}
                className="mt-4 flex items-end gap-2 rounded-[22px] bg-raised p-2 pl-4"
              >
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={2}
                  placeholder="rainy tram ride, a bit hopeful, no sad piano"
                  className="min-w-0 flex-1 resize-none bg-transparent py-2 text-[15px] leading-snug text-ink outline-none placeholder:text-faint"
                />
                <Press type="submit" label="Build mix" className="flex h-11 shrink-0 items-center gap-1.5 rounded-full vb-grad px-4 text-sm font-semibold text-white">
                  <Sparkles size={16} /> Build
                </Press>
              </form>
              <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => (setPrompt(s), setResult(s))} className="h-8 shrink-0 whitespace-nowrap rounded-full border border-line px-3 text-xs font-medium text-muted transition-colors duration-150 hover:text-ink">
                    {s}
                  </button>
                ))}
              </div>
              <AnimatePresence initial={false}>
                {result && (
                  <motion.div key={result} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease: EASE }} className="mt-5 border-t border-line pt-4">
                    <div className="flex items-center gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-lg font-bold text-ink">“{result}”</p>
                        <p className="text-xs text-muted">{mix.length} songs · {tagsFor(result).join(' · ')}</p>
                      </div>
                      <Press label="Play mix" onClick={() => app.playSong(mix[0], mix.map((s) => s.id), result)} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-bg">
                        <Play size={20} className="ml-0.5 fill-current" />
                      </Press>
                    </div>
                    <ul className="mt-3">
                      {mix.map((s, i) => (
                        <motion.li key={s.id} {...stagger(i)}>
                          <button onClick={() => app.playSong(s, mix.map((x) => x.id), result)} className="flex w-full items-center gap-3 rounded-xl py-1.5 text-left">
                            <SongArt song={s} className="h-11 w-11" rounded="rounded-lg" />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[15px] text-ink">{s.title}</span>
                              <span className="block truncate text-xs text-muted">{artistById(s.artistId).name}</span>
                            </span>
                            <span className="text-xs tabular-nums text-faint">{fmt(s.duration)}</span>
                          </button>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* Discovery Dial + Bridge Builder */}
          <section className="mt-8 grid gap-8 px-5 md:grid-cols-2 md:gap-6 lg:px-0">
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-ink">Discovery Dial</h2>
              <p className="text-[13px] text-muted">Turn from familiar towards the unknown</p>
              <DiscoveryDial value={dial} onChange={setDial} />
              <ul className="mt-3 flex flex-col gap-1">
                {dialPicks.map((s) => (
                  <li key={s.id}>
                    <button onClick={() => app.playSong(s, dialPicks.map((x) => x.id), 'Discovery Dial')} className="flex w-full items-center gap-3 rounded-xl py-1 text-left">
                      <SongArt song={s} className="h-10 w-10" rounded="rounded-lg" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-ink">{s.title}</span>
                        <span className="block truncate text-xs text-muted">{artistById(s.artistId).name}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-ink">Bridge Builder</h2>
              <p className="text-[13px] text-muted">A path of songs from one artist to another</p>
              <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <ArtistPick value={from} onChange={setFrom} label="From" />
                <ArrowRight size={18} className="text-faint" />
                <ArtistPick value={to} onChange={setTo} label="To" />
              </div>
              <ol className="relative mt-4 ml-5 border-l border-dashed border-line">
                {bridge.map((s, i) => (
                  <li key={s.id + i} className="relative pb-2 pl-5 last:pb-0">
                    <span className={`absolute -left-[5px] top-4 h-2.5 w-2.5 rounded-full ${i === 0 || i === bridge.length - 1 ? 'vb-grad' : 'bg-line'}`} />
                    <button onClick={() => app.playSong(s, bridge.map((x) => x.id), 'Bridge')} className="flex w-full items-center gap-3 py-1 text-left">
                      <SongArt song={s} className="h-9 w-9" rounded="rounded-lg" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-ink">{s.title}</span>
                        <span className="block truncate text-xs text-muted">{artistById(s.artistId).name} · {s.bpm} bpm</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              <button onClick={() => app.playSong(bridge[0], bridge.map((x) => x.id), 'Bridge')} className="mt-3 flex h-10 items-center gap-2 rounded-full bg-raised px-4 text-sm font-semibold text-ink">
                <Play size={14} className="fill-current" /> Play the bridge
              </button>
            </div>
          </section>

          {/* Genres */}
          <section className="mt-10">
            <SectionTitle title="Browse by genre" sub="Twelve doors in" action={null} />
            <div className="grid grid-cols-2 gap-2.5 px-5 sm:grid-cols-3 lg:grid-cols-4 lg:px-0">
              {genres.map((g, i) => (
                <motion.button
                  key={g.name}
                  {...stagger(i)}
                  onClick={() => app.go('search')}
                  className="relative h-20 overflow-hidden rounded-2xl p-3 text-left"
                  style={{ background: `color-mix(in srgb, ${g.color} 78%, #0b0b12)` }}
                >
                  <span className="relative font-display text-base font-bold text-white">{g.name}</span>
                  <Cover palette={[g.color, '#ffffff', '#0b0b12']} shape={i} className="absolute -bottom-3 -right-3 h-14 w-14 rotate-[18deg] opacity-80" rounded="rounded-lg" />
                </motion.button>
              ))}
            </div>
          </section>
        </div>

        {/* Channels: broadcast-only feeds */}
        <aside className="min-w-0 px-5 lg:px-0">
          <h2 className="font-display text-xl font-bold tracking-tight text-ink">Channels</h2>
          <p className="text-[13px] text-muted">Artists and curators post, you listen and vote</p>
          <ul className="mt-3 divide-y divide-line">
            {channels.map((c) => {
              const open = openChannel === c.id
              return (
                <li key={c.id} className="py-2">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setOpenChannel(open ? null : c.id)} className="flex min-w-0 flex-1 items-center gap-3 py-1 text-left">
                      {c.artistId ? (
                        <ArtistImage artistId={c.artistId} className="h-12 w-12 rounded-full" />
                      ) : (
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-raised text-accent">
                          <Radio size={20} />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1 truncate text-[15px] font-semibold text-ink">
                          {c.name} {c.kind === 'Artist' && <BadgeCheck size={14} className="shrink-0 text-cyan" />}
                        </span>
                        <span className="block truncate text-xs text-muted">{c.kind} channel · {c.followers} followers</span>
                      </span>
                      <ChevronDown size={16} className={`shrink-0 text-faint transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                    </button>
                    <FollowButton />
                  </div>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: EASE }} className="overflow-hidden">
                        <div className="flex flex-col gap-2 pb-1 pt-2">
                          {c.posts.map((post, i) => (
                            <ChannelPost key={i} post={post} />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              )
            })}
          </ul>
        </aside>
      </div>
    </div>
  )
}

function DiscoveryDial({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const label = value < 25 ? 'Your comfort zone' : value < 55 ? 'Close to home' : value < 80 ? 'Somewhere new' : 'Deep unknown'
  return (
    <div className="mt-4">
      <div className="flex items-baseline justify-between">
        <p className="font-display text-base font-bold text-ink">{label}</p>
        <p className="text-xs tabular-nums text-faint">{value}%</p>
      </div>
      <div className="relative mt-2 h-10">
        <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between">
          {Array.from({ length: 25 }, (_, i) => (
            <span key={i} className={`w-[2px] rounded-full ${i / 24 <= value / 100 ? 'bg-accent' : 'bg-line'}`} style={{ height: i % 6 === 0 ? 22 : 12 }} />
          ))}
        </div>
        <input type="range" min={0} max={100} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label="Discovery Dial" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
        <span className="pointer-events-none absolute top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white vb-grad shadow-lg" style={{ left: `${value}%` }} />
      </div>
      <div className="flex justify-between text-[11px] text-faint">
        <span>Familiar</span>
        <span>Unknown</span>
      </div>
    </div>
  )
}

function ArtistPick({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <label className="relative flex min-w-0 items-center gap-2 rounded-2xl bg-raised p-1.5 pr-2">
      <ArtistImage artistId={value} className="h-9 w-9 rounded-xl" />
      <span className="min-w-0 flex-1">
        <span className="block text-[10px] text-faint">{label}</span>
        <span className="block truncate text-[13px] font-semibold text-ink">{artistById(value).name}</span>
      </span>
      <ChevronDown size={14} className="shrink-0 text-faint" />
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={`${label} artist`} className="absolute inset-0 cursor-pointer opacity-0">
        {artists.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>
    </label>
  )
}

function FollowButton() {
  const [on, setOn] = useState(false)
  return (
    <button onClick={() => setOn(!on)} className={`h-9 shrink-0 rounded-full px-4 text-[13px] font-semibold transition-colors duration-150 ${on ? 'border border-line text-muted' : 'bg-ink text-bg'}`}>
      {on ? 'Following' : 'Follow'}
    </button>
  )
}

type Post = (typeof channels)[number]['posts'][number]
function ChannelPost({ post }: { post: Post }) {
  const [voted, setVoted] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  return (
    <div className="rounded-2xl bg-raised p-3">
      {post.kind === 'voice' && (
        <>
          <div className="flex items-center gap-3">
            <Press label={playing ? 'Pause' : 'Play voice update'} onClick={() => setPlaying(!playing)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full vb-grad text-white">
              {playing ? <span className="h-3 w-3 rounded-sm bg-white" /> : <Mic size={15} />}
            </Press>
            <MiniWave seed={3} progress={playing ? 0.4 : 0} className="flex-1" />
          </div>
          <p className="mt-2 text-[13px] leading-snug text-muted">{'body' in post ? post.body : ''}</p>
        </>
      )}
      {post.kind === 'poll' && 'options' in post && (
        <>
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
            <BarChart3 size={14} className="text-accent" /> {post.text}
          </p>
          <div className="mt-2 flex flex-col gap-1.5">
            {post.options.map((o, i) => (
              <button key={o} onClick={() => setVoted(i)} className="relative h-9 overflow-hidden rounded-xl border border-line px-3 text-left text-[13px] text-ink">
                {voted !== null && <motion.span className="absolute inset-y-0 left-0 bg-accent/20" initial={{ width: 0 }} animate={{ width: `${post.votes[i]}%` }} transition={{ duration: 0.3, ease: EASE }} />}
                <span className="relative flex justify-between">
                  <span className={voted === i ? 'font-semibold' : ''}>{o}</span>
                  {voted !== null && <span className="tabular-nums text-muted">{post.votes[i]}%</span>}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      {post.kind === 'text' && <p className="text-[13px] leading-snug text-ink">{post.text}</p>}
      <p className="mt-2 text-[11px] text-faint">{post.time} ago · only admins can post</p>
    </div>
  )
}

/* ─── Helpers ─── */

const AI_ASSISTED = ['a6', 'a10']

const SUGGESTIONS = ['rainy tram ride, a bit hopeful', 'sunset drive with the windows down', '2 AM coding, no lyrics', 'Sunday kitchen dancing']

const TAGS: [RegExp, string, (s: Song) => boolean][] = [
  [/rain|sad|blue|night|2 ?am/i, 'after dark', (s) => s.bpm < 100],
  [/drive|road|windows|sunset/i, 'driving', (s) => s.bpm >= 98 && s.bpm <= 128],
  [/dance|party|kitchen/i, 'danceable', (s) => s.bpm >= 100],
  [/no lyrics|focus|coding|study/i, 'instrumental', (s) => ['a6', 'a7', 'a8'].includes(s.artistId)],
  [/hope|sun|warm/i, 'warm', (s) => ['a4', 'a9', 'a12', 'a1'].includes(s.artistId)],
]
function tagsFor(q: string) {
  const t = TAGS.filter(([r]) => r.test(q)).map(([, n]) => n)
  return t.length ? t : ['mixed energy']
}
function describeMix(q: string, pool: Song[]) {
  const tests = TAGS.filter(([r]) => r.test(q)).map(([, , f]) => f)
  const hits = pool.filter((s) => tests.length === 0 || tests.some((f) => f(s)))
  const seen = new Set<string>()
  return hits.filter((s) => (seen.has(s.artistId) ? false : (seen.add(s.artistId), true))).slice(0, 5)
}
function buildBridge(from: string, to: string, pool: Song[]) {
  const a = pool.find((s) => s.artistId === from) ?? songById('s1')
  const b = pool.find((s) => s.artistId === to) ?? songById('s29')
  const steps = [0.25, 0.5, 0.75].map((t) => a.bpm + (b.bpm - a.bpm) * t)
  const used = new Set([a.id, b.id])
  const mids = steps.map((bpm) => {
    const pick = [...pool].filter((s) => !used.has(s.id) && s.artistId !== from && s.artistId !== to).sort((x, y) => Math.abs(x.bpm - bpm) - Math.abs(y.bpm - bpm))[0]
    used.add(pick.id)
    return pick
  })
  return [a, ...mids, b]
}

export const args = {
  prompt: 'rainy tram ride, a bit hopeful',
  described: true,
  dial: 62,
  humanOnly: false,
}

export const argTypes = {
  prompt: { control: 'text' },
  described: { control: 'boolean' },
  dial: { control: 'range', min: 0, max: 100, step: 1 },
  humanOnly: { control: 'boolean' },
}
