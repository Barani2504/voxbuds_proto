import React, { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, LayoutGrid, List, Pin, Heart, Folder, ArrowDownUp, Download, ChevronRight } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { ArtistImage, Avatar, Cover } from '../shared/components/Art'
import { stagger } from '../shared/components/Motion'
import { Pills } from '../shared/components/Ui'
import { albums, artists, artistById, friendById, me, playlists, podcasts } from '../shared/data'

const TABS = ['Playlists', 'Albums', 'Artists', 'Podcasts', 'Downloads'] as const
type TabName = (typeof TABS)[number]
const SORTS = ['Recent', 'Alphabetical', 'Creator'] as const

type Props = Partial<typeof args>

export default function Library(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="library">
      <LibraryView {...p} />
    </Shell>
  )
}

function LibraryView({ tab: tabArg, view: viewArg }: typeof args) {
  const app = useApp()
  const [tab, setTab] = useState<TabName>(tabArg as TabName)
  const [view, setView] = useState(viewArg)
  const [sort, setSort] = useState<(typeof SORTS)[number]>('Recent')
  useEffect(() => setTab(tabArg as TabName), [tabArg])
  useEffect(() => setView(viewArg), [viewArg])

  const items = useMemo(() => buildItems(tab, sort), [tab, sort])
  const grid = view === 'grid'

  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-5 lg:px-8 lg:pt-8">
      <header className="flex items-center gap-3">
        <button aria-label="Profile" onClick={() => app.go('profile')} className="lg:hidden">
          <Avatar name={me.name} color={me.color} size={34} />
        </button>
        <h1 className="flex-1 font-display text-[28px] font-bold tracking-tight sm:text-4xl">Your Library</h1>
        <button aria-label="Create playlist" onClick={() => app.go('createPlaylist')} className="flex h-11 w-11 items-center justify-center rounded-full vb-grad text-white">
          <Plus size={22} />
        </button>
      </header>

      <div className="mt-4">
        <Pills id="lib" items={TABS} value={tab} onChange={(v) => (v === 'Downloads' ? app.go('downloads') : v === 'Podcasts' ? app.go('podcasts') : setTab(v as TabName))} />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => setSort(SORTS[(SORTS.indexOf(sort) + 1) % SORTS.length])}
          className="flex h-10 items-center gap-2 rounded-full pr-2 text-sm font-medium text-ink"
        >
          <ArrowDownUp size={16} className="text-muted" /> {sort}
        </button>
        <button aria-label={grid ? 'List view' : 'Grid view'} onClick={() => setView(grid ? 'list' : 'grid')} className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:text-ink">
          {grid ? <List size={20} /> : <LayoutGrid size={20} />}
        </button>
      </div>

      {tab === 'Playlists' && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <motion.button {...stagger(0)} onClick={() => app.go('playlist', { playlistId: 'liked' })} className="flex items-center gap-3 rounded-[22px] p-2 text-left hover:bg-glass">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl vb-grad">
              <Heart size={26} className="fill-white text-white" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 font-semibold">
                <Pin size={13} className="fill-cyan text-cyan" /> Liked Songs
              </span>
              <span className="block text-sm text-muted">{app.liked.size} songs · updated today</span>
            </span>
          </motion.button>
          <motion.button {...stagger(1)} onClick={() => app.notify('Folder “Moods” · 3 playlists')} className="flex items-center gap-3 rounded-[22px] p-2 text-left hover:bg-glass">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-raised">
              <Folder size={26} className="text-accent" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">Moods</span>
              <span className="block text-sm text-muted">Folder · 3 playlists</span>
            </span>
            <ChevronRight size={18} className="text-faint" />
          </motion.button>
        </div>
      )}

      <div className={grid ? 'mt-4 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5' : 'mt-2 grid gap-1 sm:grid-cols-2'}>
        {items.map((it, i) => (
          <motion.button
            key={it.id}
            {...stagger(i + 2)}
            onClick={it.onOpen(app)}
            className={grid ? 'min-w-0 text-left' : 'flex min-w-0 items-center gap-3 rounded-[22px] p-2 text-left hover:bg-glass'}
          >
            {it.round ? (
              <ArtistImage artistId={it.id} className={grid ? 'aspect-square w-full rounded-full' : 'h-16 w-16 rounded-full'} />
            ) : (
              <Cover palette={it.palette!} shape={it.shape} className={grid ? 'aspect-square w-full' : 'h-16 w-16'} rounded={grid ? 'rounded-[22px]' : 'rounded-2xl'} />
            )}
            <span className={`min-w-0 ${grid ? 'mt-2 block' : 'flex-1'}`}>
              <span className={`flex items-center gap-1.5 truncate font-semibold ${grid ? 'text-sm' : ''}`}>
                {it.pinned && <Pin size={13} className="shrink-0 fill-cyan text-cyan" />}
                <span className="truncate">{it.title}</span>
              </span>
              <span className="flex items-center gap-1.5 truncate text-sm text-muted">
                {it.downloaded && <Download size={13} className="shrink-0 text-ok" />}
                <span className="truncate">{it.sub}</span>
              </span>
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

interface Item {
  id: string
  title: string
  sub: string
  palette?: [string, string, string]
  shape?: number
  round?: boolean
  pinned?: boolean
  downloaded?: boolean
  creator: string
  order: number
  onOpen: (app: ReturnType<typeof useApp>) => () => void
}

function buildItems(tab: TabName, sort: string): Item[] {
  let list: Item[] = []
  if (tab === 'Playlists')
    list = playlists
      .filter((p) => !p.folder)
      .map((p, i) => {
        const by = p.owner === 'me' ? 'You' : friendById(p.owner).name.split(' ')[0]
        return {
          id: p.id,
          title: p.title,
          sub: `${p.collaborators.length ? 'Collab' : 'Playlist'} · ${by}`,
          palette: p.palette,
          shape: p.shape,
          pinned: p.pinned,
          downloaded: p.downloaded,
          creator: by,
          order: i,
          onOpen: (app) => () => app.go('playlist', { playlistId: p.id }),
        }
      })
  if (tab === 'Albums')
    list = albums.map((a, i) => ({
      id: a.id,
      title: a.title,
      sub: `${a.type} · ${artistById(a.artistId).name}`,
      palette: a.palette,
      shape: a.shape,
      creator: artistById(a.artistId).name,
      order: i,
      onOpen: (app) => () => app.go('artist', { artistId: a.artistId }),
    }))
  if (tab === 'Artists')
    list = artists.map((a, i) => ({
      id: a.id,
      title: a.name,
      sub: 'Artist',
      round: true,
      creator: a.name,
      order: i,
      onOpen: (app) => () => app.go('artist', { artistId: a.id }),
    }))
  if (tab === 'Podcasts')
    list = podcasts.map((p, i) => ({
      id: p.id,
      title: p.title,
      sub: `Podcast · ${p.host}`,
      palette: p.palette,
      shape: 2,
      creator: p.host,
      order: i,
      onOpen: (app) => () => app.go('podcasts'),
    }))
  const pinnedFirst = (a: Item, b: Item) => Number(!!b.pinned) - Number(!!a.pinned)
  if (sort === 'Alphabetical') return [...list].sort((a, b) => pinnedFirst(a, b) || a.title.localeCompare(b.title))
  if (sort === 'Creator') return [...list].sort((a, b) => pinnedFirst(a, b) || a.creator.localeCompare(b.creator))
  return [...list].sort((a, b) => pinnedFirst(a, b) || a.order - b.order)
}

export const args = {
  tab: 'Playlists',
  view: 'list',
}

export const argTypes = {
  tab: { control: 'radio', options: ['Playlists', 'Albums', 'Artists'] },
  view: { control: 'radio', options: ['list', 'grid'] },
}
