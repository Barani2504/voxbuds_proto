import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Copy, Link2, MessageCircle, Mail, QrCode, Check, RefreshCw, UserPlus } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar, Cover } from '../shared/components/Art'
import { Confetti } from '../shared/components/Confetti'
import { EASE, Press } from '../shared/components/Motion'
import { TopBar } from '../shared/components/Ui'
import { friendById, friends, me, playlistById } from '../shared/data'

type Perm = 'Listen' | 'Add songs' | 'Full edit'
type Props = Partial<typeof args>

export default function SharePlaylist(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="library">
      <ShareView {...p} playlistId={p.playlistId ?? 'p2'} />
    </Shell>
  )
}

function ShareView({ playlistId, joined: joinedArg }: typeof args) {
  const app = useApp()
  const pl = playlistById(playlistId === 'liked' ? 'p2' : playlistId)
  const [code, setCode] = useState('RT25-QX')
  const [joined, setJoined] = useState(joinedArg)
  const [burst, setBurst] = useState(joinedArg ? 1 : 0)
  const [sent, setSent] = useState<string[]>([])
  const [perms, setPerms] = useState<Record<string, Perm>>(() => Object.fromEntries(pl.collaborators.map((id, i) => [id, (['Full edit', 'Add songs', 'Listen'] as Perm[])[i % 3]])))
  useEffect(() => {
    setJoined(joinedArg)
    if (joinedArg) setBurst((b) => b + 1)
  }, [joinedArg])

  const newcomer = friendById('f3')
  const collaborators = [...pl.collaborators.filter((id) => id !== 'me'), ...(joined ? ['f3'] : [])]

  return (
    <div className="relative mx-auto w-full max-w-3xl pb-10">
      <TopBar title="Share & collaborate" />
      <div className="mt-3 px-5 lg:px-8">
        <div className="flex items-center gap-4">
          <Cover palette={pl.palette} shape={pl.shape} className="h-20 w-20" rounded="rounded-2xl" />
          <div className="min-w-0">
            <p className="truncate font-display text-xl font-bold">{pl.title}</p>
            <p className="text-sm text-muted">
              {pl.privacy} · {collaborators.length + 1} people
            </p>
          </div>
        </div>

        {/* Joined banner */}
        <AnimatePresence>
          {joined && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.26, ease: EASE }}
              className="mt-5 flex items-center gap-3 rounded-[22px] border border-accent/40 bg-violet/15 p-3.5 glow-violet"
            >
              <Avatar name={newcomer.name} color={newcomer.color} size={44} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{newcomer.name} joined with your code</p>
                <p className="text-sm text-muted">She can add songs. Change that below.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Invite code */}
        <section className="mt-6 grid gap-4 rounded-[24px] bg-raised p-5 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="text-sm text-muted">Invite code</p>
            <p className="mt-1 font-display text-4xl font-bold tracking-[0.18em]">{code}</p>
            <p className="mt-1 text-xs text-faint">Anyone with this code can join as a listener. Expires in 7 days.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Press onClick={() => app.notify('Code copied')} className="flex h-10 items-center gap-1.5 rounded-full vb-grad px-4 text-sm font-semibold text-white">
                <Copy size={15} /> Copy code
              </Press>
              <Press onClick={() => setCode(randomCode())} className="glass flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium">
                <RefreshCw size={15} /> New code
              </Press>
              {!joined && (
                <Press onClick={() => (setJoined(true), setBurst((b) => b + 1))} className="glass flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium">
                  Simulate join
                </Press>
              )}
            </div>
          </div>
          <QrBlock />
        </section>

        {/* Share row */}
        <section className="mt-6">
          <h2 className="text-sm font-medium text-muted">Share link</h2>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {[
              { icon: Link2, label: 'Copy link' },
              { icon: MessageCircle, label: 'Messages' },
              { icon: Mail, label: 'Email' },
              { icon: QrCode, label: 'Show QR' },
            ].map((s) => (
              <button key={s.label} onClick={() => app.notify(`${s.label}: voxbuds.app/p/${code.toLowerCase()}`)} className="flex flex-col items-center gap-2 rounded-2xl py-2 hover:bg-glass">
                <span className="glass flex h-12 w-12 items-center justify-center rounded-full">
                  <s.icon size={20} />
                </span>
                <span className="text-xs text-muted">{s.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Send to buds */}
        <section className="mt-6">
          <h2 className="text-sm font-medium text-muted">Send to Buds</h2>
          <div className="no-scrollbar -mx-5 mt-3 flex gap-4 overflow-x-auto px-5">
            {friends.map((f) => {
              const on = sent.includes(f.id)
              return (
                <button key={f.id} onClick={() => (setSent((s) => (on ? s.filter((x) => x !== f.id) : [...s, f.id])), !on && app.notify(`Sent to ${f.name.split(' ')[0]}`))} className="flex w-14 shrink-0 flex-col items-center gap-1.5">
                  <span className="relative">
                    <Avatar name={f.name} color={f.color} size={52} online={f.online} />
                    {on && (
                      <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ok text-bg">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </span>
                  <span className="w-full truncate text-center text-xs text-muted">{f.name.split(' ')[0]}</span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Collaborators */}
        <section className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Collaborators</h2>
            <button onClick={() => app.go('addFriend')} className="flex h-10 items-center gap-1.5 rounded-full px-2 text-sm font-medium text-accent">
              <UserPlus size={16} /> Invite
            </button>
          </div>
          <ul className="mt-1 divide-y divide-line">
            <li className="flex items-center gap-3 py-3">
              <Avatar name={me.name} color={me.color} size={40} />
              <span className="flex-1">
                <span className="block text-[15px]">{me.name} (you)</span>
                <span className="block text-xs text-faint">Owner</span>
              </span>
            </li>
            {collaborators.map((id) => {
              const f = friendById(id)
              const perm = perms[id] ?? 'Add songs'
              return (
                <motion.li key={id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} className="flex flex-wrap items-center gap-3 py-3">
                  <Avatar name={f.name} color={f.color} size={40} online={f.online} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px]">{f.name}</span>
                    <span className="block truncate text-xs text-faint">@{f.username}</span>
                  </span>
                  <label className="glass relative flex h-9 items-center rounded-full px-3 text-xs font-medium">
                    {perm}
                    <select value={perm} onChange={(e) => setPerms((p) => ({ ...p, [id]: e.target.value as Perm }))} aria-label={`Permission for ${f.name}`} className="absolute inset-0 cursor-pointer opacity-0">
                      <option>Listen</option>
                      <option>Add songs</option>
                      <option>Full edit</option>
                    </select>
                  </label>
                </motion.li>
              )
            })}
          </ul>
        </section>
      </div>
      {burst > 0 && <Confetti key={burst} />}
    </div>
  )
}

function QrBlock() {
  const cells = Array.from({ length: 121 }, (_, i) => {
    const r = Math.floor(i / 11)
    const c = i % 11
    const finder = (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3)
    return finder || (r * 7 + c * 13 + r * c) % 3 === 0
  })
  return (
    <div className="mx-auto grid h-32 w-32 grid-cols-11 gap-[2px] rounded-2xl bg-white p-2.5" aria-label="QR code">
      {cells.map((on, i) => (
        <span key={i} className={`rounded-[1px] ${on ? 'bg-[#0B0B12]' : ''}`} />
      ))}
    </div>
  )
}

function randomCode() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const pick = () => a[Math.floor(Math.random() * a.length)]
  return `${pick()}${pick()}${pick()}${pick()}-${pick()}${pick()}`
}

export const args = {
  playlistId: 'p2',
  joined: false,
}

export const argTypes = {
  playlistId: { control: 'select', options: ['p1', 'p2', 'p5', 'p6'] },
  joined: { control: 'boolean' },
}
