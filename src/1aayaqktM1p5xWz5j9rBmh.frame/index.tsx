import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, Share2, Play, Pause, Languages } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { SongArt } from '../shared/components/Art'
import { EASE, MeshBackground, Press } from '../shared/components/Motion'
import { artistById, fmt, lyrics, paletteOf } from '../shared/data'
import { useBeatTicks, useVox } from '../shared/motion/useVox'
import { safeBeatDivisor } from '../shared/motion/tokens'

type Props = Partial<typeof args>

export default function Lyrics(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell immersive tab="home">
      <LyricsView {...p} />
    </Shell>
  )
}

function LyricsView({ textSize }: typeof args) {
  const app = useApp()
  const s = app.current
  const t = app.progress * s.duration
  // Lyrics are timed for a 75s excerpt; loop them over the song so the highlight always moves.
  const local = t % 78
  const active = Math.max(0, lyrics.reduce((acc, l, i) => (l.t <= local ? i : acc), 0))
  const lineRefs = useRef<(HTMLButtonElement | null)[]>([])
  useEffect(() => {
    lineRefs.current[active]?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [active])
  const size = { small: 'text-2xl sm:text-3xl', large: 'text-[32px] sm:text-5xl' }[textSize as 'small'] ?? 'text-[32px] sm:text-5xl'
  const v = useVox()

  // Word clock: counts (rate-limited) beats since the active line started, so words light on the beat.
  const [beat, setBeat] = useState(0)
  const lineStart = useRef(0)
  useBeatTicks(app.playing && !v.still ? s.bpm : 0, (c) => setBeat(c))
  useEffect(() => {
    lineStart.current = beat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])
  const lineDur = (lyrics[active + 1]?.t ?? lyrics[active].t + 5) - lyrics[active].t
  const beatsInLine = Math.max(1, (lineDur * s.bpm) / 60 / safeBeatDivisor(s.bpm))
  const sinceStart = beat - lineStart.current
  const section = sectionOf(active)

  return (
    <div className="relative flex h-full flex-col">
      <MeshBackground palette={paletteOf(s)} />
      <header className="relative flex items-center gap-3 px-4 pb-2 pt-3 lg:px-10 lg:pt-8">
        <button aria-label="Back to player" onClick={app.back} className="flex h-11 w-11 items-center justify-center rounded-full">
          <ChevronDown size={26} />
        </button>
        <SongArt song={s} className="h-11 w-11" rounded="rounded-lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{s.title}</p>
          <p className="truncate text-xs text-muted">{artistById(s.artistId).name}</p>
        </div>
        <button aria-label="Translate" onClick={() => app.notify('Translation available for Spanish lyrics')} className="flex h-11 w-11 items-center justify-center rounded-full text-muted">
          <Languages size={20} />
        </button>
        <button aria-label="Share lyrics" onClick={() => app.notify('Lyric card copied')} className="flex h-11 w-11 items-center justify-center rounded-full text-muted">
          <Share2 size={20} />
        </button>
      </header>

      <div className="no-scrollbar relative min-h-0 flex-1 overflow-y-auto px-6 lg:px-16" style={{ maskImage: 'linear-gradient(transparent, #000 14%, #000 80%, transparent)' }}>
        <div className="mx-auto max-w-3xl py-[30vh]">
          {lyrics.map((l, i) => {
            const state = i === active ? 'now' : i < active ? 'past' : 'next'
            const e = sectionOf(i).energy
            const words = l.text.split(' ')
            // Which word the beat has reached in the live line (all lit when paused or Still).
            const lit = state !== 'now' ? -1 : !app.playing || v.still ? words.length : Math.min(words.length - 1, Math.floor((sinceStart * words.length) / beatsInLine))
            return (
              <motion.button
                key={i}
                ref={(el) => {
                  lineRefs.current[i] = el
                }}
                onClick={() => app.seek(l.t / s.duration)}
                animate={{ opacity: state === 'now' ? 1 : state === 'past' ? 0.35 : 0.55, scale: state === 'now' || v.still ? 1 : 0.97 }}
                transition={{ duration: v.dur('standard'), ease: EASE }}
                className={`vm-lyric block w-full origin-left py-2 text-left leading-[1.1] ${size}`}
                style={{
                  // Calm sections: light, wide, airy. High energy: heavy, condensed, tight.
                  fontVariationSettings: `'wght' ${Math.round(330 + e * 560)}, 'wdth' ${Math.round(118 - e * 40)}`,
                  letterSpacing: `${(0.03 - e * 0.055).toFixed(3)}em`,
                  wordSpacing: `${(0.14 - e * 0.16).toFixed(3)}em`,
                }}
              >
                {state === 'now'
                  ? words.map((w, wi) => (
                      <React.Fragment key={wi}>
                        <KineticWord word={w} lit={wi <= lit} current={wi === lit && app.playing && !v.still} swell={v.full} energy={e} />{' '}
                      </React.Fragment>
                    ))
                  : <span className="text-ink">{l.text}</span>}
              </motion.button>
            )
          })}
          <p className="mt-10 text-sm text-muted">Lyrics by Nova Lux, Elle Marchetti. Synced by VoxBuds.</p>
        </div>
      </div>

      <footer className="relative px-6 pb-6 pt-2 lg:px-16 lg:pb-28">
        <div className="mx-auto flex max-w-3xl items-center gap-4">
          <Press label={app.playing ? 'Pause' : 'Play'} onClick={app.toggle} className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink text-bg">
            {app.playing ? <Pause size={24} className="fill-current" /> : <Play size={24} className="ml-0.5 fill-current" />}
          </Press>
          <div className="flex-1">
            <div
              className="h-1.5 cursor-pointer rounded-full bg-white/15"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                app.seek((e.clientX - r.left) / r.width)
              }}
            >
              <div className="h-full rounded-full vb-grad" style={{ width: `${app.progress * 100}%` }} />
            </div>
            <div className="mt-1.5 flex justify-between text-xs tabular-nums text-muted">
              <span>{fmt(t)}</span>
              <span>{fmt(s.duration)}</span>
            </div>
          </div>
        </div>
        <p className="mx-auto mt-2 max-w-3xl text-xs text-faint">
          <span className="font-semibold text-muted">{section.name}</span> · Tap any line to jump there.
        </p>
      </footer>
    </div>
  )
}

