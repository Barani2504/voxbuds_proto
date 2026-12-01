import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, Wand2, Lock, Users, KeyRound, Globe, Check, Copy } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar, Cover } from '../shared/components/Art'
import { EASE, Press } from '../shared/components/Motion'
import { TopBar } from '../shared/components/Ui'
import { Palette, friends } from '../shared/data'

type Privacy = 'Private' | 'Friends only' | 'Invite-only' | 'Public'
type Perm = 'Listen only' | 'Add songs' | 'Full edit'

type Props = Partial<typeof args>

export default function CreatePlaylist(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="library">
      <CreateView {...p} />
    </Shell>
  )
}

function CreateView({ name: nameArg, privacy: privacyArg }: typeof args) {
  const app = useApp()
  const [name, setName] = useState(nameArg)
  const [privacy, setPrivacy] = useState<Privacy>(privacyArg as Privacy)
  const [coverIdx, setCoverIdx] = useState(0)
  const [perms, setPerms] = useState<Record<string, Perm>>({ f1: 'Full edit', f2: 'Add songs', f5: 'Listen only' })
  useEffect(() => setName(nameArg), [nameArg])
  useEffect(() => setPrivacy(privacyArg as Privacy), [privacyArg])

  const cover = COVERS[coverIdx % COVERS.length]
  const showPeople = privacy === 'Friends only' || privacy === 'Invite-only'

  return (
    <div className="mx-auto w-full max-w-4xl pb-10">
      <TopBar title="New playlist" />
      <div className="mt-4 grid gap-8 px-5 md:grid-cols-[260px_1fr] lg:px-8">
        {/* Cover */}
        <div className="flex flex-col items-center gap-3">
          <motion.div key={coverIdx} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.22, ease: EASE }}>
            <Cover palette={cover.palette} shape={cover.shape} className="h-52 w-52 shadow-2xl shadow-black/40 md:h-60 md:w-60" rounded="rounded-[28px]" label={name || 'Untitled'} />
          </motion.div>
          <div className="flex w-full max-w-[240px] gap-2">
            <Press onClick={() => app.notify('Choose a photo from your device')} className="glass flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-sm font-medium">
              <Upload size={16} /> Upload
            </Press>
            <Press onClick={() => setCoverIdx((i) => i + 1)} className="glass flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-sm font-medium">
              <Wand2 size={16} /> Generate
            </Press>
          </div>
        </div>

        <div className="min-w-0">
          <label htmlFor="pl-name" className="text-sm font-medium text-muted">
            Name
          </label>
          <input
            id="pl-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="My playlist #9"
            className="mt-2 h-14 w-full border-b-2 border-line bg-transparent font-display text-2xl font-bold text-ink outline-none transition-colors duration-150 placeholder:text-faint focus:border-accent"
          />

          <h2 className="mt-8 text-sm font-medium text-muted">Who can listen</h2>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {PRIVACY.map((p) => {
              const on = privacy === p.id
              return (
                <button
                  key={p.id}
                  onClick={() => setPrivacy(p.id)}
                  className={`flex items-start gap-3 rounded-[20px] border p-3.5 text-left transition-colors duration-150 ${on ? 'border-transparent vb-grad-border' : 'border-line hover:bg-glass'}`}
                >
                  <p.icon size={20} className={`mt-0.5 shrink-0 ${on ? 'text-accent' : 'text-muted'}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{p.id}</span>
                    <span className="block text-xs leading-snug text-muted">{p.desc}</span>
                  </span>
                  {on && <Check size={18} className="shrink-0 text-accent" />}
                </button>
              )
            })}
          </div>

          {privacy === 'Invite-only' && (
            <div className="mt-4 flex items-center gap-3 rounded-[20px] bg-raised p-4">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">Invite code</p>
                <p className="font-display text-2xl font-bold tracking-[0.2em]">RT25-QX</p>
              </div>
              <Press onClick={() => app.notify('Invite code copied')} className="glass flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium">
                <Copy size={15} /> Copy
              </Press>
            </div>
          )}

          {showPeople && (
            <section className="mt-8">
              <h2 className="text-sm font-medium text-muted">Permissions per Bud</h2>
              <ul className="mt-2 divide-y divide-line">
                {friends.slice(0, 6).map((f) => (
                  <li key={f.id} className="flex flex-wrap items-center gap-3 py-3">
                    <Avatar name={f.name} color={f.color} size={36} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px]">{f.name}</span>
                      <span className="block truncate text-xs text-faint">@{f.username}</span>
                    </span>
                    <div className="flex rounded-full bg-raised p-0.5">
                      {(['Listen only', 'Add songs', 'Full edit'] as Perm[]).map((perm) => {
                        const on = (perms[f.id] ?? 'Listen only') === perm
                        return (
                          <button
                            key={perm}
                            onClick={() => setPerms((p) => ({ ...p, [f.id]: perm }))}
                            className={`h-8 whitespace-nowrap rounded-full px-2.5 text-xs font-medium transition-colors duration-150 ${on ? 'bg-surface text-ink shadow' : 'text-muted'}`}
                          >
                            {perm.replace(' only', '')}
                          </button>
                        )
                      })}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Press
            disabled={!name.trim()}
            onClick={() => {
              app.fly()
              app.notify(`Created “${name}”`)
              app.go('playlist', { playlistId: 'p2' })
            }}
            className="mt-8 h-14 w-full rounded-full vb-grad font-semibold text-white glow-violet"
          >
            Create playlist
          </Press>
        </div>
      </div>
    </div>
  )
}

const PRIVACY: { id: Privacy; icon: typeof Lock; desc: string }[] = [
  { id: 'Private', icon: Lock, desc: 'Only you can see and play it.' },
  { id: 'Friends only', icon: Users, desc: 'Your Buds can find and listen.' },
  { id: 'Invite-only', icon: KeyRound, desc: 'Anyone with the code can join.' },
  { id: 'Public', icon: Globe, desc: 'Shows on your profile and in search.' },
]

const COVERS: { palette: Palette; shape: number }[] = [
  { palette: ['#7C3AED', '#EC4899', '#22D3EE'], shape: 0 },
  { palette: ['#22D3EE', '#22C55E', '#1E3A8A'], shape: 1 },
  { palette: ['#FB7185', '#FBBF24', '#7C3AED'], shape: 3 },
  { palette: ['#F472B6', '#A78BFA', '#0EA5E9'], shape: 4 },
  { palette: ['#F97316', '#FDE68A', '#DC2626'], shape: 2 },
]

export const args = {
  name: 'Road Trip ’25',
  privacy: 'Invite-only',
}

export const argTypes = {
  name: { control: 'text' },
  privacy: { control: 'radio', options: ['Private', 'Friends only', 'Invite-only', 'Public'] },
}
