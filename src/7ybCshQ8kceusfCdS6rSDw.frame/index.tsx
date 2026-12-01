import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion'
import {
  ScanLine,
  Search,
  MoreVertical,
  Plus,
  Archive,
  MoreHorizontal,
  Pin,
  BellOff,
  MailOpen,
  Lock,
  Fingerprint,
  Trash2,
  X,
  Users,
  Boxes,
  AtSign,
  Contact,
  Link2,
  UserPlus,
  Star,
  Settings,
  ChevronRight,
  MessageSquarePlus,
} from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar } from '../shared/components/Art'
import { Equalizer, Press, EASE } from '../shared/components/Motion'
import { Floating, Sheet } from '../shared/components/Sheet'
import { ChatAvatar, PreviewIcon, StatusRing, Ticks } from '../shared/components/Chat'
import { Chat, chats as seed, statuses, myStatus } from '../shared/chatData'
import { friendById, friends, me, songById } from '../shared/data'

type Props = Partial<typeof args>

export default function Chats(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="chats" orbLift={72}>
      <ChatsView {...p} />
    </Shell>
  )
}

const FILTERS = ['All', 'Unread', 'Favorites', 'Groups', 'Communities', 'Live'] as const
type Filter = (typeof FILTERS)[number]

function ChatsView({ state, filter: filterArg, view: viewArg, sheet: sheetArg }: typeof args) {
  const app = useApp()
  const [list, setList] = useState<Chat[]>(seed)
  const [filter, setFilter] = useState<Filter>(filterArg as Filter)
  const [view, setView] = useState(viewArg)
  const [selected, setSelected] = useState<string[]>(state === 'select' ? ['c3', 'c6'] : [])
  const [sheet, setSheet] = useState(sheetArg)
  const [menu, setMenu] = useState(false)
  const [query, setQuery] = useState<string | null>(null)
  const [unlocking, setUnlocking] = useState(false)
  const [openRow, setOpenRow] = useState<string | null>(null)
  useEffect(() => setFilter(filterArg as Filter), [filterArg])
  useEffect(() => setView(viewArg), [viewArg])
  useEffect(() => setSheet(sheetArg), [sheetArg])
  useEffect(() => setSelected(state === 'select' ? ['c3', 'c6'] : []), [state])

  const empty = state === 'empty'
  const selecting = selected.length > 0
  const update = (ids: string[], patch: (c: Chat) => Partial<Chat>) => setList((l) => l.map((c) => (ids.includes(c.id) ? { ...c, ...patch(c) } : c)))
  const unreadOf = (c: Chat) => (app.readChats.has(c.id) ? 0 : c.unread)

  const visible = useMemo(() => {
    let l = list.filter((c) => (view === 'archived' ? c.archived : view === 'locked' ? c.locked : !c.archived && !c.locked))
    if (filter === 'Unread') l = l.filter((c) => unreadOf(c) > 0)
    if (filter === 'Favorites') l = l.filter((c) => c.favorite)
    if (filter === 'Groups') l = l.filter((c) => c.kind === 'group')
    if (filter === 'Communities') l = l.filter((c) => c.kind === 'community')
    if (filter === 'Live') l = l.filter((c) => c.live || (c.friendId && friendById(c.friendId).listening))
    if (query) l = l.filter((c) => c.title.toLowerCase().includes(query.toLowerCase()))
    return [...l].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list, filter, view, query, app.readChats])

  const archivedCount = list.filter((c) => c.archived).length
  const lockedCount = list.filter((c) => c.locked).length

  const open = (c: Chat) => {
    if (selecting) return setSelected((s) => (s.includes(c.id) ? s.filter((x) => x !== c.id) : [...s, c.id]))
    if (openRow) return setOpenRow(null)
    app.markRead(c.id)
    if (c.kind === 'community') app.go('community', { communityId: c.communityId })
    else app.go('chat', { chatId: c.id })
  }

  return (
    <div className="mx-auto max-w-[760px] pt-3 lg:pt-6">
      {/* Top bar, or the selection bar while multi-selecting */}
      <AnimatePresence mode="wait" initial={false}>
        {selecting ? (
          <motion.header key="sel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="flex h-14 items-center gap-1 px-3">
            <button aria-label="Cancel selection" onClick={() => setSelected([])} className="flex h-11 w-11 items-center justify-center rounded-full text-ink">
              <X size={22} />
            </button>
            <p className="flex-1 font-display text-lg font-bold tabular-nums">{selected.length}</p>
            {[
              { icon: Pin, label: 'Pin', run: () => update(selected, (c) => ({ pinned: !c.pinned })) },
              { icon: BellOff, label: 'Mute', run: () => update(selected, (c) => ({ muted: !c.muted })) },
              { icon: Archive, label: 'Archive', run: () => update(selected, () => ({ archived: true })) },
              { icon: MailOpen, label: 'Mark unread', run: () => update(selected, (c) => ({ unread: Math.max(1, c.unread) })) },
              { icon: Trash2, label: 'Delete', run: () => setList((l) => l.filter((c) => !selected.includes(c.id))) },
            ].map((a) => (
              <button
                key={a.label}
                aria-label={a.label}
                onClick={() => {
                  a.run()
                  app.notify(`${a.label}: ${selected.length} chat${selected.length > 1 ? 's' : ''}`)
                  setSelected([])
                }}
                className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-glass"
              >
                <a.icon size={20} />
              </button>
            ))}
          </motion.header>
        ) : (
          <motion.header key="top" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="flex h-14 items-center gap-1 px-5 lg:px-6">
            {view === 'list' ? (
              <h1 className="flex-1 font-display text-[28px] font-bold tracking-tight">Chats</h1>
            ) : (
              <button onClick={() => setView('list')} className="flex flex-1 items-center gap-2 text-left">
                <ChevronRight size={22} className="rotate-180 text-muted" />
                <span className="font-display text-xl font-bold">{view === 'archived' ? 'Archived' : 'Locked chats'}</span>
              </button>
            )}
            <button aria-label="Scan QR or Sound Sigil" onClick={() => app.go('addFriend')} className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
              <ScanLine size={21} />
            </button>
            <button aria-label="Search chats" onClick={() => setQuery(query === null ? '' : null)} className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
              <Search size={21} />
            </button>
            <div className="relative">
              <button aria-label="More" onClick={() => setMenu(!menu)} className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
                <MoreVertical size={21} />
              </button>
              <AnimatePresence>
                {menu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setMenu(false)} />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.15, ease: EASE }}
                      className="absolute right-0 top-12 z-50 w-56 origin-top-right rounded-2xl border border-line bg-raised py-1.5 shadow-2xl"
                    >
                      {[
                        { icon: Users, label: 'New group', run: () => setSheet('newChat') },
                        { icon: Boxes, label: 'New community', run: () => app.go('community', { communityId: 'cm1' }) },
                        { icon: Star, label: 'Starred messages', run: () => app.go('chatMedia', { panel: 'Starred' }) },
                        { icon: Archive, label: 'Archived', run: () => setView('archived') },
                        { icon: Settings, label: 'Settings', run: () => app.go('settings', { panel: 'privacy' }) },
                      ].map((m) => (
                        <button
                          key={m.label}
                          onClick={() => {
                            setMenu(false)
                            m.run()
                          }}
                          className="flex h-11 w-full items-center gap-3 px-4 text-left text-[15px] text-ink hover:bg-glass"
                        >
                          <m.icon size={18} className="text-muted" /> {m.label}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
            <button aria-label="Profile and settings" onClick={() => app.setProfileOpen(true)} className="ml-1">
              <Avatar name={me.name} color={me.color} size={34} />
            </button>
          </motion.header>
        )}
      </AnimatePresence>

      {query !== null && (
        <div className="px-5 pb-2 lg:px-6">
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search chats, people, songs" className="h-11 w-full rounded-full bg-raised px-4 text-[15px] text-ink placeholder:text-faint focus:outline-none focus:ring-2 focus:ring-violet/60" />
        </div>
      )}

      {empty ? (
        <EmptyChats onInvite={() => setSheet('newChat')} />
      ) : (
        <>
          {/* Vibe Status row */}
          {view === 'list' && query === null && (
            <div className="no-scrollbar flex gap-4 overflow-x-auto px-5 pb-3 pt-1 lg:px-6">
              <button onClick={() => app.go('status', { friendId: 'me' })} className="flex w-16 shrink-0 flex-col items-center gap-1.5">
                <StatusRing name={me.name} color={me.color} size={64} seen={false}>
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-bg ring-2 ring-bg">
                    <Plus size={14} strokeWidth={3} />
                  </span>
                </StatusRing>
                <span className="w-full truncate text-center text-xs text-muted">{myStatus.length ? 'My vibe' : 'Add vibe'}</span>
              </button>
              {statuses.map((s) => {
                const f = friendById(s.friendId)
                return (
                  <button key={s.friendId} onClick={() => app.go('status', { friendId: s.friendId })} className="flex w-16 shrink-0 flex-col items-center gap-1.5">
                    <StatusRing name={f.name} color={f.color} size={64} segments={s.items.length} seen={s.seen} />
                    <span className={`w-full truncate text-center text-xs ${s.seen ? 'text-faint' : 'text-ink'}`}>{f.name.split(' ')[0]}</span>
                  </button>
                )
              })}
            </div>
          )}

          {/* Filters */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-2 lg:px-6">
            {FILTERS.map((f) => {
              const on = f === filter
              const count = f === 'Unread' ? list.filter((c) => !c.archived && unreadOf(c) > 0).length : 0
              return (
                <button key={f} onClick={() => setFilter(f)} className={`flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-medium transition-colors duration-150 ${on ? 'bg-violet/25 text-ink ring-1 ring-violet/60' : 'bg-raised text-muted'}`}>
                  {f}
                  {count > 0 && <span className="tabular-nums text-accent">{count}</span>}
                </button>
              )
            })}
          </div>

          {/* Archived + Locked folders */}
          {view === 'list' && filter === 'All' && query === null && (
            <div className="px-3 lg:px-4">
              <FolderRow icon={Archive} label="Archived" count={archivedCount} onClick={() => setView('archived')} />
              <FolderRow icon={Lock} label="Locked chats" count={lockedCount} onClick={() => setUnlocking(true)} />
            </div>
          )}

          {/* Rows */}
          <ul className="px-3 lg:px-4">
            {visible.map((c) => (
              <ChatRow
                key={c.id}
                chat={c}
                unread={unreadOf(c)}
                selected={selected.includes(c.id)}
                openSide={openRow === c.id}
                onOpenSide={(v) => setOpenRow(v ? c.id : null)}
                onTap={() => open(c)}
                onLongPress={() => setSelected((s) => (s.includes(c.id) ? s : [...s, c.id]))}
                onAction={(a) => {
                  setOpenRow(null)
                  if (a === 'archive') update([c.id], () => ({ archived: !c.archived }))
                  if (a === 'pin') update([c.id], () => ({ pinned: !c.pinned }))
                  if (a === 'unread') update([c.id], () => ({ unread: unreadOf(c) ? 0 : 1 }))
                  if (a === 'more') setSelected([c.id])
                  app.notify({ archive: c.archived ? 'Unarchived' : 'Chat archived', pin: c.pinned ? 'Unpinned' : 'Pinned', unread: 'Marked as unread', more: 'Selected' }[a])
                }}
              />
            ))}
            {visible.length === 0 && <p className="px-4 py-16 text-center text-sm text-muted">{query ? `No chats match “${query}”.` : `Nothing in ${filter} right now.`}</p>}
          </ul>
          {view === 'list' && (
            <p className="flex items-center justify-center gap-1.5 px-5 py-6 text-center text-xs text-faint">
              <Lock size={12} /> Your personal messages are end-to-end encrypted
            </p>
          )}
        </>
      )}

      {/* New chat button: sits above the tab bar, the Orb floats above it */}
      <Floating>
        <Press label="New chat" onClick={() => setSheet('newChat')} className="absolute bottom-[84px] right-4 flex h-14 w-14 items-center justify-center rounded-[20px] vb-grad text-white shadow-xl shadow-violet/30 lg:bottom-28 xl:right-[340px]">
          <MessageSquarePlus size={24} />
        </Press>
      </Floating>

      <NewChatSheet open={sheet === 'newChat'} onClose={() => setSheet('none')} />

      {/* Biometric unlock for the Locked chats folder */}
      <Sheet open={unlocking} onClose={() => setUnlocking(false)}>
        <div className="flex flex-col items-center px-6 pb-4 pt-6 text-center">
          <motion.button
            aria-label="Touch to unlock"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              setUnlocking(false)
              setView('locked')
            }}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-raised text-accent"
          >
            <Fingerprint size={40} />
          </motion.button>
          <p className="mt-4 font-display text-lg font-bold">Unlock Locked chats</p>
          <p className="mt-1 text-sm text-muted">Touch the sensor or use Face ID. Locked chats stay hidden from the list and notifications.</p>
        </div>
      </Sheet>
    </div>
  )
}

