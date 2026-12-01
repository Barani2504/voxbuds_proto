import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, Users, Boxes, AtSign, ScanLine, Link2, ShieldCheck, BookUser, Check, X, Ban, UserPlus, Share2, Fingerprint } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar } from '../shared/components/Art'
import { EASE, Press, stagger } from '../shared/components/Motion'
import { TopBar, Pills } from '../shared/components/Ui'
import { friends, requests, me } from '../shared/data'
import { blocked as blockedSeed, chats, contactsOnVox, contactsToInvite } from '../shared/chatData'

type Props = Partial<typeof args>

export default function Contacts(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell hideTabs orbBottom={24}>
      <ContactsBody {...p} />
    </Shell>
  )
}

const TABS = ['Contacts', 'Requests', 'Blocked'] as const
type T = (typeof TABS)[number]
const PANEL_TO_TAB: Record<string, T> = { contacts: 'Contacts', sync: 'Contacts', requests: 'Requests', blocked: 'Blocked' }

function ContactsBody({ panel, synced: syncedArg }: typeof args) {
  const app = useApp()
  const [tab, setTab] = useState<T>(PANEL_TO_TAB[panel] ?? 'Contacts')
  const [synced, setSynced] = useState(panel === 'sync' ? false : syncedArg)
  const [query, setQuery] = useState('')
  const [incoming, setIncoming] = useState(requests.incoming)
  const [sent, setSent] = useState(requests.sent)
  const [blocked, setBlocked] = useState(blockedSeed)
  const [added, setAdded] = useState<string[]>([])
  useEffect(() => setTab(PANEL_TO_TAB[panel] ?? 'Contacts'), [panel])
  useEffect(() => setSynced(panel === 'sync' ? false : syncedArg), [panel, syncedArg])

  const q = query.toLowerCase()
  const buds = useMemo(() => friends.filter((f) => f.name.toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name)), [q])
  const openChat = (friendId: string) => app.go('chat', { chatId: chats.find((c) => c.friendId === friendId)?.id ?? 'c1' })

  return (
    <div className="mx-auto max-w-[680px] pb-10">
      <TopBar title={tab === 'Contacts' ? 'Select contact' : tab === 'Requests' ? 'Friend requests' : 'Blocked'}>
        {tab === 'Contacts' && synced && <span className="pr-3 text-xs text-muted tabular-nums">{friends.length} Buds</span>}
      </TopBar>
      <div className="mt-2 px-5 lg:px-6">
        <Pills id="contacts" items={TABS} value={tab} onChange={(t) => setTab(t as typeof tab)} />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {tab === 'Contacts' && !synced && (
          <motion.section key="sync" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease: EASE }} className="px-5 pt-10 text-center lg:px-6">
            <SyncIllustration />
            <h2 className="mt-6 font-display text-2xl font-bold text-ink">Find Buds you already know</h2>
            <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-muted">VoxBuds checks your phone contacts to see who’s here. Numbers are matched as one-way hashes and never stored or shared.</p>
            <ul className="mx-auto mt-6 flex max-w-sm flex-col gap-3 text-left">
              {[
                { icon: ShieldCheck, t: 'Hashed on your phone before upload' },
                { icon: BookUser, t: 'We never message your contacts' },
                { icon: Fingerprint, t: 'Turn it off any time in Privacy' },
              ].map((x) => (
                <li key={x.t} className="flex items-center gap-3 text-sm text-ink">
                  <x.icon size={18} className="shrink-0 text-cyan" /> {x.t}
                </li>
              ))}
            </ul>
            <div className="mx-auto mt-8 flex max-w-sm flex-col gap-2">
              <Press onClick={() => (setSynced(true), app.notify('3 contacts are on VoxBuds'))} className="h-12 rounded-full vb-grad text-[15px] font-semibold text-white">
                Allow access to contacts
              </Press>
              <button onClick={() => setSynced(true)} className="h-12 rounded-full text-[15px] font-medium text-muted">
                Not now
              </button>
            </div>
          </motion.section>
        )}

        {tab === 'Contacts' && synced && (
          <motion.section key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            <label className="mx-5 mt-4 flex h-11 items-center gap-2.5 rounded-full bg-raised px-4 lg:mx-6">
              <Search size={17} className="text-faint" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or @username" className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint" />
            </label>

            {!query && (
              <ul className="mt-3 px-3 lg:px-4">
                {[
                  { icon: Users, label: 'New group', run: () => app.go('groupInfo', { chatId: 'c2' }) },
                  { icon: Boxes, label: 'New community', run: () => app.go('community', { communityId: 'cm1' }) },
                  { icon: AtSign, label: 'Add friend by username', run: () => app.go('addFriend') },
                  { icon: ScanLine, label: 'Add by Sound Sigil code', run: () => app.go('addFriend') },
                  { icon: Link2, label: 'Invite via link or QR', run: () => app.notify(`Invite link copied: vox.bud/i/${me.inviteCode}`) },
                ].map((a) => (
                  <li key={a.label}>
                    <button onClick={a.run} className="flex h-14 w-full items-center gap-4 rounded-2xl px-2 text-left hover:bg-glass">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-raised text-accent">
                        <a.icon size={19} />
                      </span>
                      <span className="text-[15px] font-medium text-ink">{a.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <h3 className="mt-5 px-5 text-xs font-semibold text-faint lg:px-6">Buds on VoxBuds</h3>
            <ul className="mt-1 px-3 lg:px-4">
              {buds.map((f, i) => (
                <motion.li key={f.id} {...stagger(i)}>
                  <button onClick={() => openChat(f.id)} className="flex h-16 w-full items-center gap-3 rounded-2xl px-2 text-left hover:bg-glass">
                    <Avatar name={f.name} color={f.color} size={44} online={f.online} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold text-ink">{f.name}</span>
                      <span className="block truncate text-xs text-muted">{f.online && f.listening ? 'Listening now' : f.online ? 'Online' : `Last seen ${f.lastSeen} ago`} · {f.match}% taste match</span>
                    </span>
                  </button>
                </motion.li>
              ))}
            </ul>

            {!query && (
              <>
                <h3 className="mt-5 px-5 text-xs font-semibold text-faint lg:px-6">From your phone, already here</h3>
                <ul className="mt-1 px-3 lg:px-4">
                  {contactsOnVox.map((c) => {
                    const on = added.includes(c.username)
                    return (
                      <li key={c.username} className="flex h-16 items-center gap-3 px-2">
                        <Avatar name={c.name} color={c.color} size={44} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold text-ink">{c.name}</span>
                          <span className="block truncate text-xs text-muted">@{c.username}</span>
                        </span>
                        <button
                          onClick={() => (setAdded((l) => [...l, c.username]), app.notify(`Request sent to ${c.name.split(' ')[0]}`))}
                          disabled={on}
                          className={`flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold ${on ? 'text-muted' : 'bg-ink text-bg'}`}
                        >
                          {on ? <><Check size={14} /> Sent</> : <><UserPlus size={14} /> Add</>}
                        </button>
                      </li>
                    )
                  })}
                </ul>
                <h3 className="mt-5 px-5 text-xs font-semibold text-faint lg:px-6">Invite to VoxBuds</h3>
                <ul className="mt-1 px-3 lg:px-4">
                  {contactsToInvite.map((c) => (
                    <li key={c.phone} className="flex h-16 items-center gap-3 px-2">
                      <Avatar name={c.name} color={c.color} size={44} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold text-ink">{c.name}</span>
                        <span className="block truncate text-xs tabular-nums text-muted">{c.phone}</span>
                      </span>
                      <button onClick={() => app.notify(`Invite sent to ${c.name}`)} className="flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-accent">
                        <Share2 size={14} /> Invite
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </motion.section>
        )}

        {tab === 'Requests' && (
          <motion.section key="req" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="mt-4">
            <h3 className="px-5 text-xs font-semibold text-faint lg:px-6">Received · {incoming.length}</h3>
            {incoming.length === 0 && <p className="px-5 py-6 text-sm text-muted lg:px-6">You’re all caught up.</p>}
            <ul className="mt-1 px-3 lg:px-4">
              <AnimatePresence initial={false}>
                {incoming.map((r) => (
                  <motion.li key={r.id} layout exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2, ease: EASE }} className="flex items-center gap-3 px-2 py-3">
                    <Avatar name={r.name} color={r.color} size={48} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-ink">{r.name}</p>
                      <p className="truncate text-xs text-muted">
                        @{r.username} · {r.mutual} mutual · <span className="text-cyan">{r.match}% match</span>
                      </p>
                    </div>
                    <button aria-label={`Decline ${r.name}`} onClick={() => setIncoming((l) => l.filter((x) => x.id !== r.id))} className="flex h-10 w-10 items-center justify-center rounded-full bg-raised text-muted">
                      <X size={18} />
                    </button>
                    <Press label={`Accept ${r.name}`} onClick={() => (setIncoming((l) => l.filter((x) => x.id !== r.id)), app.notify(`You and ${r.name.split(' ')[0]} are now Buds`))} className="flex h-10 w-10 items-center justify-center rounded-full vb-grad text-white">
                      <Check size={18} />
                    </Press>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <h3 className="mt-6 px-5 text-xs font-semibold text-faint lg:px-6">Sent · {sent.length}</h3>
            <ul className="mt-1 px-3 lg:px-4">
              {sent.map((r) => (
                <li key={r.id} className="flex items-center gap-3 px-2 py-3">
                  <Avatar name={r.name} color={r.color} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-ink">{r.name}</p>
                    <p className="truncate text-xs text-muted">@{r.username} · waiting</p>
                  </div>
                  <button onClick={() => setSent((l) => l.filter((x) => x.id !== r.id))} className="h-9 rounded-full border border-line px-4 text-[13px] font-semibold text-muted">
                    Cancel
                  </button>
                </li>
              ))}
            </ul>
          </motion.section>
        )}

        {tab === 'Blocked' && (
          <motion.section key="blk" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="mt-4">
            <p className="px-5 text-[13px] leading-relaxed text-muted lg:px-6">Blocked people can’t message or call you, see your Vibe Status, last seen or what you’re listening to. They aren’t told.</p>
            <ul className="mt-3 px-3 lg:px-4">
              <AnimatePresence initial={false}>
                {blocked.map((b) => (
                  <motion.li key={b.id} layout exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2, ease: EASE }} className="flex items-center gap-3 px-2 py-3">
                    <Avatar name={b.name} color={b.color} size={44} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-ink">{b.name}</p>
                      <p className="text-xs text-muted">{b.since}</p>
                    </div>
                    <button onClick={() => (setBlocked((l) => l.filter((x) => x.id !== b.id)), app.notify(`${b.name} unblocked`))} className="h-9 rounded-full border border-line px-4 text-[13px] font-semibold text-ink">
                      Unblock
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {blocked.length === 0 && (
              <div className="flex flex-col items-center px-5 py-10 text-center">
                <Ban size={28} className="text-faint" />
                <p className="mt-3 text-sm text-muted">No one is blocked.</p>
              </div>
            )}
            <button onClick={() => setTab('Contacts')} className="mx-5 mt-2 flex h-11 items-center gap-2 rounded-full px-1 text-sm font-semibold text-accent lg:mx-6">
              <UserPlus size={16} /> Block someone from your contacts
            </button>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Two contact cards being matched into the Vox wave: VoxBuds' own drawing, no stock icon. */
function SyncIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="mx-auto h-32 w-auto" aria-hidden>
      <defs>
        <linearGradient id="sync-g" x1="0" x2="1">
          <stop offset="0" stopColor="#7C3AED" />
          <stop offset="0.55" stopColor="#EC4899" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <rect x="18" y="22" width="56" height="76" rx="14" fill="var(--vb-raised)" stroke="var(--vb-line)" />
      <circle cx="46" cy="50" r="11" fill="#F472B6" />
      <rect x="30" y="70" width="32" height="5" rx="2.5" fill="var(--vb-line)" />
      <rect x="126" y="22" width="56" height="76" rx="14" fill="var(--vb-raised)" stroke="var(--vb-line)" />
      <circle cx="154" cy="50" r="11" fill="#22D3EE" />
      <rect x="138" y="70" width="32" height="5" rx="2.5" fill="var(--vb-line)" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const h = [8, 16, 26, 34, 26, 16, 8][i]
        return <rect key={i} x={84 + i * 5} y={60 - h / 2} width="3" height={h} rx="1.5" fill="url(#sync-g)" />
      })}
    </svg>
  )
}

export const args = {
  panel: 'contacts',
  synced: true,
}

export const argTypes = {
  panel: { control: 'select', options: ['contacts', 'sync', 'requests', 'blocked'] },
  synced: { control: 'boolean' },
}
