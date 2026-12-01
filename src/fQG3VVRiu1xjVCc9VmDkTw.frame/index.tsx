import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, Play, Plus, Minus, Heart, Users, Sparkles, X } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar, SongArt } from '../shared/components/Art'
import { EASE, Press } from '../shared/components/Motion'
import { artistById, friends, songs, songById, paletteOf, Song } from '../shared/data'

type Props = Partial<typeof args>

export default function SonicMap(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell hideTabs scroll={false} orbBottom={24}>
      <MapBody {...p} />
    </Shell>
  )
}

function MapBody({ layer: layerArg, selected: selArg }: typeof args) {
  const app = useApp()
  const reduce = useReducedMotion()
  const [layer, setLayer] = useState(layerArg)
  const [sel, setSel] = useState<string | null>(selArg || null)
  const [zoom, setZoom] = useState(1)
  useEffect(() => setLayer(layerArg), [layerArg])
  useEffect(() => setSel(selArg || null), [selArg])

  const stars = useMemo(() => songs.map(place), [])
  const friendPicks = useMemo(() => new Set(friends.map((f) => f.listening).filter(Boolean) as string[]), [])
  const lit = (s: Song) => (layer === 'liked' ? app.liked.has(s.id) : layer === 'buds' ? friendPicks.has(s.id) : true)
  const song = sel ? songById(sel) : null
  const near = song ? stars.filter((x) => x.song.id !== song.id).sort((a, b) => dist(a, place(song)) - dist(b, place(song))).slice(0, 3) : []

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#07070d]">
      {/* The sky */}
      <motion.div className="absolute inset-0" animate={{ scale: zoom }} transition={{ duration: 0.25, ease: EASE }} onClick={() => setSel(null)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full">
          {CLUSTERS.map((c) => (
            <text key={c.name} x={c.x} y={c.y - 11} textAnchor="middle" fontSize="2.6" fill="rgba(255,255,255,.45)" fontFamily="Outfit" fontWeight="600">
              {c.name}
            </text>
          ))}
          {song &&
            near.map((n) => {
              const a = place(song)
              return <line key={n.song.id} x1={a.x} y1={a.y} x2={n.x} y2={n.y} stroke="#22D3EE" strokeOpacity="0.5" strokeWidth="0.25" strokeDasharray="0.8 0.8" />
            })}
          {stars.map((st) => {
            const on = lit(st.song)
            const active = st.song.id === sel
            const r = 0.6 + Math.log10(st.song.plays) * 0.12
            return (
              <g key={st.song.id} onClick={(e) => (e.stopPropagation(), setSel(st.song.id))} className="cursor-pointer">
                <circle cx={st.x} cy={st.y} r={3} fill="transparent" />
                {active && !reduce && (
                  <motion.circle cx={st.x} cy={st.y} r={r * 2.4} fill="none" stroke={st.color} strokeWidth="0.3" initial={{ opacity: 0.8, scale: 0.9 }} animate={{ opacity: 0, scale: 1.6 }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }} style={{ transformOrigin: `${st.x}px ${st.y}px` }} />
                )}
                <circle cx={st.x} cy={st.y} r={active ? r * 1.6 : r} fill={st.color} opacity={on ? 0.95 : 0.15} style={{ transition: 'opacity 200ms ease-out' }} />
                {st.song.id === app.current.id && <circle cx={st.x} cy={st.y} r={r * 1.9} fill="none" stroke="#fff" strokeWidth="0.3" />}
              </g>
            )
          })}
        </svg>
      </motion.div>

      {/* Axes, in plain words */}
      <span className="pointer-events-none absolute bottom-28 left-1/2 -translate-x-1/2 text-[11px] text-white/40 sm:bottom-6">slower ← tempo → faster</span>
      <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 -rotate-90 text-[11px] text-white/40">darker · brighter</span>

      {/* Top bar */}
      <header className="absolute inset-x-0 top-0 flex items-center gap-2 px-3 pb-3 pt-3 lg:px-6 lg:pt-5">
        <button aria-label="Back" onClick={app.back} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/10">
          <ChevronLeft size={24} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-xl font-bold text-white">Sonic Map</h1>
          <p className="truncate text-xs text-white/60">{songs.length} songs in your library, clustered by sound</p>
        </div>
        <div className="flex flex-col gap-1">
          <button aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2.2, z + 0.3))} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white">
            <Plus size={17} />
          </button>
          <button aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(1, z - 0.3))} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white">
            <Minus size={17} />
          </button>
        </div>
      </header>

      {/* Layer switch */}
      <div className="absolute left-1/2 top-[76px] flex -translate-x-1/2 gap-1 rounded-full bg-white/10 p-1 backdrop-blur lg:top-[84px]">
        {LAYERS.map((l) => (
          <button key={l.id} onClick={() => setLayer(l.id)} className={`flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-colors duration-150 ${layer === l.id ? 'bg-white text-[#0B0B12]' : 'text-white/75'}`}>
            <l.icon size={13} /> {l.label}
          </button>
        ))}
      </div>

      {/* Selected star */}
      <AnimatePresence>
        {song && (
          <motion.div
            key={song.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="absolute inset-x-3 bottom-24 rounded-[26px] border border-white/10 bg-[#13131d]/95 p-4 backdrop-blur sm:left-auto sm:right-6 sm:w-[360px] lg:bottom-28"
          >
            <div className="flex items-center gap-3">
              <SongArt song={song} className="h-14 w-14" rounded="rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg font-bold text-white">{song.title}</p>
                <p className="truncate text-sm text-white/60">
                  {artistById(song.artistId).name} · {song.bpm} bpm
                </p>
              </div>
              <button aria-label="Close" onClick={() => setSel(null)} className="flex h-10 w-10 items-center justify-center rounded-full text-white/60">
                <X size={18} />
              </button>
            </div>
            <p className="mt-3 text-xs text-white/50">Nearest neighbours</p>
            <div className="mt-1.5 flex flex-col gap-1">
              {near.map((n) => (
                <button key={n.song.id} onClick={() => setSel(n.song.id)} className="flex items-center gap-2.5 rounded-xl py-1 text-left">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: n.color }} />
                  <span className="min-w-0 flex-1 truncate text-sm text-white">{n.song.title}</span>
                  <span className="text-xs text-white/50">{artistById(n.song.artistId).name}</span>
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Press onClick={() => app.playSong(song)} className="flex h-11 items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-[#0B0B12]">
                <Play size={15} className="fill-current" /> Play
              </Press>
              <Press onClick={() => app.playSong(song, [song.id, ...near.map((n) => n.song.id)], `Around ${song.title}`)} className="flex h-11 items-center justify-center gap-2 rounded-full bg-white/10 text-sm font-semibold text-white">
                <Sparkles size={15} /> Play this region
              </Press>
            </div>
            {layer === 'buds' && friends.some((f) => f.listening === song.id) && (
              <p className="mt-3 flex items-center gap-2 text-xs text-white/60">
                {friends
                  .filter((f) => f.listening === song.id)
                  .map((f) => (
                    <Avatar key={f.id} name={f.name} color={f.color} size={20} />
                  ))}
                is playing this now
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const LAYERS = [
  { id: 'all', label: 'Everything', icon: Sparkles },
  { id: 'liked', label: 'Liked', icon: Heart },
  { id: 'buds', label: 'Buds now', icon: Users },
]

/** Cluster centres, by sound family. Artists sit near their family; songs scatter by tempo. */
const CLUSTERS = [
  { name: 'Night synth', x: 66, y: 32, artists: ['a1', 'a10', 'a11'] },
  { name: 'Velvet & soul', x: 32, y: 38, artists: ['a2', 'a12', 'a5'] },
  { name: 'Sunlit', x: 62, y: 66, artists: ['a4', 'a9'] },
  { name: 'Slow & still', x: 24, y: 70, artists: ['a7', 'a8', 'a6'] },
  { name: 'Fuzz', x: 84, y: 54, artists: ['a3'] },
]

function place(song: Song) {
  const c = CLUSTERS.find((k) => k.artists.includes(song.artistId)) ?? CLUSTERS[0]
  const n = Number(song.id.slice(1))
  const jx = Math.sin(n * 12.9898) * 9 + (song.bpm - 100) * 0.12
  const jy = Math.cos(n * 78.233) * 8
  return { song, x: c.x + jx, y: c.y + jy, color: paletteOf(song)[0] }
}
function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export const args = {
  layer: 'all',
  selected: 's11',
}

export const argTypes = {
  layer: { control: 'radio', options: ['all', 'liked', 'buds'] },
  selected: { control: 'select', options: ['', 's1', 's11', 's18', 's25'] },
}
