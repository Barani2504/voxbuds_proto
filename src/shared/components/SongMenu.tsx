import React, { useState } from 'react'
import {
  ListPlus,
  ListStart,
  ListEnd,
  User,
  Disc3,
  Share2,
  Send,
  Download,
  EyeOff,
  Moon,
  FileText,
  ChevronLeft,
  Check,
  Plus,
} from 'lucide-react'

import { useApp } from '../store'
import { artistById, albumById, playlists, friends } from '../data'
import { Avatar, Cover, SongArt } from './Art'
import { Sheet } from './Sheet'

type View = 'main' | 'playlist' | 'buds' | 'sleep' | 'credits'

/** The song context menu every row opens. */
export function SongMenu() {
  const app = useApp()
  const song = app.menuSong
  const [view, setView] = useState<View>('main')
  const [sent, setSent] = useState<string[]>([])
  const close = () => {
    app.closeMenu()
    setTimeout(() => setView('main'), 250)
  }
  if (!song) return <Sheet open={false} onClose={close}>{null}</Sheet>
  const artist = artistById(song.artistId)
  const album = albumById(song.albumId)

  const items = [
    { icon: ListPlus, label: 'Add to playlist', run: () => setView('playlist') },
    { icon: ListStart, label: 'Play next', hint: 'Jumps ahead of your queue', run: () => (app.playNext(song), close()) },
    { icon: ListEnd, label: 'Add to queue', hint: 'Plays after your queued songs', run: () => (app.addToQueue(song), close()) },
    { icon: User, label: 'Go to artist', run: () => (close(), app.go('artist', { artistId: song.artistId })) },
    { icon: Disc3, label: 'Go to album', run: () => (close(), app.go('artist', { artistId: song.artistId })) },
    { icon: Send, label: 'Send in a chat', run: () => setView('buds') },
    { icon: Share2, label: 'Share', run: () => (app.notify('Link copied'), close()) },
    { icon: Download, label: 'Download', run: () => (app.notify('Downloading in Lossless'), close()) },
    { icon: Moon, label: 'Sleep timer', run: () => setView('sleep') },
    { icon: FileText, label: 'Song credits', run: () => setView('credits') },
    { icon: EyeOff, label: 'Hide song', hint: 'Recommendations will learn from this', run: () => (app.notify('Hidden. We’ll play less like this.'), close()) },
  ]

  return (
    <Sheet open={!!song} onClose={close}>
      <div className="flex items-center gap-3 border-b border-line px-5 pb-4 pt-3">
        {view !== 'main' && (
          <button aria-label="Back" onClick={() => setView('main')} className="-ml-3 flex h-11 w-11 items-center justify-center text-muted">
            <ChevronLeft size={22} />
          </button>
        )}
        <SongArt song={song} className="h-14 w-14" rounded="rounded-xl" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{song.title}</p>
          <p className="truncate text-sm text-muted">
            {artist.name} · {album.title}
          </p>
        </div>
      </div>

      {view === 'main' && (
        <ul className="px-2 pt-2">
          {items.map((it) => (
            <li key={it.label}>
              <button onClick={it.run} className="flex min-h-[48px] w-full items-center gap-4 rounded-2xl px-3 text-left transition-colors duration-150 hover:bg-glass">
                <it.icon size={20} className="shrink-0 text-muted" />
                <span className="flex-1">
                  <span className="block text-[15px] text-ink">{it.label}</span>
                  {it.hint && <span className="block text-xs text-faint">{it.hint}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {view === 'playlist' && (
        <div className="px-3 pt-3">
          <button onClick={() => (close(), app.go('createPlaylist'))} className="flex min-h-[56px] w-full items-center gap-3 rounded-2xl px-2 hover:bg-glass">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl vb-grad text-white">
              <Plus size={22} />
            </span>
            <span className="font-medium text-ink">New playlist</span>
          </button>
          {playlists.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                app.fly()
                app.notify(`Added to ${p.title}`)
                close()
              }}
              className="flex min-h-[56px] w-full items-center gap-3 rounded-2xl px-2 text-left hover:bg-glass"
            >
              <Cover palette={p.palette} shape={p.shape} className="h-12 w-12" rounded="rounded-xl" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-ink">{p.title}</span>
                <span className="block text-xs text-faint">{p.songIds.length} songs</span>
              </span>
              {p.songIds.includes(song.id) && <Check size={18} className="text-ok" />}
            </button>
          ))}
        </div>
      )}

      {view === 'buds' && (
        <div className="grid grid-cols-4 gap-y-4 px-4 pt-4">
          {friends.map((f) => {
            const on = sent.includes(f.id)
            return (
              <button key={f.id} onClick={() => setSent((s) => (on ? s.filter((x) => x !== f.id) : [...s, f.id]))} className="flex flex-col items-center gap-1.5">
                <span className="relative">
                  <Avatar name={f.name} color={f.color} size={52} />
                  {on && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ok text-bg">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  )}
                </span>
                <span className="w-full truncate text-center text-xs text-muted">{f.name.split(' ')[0]}</span>
              </button>
            )
          })}
          <button
            disabled={!sent.length}
            onClick={() => (app.notify(`Sent to ${sent.length} Bud${sent.length > 1 ? 's' : ''}`), setSent([]), close())}
            className="col-span-4 mt-2 h-12 rounded-full vb-grad font-semibold text-white disabled:opacity-40"
          >
            Send{sent.length ? ` to ${sent.length}` : ''}
          </button>
        </div>
      )}

      {view === 'sleep' && (
        <div className="px-3 pt-2">
          {['5 minutes', '15 minutes', '30 minutes', '45 minutes', '1 hour', 'End of track'].map((t) => (
            <button key={t} onClick={() => (app.notify(`Sleep timer: ${t}`), close())} className="flex min-h-[48px] w-full items-center rounded-2xl px-3 text-left text-ink hover:bg-glass">
              {t}
            </button>
          ))}
        </div>
      )}

      {view === 'credits' && (
        <dl className="space-y-4 px-5 pt-4">
          {[
            ['Performed by', artist.name],
            ['Written by', `${artist.name}, Elle Marchetti, D. Osei`],
            ['Produced by', 'Hollow Pines, Sasha Grey-Wolfe'],
            ['Mixed by', 'Tomás Aguilar'],
            ['Label', 'Afterhours Records'],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-faint">{k}</dt>
              <dd className="text-[15px] text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </Sheet>
  )
}
