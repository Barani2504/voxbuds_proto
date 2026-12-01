import React, { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ChevronDown,
  MoreHorizontal,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  ListMusic,
  Mic2,
  MonitorSpeaker,
  Share2,
  ListPlus,
  Moon,
  Gauge,
  Disc3,
  Square,
  Laptop,
  Speaker,
  Smartphone,
  Check,
} from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { Sheet } from '../shared/components/Sheet'
import { useApp } from '../shared/store'
import { SongArt, Avatar } from '../shared/components/Art'
import { EASE, HeartButton, MeshBackground, Press, WaveScrubber } from '../shared/components/Motion'
import { artistById, albumById, friends, fmt, paletteOf } from '../shared/data'
import { useVox } from '../shared/motion/useVox'

type Props = Partial<typeof args>

export default function NowPlaying(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell immersive tab="home">
      <Player {...p} />
    </Shell>
  )
}

function Player({ artStyle: artStyleArg, quality: qualityArg }: typeof args) {
  const app = useApp()
  const s = app.current
  const artist = artistById(s.artistId)
  const album = albumById(s.albumId)
  const [artStyle, setArtStyle] = useState(artStyleArg)
  const [quality, setQuality] = useState(qualityArg)
  const [speed, setSpeed] = useState(1)
  const [sleep, setSleep] = useState<string | null>(null)
  const [sheet, setSheet] = useState<null | 'devices' | 'speed' | 'sleep' | 'quality'>(null)
  const [device, setDevice] = useState('This phone')
  useEffect(() => setArtStyle(artStyleArg), [artStyleArg])
  useEffect(() => setQuality(qualityArg), [qualityArg])
  const listening = friends.filter((f) => f.online).slice(0, 3)
  const v = useVox()
  // Scrub trails: while the waveform is dragged, the player around it eases back so the scrub has the stage,
  // then springs forward on release.
  const easeBack = app.scrubbing && !v.still
  const around = {
    animate: { scale: easeBack ? 0.97 : 1, opacity: app.scrubbing ? 0.6 : 1 },
    transition: easeBack ? { duration: v.dur('standard'), ease: EASE } : v.spring('soft'),
  }

  return (
    <div className="relative flex min-h-full flex-col">
      <MeshBackground palette={paletteOf(s)} />
      <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 pb-6 pt-3 lg:px-10 lg:pt-8">
        {/* Top bar */}
        <header className="flex items-center gap-2">
          <button aria-label="Close player" onClick={app.back} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-ink">
            <ChevronDown size={26} />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <p className="text-xs text-muted">Playing from playlist</p>
            <p className="truncate text-sm font-semibold">{app.contextName}</p>
          </div>
          <button aria-label="More" onClick={() => app.openMenu(s)} className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-ink">
            <MoreHorizontal size={22} />
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-6 lg:flex-row lg:items-center lg:gap-14">
          {/* Art */}
          <motion.div {...around} className="relative mx-auto mt-6 w-full max-w-[340px] lg:mt-0 lg:max-w-[440px] lg:flex-1">
            {artStyle === 'vinyl' ? (
              <Vinyl playing={app.playing} />
            ) : (
              <motion.div
                layoutId="np-art"
                animate={{ scale: app.playing ? 1 : 0.9 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="aspect-square w-full overflow-hidden rounded-[28px] shadow-2xl shadow-black/50"
              >
                <SongArt song={s} className="h-full w-full" rounded="rounded-[28px]" />
              </motion.div>
            )}
            <button
              onClick={() => setArtStyle(artStyle === 'vinyl' ? 'cover' : 'vinyl')}
              className="glass absolute -bottom-3 left-1/2 flex h-9 -translate-x-1/2 items-center gap-1.5 rounded-full px-3 text-xs font-medium"
            >
              {artStyle === 'vinyl' ? <Square size={14} /> : <Disc3 size={14} />}
              {artStyle === 'vinyl' ? 'Cover' : 'Vinyl'}
            </button>
          </motion.div>

          {/* Controls */}
          <div className="flex flex-col lg:flex-1">
            <div className="mt-3 flex items-center gap-2 lg:mt-0">
              <div className="min-w-0 flex-1">
                <h1 className="truncate font-display text-2xl font-bold tracking-tight sm:text-3xl">{s.title}</h1>
                <button onClick={() => app.go('artist', { artistId: s.artistId })} className="truncate text-[15px] text-muted hover:text-ink">
                  {artist.name} · {album.title}
                </button>
              </div>
              <button
                aria-label="Add to playlist"
                onClick={() => {
                  app.fly()
                  app.notify('Added to Late Night Drive')
                }}
                className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink"
              >
                <ListPlus size={22} />
              </button>
              <HeartButton liked={app.liked.has(s.id)} onToggle={() => app.toggleLike(s.id)} size={24} />
            </div>

            {/* Badges */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <button onClick={() => setSheet('quality')} className={`h-7 rounded-md border px-2 ${quality === 'Lossless' ? 'border-cyan/50 text-cyan' : 'border-line text-muted'}`}>
                {quality.toUpperCase()}
              </button>
              <span className="flex h-7 items-center gap-1 rounded-md border border-line px-2 text-muted">Crossfade 6s</span>
              {speed !== 1 && <span className="flex h-7 items-center rounded-md border border-violet/50 px-2 text-accent">{speed}×</span>}
              {sleep && (
                <span className="flex h-7 items-center gap-1 rounded-md border border-violet/50 px-2 text-accent">
                  <Moon size={12} /> {sleep}
                </span>
              )}
            </div>

            <WaveScrubber progress={app.progress} onSeek={app.seek} playing={app.playing} seed={Number(s.id.slice(1))} className="mt-5" />
            <div className="mt-1 flex justify-between text-xs tabular-nums text-muted">
              <span className={app.scrubbing ? 'font-semibold text-ink' : ''}>{fmt(app.progress * s.duration)}</span>
              <span>-{fmt((1 - app.progress) * s.duration)}</span>
            </div>

            {/* Transport */}
            <motion.div {...around} className="mt-4 flex items-center justify-between">
              <ModeButton active={app.shuffle !== 'off'} label={`Shuffle ${app.shuffle}`} onClick={app.cycleShuffle}>
                <Shuffle size={22} />
                {app.shuffle === 'smart' && <span className="absolute -right-0.5 -top-0.5 text-[9px] font-bold text-accent">AI</span>}
              </ModeButton>
              <Press label="Previous" onClick={app.prev} className="flex h-14 w-14 items-center justify-center text-ink">
                <SkipBack size={30} className="fill-current" />
              </Press>
              <Press label={app.playing ? 'Pause' : 'Play'} onClick={app.toggle} className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-ink text-bg shadow-xl">
                {app.playing ? <Pause size={30} className="fill-current" /> : <Play size={30} className="ml-1 fill-current" />}
              </Press>
              <Press label="Next" onClick={app.next} className="flex h-14 w-14 items-center justify-center text-ink">
                <SkipForward size={30} className="fill-current" />
              </Press>
              <ModeButton active={app.repeat !== 'off'} label={`Repeat ${app.repeat}`} onClick={app.cycleRepeat}>
                {app.repeat === 'one' ? <Repeat1 size={22} /> : <Repeat size={22} />}
              </ModeButton>
            </motion.div>

            {/* Secondary row */}
            <div className="mt-5 flex items-center justify-between text-muted">
              <button onClick={() => setSheet('devices')} className="flex h-11 min-w-0 items-center gap-2 rounded-full pr-2 text-sm text-cyan">
                <MonitorSpeaker size={20} className="shrink-0" />
                <span className="truncate">{device}</span>
              </button>
              <div className="flex items-center">
                <SmallIcon label="Playback speed" onClick={() => setSheet('speed')}>
                  <Gauge size={20} />
                </SmallIcon>
                <SmallIcon label="Sleep timer" onClick={() => setSheet('sleep')}>
                  <Moon size={20} />
                </SmallIcon>
                <SmallIcon label="Share" onClick={() => app.notify('Link copied. Buds can play from the same second.')}>
                  <Share2 size={20} />
                </SmallIcon>
                <SmallIcon label="Lyrics" onClick={() => app.go('lyrics')}>
                  <Mic2 size={20} />
                </SmallIcon>
                <SmallIcon label="Queue" onClick={() => app.go('queue')}>
                  <ListMusic size={20} />
                </SmallIcon>
              </div>
            </div>

            {/* Listening with */}
            <button onClick={() => app.go('room')} className="glass mt-5 flex items-center gap-3 rounded-[22px] p-3 text-left">
              <div className="flex -space-x-2.5">
                {listening.map((f) => (
                  <Avatar key={f.id} name={f.name} color={f.color} size={32} ring />
                ))}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">Listening with {listening.map((f) => f.name.split(' ')[0]).join(', ')}</p>
                <p className="truncate text-xs text-muted">In sync · Vox Room “Late Night Drive”</p>
              </div>
              <span className="shrink-0 text-sm font-semibold text-accent">Open</span>
            </button>
          </div>
        </div>
      </div>

      <Sheet open={sheet === 'devices'} onClose={() => setSheet(null)} title="Play on">
        <div className="px-3">
          {[
            { name: 'This phone', icon: Smartphone, note: 'Connected' },
            { name: 'Living room speaker', icon: Speaker, note: 'Wi-Fi' },
            { name: 'Ari’s MacBook', icon: Laptop, note: 'VoxBuds desktop' },
            { name: 'Studio buds', icon: MonitorSpeaker, note: 'Bluetooth · 82%' },
          ].map((d) => (
            <button key={d.name} onClick={() => (setDevice(d.name), setSheet(null))} className="flex min-h-[56px] w-full items-center gap-4 rounded-2xl px-3 text-left hover:bg-glass">
              <d.icon size={22} className={device === d.name ? 'text-cyan' : 'text-muted'} />
              <span className="flex-1">
                <span className={`block ${device === d.name ? 'text-cyan' : 'text-ink'}`}>{d.name}</span>
                <span className="block text-xs text-faint">{d.note}</span>
              </span>
              {device === d.name && <Check size={18} className="text-cyan" />}
            </button>
          ))}
        </div>
      </Sheet>
      <Sheet open={sheet === 'speed'} onClose={() => setSheet(null)} title="Playback speed">
        <div className="grid grid-cols-4 gap-2 px-5 pt-2">
          {[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 3].map((v) => (
            <button key={v} onClick={() => (setSpeed(v), setSheet(null))} className={`h-12 rounded-2xl text-sm font-semibold ${speed === v ? 'vb-grad text-white' : 'glass text-ink'}`}>
              {v}×
            </button>
          ))}
        </div>
      </Sheet>
      <Sheet open={sheet === 'sleep'} onClose={() => setSheet(null)} title="Sleep timer">
        <div className="px-3">
          {['Off', '5 min', '15 min', '30 min', '1 hr', 'End of track'].map((t) => (
            <button key={t} onClick={() => (setSleep(t === 'Off' ? null : t), setSheet(null))} className="flex min-h-[48px] w-full items-center justify-between rounded-2xl px-3 text-left text-ink hover:bg-glass">
              {t}
              {(sleep ?? 'Off') === t && <Check size={18} className="text-accent" />}
            </button>
          ))}
        </div>
      </Sheet>
      <Sheet open={sheet === 'quality'} onClose={() => setSheet(null)} title="Audio quality">
        <div className="px-3">
          {[
            ['Normal', '96 kbps · saves data'],
            ['High', '320 kbps'],
            ['Lossless', 'Up to 24-bit / 192 kHz FLAC'],
          ].map(([q, note]) => (
            <button key={q} onClick={() => (setQuality(q), setSheet(null))} className="flex min-h-[56px] w-full items-center justify-between rounded-2xl px-3 text-left hover:bg-glass">
              <span>
                <span className="block text-ink">{q}</span>
                <span className="block text-xs text-faint">{note}</span>
              </span>
              {quality === q && <Check size={18} className="text-cyan" />}
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  )
}

function Vinyl({ playing }: { playing: boolean }) {
  const app = useApp()
  const reduce = useReducedMotion()
  return (
    <div className="relative aspect-square w-full">
      <motion.div
        className="absolute inset-[4%] rounded-full shadow-2xl shadow-black/60"
        style={{ background: 'repeating-radial-gradient(circle at center, #111 0 2px, #1a1a1a 2px 4px)' }}
        animate={playing && !reduce ? { rotate: 360 } : {}}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
      >
        <div className="absolute inset-[30%] overflow-hidden rounded-full ring-4 ring-black/60">
          <SongArt song={app.current} className="h-full w-full" rounded="rounded-full" />
        </div>
        <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bg" />
      </motion.div>
      {/* Tonearm */}
      <motion.div
        className="absolute right-[2%] top-[2%] h-[62%] w-[14%] origin-[50%_8%]"
        animate={{ rotate: playing ? 24 : 4 }}
        transition={{ duration: 0.3, ease: EASE }}
      >
        <div className="mx-auto h-7 w-7 rounded-full bg-zinc-300 shadow-md" />
        <div className="mx-auto -mt-1 h-[80%] w-1.5 rounded-full bg-zinc-300" />
        <div className="mx-auto -mt-1 h-6 w-4 rounded-sm bg-zinc-400" />
      </motion.div>
    </div>
  )
}

function ModeButton({ children, active, label, onClick }: { children: React.ReactNode; active: boolean; label: string; onClick: () => void }) {
  return (
    <Press label={label} onClick={onClick} className={`relative flex h-12 w-12 items-center justify-center ${active ? 'text-accent' : 'text-muted'}`}>
      {children}
      {active && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-accent" />}
    </Press>
  )
}

function SmallIcon({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <Press label={label} onClick={onClick} className="flex h-11 w-10 items-center justify-center text-muted hover:text-ink">
      {children}
    </Press>
  )
}

export const args = {
  artStyle: 'cover',
  quality: 'Lossless',
}

export const argTypes = {
  artStyle: { control: 'radio', options: ['cover', 'vinyl'] },
  quality: { control: 'radio', options: ['Normal', 'High', 'Lossless'] },
}
