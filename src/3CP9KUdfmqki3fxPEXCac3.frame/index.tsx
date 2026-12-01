import React from 'react'
import { motion } from 'framer-motion'
import { WifiOff, AlertTriangle, Music2, SearchX, RefreshCw } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { EASE, Press } from '../shared/components/Motion'
import { TopBar } from '../shared/components/Ui'

type Props = Partial<typeof args>

export default function SystemStates(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="home">
      <StatesView {...p} />
    </Shell>
  )
}

function StatesView({ state }: typeof args) {
  const app = useApp()
  if (state === 'loading')
    return (
      <div className="mx-auto max-w-[1200px] px-5 pt-6 lg:px-8" aria-busy="true" aria-label="Loading">
        <div className="shimmer h-4 w-28 rounded-full" />
        <div className="shimmer mt-3 h-8 w-56 rounded-full" />
        <div className="mt-6 grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="shimmer h-14 rounded-2xl" />
          ))}
        </div>
        <div className="shimmer mt-9 h-6 w-40 rounded-full" />
        <div className="mt-4 flex gap-4 overflow-hidden">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="w-40 shrink-0">
              <div className="shimmer aspect-square rounded-[22px]" />
              <div className="shimmer mt-3 h-3 w-3/4 rounded-full" />
              <div className="shimmer mt-2 h-2.5 w-1/2 rounded-full" />
            </div>
          ))}
        </div>
        <div className="mt-9 space-y-3">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="shimmer h-12 w-12 rounded-xl" />
              <div className="flex-1">
                <div className="shimmer h-3 w-1/2 rounded-full" />
                <div className="shimmer mt-2 h-2.5 w-1/3 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )

  const c = COPY[state as keyof typeof COPY] ?? COPY.offline
  return (
    <div className="flex min-h-full flex-col">
      <TopBar />
      <motion.div
        key={state}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: EASE }}
        className="mx-auto flex max-w-sm flex-1 flex-col items-center justify-center px-8 pb-24 text-center"
      >
        <span className={`flex h-20 w-20 items-center justify-center rounded-[26px] ${c.tone}`}>
          <c.icon size={34} />
        </span>
        <h1 className="mt-6 font-display text-2xl font-bold">{c.title}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{c.body}</p>
        <Press onClick={() => (c.go ? app.go(c.go) : app.notify('Retrying…'))} className="mt-7 flex h-12 items-center gap-2 rounded-full bg-ink px-6 font-semibold text-bg">
          {c.go ? null : <RefreshCw size={17} />} {c.cta}
        </Press>
      </motion.div>
    </div>
  )
}

const COPY = {
  offline: {
    icon: WifiOff,
    tone: 'bg-raised text-muted',
    title: 'You’re offline',
    body: 'Your 212 downloaded songs still play. Everything else is back when you reconnect.',
    cta: 'Open downloads',
    go: 'downloads' as const,
  },
  error: {
    icon: AlertTriangle,
    tone: 'bg-danger/15 text-danger',
    title: 'That didn’t load',
    body: 'Our servers took too long to answer. Your queue and likes are safe.',
    cta: 'Try again',
    go: null,
  },
  'empty-library': {
    icon: Music2,
    tone: 'bg-violet/15 text-accent',
    title: 'Your library is empty',
    body: 'Like a song or follow an artist and it lands here. Start with a playlist made from your genres.',
    cta: 'Create a playlist',
    go: 'createPlaylist' as const,
  },
  'no-results': {
    icon: SearchX,
    tone: 'bg-raised text-muted',
    title: 'No results for “zxqv”',
    body: 'Check the spelling, or try a mood like “rainy” or an activity like “gym”.',
    cta: 'Back to search',
    go: 'search' as const,
  },
}

export const args = {
  state: 'offline',
}

export const argTypes = {
  state: { control: 'select', options: ['offline', 'error', 'empty-library', 'no-results', 'loading'] },
}
