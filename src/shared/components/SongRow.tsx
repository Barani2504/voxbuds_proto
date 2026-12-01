import React from 'react'
import { motion, useMotionValue, useTransform } from 'framer-motion'
import { Heart, ListPlus, MoreHorizontal } from 'lucide-react'

import { Song, artistById, albumById, fmt, friendById } from '../data'
import { useApp } from '../store'
import { SongArt, Avatar } from './Art'
import { Equalizer } from './Motion'

/** A track row. Swipe right to queue, left to like. Tap to play, ⋯ for the song menu. */
export function SongRow({
  song,
  index,
  contextIds,
  contextName,
  showAlbum,
  addedBy,
  dateAdded,
  selected,
  onSelect,
  dense,
}: {
  song: Song
  index?: number
  contextIds?: string[]
  contextName?: string
  showAlbum?: boolean
  addedBy?: string
  dateAdded?: string
  selected?: boolean
  onSelect?: () => void
  dense?: boolean
}) {
  const app = useApp()
  const x = useMotionValue(0)
  const queueOpacity = useTransform(x, [0, 90], [0, 1])
  const likeOpacity = useTransform(x, [-90, 0], [1, 0])
  const isCurrent = app.current.id === song.id
  const liked = app.liked.has(song.id)
  const artist = artistById(song.artistId)
  const adder = addedBy ? (addedBy === 'me' ? { name: 'You', color: '#A78BFA' } : friendById(addedBy)) : null

  return (
    <div className="relative overflow-hidden rounded-2xl">
      <motion.div style={{ opacity: queueOpacity }} className="absolute inset-0 flex items-center gap-2 rounded-2xl bg-cyan/20 pl-5 text-sm font-medium text-cyan">
        <ListPlus size={18} /> Add to queue
      </motion.div>
      <motion.div style={{ opacity: likeOpacity }} className="absolute inset-0 flex items-center justify-end gap-2 rounded-2xl bg-magenta/20 pr-5 text-sm font-medium text-magenta">
        {liked ? 'Unlike' : 'Like'} <Heart size={18} />
      </motion.div>
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.45}
        dragDirectionLock
        style={{ x }}
        onDragEnd={(_, info) => {
          if (info.offset.x > 90) app.addToQueue(song)
          else if (info.offset.x < -90) {
            app.toggleLike(song.id)
            app.notify(liked ? 'Removed from Liked Songs' : 'Added to Liked Songs')
          }
        }}
        onClick={() => (onSelect ? onSelect() : app.playSong(song, contextIds, contextName))}
        className={`relative flex cursor-pointer items-center gap-3 rounded-2xl bg-bg px-2 ${dense ? 'py-1.5' : 'py-2'} transition-colors duration-150 hover:bg-glass ${selected ? '!bg-violet/20' : ''}`}
      >
        {index !== undefined && (
          <span className="hidden w-6 text-center text-sm tabular-nums text-faint sm:block">
            {isCurrent ? <Equalizer playing={app.playing} bars={3} className="mx-auto" /> : index + 1}
          </span>
        )}
        <SongArt song={song} className="h-12 w-12" rounded="rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className={`truncate text-[15px] font-medium ${isCurrent ? 'vb-grad-text' : 'text-ink'}`}>{song.title}</p>
          <p className="flex items-center gap-1.5 truncate text-[13px] text-muted">
            {song.explicit && <span className="rounded bg-muted/25 px-1 text-[10px] font-bold text-ink">E</span>}
            {adder && <Avatar name={adder.name} color={adder.color} size={16} />}
            <span className="truncate">{artist.name}</span>
          </p>
        </div>
        {showAlbum && <span className="hidden w-40 truncate text-sm text-muted lg:block">{albumById(song.albumId).title}</span>}
        {dateAdded && <span className="hidden w-24 text-sm text-faint xl:block">{dateAdded}</span>}
        {liked && <Heart size={14} className="hidden shrink-0 fill-magenta text-magenta sm:block" />}
        <span className="hidden w-12 text-right text-sm tabular-nums text-faint sm:block">{fmt(song.duration)}</span>
        <button
          aria-label={`More options for ${song.title}`}
          onClick={(e) => {
            e.stopPropagation()
            app.openMenu(song)
          }}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors duration-150 hover:text-ink"
        >
          <MoreHorizontal size={20} />
        </button>
      </motion.div>
    </div>
  )
}

export function SectionHeader({ title, sub, action, onAction }: { title: string; sub?: string; action?: string; onAction?: () => void }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4 px-5 lg:px-8">
      <div className="min-w-0">
        {sub && <p className="mb-0.5 text-[13px] text-muted">{sub}</p>}
        <h2 className="truncate font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h2>
      </div>
      {action && (
        <button onClick={onAction} className="shrink-0 whitespace-nowrap py-2 text-sm font-medium text-muted transition-colors duration-150 hover:text-ink">
          {action}
        </button>
      )}
    </div>
  )
}
