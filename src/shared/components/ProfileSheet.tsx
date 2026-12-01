import React from 'react'
import { ChevronRight, Sprout, BookOpen, Lock, Settings, Download, Moon, Sun, QrCode } from 'lucide-react'

import { useApp } from '../store'
import { me } from '../data'
import { Avatar } from './Art'
import { Sheet } from './Sheet'

/** The avatar sheet, opened from the top-right avatar on Home and Chats. */
export function ProfileSheet() {
  const app = useApp()
  const close = () => app.setProfileOpen(false)
  const go = (...a: Parameters<typeof app.go>) => {
    close()
    app.go(...a)
  }
  const rows = [
    { icon: Lock, label: 'Privacy', hint: 'Last seen, read receipts, chat lock', run: () => go('settings', { panel: 'privacy' }) },
    { icon: Download, label: 'Downloads', hint: '86 songs · 1.4 GB', run: () => go('downloads') },
    { icon: Settings, label: 'Settings', hint: 'Audio, notifications, storage', run: () => go('settings') },
  ]
  return (
    <Sheet open={app.profileOpen} onClose={close}>
      <button onClick={() => go('profile')} className="flex w-full items-center gap-4 px-5 pb-4 pt-3 text-left">
        <Avatar name={me.name} color={me.color} size={60} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-xl font-bold text-ink">{me.name}</span>
          <span className="block truncate text-sm text-muted">@{me.username} · View profile</span>
        </span>
        <span
          role="button"
          aria-label="My Sound Sigil"
          onClick={(e) => {
            e.stopPropagation()
            go('addFriend')
          }}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-raised text-ink"
        >
          <QrCode size={20} />
        </span>
      </button>

      {/* The two personal spaces get real weight; the rest are plain rows. */}
      <div className="grid grid-cols-2 gap-2.5 px-5">
        <button onClick={() => go('profile', { panel: 'garden' })} className="rounded-[22px] bg-raised p-4 text-left">
          <Sprout size={22} className="text-cyan" />
          <p className="mt-6 font-display text-base font-bold text-ink">Taste Garden</p>
          <p className="text-xs text-muted">3 new sprouts this week</p>
        </button>
        <button onClick={() => go('profile', { panel: 'journal' })} className="rounded-[22px] bg-raised p-4 text-left">
          <BookOpen size={22} className="text-magenta" />
          <p className="mt-6 font-display text-base font-bold text-ink">Vox Journal</p>
          <p className="text-xs text-muted">Today: 2 entries</p>
        </button>
      </div>

      <div className="mt-3 px-3">
        {rows.map((r) => (
          <button key={r.label} onClick={r.run} className="flex min-h-[60px] w-full items-center gap-4 rounded-2xl px-2 text-left transition-colors duration-150 hover:bg-glass">
            <r.icon size={20} className="shrink-0 text-muted" />
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] text-ink">{r.label}</span>
              <span className="block truncate text-xs text-faint">{r.hint}</span>
            </span>
            <ChevronRight size={16} className="text-faint" />
          </button>
        ))}
        <button onClick={app.toggleTheme} className="flex min-h-[60px] w-full items-center gap-4 rounded-2xl px-2 text-left transition-colors duration-150 hover:bg-glass">
          {app.theme === 'dark' ? <Sun size={20} className="text-muted" /> : <Moon size={20} className="text-muted" />}
          <span className="flex-1 text-[15px] text-ink">{app.theme === 'dark' ? 'Light appearance' : 'Dark appearance'}</span>
        </button>
      </div>
    </Sheet>
  )
}
