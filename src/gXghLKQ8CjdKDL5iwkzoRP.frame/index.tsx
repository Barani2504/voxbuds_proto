import React, { useState } from 'react'
import { AnimatePresence, Reorder, motion, useDragControls } from 'framer-motion'
import { ChevronDown, GripVertical, X, Save, Trash2, Sparkles } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { SongArt } from '../shared/components/Art'
import { EASE, Equalizer, Press } from '../shared/components/Motion'
import { Toggle } from '../shared/components/Ui'
import { Song, artistById, fmt } from '../shared/data'

type Props = Partial<typeof args>

export default function Queue(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell immersive tab="home">
      <QueueView {...p} />
    </Shell>
  )
}

function QueueView({ state }: typeof args) {
  const app = useApp()
  const s = app.current
  const empty = state === 'empty'
  const userQueue = empty ? [] : app.userQueue

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-10 pt-3 lg:px-8 lg:pt-8">
      <header className="flex items-center gap-2">
        <button aria-label="Back" onClick={app.back} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full">
          <ChevronDown size={26} />
        </button>
        <h1 className="flex-1 font-display text-2xl font-bold tracking-tight">Queue</h1>
        <button
          onClick={() => app.notify('Saved as playlist “Queue · Tonight”')}
          className="flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted hover:text-ink"
        >
          <Save size={16} /> Save as playlist
        </button>
      </header>

      <section className="mt-5">
        <h2 className="mb-2 px-1 text-sm font-semibold text-muted">Now playing</h2>
        <div className="glass flex items-center gap-3 rounded-[22px] p-3">
          <SongArt song={s} className="h-14 w-14" rounded="rounded-xl" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold vb-grad-text">{s.title}</p>
            <p className="truncate text-sm text-muted">{artistById(s.artistId).name}</p>
          </div>
          <Equalizer playing={app.playing} />
          <span className="w-10 text-right text-sm tabular-nums text-faint">{fmt(s.duration)}</span>
        </div>
      </section>

      <section className="mt-7">
        <div className="mb-1 flex items-center justify-between px-1">
          <div>
            <h2 className="font-display text-lg font-bold">Next in queue</h2>
            <p className="text-xs text-faint">Songs you added play first. Drag to reorder, swipe to remove.</p>
          </div>
          {userQueue.length > 0 && (
            <button onClick={app.clearQueue} className="flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted hover:text-danger">
              <Trash2 size={15} /> Clear
            </button>
          )}
        </div>
        {userQueue.length === 0 ? (
          <p className="rounded-[22px] border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
            Nothing queued. Swipe a song right, or choose “Add to queue” from its menu.
          </p>
        ) : (
          <Reorder.Group axis="y" values={userQueue} onReorder={app.setUserQueue} className="mt-2 space-y-1">
            <AnimatePresence initial={false}>
              {userQueue.map((q) => (
                <QueueItem key={q.id} song={q} onRemove={() => app.removeFromQueue(q.id)} />
              ))}
            </AnimatePresence>
          </Reorder.Group>
        )}
      </section>

      <section className="mt-7">
        <h2 className="mb-1 px-1 font-display text-lg font-bold">
          Next from: <span className="vb-grad-text">{app.contextName}</span>
        </h2>
        <div className="space-y-0.5">
          {app.contextQueue.slice(0, 8).map((q) => (
            <Row key={q.id} song={q} />
          ))}
        </div>
      </section>

      <section className="mt-7">
        <div className="flex items-center justify-between gap-3 px-1">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Sparkles size={16} className="text-cyan" /> Autoplay similar songs
            </h2>
            <p className="text-xs text-faint">When your queue ends, keep going with songs like these.</p>
          </div>
          <Toggle on={app.autoplay} onChange={app.setAutoplay} />
        </div>
        <AnimatePresence initial={false}>
          {app.autoplay && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.22, ease: EASE }} className="overflow-hidden">
              <div className="mt-2 space-y-0.5 opacity-70">
                {app.autoplayQueue.map((q) => (
                  <Row key={q.id} song={q} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  )
}

function QueueItem({ song, onRemove }: { song: Song; onRemove: () => void }) {
  const controls = useDragControls()
  return (
    <Reorder.Item
      value={song}
      dragListener={false}
      dragControls={controls}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -60 }}
      transition={{ duration: 0.2, ease: EASE }}
      className="relative overflow-hidden rounded-2xl"
    >
      <div className="absolute inset-0 flex items-center justify-end rounded-2xl bg-danger/20 pr-5 text-sm font-medium text-danger">Remove</div>
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0.6, right: 0 }}
        dragDirectionLock
        onDragEnd={(_, info) => info.offset.x < -90 && onRemove()}
        className="relative flex items-center gap-3 rounded-2xl bg-bg px-1 py-2"
      >
        <button aria-label="Drag to reorder" onPointerDown={(e) => controls.start(e)} className="flex h-11 w-8 cursor-grab touch-none items-center justify-center text-faint active:cursor-grabbing">
          <GripVertical size={18} />
        </button>
        <SongArt song={song} className="h-12 w-12" rounded="rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-medium">{song.title}</p>
          <p className="truncate text-[13px] text-muted">{artistById(song.artistId).name}</p>
        </div>
        <button aria-label={`Remove ${song.title}`} onClick={onRemove} className="flex h-11 w-11 items-center justify-center rounded-full text-faint hover:text-ink">
          <X size={18} />
        </button>
      </motion.div>
    </Reorder.Item>
  )
}

function Row({ song }: { song: Song }) {
  const app = useApp()
  return (
    <button onClick={() => app.playSong(song)} className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors duration-150 hover:bg-glass">
      <SongArt song={song} className="h-11 w-11" rounded="rounded-lg" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px]">{song.title}</p>
        <p className="truncate text-[13px] text-muted">{artistById(song.artistId).name}</p>
      </div>
      <span className="text-sm tabular-nums text-faint">{fmt(song.duration)}</span>
    </button>
  )
}

export const args = {
  state: 'default',
}

export const argTypes = {
  state: { control: 'radio', options: ['default', 'empty'] },
}
