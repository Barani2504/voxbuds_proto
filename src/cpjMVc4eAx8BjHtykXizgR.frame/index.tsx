import React, { useEffect, useState } from 'react'
import { Headphones, Phone, UserPlus, Search, Link2, QrCode, Copy, LogOut, Flag, ChevronRight, Shield, Pencil } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar, Cover } from '../shared/components/Art'
import { TopBar, Pills, Toggle } from '../shared/components/Ui'
import { SongRow } from '../shared/components/SongRow'
import { ChatAvatar, SoundSigil } from '../shared/components/Chat'
import { chatById } from '../shared/chatData'
import { albums, friendById, me, playlistById, songById } from '../shared/data'

type Props = Partial<typeof args>

export default function GroupInfo(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="chats" hideTabs orbBottom={24}>
      <GroupInfoView {...p} />
    </Shell>
  )
}

const TABS = ['Members', 'Playlist', 'Media'] as const

function GroupInfoView({ chatId, tab: tabArg, role }: typeof args) {
  const app = useApp()
  const chat = chatById(chatId)
  const members = chat.memberIds ?? ['me']
  const online = members.filter((id) => id !== 'me' && friendById(id).online).length
  const admin = role === 'admin'
  const pl = playlistById('p2')
  const [tab, setTab] = useState<(typeof TABS)[number]>(tabArg as (typeof TABS)[number])
  const [perm, setPerm] = useState({ send: true, add: true, skip: false, start: true })
  useEffect(() => setTab(tabArg as (typeof TABS)[number]), [tabArg])
  const code = 'RT7Q4X'

  return (
    <div className="mx-auto max-w-[720px] pb-10">
      <TopBar>
        {admin && (
          <button aria-label="Edit group" className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
            <Pencil size={19} />
          </button>
        )}
      </TopBar>

      {/* Identity */}
      <div className="flex flex-col items-center px-5 text-center">
        <ChatAvatar chat={chat} size={104} />
        <h1 className="mt-4 font-display text-2xl font-bold">{chat.title}</h1>
        <p className="text-sm text-muted">
          Group · {members.length} members · <span className="text-cyan">{online} online</span>
        </p>
        <div className="mt-5 grid w-full max-w-sm grid-cols-4 gap-2">
          {[
            { icon: Headphones, label: 'Listen', run: () => app.go('room') },
            { icon: Phone, label: 'Call', run: () => app.notify('Starting group call…') },
            { icon: UserPlus, label: 'Add', run: () => app.go('contacts') },
            { icon: Search, label: 'Search', run: () => app.go('chat', { chatId }) },
          ].map((a) => (
            <button key={a.label} onClick={a.run} className="flex flex-col items-center gap-1.5 rounded-2xl bg-raised py-3 text-xs font-medium text-ink">
              <a.icon size={20} className="text-accent" />
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {chat.description && (
        <section className="mx-5 mt-6">
          <p className="text-[15px] leading-relaxed text-ink">{chat.description}</p>
          <p className="mt-1 text-xs text-faint">Created by Leo Okafor, 2 June</p>
        </section>
      )}

      {/* Invite: link, QR or Sound Sigil */}
      <section className="mx-5 mt-6 flex items-center gap-4 rounded-[24px] bg-raised p-4">
        <SoundSigil code={code} size={84} />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">Invite with Sound Sigil</p>
          <p className="font-display text-2xl font-bold tracking-[0.18em] text-ink">{code}</p>
          <div className="mt-2 flex gap-1.5">
            {[
              { icon: Link2, label: 'Link', run: () => app.notify('Invite link copied: vox.bud/g/rt7q4x') },
              { icon: QrCode, label: 'QR', run: () => app.go('addFriend') },
              { icon: Copy, label: 'Code', run: () => app.notify(`Code ${code} copied`) },
            ].map((a) => (
              <button key={a.label} onClick={a.run} className="flex h-8 items-center gap-1.5 rounded-full bg-glass px-3 text-xs font-semibold text-ink">
                <a.icon size={13} /> {a.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Members / Playlist / Media */}
      <div className="mt-7 px-5">
        <Pills items={TABS} value={tab} onChange={(t) => setTab(t as typeof tab)} id="group-info" />
      </div>
      <div className="mt-3 px-3">
        {tab === 'Members' && (
          <ul>
            {admin && (
              <li>
                <button onClick={() => app.go('contacts')} className="flex h-14 w-full items-center gap-3 rounded-2xl px-2 text-left hover:bg-glass">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full vb-grad text-white">
                    <UserPlus size={19} />
                  </span>
                  <span className="text-[15px] font-medium text-ink">Add members</span>
                </button>
              </li>
            )}
            {members.map((id) => {
              const isMe = id === 'me'
              const f = isMe ? null : friendById(id)
              const isAdmin = chat.admins?.includes(id)
              return (
                <li key={id}>
                  <button onClick={() => !isMe && app.go('friend', { friendId: id })} className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-2 py-1.5 text-left hover:bg-glass">
                    <Avatar name={isMe ? me.name : f!.name} color={isMe ? me.color : f!.color} size={44} online={isMe ? undefined : f!.online || undefined} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] text-ink">{isMe ? 'You' : f!.name}</span>
                      <span className="block truncate text-xs text-muted">{isMe ? me.bio : f!.listening && f!.online ? `Listening to ${songById(f!.listening).title}` : `@${f!.username}`}</span>
                    </span>
                    {isAdmin && <span className="rounded-full bg-violet/20 px-2 py-0.5 text-[11px] font-semibold text-accent">Admin</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {tab === 'Playlist' && (
          <div>
            <button onClick={() => app.go('playlist', { playlistId: pl.id })} className="mb-2 flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left hover:bg-glass">
              <Cover palette={pl.palette} shape={pl.shape} className="h-14 w-14" rounded="rounded-xl" />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-ink">{pl.title}</span>
                <span className="block text-xs text-muted">Shared playlist · everyone adds two a day</span>
              </span>
              <ChevronRight size={18} className="text-faint" />
            </button>
            {pl.songIds.slice(0, 6).map((sid, i) => (
              <SongRow key={sid} song={songById(sid)} contextIds={pl.songIds} contextName={pl.title} addedBy={members[(i % (members.length - 1)) + 1]} />
            ))}
          </div>
        )}
        {tab === 'Media' && (
          <div className="grid grid-cols-3 gap-1.5 px-2">
            {albums.slice(0, 9).map((a) => (
              <Cover key={a.id} palette={a.palette} shape={a.shape} className="aspect-square w-full" rounded="rounded-xl" />
            ))}
            <button onClick={() => app.go('chatMedia', { panel: 'Media' })} className="col-span-3 mt-2 h-11 rounded-full bg-raised text-sm font-semibold text-ink">
              See all media, songs, links and docs
            </button>
          </div>
        )}
      </div>

      {/* Permissions */}
      <section className="mx-5 mt-8">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
          <Shield size={18} className="text-accent" /> Group permissions
        </h2>
        <p className="text-[13px] text-muted">{admin ? 'Only admins can change these.' : 'Set by admins. Ask Leo to change them.'}</p>
        <div className="mt-2 divide-y divide-line">
          {[
            { k: 'send' as const, label: 'Send messages', hint: 'Off means admins only' },
            { k: 'add' as const, label: 'Add songs to the shared playlist', hint: 'Two a day per member' },
            { k: 'skip' as const, label: 'Skip tracks in sessions', hint: 'Off means vote to skip' },
            { k: 'start' as const, label: 'Start sessions', hint: 'Sync Room, Pass the Aux and more' },
          ].map((r) => (
            <div key={r.k} className="flex min-h-[60px] items-center gap-3 py-2">
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] text-ink">{r.label}</span>
                <span className="block text-xs text-faint">{r.hint}</span>
              </span>
              <span className={admin ? '' : 'pointer-events-none opacity-50'}>
                <Toggle on={perm[r.k]} onChange={(v) => setPerm({ ...perm, [r.k]: v })} label={r.label} />
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-3 mt-6">
        <button onClick={() => (app.notify('You left Road Trip Crew'), app.go('chats'))} className="flex h-12 w-full items-center gap-3 rounded-2xl px-2 text-[15px] text-danger hover:bg-glass">
          <LogOut size={19} /> Exit group
        </button>
        <button onClick={() => app.notify('Reported. Thanks for keeping VoxBuds kind.')} className="flex h-12 w-full items-center gap-3 rounded-2xl px-2 text-[15px] text-danger hover:bg-glass">
          <Flag size={19} /> Report group
        </button>
      </section>
    </div>
  )
}

export const args = {
  chatId: 'c2',
  tab: 'Members',
  role: 'admin',
}

export const argTypes = {
  chatId: { control: 'select', options: ['c2', 'c8'] },
  tab: { control: 'radio', options: ['Members', 'Playlist', 'Media'] },
  role: { control: 'radio', options: ['admin', 'member'] },
}
