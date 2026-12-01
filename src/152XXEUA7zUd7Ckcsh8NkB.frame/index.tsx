import React, { useEffect, useState } from 'react'
import { Play, Pause, Check, Download, Plus, Clock } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Cover } from '../shared/components/Art'
import { Press } from '../shared/components/Motion'
import { TopBar } from '../shared/components/Ui'
import { episodes, podcasts } from '../shared/data'

type Props = Partial<typeof args>

export default function Podcasts(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="library">
      <PodcastsView {...p} />
    </Shell>
  )
}

function PodcastsView({ showId }: typeof args) {
  const app = useApp()
  const [id, setId] = useState(showId)
  const [playingEp, setPlayingEp] = useState<string | null>(null)
  const [following, setFollowing] = useState(true)
  useEffect(() => setId(showId), [showId])
  const show = podcasts.find((p) => p.id === id) ?? podcasts[0]
  const eps = episodes.map((e, i) => ({ ...e, podcastId: show.id, title: i === 0 && show.id !== 'pc1' ? `${show.title}: the season opener` : e.title }))
  const resume = eps.find((e) => e.progress > 0 && e.progress < 1)

  return (
    <div className="mx-auto w-full max-w-4xl pb-10">
      <TopBar title="Podcasts" />
      <div className="px-5 lg:px-8">
        <div className="no-scrollbar -mx-5 mt-2 flex gap-3 overflow-x-auto px-5">
          {podcasts.map((p) => (
            <button key={p.id} onClick={() => setId(p.id)} className={`w-24 shrink-0 text-left ${p.id === show.id ? '' : 'opacity-60'}`}>
              <Cover palette={p.palette} shape={2} className={`aspect-square w-full ${p.id === show.id ? 'ring-2 ring-accent' : ''}`} rounded="rounded-2xl" />
              <p className="mt-1.5 truncate text-xs font-medium">{p.title}</p>
            </button>
          ))}
        </div>

        <div className="mt-6 flex items-end gap-4">
          <Cover palette={show.palette} shape={2} className="h-28 w-28 sm:h-36 sm:w-36" rounded="rounded-[24px]" />
          <div className="min-w-0">
            <p className="text-xs text-muted">{show.category}</p>
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-4xl">{show.title}</h1>
            <p className="text-sm text-muted">Hosted by {show.host}</p>
            <Press onClick={() => setFollowing(!following)} className="mt-3 flex h-9 items-center gap-1.5 rounded-full border border-line px-3.5 text-sm font-medium">
              {following ? <Check size={15} /> : <Plus size={15} />} {following ? 'Following' : 'Follow'}
            </Press>
          </div>
        </div>

        {resume && (
          <button onClick={() => setPlayingEp(resume.id)} className="mt-6 flex w-full items-center gap-4 rounded-[22px] bg-raised p-4 text-left">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full vb-grad text-white">
              <Play size={20} className="ml-0.5 fill-white" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-muted">Continue listening · {Math.round(resume.length * (1 - resume.progress))} min left</span>
              <span className="block truncate font-semibold">{resume.title}</span>
              <span className="mt-2 block h-1 overflow-hidden rounded-full bg-line">
                <span className="block h-full rounded-full vb-grad" style={{ width: `${resume.progress * 100}%` }} />
              </span>
            </span>
          </button>
        )}

        <h2 className="mt-8 font-display text-xl font-bold">Episodes</h2>
        <ul className="mt-2 divide-y divide-line">
          {eps.map((e) => {
            const on = playingEp === e.id
            return (
              <li key={e.id} className="py-4">
                <p className="text-xs text-faint">{e.date}</p>
                <p className="mt-0.5 font-semibold leading-snug">{e.title}</p>
                <div className="mt-3 flex items-center gap-3">
                  <Press label={on ? 'Pause' : 'Play'} onClick={() => setPlayingEp(on ? null : e.id)} className={`flex h-10 w-10 items-center justify-center rounded-full ${on ? 'vb-grad text-white' : 'bg-ink text-bg'}`}>
                    {on ? <Pause size={16} className="fill-current" /> : <Play size={16} className="ml-0.5 fill-current" />}
                  </Press>
                  <span className="flex items-center gap-1.5 text-sm text-muted">
                    {e.progress === 1 ? (
                      <>
                        <Check size={15} className="text-ok" /> Played
                      </>
                    ) : (
                      <>
                        <Clock size={14} /> {e.progress ? `${Math.round(e.length * (1 - e.progress))} min left` : `${e.length} min`}
                      </>
                    )}
                  </span>
                  {e.progress > 0 && e.progress < 1 && (
                    <span className="h-1 w-16 overflow-hidden rounded-full bg-line">
                      <span className="block h-full rounded-full vb-grad" style={{ width: `${e.progress * 100}%` }} />
                    </span>
                  )}
                  <span className="flex-1" />
                  <button aria-label="Download episode" onClick={() => app.notify('Episode downloading')} className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:text-ink">
                    <Download size={18} />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export const args = {
  showId: 'pc1',
}

export const argTypes = {
  showId: { control: 'select', options: ['pc1', 'pc2', 'pc3', 'pc4', 'pc5'] },
}
