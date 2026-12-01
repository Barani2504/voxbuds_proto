import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Search as SearchIcon, Mic, AudioLines, X, Clock, TrendingUp, ArrowUpLeft } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar, ArtistImage, Cover, SongArt } from '../shared/components/Art'
import { EASE, stagger } from '../shared/components/Motion'
import { SongRow } from '../shared/components/SongRow'
import { Pills } from '../shared/components/Ui'
import { albums, artists, artistById, friends, genres, playlists, podcasts, songById, songs } from '../shared/data'

const FILTERS = ['All', 'Songs', 'Artists', 'Albums', 'Playlists', 'Podcasts', 'Buds'] as const
type Filter = (typeof FILTERS)[number]

type Props = Partial<typeof args>

export default function Search(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="explore">
      <SearchView {...p} />
    </Shell>
  )
}

function SearchView({ query: queryArg, listening: listeningArg }: typeof args) {
  const app = useApp()
  const [q, setQ] = useState(queryArg)
  const [filter, setFilter] = useState<Filter>('All')
  const [listen, setListen] = useState<null | 'voice' | 'recognize'>(listeningArg === 'off' ? null : (listeningArg as 'voice'))
  useEffect(() => setQ(queryArg), [queryArg])
  useEffect(() => setListen(listeningArg === 'off' ? null : (listeningArg as 'voice')), [listeningArg])

  const term = q.trim().toLowerCase()
  const r = useMemo(() => {
    const has = (x: string) => x.toLowerCase().includes(term)
    return {
      songs: songs.filter((s) => has(s.title) || has(artistById(s.artistId).name)),
      artists: artists.filter((a) => has(a.name) || has(a.genre)),
      albums: albums.filter((a) => has(a.title) || has(artistById(a.artistId).name)),
      playlists: playlists.filter((p) => has(p.title)),
      podcasts: podcasts.filter((p) => has(p.title) || has(p.host)),
      buds: friends.filter((f) => has(f.name) || has(f.username)),
    }
  }, [term])
  const suggestions = term ? [...r.songs.map((s) => s.title), ...r.artists.map((a) => a.name)].slice(0, 5) : []

  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-5 lg:px-8 lg:pt-8">
      <h1 className="font-display text-[28px] font-bold tracking-tight sm:text-4xl">Search</h1>

      <div className="glass mt-4 flex h-14 items-center gap-3 rounded-[20px] pl-4 pr-1.5">
        <SearchIcon size={20} className="shrink-0 text-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Songs, artists, podcasts, Buds"
          aria-label="Search"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint"
        />
        {q && (
          <button aria-label="Clear" onClick={() => setQ('')} className="flex h-10 w-10 items-center justify-center text-muted">
            <X size={18} />
          </button>
        )}
        <button aria-label="Voice search" onClick={() => setListen('voice')} className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
          <Mic size={20} />
        </button>
        <button aria-label="Recognise a song" onClick={() => setListen('recognize')} className="flex h-11 w-11 items-center justify-center rounded-full vb-grad text-white">
          <AudioLines size={20} />
        </button>
      </div>

      {term && suggestions.length > 0 && filter === 'All' && (
        <ul className="mt-2 overflow-hidden rounded-2xl border border-line bg-surface">
          {suggestions.map((sg) => (
            <li key={sg}>
              <button onClick={() => setQ(sg)} className="flex h-11 w-full items-center gap-3 px-4 text-left text-sm hover:bg-glass">
                <SearchIcon size={15} className="text-faint" />
                <span className="flex-1 truncate">
                  <Highlight text={sg} term={term} />
                </span>
                <ArrowUpLeft size={15} className="text-faint" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {term ? (
        <>
          <div className="mt-4">
            <Pills id="search" items={FILTERS} value={filter} onChange={(v) => setFilter(v as Filter)} />
          </div>
          <Results r={r} filter={filter} />
        </>
      ) : (
        <>
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            <section>
              <h2 className="mb-2 flex items-center gap-2 font-display text-lg font-bold">Recent searches</h2>
              {['Kairo Blue', 'lo-fi rain', 'Sol de Noche', 'Maya Chen'].map((t) => (
                <button key={t} onClick={() => setQ(t)} className="flex h-11 w-full items-center gap-3 rounded-xl px-1 text-left text-[15px] hover:bg-glass">
                  <Clock size={16} className="text-faint" /> <span className="flex-1 truncate">{t}</span>
                </button>
              ))}
            </section>
            <section>
              <h2 className="mb-2 flex items-center gap-2 font-display text-lg font-bold">
                <TrendingUp size={18} className="text-cyan" /> Trending searches
              </h2>
              <div className="flex flex-wrap gap-2">
                {['Corazón Neón', 'Juno Reyes', 'gym 140 bpm', 'Afterglow City', 'study ambient', 'Neon Saints live'].map((t) => (
                  <button key={t} onClick={() => setQ(t)} className="glass h-9 rounded-full px-3.5 text-sm">
                    {t}
                  </button>
                ))}
              </div>
            </section>
          </div>

          <section className="mt-9">
            <h2 className="mb-3 font-display text-xl font-bold sm:text-2xl">Browse all</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {genres.map((g, i) => (
                <motion.button
                  key={g.name}
                  {...stagger(i)}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setQ(g.name)}
                  className="relative h-24 overflow-hidden rounded-[20px] p-3.5 text-left sm:h-28"
                  style={{ background: g.color }}
                >
                  <span className="font-display text-lg font-bold text-white">{g.name}</span>
                  <Cover palette={[g.color, '#ffffff', '#0b0b12']} shape={i} className="absolute -bottom-3 -right-3 h-16 w-16 rotate-[20deg] shadow-lg sm:h-20 sm:w-20" rounded="rounded-xl" />
                </motion.button>
              ))}
            </div>
          </section>
        </>
      )}

      <AnimatePresence>{listen && <ListenOverlay mode={listen} onClose={() => setListen(null)} onResult={(t) => (setQ(t), setListen(null))} />}</AnimatePresence>
    </div>
  )
}

function Results({ r, filter }: { r: Record<'songs' | 'artists' | 'albums' | 'playlists' | 'podcasts' | 'buds', any[]>; filter: Filter }) {
  const app = useApp()
  const show = (f: Filter) => filter === 'All' || filter === f
  const nothing = Object.values(r).every((x) => x.length === 0)
  if (nothing)
    return (
      <div className="py-16 text-center">
        <p className="font-display text-xl font-bold">No matches</p>
        <p className="mt-1 text-sm text-muted">Check the spelling, or try a mood like “rainy” or “gym”.</p>
      </div>
    )
  return (
    <div className="mt-5 space-y-8">
      {show('Artists') && r.artists.length > 0 && (
        <section>
          <h2 className="mb-3 font-display text-lg font-bold">Artists</h2>
          <div className="no-scrollbar -mx-5 flex gap-4 overflow-x-auto px-5">
            {r.artists.map((a) => (
              <button key={a.id} onClick={() => app.go('artist', { artistId: a.id })} className="w-28 shrink-0 text-center">
                <ArtistImage artistId={a.id} className="h-28 w-28 rounded-full" />
                <p className="mt-2 truncate text-sm font-medium">{a.name}</p>
                <p className="truncate text-xs text-faint">{a.genre}</p>
              </button>
            ))}
          </div>
        </section>
      )}
      {show('Songs') && r.songs.length > 0 && (
        <section>
          <h2 className="mb-1 font-display text-lg font-bold">Songs</h2>
          {r.songs.slice(0, filter === 'Songs' ? 30 : 5).map((s) => (
            <SongRow key={s.id} song={s} contextIds={r.songs.map((x: any) => x.id)} contextName="Search results" />
          ))}
        </section>
      )}
      {(show('Albums') || show('Playlists')) && (r.albums.length > 0 || r.playlists.length > 0) && (
        <section>
          <h2 className="mb-3 font-display text-lg font-bold">{filter === 'Albums' ? 'Albums' : filter === 'Playlists' ? 'Playlists' : 'Albums & playlists'}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {show('Albums') &&
              r.albums.map((al) => (
                <button key={al.id} onClick={() => app.go('artist', { artistId: al.artistId })} className="min-w-0 text-left">
                  <Cover palette={al.palette} shape={al.shape} className="aspect-square w-full" rounded="rounded-[20px]" />
                  <p className="mt-2 truncate text-sm font-medium">{al.title}</p>
                  <p className="truncate text-xs text-faint">
                    {al.type} · {artistById(al.artistId).name}
                  </p>
                </button>
              ))}
            {show('Playlists') &&
              r.playlists.map((p) => (
                <button key={p.id} onClick={() => app.go('playlist', { playlistId: p.id })} className="min-w-0 text-left">
                  <Cover palette={p.palette} shape={p.shape} className="aspect-square w-full" rounded="rounded-[20px]" />
                  <p className="mt-2 truncate text-sm font-medium">{p.title}</p>
                  <p className="truncate text-xs text-faint">Playlist · {p.songIds.length} songs</p>
                </button>
              ))}
          </div>
        </section>
      )}
      {show('Podcasts') && r.podcasts.length > 0 && (
        <section>
          <h2 className="mb-2 font-display text-lg font-bold">Podcasts</h2>
          {r.podcasts.map((p) => (
            <button key={p.id} onClick={() => app.go('podcasts')} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-glass">
              <Cover palette={p.palette} shape={2} className="h-14 w-14" rounded="rounded-xl" />
              <div className="min-w-0">
                <p className="truncate font-medium">{p.title}</p>
                <p className="truncate text-sm text-muted">
                  {p.category} · {p.host}
                </p>
              </div>
            </button>
          ))}
        </section>
      )}
      {show('Buds') && r.buds.length > 0 && (
        <section>
          <h2 className="mb-2 font-display text-lg font-bold">Buds</h2>
          {r.buds.map((f) => (
            <button key={f.id} onClick={() => app.go('friend', { friendId: f.id })} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-glass">
              <Avatar name={f.name} color={f.color} size={48} online={f.online} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{f.name}</p>
                <p className="truncate text-sm text-muted">@{f.username}</p>
              </div>
              <span className="text-sm font-semibold text-accent">{f.match}% match</span>
            </button>
          ))}
        </section>
      )}
    </div>
  )
}

function ListenOverlay({ mode, onClose, onResult }: { mode: 'voice' | 'recognize'; onClose: () => void; onResult: (t: string) => void }) {
  const reduce = useReducedMotion()
  const [found, setFound] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setFound(true), 2200)
    return () => clearTimeout(t)
  }, [])
  const hit = songById('s11')
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-bg/95 px-8 backdrop-blur-xl">
      <button aria-label="Cancel" onClick={onClose} className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full text-muted">
        <X size={22} />
      </button>
      {!found ? (
        <>
          <div className="relative flex h-40 w-40 items-center justify-center">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="absolute inset-0 rounded-full border border-accent/50"
                initial={{ scale: 0.6, opacity: 0.8 }}
                animate={reduce ? {} : { scale: 1.4, opacity: 0 }}
                transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.6, ease: 'linear' }}
              />
            ))}
            <span className="flex h-24 w-24 items-center justify-center rounded-full vb-grad text-white">{mode === 'voice' ? <Mic size={36} /> : <AudioLines size={36} />}</span>
          </div>
          <p className="mt-8 font-display text-2xl font-bold">{mode === 'voice' ? 'Listening…' : 'Hold near the music'}</p>
          <p className="mt-2 text-center text-sm text-muted">{mode === 'voice' ? 'Try “play something for a rainy Sunday”' : 'Identifying the song playing around you'}</p>
        </>
      ) : (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.22, ease: EASE }} className="flex w-full max-w-xs flex-col items-center text-center">
          <p className="text-sm text-muted">{mode === 'voice' ? 'You said' : 'We found it'}</p>
          {mode === 'voice' ? (
            <p className="mt-2 font-display text-2xl font-bold">“Mira Sol”</p>
          ) : (
            <>
              <SongArt song={hit} className="mt-4 h-40 w-40" rounded="rounded-[24px]" />
              <p className="mt-4 font-display text-2xl font-bold">{hit.title}</p>
              <p className="text-muted">{artistById(hit.artistId).name}</p>
            </>
          )}
          <button onClick={() => onResult(mode === 'voice' ? 'Mira Sol' : hit.title)} className="mt-6 h-12 w-full rounded-full vb-grad font-semibold text-white">
            Show results
          </button>
        </motion.div>
      )}
    </motion.div>
  )
}

function Highlight({ text, term }: { text: string; term: string }) {
  const i = text.toLowerCase().indexOf(term)
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <strong className="font-semibold text-ink">{text.slice(i, i + term.length)}</strong>
      <span className="text-muted">{text.slice(i + term.length)}</span>
    </>
  )
}

export const args = {
  query: '',
  listening: 'off',
}

export const argTypes = {
  query: { control: 'text' },
  listening: { control: 'radio', options: ['off', 'voice', 'recognize'] },
}
