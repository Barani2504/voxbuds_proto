import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { WifiOff, Trash2, CheckCircle2, Heart } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Cover, SongArt } from '../shared/components/Art'
import { EASE } from '../shared/components/Motion'
import { TopBar, Toggle } from '../shared/components/Ui'
import { artistById, playlists, songById } from '../shared/data'

type Props = Partial<typeof args>

export default function Downloads(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="library">
      <DownloadsView {...p} />
    </Shell>
  )
}

function DownloadsView({ state, offline: offlineArg }: typeof args) {
  const app = useApp()
  const [offline, setOffline] = useState(offlineArg)
  const [removed, setRemoved] = useState<string[]>([])
  const downloaded = playlists.filter((p) => p.downloaded && !removed.includes(p.id))
  const inProgress = [
    { song: songById('s25'), pct: 0.72 },
    { song: songById('s11'), pct: 0.35 },
    { song: songById('s27'), pct: 0 },
  ]
  const empty = state === 'empty'
  const used = 4.2
  const total = 32

  return (
    <div className="mx-auto w-full max-w-3xl pb-10">
      <TopBar title="Downloads" />
      <div className="px-5 lg:px-8">
        {/* Storage */}
        <section className="mt-3 rounded-[24px] bg-raised p-5">
          <div className="flex items-baseline justify-between">
            <p className="font-display text-3xl font-bold">
              {empty ? '0' : used} GB <span className="text-base font-medium text-muted">of {total} GB</span>
            </p>
            <p className="text-sm text-muted">{empty ? 0 : 212} songs</p>
          </div>
          <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-line">
            <span className="h-full vb-grad" style={{ width: `${empty ? 0 : (used / total) * 100}%` }} />
            <span className="h-full bg-muted/40" style={{ width: '38%' }} />
          </div>
          <div className="mt-2 flex gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full vb-grad" /> VoxBuds
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-muted/40" /> Other apps
            </span>
          </div>
        </section>

        <div className="mt-4 flex items-center gap-3 py-2">
          <WifiOff size={20} className={offline ? 'text-accent' : 'text-muted'} />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px]">Offline mode</span>
            <span className="block text-xs text-faint">Only play what’s downloaded</span>
          </span>
          <Toggle on={offline} onChange={setOffline} label="Offline mode" />
        </div>

        {empty ? (
          <div className="py-16 text-center">
            <p className="font-display text-xl font-bold">Nothing downloaded yet</p>
            <p className="mx-auto mt-1 max-w-xs text-sm text-muted">Tap the download arrow on any playlist to keep it for flights and subways.</p>
            <button onClick={() => app.go('library')} className="mt-5 h-11 rounded-full bg-ink px-5 text-sm font-semibold text-bg">
              Go to Library
            </button>
          </div>
        ) : (
          <>
            <section className="mt-6">
              <h2 className="text-sm font-semibold text-muted">Downloading · 3 left</h2>
              <ul className="mt-2 space-y-1">
                {inProgress.map(({ song, pct }) => (
                  <li key={song.id} className="flex items-center gap-3 py-1.5">
                    <SongArt song={song} className="h-11 w-11" rounded="rounded-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px]">{song.title}</span>
                      <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-line">
                        <motion.span className="block h-full rounded-full vb-grad" initial={{ width: 0 }} animate={{ width: `${pct * 100}%` }} transition={{ duration: 0.3, ease: EASE }} />
                      </span>
                    </span>
                    <span className="w-12 text-right text-xs tabular-nums text-faint">{pct ? `${Math.round(pct * 100)}%` : 'Queued'}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-8">
              <h2 className="text-sm font-semibold text-muted">On this device</h2>
              <ul className="mt-2 divide-y divide-line">
                {downloaded.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 py-3">
                    <button onClick={() => app.go('playlist', { playlistId: p.id })} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <Cover palette={p.palette} shape={p.shape} className="h-14 w-14" rounded="rounded-xl" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{p.title}</span>
                        <span className="flex items-center gap-1.5 text-sm text-muted">
                          <CheckCircle2 size={14} className="text-ok" /> {p.songIds.length} songs · {(p.songIds.length * 0.042).toFixed(1)} GB · Lossless
                        </span>
                      </span>
                    </button>
                    <button aria-label={`Remove ${p.title}`} onClick={() => (setRemoved((r) => [...r, p.id]), app.notify(`Removed ${p.title} from device`))} className="flex h-11 w-11 items-center justify-center rounded-full text-faint hover:text-danger">
                      <Trash2 size={18} />
                    </button>
                  </li>
                ))}
                <li className="flex items-center gap-3 py-3">
                  <span className="flex h-14 w-14 items-center justify-center rounded-xl vb-grad text-white">
                    <Heart size={22} className="fill-white" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">Liked Songs</span>
                    <span className="block text-sm text-muted">{app.liked.size} songs · auto-downloads new likes</span>
                  </span>
                </li>
              </ul>
            </section>
            <p className="mt-4 text-xs text-faint">Downloads stay for 30 days offline. Connect once a month to keep them. Recently played offline: {songById('s18').title} by {artistById('a7').name}.</p>
          </>
        )}
      </div>
    </div>
  )
}

export const args = {
  state: 'default',
  offline: false,
}

export const argTypes = {
  state: { control: 'radio', options: ['default', 'empty'] },
  offline: { control: 'boolean' },
}
