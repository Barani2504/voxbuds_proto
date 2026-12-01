import React, { useState } from 'react'
import { Music2, ListMusic, Radio, Image as ImageIcon, Camera, BarChart3, CalendarDays, Contact, MapPin, FileText, ChevronLeft, Plus } from 'lucide-react'

import { useApp } from '../../shared/store'
import { Cover, SongArt } from '../../shared/components/Art'
import { Sheet } from '../../shared/components/Sheet'
import { Message } from '../../shared/chatData'
import { artistById, playlists, songs, songById, fmt } from '../../shared/data'

type View = 'grid' | 'song' | 'playlist' | 'poll'

/** The + sheet. Music comes first: it's what this app's chats are for. */
export function AttachSheet({ open, onClose, onSend }: { open: boolean; onClose: () => void; onSend: (m: Partial<Message>) => void }) {
  const app = useApp()
  const [view, setView] = useState<View>('grid')
  const [q, setQ] = useState('Next song?')
  const [opts, setOpts] = useState(['Sol de Noche', 'Escape Velocity'])
  const close = () => {
    onClose()
    setTimeout(() => setView('grid'), 250)
  }
  const send = (m: Partial<Message>) => {
    onSend(m)
    setTimeout(() => setView('grid'), 250)
  }
  const at = Math.round(app.progress * app.current.duration)

  const music = [
    { icon: Music2, label: 'Song', run: () => setView('song') },
    { icon: ListMusic, label: 'Playlist', run: () => setView('playlist') },
    { icon: Radio, label: 'Current track', hint: `${app.current.title} · ${fmt(at)}`, run: () => send({ type: 'track', songId: app.current.id, at, text: `listen from ${fmt(at)}` }) },
  ]
  const other = [
    { icon: ImageIcon, label: 'Photo', run: () => send({ type: 'photo', palette: ['#F472B6', '#FBBF24', '#7C3AED'] }) },
    { icon: Camera, label: 'Camera', run: () => send({ type: 'photo', palette: ['#22D3EE', '#A78BFA', '#083344'] }) },
    { icon: BarChart3, label: 'Poll', run: () => setView('poll') },
    { icon: CalendarDays, label: 'Event', run: () => send({ type: 'event', event: { title: 'Listening party', when: 'Fri 18 Jul · 9:00 PM', where: 'Sync Room · online', going: ['me'], maybe: [] } }) },
    { icon: Contact, label: 'Contact', run: () => send({ type: 'text', text: 'Contact: Priya Nair · @priyaplays' }) },
    { icon: MapPin, label: 'Location', run: () => send({ type: 'text', text: 'Location: Rough Trade East, Brick Lane' }) },
    { icon: FileText, label: 'Document', run: () => send({ type: 'text', text: 'Document: road-trip-rota.pdf · 84 KB' }) },
  ]

  return (
    <Sheet open={open} onClose={close} title={view === 'grid' ? 'Share' : view === 'song' ? 'Send a song' : view === 'playlist' ? 'Send a playlist' : 'Create poll'}>
      {view !== 'grid' && (
        <button onClick={() => setView('grid')} className="-mt-1 mb-1 ml-3 flex h-9 items-center gap-1 px-2 text-sm text-muted">
          <ChevronLeft size={16} /> Back
        </button>
      )}

      {view === 'grid' && (
        <div className="px-5">
          <div className="flex flex-col gap-2">
            {music.map((a) => (
              <button key={a.label} onClick={a.run} className="flex h-14 items-center gap-3 rounded-2xl bg-raised px-3 text-left">
                <span className="flex h-9 w-9 items-center justify-center rounded-full vb-grad text-white">
                  <a.icon size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold text-ink">{a.label}</span>
                  {a.hint && <span className="block truncate text-xs text-muted">{a.hint}</span>}
                </span>
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-4 gap-y-4">
            {other.map((a) => (
              <button key={a.label} onClick={a.run} className="flex flex-col items-center gap-1.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-raised text-ink">
                  <a.icon size={20} />
                </span>
                <span className="text-xs text-muted">{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {view === 'song' && (
        <div className="px-3">
          {songs.slice(0, 10).map((s) => (
            <button key={s.id} onClick={() => send({ type: 'song', songId: s.id })} className="flex h-14 w-full items-center gap-3 rounded-2xl px-2 text-left hover:bg-glass">
              <SongArt song={s} className="h-10 w-10" rounded="rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] text-ink">{s.title}</span>
                <span className="block truncate text-xs text-muted">{artistById(s.artistId).name}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {view === 'playlist' && (
        <div className="px-3">
          {playlists.map((p) => (
            <button key={p.id} onClick={() => send({ type: 'playlist', playlistId: p.id })} className="flex h-14 w-full items-center gap-3 rounded-2xl px-2 text-left hover:bg-glass">
              <Cover palette={p.palette} shape={p.shape} className="h-10 w-10" rounded="rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] text-ink">{p.title}</span>
                <span className="block truncate text-xs text-muted">{p.songIds.length} songs</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {view === 'poll' && (
        <div className="px-5">
          <label className="text-xs font-semibold text-faint">Question</label>
          <input value={q} onChange={(e) => setQ(e.target.value)} className="mt-1 h-11 w-full rounded-xl bg-raised px-3 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-violet/60" />
          <label className="mt-4 block text-xs font-semibold text-faint">Options</label>
          {opts.map((o, i) => (
            <input key={i} value={o} onChange={(e) => setOpts(opts.map((x, j) => (j === i ? e.target.value : x)))} className="mt-1.5 h-11 w-full rounded-xl bg-raised px-3 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-violet/60" />
          ))}
          <button onClick={() => setOpts([...opts, songById('s24').title])} className="mt-2 flex h-10 items-center gap-1.5 text-sm font-medium text-accent">
            <Plus size={16} /> Add a song option
          </button>
          <button onClick={() => send({ type: 'poll', poll: { q, options: opts.map((label) => ({ label, votes: [] })) } })} className="mt-3 h-12 w-full rounded-full vb-grad text-[15px] font-semibold text-white">
            Send poll
          </button>
        </div>
      )}
    </Sheet>
  )
}
