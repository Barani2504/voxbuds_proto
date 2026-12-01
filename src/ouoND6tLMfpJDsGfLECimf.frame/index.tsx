import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, Reorder, motion } from 'framer-motion'
import {
  ChevronLeft,
  Play,
  Pause,
  Shuffle,
  Download,
  UserPlus,
  Share2,
  Globe,
  Lock,
  Users,
  KeyRound,
  Search,
  ArrowDownUp,
  CheckSquare,
  X,
  ListEnd,
  Trash2,
  Plus,
  Heart,
  GripVertical,
} from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar, Cover } from '../shared/components/Art'
import { EASE, MeshBackground, Press } from '../shared/components/Motion'
import { SongRow } from '../shared/components/SongRow'
import { Playlist as PlaylistT, Song, artistById, albumById, friendById, playlistById, songById, songs, totalDuration, me } from '../shared/data'

const SORTS = ['Custom order', 'Title', 'Artist', 'Album', 'Date added', 'Duration'] as const
type Sort = (typeof SORTS)[number]

type Props = Partial<typeof args>

export default function Playlist(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="library">
      <PlaylistView {...p} playlistId={p.playlistId ?? 'p1'} />
    </Shell>
  )
}

function PlaylistView({ playlistId, selecting: selectingArg }: typeof args) {
  const app = useApp()
  const pl: PlaylistT =
    playlistId === 'liked'
      ? { id: 'liked', title: 'Liked Songs', description: 'Everything you’ve hearted, newest first.', palette: ['#7C3AED', '#EC4899', '#22D3EE'], shape: 0, songIds: Array.from(app.liked), owner: 'me', collaborators: [], privacy: 'Private', updated: 'today' }
      : playlistById(playlistId)
  const [order, setOrder] = useState<Song[]>(() => pl.songIds.map(songById))
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<Sort>('Custom order')
  const [selecting, setSelecting] = useState(selectingArg)
  const [selected, setSelected] = useState<string[]>(selectingArg ? pl.songIds.slice(0, 2) : [])
  const [downloaded, setDownloaded] = useState(!!pl.downloaded)
  const [added, setAdded] = useState<string[]>([])
  useEffect(() => setOrder(pl.songIds.map(songById)), [pl.id])
  useEffect(() => setSelecting(selectingArg), [selectingArg])

  const ids = order.map((s) => s.id)
  const visible = useMemo(() => {
    const t = q.trim().toLowerCase()
    let list = order.filter((s) => !t || s.title.toLowerCase().includes(t) || artistById(s.artistId).name.toLowerCase().includes(t))
    const by: Record<Sort, (a: Song, b: Song) => number> = {
      'Custom order': () => 0,
      Title: (a, b) => a.title.localeCompare(b.title),
      Artist: (a, b) => artistById(a.artistId).name.localeCompare(artistById(b.artistId).name),
      Album: (a, b) => albumById(a.albumId).title.localeCompare(albumById(b.albumId).title),
      'Date added': (a, b) => ids.indexOf(b.id) - ids.indexOf(a.id),
      Duration: (a, b) => a.duration - b.duration,
    }
    return [...list].sort(by[sort])
  }, [order, q, sort])
  const canReorder = sort === 'Custom order' && !q && !selecting
  const isPlayingThis = app.contextName === pl.title && app.playing
  const people = [pl.owner, ...pl.collaborators].map((id) => (id === 'me' ? { id, name: me.name, color: me.color } : friendById(id)))
  const PrivacyIcon = { Private: Lock, 'Friends only': Users, 'Invite-only': KeyRound, Public: Globe }[pl.privacy]
  const recs = songs.filter((s) => !ids.includes(s.id) && !added.includes(s.id)).slice(0, 5)

  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-[520px] overflow-hidden">
        <MeshBackground palette={pl.palette} />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />
      </div>

      <div className="relative mx-auto max-w-[1200px] px-5 pt-3 lg:px-8 lg:pt-6">
        <button aria-label="Back" onClick={app.back} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full">
          <ChevronLeft size={24} />
        </button>

        {/* Header */}
        <div className="mt-2 flex flex-col items-center gap-5 text-center md:flex-row md:items-end md:text-left">
          {pl.id === 'liked' ? (
            <span className="flex h-52 w-52 shrink-0 items-center justify-center rounded-[28px] vb-grad shadow-2xl shadow-black/40 md:h-56 md:w-56">
              <Heart size={72} className="fill-white text-white" />
            </span>
          ) : (
            <Cover palette={pl.palette} shape={pl.shape} className="h-52 w-52 shadow-2xl shadow-black/40 md:h-56 md:w-56" rounded="rounded-[28px]" />
          )}
          <div className="min-w-0">
            <h1 className="font-display text-[32px] font-bold leading-tight tracking-tight sm:text-5xl">{pl.title}</h1>
            <p className="mt-2 max-w-xl text-[15px] text-muted">{pl.description}</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-muted md:justify-start">
              <span className="flex -space-x-2">
                {people.slice(0, 5).map((p) => (
                  <Avatar key={p.id} name={p.name} color={p.color} size={26} ring />
                ))}
              </span>
              <span className="text-ink">{people.length > 1 ? `${people[0].name.split(' ')[0]} + ${people.length - 1}` : people[0].name}</span>
              <span>·</span>
              <span>
                {order.length} songs, {totalDuration(ids)}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center gap-1">
          <ActionIcon label={downloaded ? 'Downloaded' : 'Download'} active={downloaded} onClick={() => (setDownloaded(!downloaded), app.notify(downloaded ? 'Removed download' : 'Downloading in Lossless'))}>
            <Download size={21} />
          </ActionIcon>
          <ActionIcon label="Add collaborators" onClick={() => app.go('sharePlaylist', { playlistId: pl.id })}>
            <UserPlus size={21} />
          </ActionIcon>
          <ActionIcon label="Share" onClick={() => app.go('sharePlaylist', { playlistId: pl.id })}>
            <Share2 size={21} />
          </ActionIcon>
          <button onClick={() => app.go('sharePlaylist', { playlistId: pl.id })} className="glass ml-1 flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold">
            <PrivacyIcon size={14} /> {pl.privacy}
          </button>
          <div className="flex-1" />
          <Press
            label="Shuffle"
            onClick={() => {
              const shuffled = [...ids].sort(() => Math.random() - 0.5)
              app.playSong(songById(shuffled[0]), shuffled, pl.title)
            }}
            className={`flex h-12 w-12 items-center justify-center rounded-full ${app.shuffle !== 'off' ? 'text-accent' : 'text-muted'}`}
          >
            <Shuffle size={22} />
          </Press>
          <Press
            label={isPlayingThis ? 'Pause' : 'Play'}
            onClick={() => (isPlayingThis ? app.toggle() : app.playSong(order[0], ids, pl.title))}
            className="flex h-14 w-14 items-center justify-center rounded-full vb-grad text-white glow-violet"
          >
            {isPlayingThis ? <Pause size={24} className="fill-white" /> : <Play size={24} className="ml-1 fill-white" />}
          </Press>
        </div>

        {/* Tools */}
        <div className="mt-5 flex items-center gap-2">
          <div className="glass flex h-11 min-w-0 flex-1 items-center gap-2 rounded-2xl px-3 sm:max-w-xs">
            <Search size={16} className="shrink-0 text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find in playlist" aria-label="Find in playlist" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-faint" />
          </div>
          <label className="glass relative flex h-11 shrink-0 items-center gap-2 rounded-2xl px-3 text-sm">
            <ArrowDownUp size={15} className="text-muted" />
            <span className="hidden sm:inline">{sort}</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort" className="absolute inset-0 cursor-pointer opacity-0">
              {SORTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <button
            aria-label="Select songs"
            onClick={() => (setSelecting(!selecting), setSelected([]))}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${selecting ? 'vb-grad text-white' : 'glass text-muted'}`}
          >
            <CheckSquare size={18} />
          </button>
        </div>

        {/* Column header, desktop */}
        <div className="mt-4 hidden items-center gap-3 border-b border-line px-2 pb-2 text-xs font-medium text-faint lg:flex">
          <span className="w-6 text-center">#</span>
          <span className="w-12" />
          <span className="flex-1">Title</span>
          <span className="w-40">Album</span>
          <span className="hidden w-24 xl:block">Date added</span>
          <span className="w-[86px] text-right">Time</span>
          <span className="w-11" />
        </div>

        {/* Tracks */}
        <div className="mt-1">
          {canReorder ? (
            <Reorder.Group axis="y" values={order} onReorder={setOrder}>
              {order.map((s, i) => (
                <Reorder.Item key={s.id} value={s} className="group relative">
                  <GripVertical size={16} className="pointer-events-none absolute -left-4 top-1/2 hidden -translate-y-1/2 text-faint opacity-0 transition-opacity duration-150 group-hover:opacity-100 lg:block" />
                  <SongRow song={s} index={i} contextIds={ids} contextName={pl.title} showAlbum dateAdded={DATES[i % DATES.length]} addedBy={pl.collaborators.length ? [pl.owner, ...pl.collaborators][i % (pl.collaborators.length + 1)] : undefined} />
                </Reorder.Item>
              ))}
            </Reorder.Group>
          ) : (
            visible.map((s, i) => (
              <SongRow
                key={s.id}
                song={s}
                index={i}
                contextIds={visible.map((x) => x.id)}
                contextName={pl.title}
                showAlbum
                dateAdded={DATES[ids.indexOf(s.id) % DATES.length]}
                selected={selected.includes(s.id)}
                onSelect={selecting ? () => setSelected((sel) => (sel.includes(s.id) ? sel.filter((x) => x !== s.id) : [...sel, s.id])) : undefined}
              />
            ))
          )}
          {visible.length === 0 && <p className="py-10 text-center text-sm text-muted">No songs match “{q}”.</p>}
        </div>
        {canReorder && <p className="mt-2 px-2 text-xs text-faint">Drag a song to reorder. Swipe right to queue, left to like.</p>}

        {/* Recommended */}
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold">Recommended songs to add</h2>
          <p className="text-sm text-muted">Based on what’s in this playlist</p>
          <div className="mt-3">
            <AnimatePresence initial={false}>
              {recs.map((s) => (
                <motion.div key={s.id} layout exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.2, ease: EASE }} className="flex items-center gap-3 rounded-2xl px-2 py-2">
                  <Cover palette={albumById(s.albumId).palette} shape={albumById(s.albumId).shape} className="h-12 w-12" rounded="rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-medium">{s.title}</p>
                    <p className="truncate text-[13px] text-muted">{artistById(s.artistId).name}</p>
                  </div>
                  <Press
                    onClick={() => {
                      setAdded((a) => [...a, s.id])
                      setOrder((o) => [...o, s])
                      app.notify(`Added to ${pl.title}`)
                    }}
                    className="glass flex h-9 items-center gap-1 rounded-full px-3 text-sm font-medium"
                  >
                    <Plus size={15} /> Add
                  </Press>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>
      </div>

      {/* Multi-select bar */}
      <AnimatePresence>
        {selecting && selected.length > 0 && (
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="glass sticky bottom-40 z-20 mx-auto mt-6 flex w-[calc(100%-2.5rem)] max-w-xl items-center gap-1 rounded-full py-1.5 pl-4 pr-1.5 shadow-2xl lg:bottom-28"
            style={{ background: 'color-mix(in srgb, var(--vb-raised) 92%, transparent)' }}
          >
            <span className="flex-1 text-sm font-semibold">{selected.length} selected</span>
            <BarAction label="Queue" onClick={() => (selected.forEach((id) => app.addToQueue(songById(id))), app.notify(`${selected.length} songs queued`), setSelected([]))}>
              <ListEnd size={18} />
            </BarAction>
            <BarAction label="Like" onClick={() => (selected.forEach((id) => !app.liked.has(id) && app.toggleLike(id)), app.notify('Added to Liked Songs'), setSelected([]))}>
              <Heart size={18} />
            </BarAction>
            <BarAction label="Remove" onClick={() => (setOrder((o) => o.filter((s) => !selected.includes(s.id))), app.notify(`Removed ${selected.length} songs`), setSelected([]))}>
              <Trash2 size={18} />
            </BarAction>
            <BarAction label="Done" onClick={() => (setSelecting(false), setSelected([]))}>
              <X size={18} />
            </BarAction>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const DATES = ['Mar 3, 2025', 'Mar 1, 2025', 'Feb 22, 2025', 'Feb 14, 2025', 'Feb 2, 2025', 'Jan 19, 2025', 'Jan 4, 2025']

function ActionIcon({ children, label, active, onClick }: { children: React.ReactNode; label: string; active?: boolean; onClick: () => void }) {
  return (
    <Press label={label} onClick={onClick} className={`flex h-11 w-11 items-center justify-center rounded-full ${active ? 'text-ok' : 'text-muted hover:text-ink'}`}>
      {children}
    </Press>
  )
}

function BarAction({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <Press label={label} onClick={onClick} className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-glass">
      {children}
    </Press>
  )
}

export const args = {
  playlistId: 'p1',
  selecting: false,
}

export const argTypes = {
  playlistId: { control: 'select', options: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'liked'] },
  selecting: { control: 'boolean' },
}
