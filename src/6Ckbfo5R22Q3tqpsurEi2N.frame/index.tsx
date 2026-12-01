import React, { useState } from 'react'
import { ChevronLeft, Play, Pause, Shuffle, BadgeCheck, UserPlus, Check, Radio, MoreHorizontal } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { ArtistImage, Avatar, Cover } from '../shared/components/Art'
import { MeshBackground, Press } from '../shared/components/Motion'
import { SongRow } from '../shared/components/SongRow'
import { albums, artists, artistById, compact, friends, songs } from '../shared/data'

type Props = Partial<typeof args>

export default function Artist(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="explore">
      <ArtistView artistId={p.artistId ?? 'a1'} />
    </Shell>
  )
}

function ArtistView({ artistId }: { artistId: string }) {
  const app = useApp()
  const a = artistById(artistId)
  const [following, setFollowing] = useState(artistId === 'a1')
  const top = songs.filter((s) => s.artistId === a.id || s.title.includes(a.name)).sort((x, y) => y.plays - x.plays)
  const ids = top.map((s) => s.id)
  const discography = albums.filter((al) => al.artistId === a.id)
  const fans = friends.filter((f) => f.commonArtists.includes(a.id))
  const related = artists.filter((x) => x.id !== a.id && (x.genre === a.genre || x.palette[0] === a.palette[0] || ['a10', 'a11', 'a6', 'a2'].includes(x.id))).slice(0, 6)
  const playingThis = app.playing && app.current.artistId === a.id

  return (
    <div className="relative">
      {/* Hero */}
      <div className="relative h-[340px] overflow-hidden sm:h-[400px]">
        <MeshBackground palette={a.palette} />
        <ArtistImage artistId={a.id} className="absolute inset-0 h-full w-full opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-bg" />
        <button aria-label="Back" onClick={app.back} className="absolute left-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur lg:left-6 lg:top-6">
          <ChevronLeft size={24} />
        </button>
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1200px] px-5 pb-5 lg:px-8">
          <p className="flex items-center gap-1.5 text-sm font-medium text-white">
            <BadgeCheck size={18} className="fill-cyan text-[#0B0B12]" /> Verified artist
          </p>
          <h1 className="mt-1 font-display text-5xl font-extrabold leading-none tracking-tight text-white drop-shadow sm:text-7xl">{a.name}</h1>
          <p className="mt-2 text-sm text-white/80">{compact(a.listeners)} monthly listeners</p>
        </div>
      </div>

      <div className="relative mx-auto max-w-[1200px] px-5 lg:px-8">
        <div className="mt-4 flex items-center gap-2">
          <Press
            onClick={() => (setFollowing(!following), app.notify(following ? `Unfollowed ${a.name}` : `Following ${a.name}`))}
            className={`flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${following ? 'border border-line text-ink' : 'border border-ink text-ink'}`}
          >
            {following ? <Check size={16} /> : <UserPlus size={16} />} {following ? 'Following' : 'Follow'}
          </Press>
          <button aria-label="Artist radio" onClick={() => app.notify(`${a.name} Radio is up next`)} className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
            <Radio size={20} />
          </button>
          <button aria-label="More" onClick={() => top[0] && app.openMenu(top[0])} className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
            <MoreHorizontal size={20} />
          </button>
          <div className="flex-1" />
          <Press label="Shuffle" onClick={app.cycleShuffle} className={`flex h-12 w-12 items-center justify-center ${app.shuffle !== 'off' ? 'text-accent' : 'text-muted'}`}>
            <Shuffle size={22} />
          </Press>
          <Press
            label={playingThis ? 'Pause' : 'Play'}
            onClick={() => (playingThis ? app.toggle() : top[0] && app.playSong(top[0], ids, `This is ${a.name}`))}
            className="flex h-14 w-14 items-center justify-center rounded-full vb-grad text-white glow-violet"
          >
            {playingThis ? <Pause size={24} className="fill-white" /> : <Play size={24} className="ml-1 fill-white" />}
          </Press>
        </div>

        <div className="mt-6 grid gap-8 xl:grid-cols-[1.5fr_1fr]">
          <section>
            <h2 className="mb-2 font-display text-xl font-bold sm:text-2xl">Popular</h2>
            {top.slice(0, 5).map((s, i) => (
              <SongRow key={s.id} song={s} index={i} contextIds={ids} contextName={`This is ${a.name}`} />
            ))}
          </section>

          <aside className="space-y-6">
            {fans.length > 0 && (
              <div className="rounded-[24px] bg-raised p-4">
                <div className="flex -space-x-2">
                  {fans.map((f) => (
                    <Avatar key={f.id} name={f.name} color={f.color} size={32} ring />
                  ))}
                </div>
                <p className="mt-2 text-sm">
                  <span className="font-semibold">{fans.map((f) => f.name.split(' ')[0]).join(', ')}</span> <span className="text-muted">also listen to {a.name}</span>
                </p>
              </div>
            )}
            <div>
              <h2 className="font-display text-lg font-bold">About</h2>
              <p className="mt-1 text-[15px] leading-relaxed text-muted">{a.bio}</p>
              <p className="mt-2 text-sm text-faint">{a.genre}</p>
            </div>
          </aside>
        </div>

        <section className="mt-9">
          <h2 className="mb-3 font-display text-xl font-bold sm:text-2xl">Discography</h2>
          <div className="no-scrollbar -mx-5 flex gap-4 overflow-x-auto px-5 lg:mx-0 lg:px-0">
            {(discography.length ? discography : albums.slice(0, 3)).map((al) => (
              <button key={al.id} onClick={() => app.playSong(songs.find((s) => s.albumId === al.id) ?? songs[0])} className="w-40 shrink-0 text-left">
                <Cover palette={al.palette} shape={al.shape} className="aspect-square w-full" rounded="rounded-[20px]" />
                <p className="mt-2 truncate text-sm font-medium">{al.title}</p>
                <p className="text-xs text-faint">
                  {al.year} · {al.type}
                </p>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-9">
          <h2 className="mb-3 font-display text-xl font-bold sm:text-2xl">Fans also like</h2>
          <div className="no-scrollbar -mx-5 flex gap-4 overflow-x-auto px-5 lg:mx-0 lg:px-0">
            {related.map((r) => (
              <button key={r.id} onClick={() => app.go('artist', { artistId: r.id })} className="w-32 shrink-0 text-center">
                <ArtistImage artistId={r.id} className="h-32 w-32 rounded-full" />
                <p className="mt-2 truncate text-sm font-medium">{r.name}</p>
                <p className="truncate text-xs text-faint">{r.genre}</p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export const args = {
  artistId: 'a1',
}

export const argTypes = {
  artistId: { control: 'select', options: ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10', 'a11', 'a12'] },
}
