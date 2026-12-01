import React from 'react'
import { ChevronDown, Pause, Play, Maximize2, ListPlus } from 'lucide-react'

import { useApp } from '../../shared/store'
import { SongArt } from '../../shared/components/Art'
import { Press, WaveScrubber } from '../../shared/components/Motion'
import { Song, artistById, fmt } from '../../shared/data'

/**
 * The player as it opens out of a song card in chat. It plays the card's song, keeps the chat behind it,
 * and folds back into the card on the chevron or a swipe down.
 */
export function PortalPlayer({ song, from, onClose }: { song: Song; from: string; onClose: () => void }) {
  const app = useApp()
  const isNow = app.current.id === song.id
  const playing = isNow && app.playing
  return (
    <div className="flex h-full flex-col px-5 pb-8 pt-3">
      <div className="flex items-center justify-between">
        <button aria-label="Back to chat" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full text-ink">
          <ChevronDown size={26} />
        </button>
        <p className="min-w-0 truncate text-center text-[13px] text-muted">From {from}</p>
        <button aria-label="Open full player" onClick={() => app.go('nowPlaying')} className="flex h-11 w-11 items-center justify-center rounded-full text-muted">
          <Maximize2 size={19} />
        </button>
      </div>
      <div className="mx-auto mt-6 w-full max-w-[340px]">
        <SongArt song={song} className="vm-beat aspect-square w-full" rounded="rounded-[calc(28px*var(--vm-r))]" />
      </div>
      <div className="mx-auto mt-7 w-full max-w-[340px]">
        <p className="truncate font-display text-2xl font-bold text-ink">{song.title}</p>
        <p className="truncate text-[15px] text-muted">{artistById(song.artistId).name}</p>
        <WaveScrubber progress={isNow ? app.progress : 0} playing={playing} seed={Number(song.id.slice(1))} onSeek={(p) => (isNow ? app.seek(p) : (app.playSong(song), app.seek(p)))} className="mt-5" />
        <div className="mt-1 flex justify-between text-[11px] tabular-nums text-faint">
          <span>{fmt((isNow ? app.progress : 0) * song.duration)}</span>
          <span>{fmt(song.duration)}</span>
        </div>
        <div className="mt-5 flex items-center justify-center gap-6">
          <Press label="Add to queue" onClick={() => app.addToQueue(song)} className="flex h-12 w-12 items-center justify-center rounded-full text-muted">
            <ListPlus size={22} />
          </Press>
          <Press label={playing ? 'Pause' : 'Play'} onClick={() => (isNow ? app.toggle() : app.playSong(song))} className="flex h-16 w-16 items-center justify-center rounded-full bg-ink text-bg">
            {playing ? <Pause size={26} className="fill-current" /> : <Play size={26} className="ml-1 fill-current" />}
          </Press>
          <span className="h-12 w-12" />
        </div>
        <p className="mt-6 text-center text-[12px] text-faint">Swipe down to fold back into the chat</p>
      </div>
    </div>
  )
}
