import React from 'react'
import { motion } from 'framer-motion'
import { Bell, BellOff, ChevronRight, Radio, Shuffle, EyeOff, Headphones } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar, SongArt } from '../shared/components/Art'
import { stagger } from '../shared/components/Motion'
import { me, friendById, songById, artistById } from '../shared/data'
import { sessions } from '../shared/chatData'
import { PrismGlass } from '../shared/motion/PrismGlass'
import { PresenceOrb } from '../shared/motion/PresenceOrb'
import { useVox } from '../shared/motion/useVox'

type Props = Partial<typeof args>

export default function Sessions(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="sessions">
      <SessionsView {...p} />
    </Shell>
  )
}

function SessionsView({ state }: typeof args) {
  const app = useApp()
  const v = useVox()
  const live = state === 'empty' ? [] : sessions.live
  const crew = ['f1', 'f2', 'f5', 'f9'].map(friendById)

  return (
    <div className="mx-auto max-w-[1000px] px-5 pb-10 pt-5 lg:px-8 lg:pt-8">
      <header className="flex items-center gap-3">
        <button aria-label="Profile" onClick={() => app.go('profile')} className="lg:hidden">
          <Avatar name={me.name} color={me.color} size={34} />
        </button>
        <h1 className="flex-1 font-display text-[28px] font-bold tracking-tight sm:text-4xl">Sessions</h1>
      </header>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
        {/* The one thing to do here: start passing the aux with your crew */}
        <PrismGlass className="vm-card vm-glow glass p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold tracking-tight">Pass the Aux</h2>
              <p className="mt-1 text-sm leading-snug text-muted">Take turns picking the next track. The aux travels round the circle; everyone leans in.</p>
            </div>
            <Shuffle size={22} className="mt-1 shrink-0 text-accent" />
          </div>
          {/* Who's ready: already drifting, so you can see who'd be in the circle */}
          <div className="mt-5 flex items-center gap-2">
            <PresenceOrb name={me.name} color={me.color} size={34} seed={0} lean={0} />
            {crew.map((f, i) => (
              <PresenceOrb key={f.id} name={f.name} color={f.color} size={34} seed={i + 1} lean={Math.PI} />
            ))}
            <span className="ml-1 min-w-0 truncate text-xs text-muted">Road Trip crew · {crew.length} online</span>
          </div>
          <motion.button
            whileTap={v.still ? undefined : { scale: 0.97 }}
            transition={v.spring('snappy')}
            onClick={() => {
              app.haptic(10)
              app.go('room', { panel: 'aux' })
            }}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-[15px] font-semibold text-bg"
          >
            Start Pass the Aux
          </motion.button>
        </PrismGlass>

        {/* Other ways to listen together: secondary, one tap each */}
        <section>
          <h2 className="text-sm font-semibold text-muted">Other sessions</h2>
          <ul className="mt-1 divide-y divide-line">
            {[
              { icon: Headphones, name: 'Sync Room', blurb: 'Same song, same second, everyone', go: () => app.go('room', { panel: 'sync' }) },
              { icon: EyeOff, name: 'Blind Taste', blurb: 'Guess who picked it before the reveal', go: () => app.notify('Blind Taste opens Wednesday') },
              { icon: Radio, name: 'Silent Disco', blurb: 'Two channels, pick your floor', go: () => app.go('room', { panel: 'sync' }) },
            ].map((m) => (
              <li key={m.name}>
                <button onClick={m.go} className="flex min-h-[60px] w-full items-center gap-3 py-2 text-left">
                  <m.icon size={20} className="shrink-0 text-muted" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium">{m.name}</span>
                    <span className="block truncate text-xs text-muted">{m.blurb}</span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-faint" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Live now */}
      <section className="mt-9">
        <h2 className="font-display text-xl font-bold">Live with your buds</h2>
        {live.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Nobody’s in a session right now. Start one and they’ll get a nudge.</p>
        ) : (
          <ul className="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
            {live.map((s, i) => {
              const song = songById(s.songId)
              return (
                <motion.li key={s.id} {...stagger(i)}>
                  <button
                    onClick={() => app.go('room', { panel: s.mode === 'Pass the Aux' ? 'aux' : 'sync' })}
                    className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-glass"
                  >
                    <SongArt song={song} className="h-14 w-14" rounded="rounded-xl" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{s.title}</span>
                      <span className="block truncate text-xs text-muted">
                        {s.mode} · {song.title} · {artistById(song.artistId).name}
                      </span>
                      <span className="mt-1.5 flex items-center gap-1">
                        {s.listeners.slice(0, 4).map((id, k) => {
                          const f = friendById(id)
                          return <PresenceOrb key={id} name={f.name} color={f.color} size={20} seed={k + i * 3} lean={0} />
                        })}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-semibold text-accent">Join</span>
                  </button>
                </motion.li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Upcoming */}
      <section className="mt-8">
        <h2 className="font-display text-xl font-bold">Coming up</h2>
        <ul className="mt-1 divide-y divide-line">
          {sessions.upcoming.map((u) => (
            <li key={u.id} className="flex min-h-[64px] items-center gap-3 py-2">
              <span className="w-14 shrink-0 text-center">
                <span className="block text-[11px] font-semibold text-accent">{u.when.split(' ')[0]}</span>
                <span className="block font-display text-lg font-bold leading-tight">{u.when.split(' ')[1]}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">{u.title}</span>
                <span className="block truncate text-xs text-muted">
                  {u.mode} · {u.time} · {u.invitees.length} invited
                </span>
              </span>
              <button
                aria-label={u.reminder ? 'Reminder on' : 'Remind me'}
                onClick={() => app.notify(u.reminder ? 'Reminder off' : 'We’ll nudge you 10 min before')}
                className={`flex h-11 w-11 items-center justify-center rounded-full ${u.reminder ? 'text-accent' : 'text-muted'}`}
              >
                {u.reminder ? <Bell size={19} /> : <BellOff size={19} />}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Recent */}
      <section className="mt-8">
        <h2 className="font-display text-xl font-bold">Recent</h2>
        <ul className="mt-1 divide-y divide-line">
          {sessions.history.map((h) => (
            <li key={h.id} className="flex min-h-[60px] items-center gap-3 py-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">{h.title}</span>
                <span className="block truncate text-xs text-muted">
                  {h.when} · {h.duration} · {h.tracks} tracks · MVP {friendById(h.mvp).name.split(' ')[0]}
                </span>
              </span>
              <SongArt song={songById(h.top)} className="h-10 w-10" rounded="rounded-lg" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export const args = {
  state: 'default',
}

export const argTypes = {
  state: { control: 'radio', options: ['default', 'empty'] },
}
