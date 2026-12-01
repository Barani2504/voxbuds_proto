import React, { useEffect, useState } from 'react'
import { Settings, Pencil, Share2, Download, Mic2 } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { ArtistImage, Avatar, Cover } from '../shared/components/Art'
import { Press } from '../shared/components/Motion'
import { artistById, me, playlists, songById, compact } from '../shared/data'

type Props = Partial<typeof args>

export default function Profile(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="home">
      <ProfileView {...p} />
    </Shell>
  )
}

function ProfileView({ period: periodArg }: typeof args) {
  const app = useApp()
  const [period, setPeriod] = useState(periodArg)
  useEffect(() => setPeriod(periodArg), [periodArg])
  const mine = playlists.filter((p) => p.owner === 'me' && p.privacy !== 'Private')
  const stats = period === 'month' ? { minutes: 2140, top: ['a1', 'a4', 'a10', 'a2', 'a6'], genre: 'Synth-pop' } : { minutes: 31_820, top: ['a4', 'a1', 'a2', 'a5', 'a10'], genre: 'Latin pop' }

  return (
    <div className="mx-auto max-w-4xl px-5 pb-10 pt-5 lg:px-8 lg:pt-8">
      <header className="flex justify-end gap-1">
        <button aria-label="Downloads" onClick={() => app.go('downloads')} className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
          <Download size={21} />
        </button>
        <button aria-label="Settings" onClick={() => app.go('settings')} className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
          <Settings size={21} />
        </button>
      </header>

      <div className="flex flex-col items-center text-center sm:flex-row sm:items-end sm:gap-6 sm:text-left">
        <span className="rounded-full p-[3px] vb-grad">
          <Avatar name={me.name} color={me.color} size={112} className="rounded-full ring-4 ring-bg" />
        </span>
        <div className="mt-3 min-w-0 sm:mt-0">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{me.name}</h1>
          <p className="text-muted">@{me.username}</p>
          <p className="mt-2 max-w-md text-[15px]">{me.bio}</p>
          <div className="mt-3 flex justify-center gap-5 text-sm sm:justify-start">
            <span>
              <strong className="font-semibold">{compact(me.followers)}</strong> <span className="text-muted">followers</span>
            </span>
            <span>
              <strong className="font-semibold">{me.following}</strong> <span className="text-muted">following</span>
            </span>
            <button onClick={() => app.go('chats')}>
              <strong className="font-semibold">{me.friends}</strong> <span className="text-muted">Buds</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 flex justify-center gap-2 sm:justify-start">
        <Press onClick={() => app.notify('Edit profile')} className="glass flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium">
          <Pencil size={15} /> Edit profile
        </Press>
        <Press onClick={() => app.notify('Profile link copied')} className="glass flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium">
          <Share2 size={15} /> Share
        </Press>
      </div>

      {/* Listening stats */}
      <section className="mt-9 rounded-[28px] bg-raised p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{period === 'month' ? 'Your March' : 'Your 2025 so far'}</h2>
          <div className="flex rounded-full bg-bg/60 p-0.5 text-xs font-medium">
            {(['month', 'year'] as const).map((p) => (
              <button key={p} onClick={() => setPeriod(p)} className={`h-8 rounded-full px-3 capitalize transition-colors duration-150 ${period === p ? 'bg-surface text-ink' : 'text-muted'}`}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-5 grid gap-6 md:grid-cols-[auto_1fr]">
          <div>
            <p className="font-display text-6xl font-extrabold leading-none tracking-tight vb-grad-text">{stats.minutes.toLocaleString()}</p>
            <p className="mt-1 text-sm text-muted">minutes listened</p>
            <p className="mt-4 text-sm text-muted">
              Top genre <span className="font-semibold text-ink">{stats.genre}</span>
            </p>
            <p className="text-sm text-muted">
              Most-played song <span className="font-semibold text-ink">{songById('s1').title}</span>
            </p>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-muted">Top artists</p>
            <ol className="space-y-1.5">
              {stats.top.map((id, i) => (
                <li key={id}>
                  <button onClick={() => app.go('artist', { artistId: id })} className="flex w-full items-center gap-3 text-left">
                    <span className="w-4 text-sm tabular-nums text-faint">{i + 1}</span>
                    <ArtistImage artistId={id} className="h-9 w-9 rounded-full" />
                    <span className="flex-1 truncate text-[15px] font-medium">{artistById(id).name}</span>
                    <span className="h-1.5 w-20 overflow-hidden rounded-full bg-line">
                      <span className="block h-full rounded-full vb-grad" style={{ width: `${100 - i * 16}%` }} />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mt-9">
        <h2 className="mb-3 font-display text-xl font-bold">Public playlists</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {mine.map((p) => (
            <button key={p.id} onClick={() => app.go('playlist', { playlistId: p.id })} className="min-w-0 text-left">
              <Cover palette={p.palette} shape={p.shape} className="aspect-square w-full" rounded="rounded-[20px]" />
              <p className="mt-2 truncate text-sm font-medium">{p.title}</p>
              <p className="truncate text-xs text-faint">{p.privacy}</p>
            </button>
          ))}
        </div>
      </section>

      <button onClick={() => app.go('podcasts')} className="mt-8 flex w-full items-center gap-3 rounded-2xl px-1 py-3 text-left hover:bg-glass">
        <Mic2 size={20} className="text-accent" />
        <span className="flex-1 font-medium">Your podcasts</span>
        <span className="text-sm text-muted">5 shows</span>
      </button>
    </div>
  )
}

export const args = {
  period: 'month',
}

export const argTypes = {
  period: { control: 'radio', options: ['month', 'year'] },
}
