import React from 'react'
import { Headphones, Flame, MessageCircle, MoreHorizontal } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { ArtistImage, Avatar, Cover, SongArt } from '../shared/components/Art'
import { Equalizer, Press } from '../shared/components/Motion'
import { TopBar } from '../shared/components/Ui'
import { artistById, friendById, playlists, songById, songs } from '../shared/data'

type Props = Partial<typeof args>

export default function FriendProfile(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="chats">
      <FriendView friendId={p.friendId ?? 'f1'} />
    </Shell>
  )
}

function FriendView({ friendId }: { friendId: string }) {
  const app = useApp()
  const f = friendById(friendId)
  const now = f.online && f.listening ? songById(f.listening) : null
  const theirs = playlists.filter((p) => p.owner === f.id || p.collaborators.includes(f.id))
  const onRepeat = songs.filter((s) => f.commonArtists.includes(s.artistId)).slice(0, 4)

  return (
    <div className="mx-auto w-full max-w-4xl pb-10">
      <TopBar>
        <button aria-label="More" onClick={() => app.notify('Mute, block or report')} className="flex h-11 w-11 items-center justify-center rounded-full text-muted">
          <MoreHorizontal size={22} />
        </button>
      </TopBar>

      <div className="px-5 lg:px-8">
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-end sm:gap-6 sm:text-left">
          <Avatar name={f.name} color={f.color} size={112} online={f.online} />
          <div className="mt-3 min-w-0 sm:mt-0">
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{f.name}</h1>
            <p className="text-muted">@{f.username}</p>
            <div className="mt-2 flex items-center justify-center gap-3 text-sm sm:justify-start">
              {f.streak > 0 && (
                <span className="flex items-center gap-1 font-semibold text-warn">
                  <Flame size={15} /> {f.streak}-day streak
                </span>
              )}
              <span className="text-faint">{f.online ? 'Online' : `Active ${f.lastSeen} ago`}</span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-center gap-2 sm:justify-start">
          <Press onClick={() => app.go('room')} className="flex h-11 items-center gap-2 rounded-full vb-grad px-5 text-sm font-semibold text-white">
            <Headphones size={17} /> Invite to Vox Room
          </Press>
          <Press onClick={() => app.notify(`Message to ${f.name.split(' ')[0]}`)} className="glass flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium">
            <MessageCircle size={17} /> Message
          </Press>
        </div>

        {now && (
          <section className="mt-6 flex items-center gap-4 rounded-[24px] bg-raised p-4">
            <SongArt song={now} className="h-16 w-16" rounded="rounded-2xl" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-xs text-muted">
                Listening now <Equalizer bars={3} className="h-2.5" />
              </p>
              <p className="truncate font-semibold">{now.title}</p>
              <p className="truncate text-sm text-muted">{artistById(now.artistId).name}</p>
            </div>
            <Press onClick={() => (app.playSong(now), app.notify(`Listening along with ${f.name.split(' ')[0]}`))} className="h-10 shrink-0 rounded-full bg-ink px-4 text-sm font-semibold text-bg">
              Listen along
            </Press>
          </section>
        )}

        {/* Match: the reason to open a friend's profile */}
        <section className="mt-8 grid gap-6 md:grid-cols-[auto_1fr] md:items-center">
          <div className="relative mx-auto h-36 w-36">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="44" fill="none" stroke="var(--vb-line)" strokeWidth="8" />
              <circle cx="50" cy="50" r="44" fill="none" stroke="url(#match)" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(f.match / 100) * 276.5} 276.5`} />
              <defs>
                <linearGradient id="match" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#7C3AED" />
                  <stop offset="0.6" stopColor="#EC4899" />
                  <stop offset="1" stopColor="#22D3EE" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-4xl font-bold">{f.match}%</span>
              <span className="text-xs text-muted">taste match</span>
            </span>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold">You both love</h2>
            <div className="mt-3 flex flex-wrap gap-3">
              {f.commonArtists.map((id) => (
                <button key={id} onClick={() => app.go('artist', { artistId: id })} className="glass flex items-center gap-2 rounded-full py-1 pl-1 pr-4">
                  <ArtistImage artistId={id} className="h-9 w-9 rounded-full" />
                  <span className="text-sm font-medium">{artistById(id).name}</span>
                </button>
              ))}
            </div>
            <Press onClick={() => app.notify(`Blend with ${f.name.split(' ')[0]} added to your library`)} className="mt-4 h-10 rounded-full border border-line px-4 text-sm font-medium">
              Make a Blend playlist
            </Press>
          </div>
        </section>

        <section className="mt-9">
          <h2 className="mb-2 font-display text-xl font-bold">On repeat</h2>
          {onRepeat.map((s) => (
            <button key={s.id} onClick={() => app.playSong(s)} className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left hover:bg-glass">
              <SongArt song={s} className="h-12 w-12" rounded="rounded-xl" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{s.title}</span>
                <span className="block truncate text-sm text-muted">{artistById(s.artistId).name}</span>
              </span>
            </button>
          ))}
        </section>

        {theirs.length > 0 && (
          <section className="mt-9">
            <h2 className="mb-3 font-display text-xl font-bold">Playlists</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {theirs.map((p) => (
                <button key={p.id} onClick={() => app.go('playlist', { playlistId: p.id })} className="min-w-0 text-left">
                  <Cover palette={p.palette} shape={p.shape} className="aspect-square w-full" rounded="rounded-[20px]" />
                  <p className="mt-2 truncate text-sm font-medium">{p.title}</p>
                  <p className="truncate text-xs text-faint">{p.owner === f.id ? 'By ' + f.name.split(' ')[0] : 'Collab with you'}</p>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

export const args = {
  friendId: 'f1',
}

export const argTypes = {
  friendId: { control: 'select', options: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10'] },
}
