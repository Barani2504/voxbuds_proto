import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, Copy, Share2, ScanLine, Contact, Check, UserPlus } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar } from '../shared/components/Art'
import { Confetti } from '../shared/components/Confetti'
import { EASE, Press } from '../shared/components/Motion'
import { TopBar } from '../shared/components/Ui'
import { me, requests } from '../shared/data'

type Props = Partial<typeof args>

export default function AddFriend(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="chats">
      <AddView {...p} />
    </Shell>
  )
}

const SUGGESTED = [
  { id: 'n1', name: 'Zara Quinn', username: 'zq.sound', color: '#38BDF8', why: 'In your contacts', match: 86 },
  { id: 'n2', name: 'Omar Haddad', username: 'omarh', color: '#F59E0B', why: 'Friends with Noor', match: 79 },
  { id: 'n3', name: 'Elise Park', username: 'elisep', color: '#F472B6', why: 'Also loves Nova Lux', match: 91 },
  { id: 'n4', name: 'Rui Costa', username: 'ruic', color: '#4ADE80', why: 'Friends with Leo and Kofi', match: 72 },
]

function AddView({ joined: joinedArg }: typeof args) {
  const app = useApp()
  const [q, setQ] = useState('')
  const [code, setCode] = useState('')
  const [added, setAdded] = useState<string[]>([])
  const [joined, setJoined] = useState(joinedArg)
  const [burst, setBurst] = useState(joinedArg ? 1 : 0)
  useEffect(() => {
    setJoined(joinedArg)
    if (joinedArg) setBurst((b) => b + 1)
  }, [joinedArg])

  const list = SUGGESTED.filter((s) => !q || s.name.toLowerCase().includes(q.toLowerCase()) || s.username.includes(q.toLowerCase()))
  const redeem = () => {
    if (code.trim().length < 4) return
    setJoined(true)
    setBurst((b) => b + 1)
  }

  return (
    <div className="relative mx-auto w-full max-w-3xl pb-10">
      <TopBar title="Add Buds" />
      <div className="px-5 lg:px-8">
        {/* Your code */}
        <section className="relative mt-3 overflow-hidden rounded-[26px] bg-raised p-5">
          <p className="text-sm text-muted">Your invite code</p>
          <p className="mt-1 font-display text-[40px] font-bold leading-none tracking-[0.18em] vb-grad-text">{me.inviteCode}</p>
          <p className="mt-2 text-sm text-muted">When a friend signs up with it, you’re instantly Buds.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Press onClick={() => app.notify('Code copied')} className="flex h-11 items-center gap-2 rounded-full vb-grad px-4 text-sm font-semibold text-white">
              <Copy size={16} /> Copy
            </Press>
            <Press onClick={() => app.notify('Share sheet opened')} className="glass flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium">
              <Share2 size={16} /> Share
            </Press>
            <Press onClick={() => app.notify('Point your camera at a friend’s VoxBuds code')} className="glass flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium">
              <ScanLine size={16} /> Scan
            </Press>
          </div>
        </section>

        <AnimatePresence>
          {joined && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.26, ease: EASE }}
              className="mt-4 flex items-center gap-3 rounded-[22px] border border-accent/40 bg-violet/15 p-4 glow-violet"
            >
              <Avatar name="Tia Morales" color="#A78BFA" size={48} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Tia Morales joined with your code</p>
                <p className="text-sm text-muted">You’re Buds now · 90% taste match</p>
              </div>
              <button onClick={() => app.go('chats')} className="h-10 shrink-0 rounded-full bg-ink px-4 text-sm font-semibold text-bg">
                Say hi
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Redeem */}
        <section className="mt-6">
          <label htmlFor="code" className="text-sm font-medium text-muted">
            Got a friend’s code?
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && redeem()}
              placeholder="e.g. TM4X9P"
              maxLength={8}
              className="glass h-12 min-w-0 flex-1 rounded-2xl px-4 font-display text-lg font-semibold tracking-[0.2em] text-ink outline-none placeholder:tracking-normal placeholder:text-faint"
            />
            <Press disabled={code.trim().length < 4} onClick={redeem} className="h-12 shrink-0 rounded-2xl bg-ink px-5 font-semibold text-bg">
              Redeem
            </Press>
          </div>
        </section>

        {/* Search */}
        <section className="mt-8">
          <div className="glass flex h-12 items-center gap-3 rounded-2xl px-4">
            <Search size={18} className="text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or @username" aria-label="Search people" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-faint" />
          </div>
          <button onClick={() => app.notify('3 contacts are on VoxBuds')} className="mt-3 flex h-12 w-full items-center gap-3 rounded-2xl px-1 text-left text-[15px] hover:bg-glass">
            <Contact size={20} className="text-accent" /> Find friends from contacts
          </button>
          <h2 className="mt-4 text-sm font-medium text-muted">Suggested for you</h2>
          <ul className="mt-1 divide-y divide-line">
            {list.map((s) => {
              const on = added.includes(s.id)
              return (
                <li key={s.id} className="flex items-center gap-3 py-3">
                  <Avatar name={s.name} color={s.color} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{s.name}</span>
                    <span className="block truncate text-xs text-muted">
                      {s.why} · {s.match}% match
                    </span>
                  </span>
                  <Press
                    onClick={() => (setAdded((a) => (on ? a.filter((x) => x !== s.id) : [...a, s.id])), !on && app.notify(`Request sent to ${s.name.split(' ')[0]}`))}
                    className={`flex h-9 w-[96px] shrink-0 items-center justify-center gap-1.5 rounded-full text-sm font-semibold ${on ? 'glass text-muted' : 'bg-ink text-bg'}`}
                  >
                    {on ? <Check size={15} /> : <UserPlus size={15} />} {on ? 'Sent' : 'Add'}
                  </Press>
                </li>
              )
            })}
            {list.length === 0 && <li className="py-6 text-center text-sm text-muted">No one called “{q}” yet. Send them your code instead.</li>}
          </ul>
          <p className="mt-3 text-xs text-faint">{requests.sent.length} requests waiting for a reply.</p>
        </section>
      </div>
      {burst > 0 && <Confetti key={burst} />}
    </div>
  )
}

export const args = {
  joined: false,
}

export const argTypes = {
  joined: { control: 'boolean' },
}