/**
 * One word of the live line. It brightens when the beat reaches it and, at Full, swells on that beat
 * (heavier, a touch larger, a glow in the mood colour), then relaxes back to the section's weight.
 */
function KineticWord({ word, lit, current, swell, energy }: { word: string; lit: boolean; current: boolean; swell: boolean; energy: number }) {
  const boost = current && swell ? 140 : 0
  return (
    <motion.span
      className="inline-block origin-bottom"
      initial={false}
      animate={current && swell ? { scale: [1, 1.05, 1] } : { scale: 1 }}
      transition={{ duration: 0.42, ease: [0.23, 1, 0.32, 1], times: [0, 0.25, 1] }}
      style={{
        color: lit ? 'var(--vb-ink)' : 'color-mix(in srgb, var(--vb-ink) 42%, transparent)',
        fontVariationSettings: boost ? `'wght' ${Math.min(1000, Math.round(330 + energy * 560 + boost))}, 'wdth' ${Math.round(118 - energy * 40)}` : undefined,
        textShadow: current && swell ? '0 0 18px color-mix(in srgb, var(--vm-mood-color) 70%, transparent)' : '0 0 0 transparent',
        transition: 'color 240ms cubic-bezier(0.23,1,0.32,1), text-shadow 420ms cubic-bezier(0.23,1,0.32,1), font-variation-settings 120ms cubic-bezier(0.23,1,0.32,1)',
      }}
    >
      {word}
    </motion.span>
  )
}

/** Mock song structure: the energy each part of the song carries, which sets its typography. */
function sectionOf(line: number) {
  if (line <= 0) return { name: 'Intro', energy: 0.15 }
  if (line <= 4) return { name: 'Verse', energy: 0.25 }
  if (line <= 8) return { name: 'Pre-chorus', energy: 0.55 }
  if (line <= 12) return { name: 'Chorus', energy: 0.95 }
  return { name: 'Outro', energy: 0.5 }
}

export const args = {
  textSize: 'large',
}

export const argTypes = {
  textSize: { control: 'radio', options: ['small', 'large'] },
}