function FolderRow({ icon: Icon, label, count, onClick }: { icon: typeof Archive; label: string; count: number; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex h-12 w-full items-center gap-4 rounded-2xl px-3 text-left hover:bg-glass">
      <span className="flex w-[52px] justify-center text-muted">
        <Icon size={19} />
      </span>
      <span className="flex-1 text-[15px] font-medium text-ink">{label}</span>
      <span className="text-sm tabular-nums text-muted">{count}</span>
    </button>
  )
}

type RowAction = 'archive' | 'more' | 'pin' | 'unread'

function ChatRow({
  chat: c,
  unread,
  selected,
  openSide,
  onOpenSide,
  onTap,
  onLongPress,
  onAction,
}: {
  chat: Chat
  unread: number
  selected: boolean
  openSide: boolean
  onOpenSide: (v: boolean) => void
  onTap: () => void
  onLongPress: () => void
  onAction: (a: RowAction) => void
}) {
  const app = useApp()
  const x = useMotionValue(0)
  const leftOpacity = useTransform(x, [0, 40], [0, 1])
  const rightOpacity = useTransform(x, [-40, 0], [1, 0])
  const [timer, setTimer] = useState<ReturnType<typeof setTimeout> | null>(null)
  const f = c.friendId ? friendById(c.friendId) : null
  const listening = f?.online && f.listening ? songById(f.listening) : null
  const draft = app.drafts[c.id]
  const online = c.kind === 'group' ? c.memberIds!.filter((id) => id !== 'me' && friendById(id).online).length : 0
  useEffect(() => {
    if (!openSide) x.set(0)
  }, [openSide, x])

  return (
    <li className="relative overflow-hidden rounded-2xl">
      {/* Swipe right: Mark unread / Pin */}
      <motion.div style={{ opacity: leftOpacity }} className="absolute inset-y-0 left-0 flex">
        <SwipeBtn icon={MailOpen} label={unread ? 'Read' : 'Unread'} className="bg-cyan/25 text-cyan" onClick={() => onAction('unread')} />
        <SwipeBtn icon={Pin} label={c.pinned ? 'Unpin' : 'Pin'} className="bg-violet/30 text-accent" onClick={() => onAction('pin')} />
      </motion.div>
      {/* Swipe left: Archive / More */}
      <motion.div style={{ opacity: rightOpacity }} className="absolute inset-y-0 right-0 flex">
        <SwipeBtn icon={MoreHorizontal} label="More" className="bg-raised text-ink" onClick={() => onAction('more')} />
        <SwipeBtn icon={Archive} label={c.archived ? 'Unarchive' : 'Archive'} className="bg-magenta/25 text-magenta" onClick={() => onAction('archive')} />
      </motion.div>

      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -144, right: 144 }}
        dragElastic={0.15}
        style={{ x }}
        onDragEnd={(_, info) => {
          if (info.offset.x < -60) {
            x.set(-144)
            onOpenSide(true)
          } else if (info.offset.x > 60) {
            x.set(144)
            onOpenSide(true)
          } else {
            x.set(0)
            onOpenSide(false)
          }
        }}
        onPointerDown={() => setTimer(setTimeout(onLongPress, 450))}
        onPointerUp={() => timer && clearTimeout(timer)}
        onPointerLeave={() => timer && clearTimeout(timer)}
        onDragStart={() => timer && clearTimeout(timer)}
        onTap={onTap}
        className={`relative flex cursor-pointer items-center gap-3 rounded-2xl bg-bg px-3 py-2.5 transition-colors duration-150 ${selected ? '!bg-violet/20' : 'hover:bg-glass'}`}
      >
        <div className="relative">
          <ChatAvatar chat={c} size={52} online={f?.online} />
          {selected && (
            <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-cyan text-[#0B0B12] ring-2 ring-bg">
              <svg width="10" height="10" viewBox="0 0 10 10"><path d="M1.5 5 L4 7.5 L8.5 2.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <p className="min-w-0 flex-1 truncate text-[16px] font-semibold text-ink">{c.title}</p>
            <span className={`shrink-0 text-xs tabular-nums ${unread ? 'font-semibold text-accent' : 'text-faint'}`}>{c.time}</span>
          </div>
          {listening && (
            <p className="flex items-center gap-1.5 text-[12px] text-cyan">
              <Equalizer bars={3} className="h-2.5" />
              <span className="truncate">{listening.title}</span>
            </p>
          )}
          {c.kind === 'group' && !listening && <p className="text-[12px] text-faint">{c.memberIds!.length} members · {online} online</p>}
          <div className="mt-0.5 flex items-center gap-1.5">
            <p className="flex min-w-0 flex-1 items-center gap-1 truncate text-[14px] text-muted">
              {c.typing ? (
                <span className="text-accent">typing…</span>
              ) : draft ? (
                <>
                  <span className="text-magenta">Draft:</span> <span className="truncate">{draft}</span>
                </>
              ) : (
                <>
                  <Ticks tick={c.preview.tick} />
                  {c.kind !== 'dm' && c.preview.from && <span className="shrink-0">{friendById(c.preview.from).name.split(' ')[0]}:</span>}
                  <PreviewIcon kind={c.preview.kind} />
                  <span className="truncate">{c.preview.text}</span>
                </>
              )}
            </p>
            {c.live && <span className="rounded-full bg-magenta/20 px-1.5 text-[10px] font-bold text-magenta">LIVE</span>}
            {c.muted && <BellOff size={14} className="shrink-0 text-faint" />}
            {c.mention && unread > 0 && <AtSign size={15} className="shrink-0 text-accent" />}
            {c.pinned && !unread && <Pin size={14} className="shrink-0 rotate-45 text-faint" />}
            {unread > 0 && (
              <span className={`flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums ${c.muted ? 'bg-faint/40 text-ink' : 'vb-grad text-white'}`}>{unread}</span>
            )}
          </div>
        </div>
      </motion.div>
    </li>
  )
}

function SwipeBtn({ icon: Icon, label, className, onClick }: { icon: typeof Pin; label: string; className: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex w-[72px] flex-col items-center justify-center gap-1 text-[11px] font-semibold ${className}`}>
      <Icon size={19} />
      {label}
    </button>
  )
}

function NewChatSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const app = useApp()
  const go = (...a: Parameters<typeof app.go>) => {
    onClose()
    app.go(...a)
  }
  const actions = [
    { icon: Users, label: 'New group', run: () => go('groupInfo', { chatId: 'c2' }) },
    { icon: Boxes, label: 'New community', run: () => go('community', { communityId: 'cm1' }) },
    { icon: Contact, label: 'Contacts', run: () => go('contacts') },
    { icon: AtSign, label: 'Add friend by username', run: () => go('addFriend') },
    { icon: ScanLine, label: 'Add friend by Sound Sigil code', run: () => go('addFriend') },
    { icon: Link2, label: 'Invite via link or QR', run: () => go('addFriend') },
  ]
  return (
    <Sheet open={open} onClose={onClose} title="New chat">
      <div className="px-3">
        {actions.map((a) => (
          <button key={a.label} onClick={a.run} className="flex h-14 w-full items-center gap-4 rounded-2xl px-2 text-left hover:bg-glass">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-raised text-accent">
              <a.icon size={19} />
            </span>
            <span className="text-[15px] font-medium text-ink">{a.label}</span>
          </button>
        ))}
      </div>
      <p className="mt-4 px-5 text-xs font-semibold text-faint">Buds on VoxBuds</p>
      <div className="mt-1 px-3">
        {friends.slice(0, 6).map((f) => (
          <button key={f.id} onClick={() => go('chat', { chatId: seed.find((c) => c.friendId === f.id)?.id ?? 'c1' })} className="flex h-14 w-full items-center gap-3 rounded-2xl px-2 text-left hover:bg-glass">
            <Avatar name={f.name} color={f.color} size={40} online={f.online || undefined} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] text-ink">{f.name}</span>
              <span className="block truncate text-xs text-faint">@{f.username}</span>
            </span>
          </button>
        ))}
      </div>
    </Sheet>
  )
}

function EmptyChats({ onInvite }: { onInvite: () => void }) {
  return (
    <div className="flex flex-col items-center px-8 pb-10 pt-16 text-center">
      <svg width="180" height="140" viewBox="0 0 180 140" aria-hidden>
        <rect x="18" y="26" width="96" height="64" rx="26" fill="var(--vb-raised)" />
        <path d="M44 90 L36 108 L62 90 Z" fill="var(--vb-raised)" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={40 + i * 11} y={58 - [8, 16, 22, 14, 6][i] / 2} width="5" height={[8, 16, 22, 14, 6][i]} rx="2.5" fill={['#7C3AED', '#A78BFA', '#EC4899', '#F472B6', '#22D3EE'][i]} />
        ))}
        <rect x="76" y="54" width="86" height="56" rx="24" fill="var(--vb-surface)" stroke="var(--vb-line)" />
        <circle cx="104" cy="82" r="4" fill="var(--vb-faint)" />
        <circle cx="119" cy="82" r="4" fill="var(--vb-faint)" />
        <circle cx="134" cy="82" r="4" fill="var(--vb-faint)" />
      </svg>
      <h2 className="mt-6 font-display text-2xl font-bold">No chats yet</h2>
      <p className="mt-2 max-w-xs text-sm text-muted">Send a song, start a session, or just say hi. Music is better with your Buds.</p>
      <Press onClick={onInvite} className="mt-6 flex h-12 items-center gap-2 rounded-full vb-grad px-6 text-[15px] font-semibold text-white">
        <UserPlus size={18} /> Invite a Bud
      </Press>
    </div>
  )
}

export const args = {
  state: 'default',
  filter: 'All',
  view: 'list',
  sheet: 'none',
}

export const argTypes = {
  state: { control: 'radio', options: ['default', 'select', 'empty'] },
  filter: { control: 'select', options: ['All', 'Unread', 'Favorites', 'Groups', 'Communities', 'Live'] },
  view: { control: 'radio', options: ['list', 'archived', 'locked'] },
  sheet: { control: 'radio', options: ['none', 'newChat'] },
}
