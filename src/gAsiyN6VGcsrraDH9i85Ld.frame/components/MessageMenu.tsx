import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Reply, Forward, Star, Copy, Pin, Pencil, Info, Trash2, Plus, AudioWaveform } from 'lucide-react'

import { Message, REACTIONS } from '../../shared/chatData'
import { EASE } from '../../shared/components/Motion'
import { Floating } from '../../shared/components/Sheet'

import { snippet } from './Bubble'

export type MenuAction = 'reply' | 'forward' | 'star' | 'copy' | 'pin' | 'edit' | 'info' | 'deleteMe' | 'deleteAll'

/** Long-press overlay: reaction bar on top, the message, then the action list. */
export function MessageMenu({
  msg,
  onClose,
  onAction,
  onReact,
}: {
  msg: Message | null
  onClose: () => void
  onAction: (a: MenuAction, m: Message) => void
  onReact: (m: Message, emoji: string, echo?: boolean) => void
}) {
  const mine = msg?.from === 'me'
  const isSong = msg?.type === 'song' || msg?.type === 'track'
  const items: { a: MenuAction; label: string; icon: typeof Reply; show?: boolean; danger?: boolean }[] = [
    { a: 'reply', label: 'Reply', icon: Reply },
    { a: 'forward', label: 'Forward', icon: Forward },
    { a: 'star', label: msg?.starred ? 'Unstar' : 'Star', icon: Star },
    { a: 'copy', label: 'Copy', icon: Copy, show: !!msg?.text },
    { a: 'pin', label: msg?.pinned ? 'Unpin' : 'Pin', icon: Pin },
    { a: 'edit', label: 'Edit', icon: Pencil, show: mine && msg?.type === 'text' },
    { a: 'info', label: 'Info', icon: Info, show: mine },
    { a: 'deleteMe', label: 'Delete for me', icon: Trash2, danger: true },
    { a: 'deleteAll', label: 'Delete for everyone', icon: Trash2, show: mine, danger: true },
  ]
  return (
    <Floating>
      <AnimatePresence>
        {msg && (
          <motion.div key="mm" className="absolute inset-0 z-[65] flex flex-col items-center justify-center gap-3 px-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
            <motion.div initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.2, ease: EASE }} className={`relative flex w-full max-w-sm flex-col gap-2.5 ${mine ? 'items-end' : 'items-start'}`}>
              {/* Reaction bar */}
              <div className="flex items-center gap-0.5 rounded-full border border-line bg-raised p-1 shadow-2xl">
                {REACTIONS.map((r, i) => (
                  <motion.button
                    key={r}
                    aria-label={`React ${r}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16, delay: i * 0.03, ease: EASE }}
                    whileTap={{ scale: 1.25 }}
                    onClick={() => onReact(msg, r)}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-[22px] hover:bg-glass"
                  >
                    {r}
                  </motion.button>
                ))}
                <button aria-label="More reactions" className="flex h-10 w-10 items-center justify-center rounded-full bg-glass text-muted">
                  <Plus size={18} />
                </button>
              </div>
              {isSong && (
                <button onClick={() => onReact(msg, '😭', true)} className="flex h-9 items-center gap-2 rounded-full bg-cyan/15 px-3.5 text-[13px] font-semibold text-cyan">
                  <AudioWaveform size={15} /> React as an Echo at 1:14
                </button>
              )}
              <div className={`max-w-[85%] rounded-[18px] px-3.5 py-2 text-[15px] ${mine ? 'bg-violet text-white' : 'bg-raised text-ink'}`}>{snippet(msg) || 'Message'}</div>
              <div className="w-60 overflow-hidden rounded-2xl border border-line bg-raised py-1 shadow-2xl">
                {items
                  .filter((it) => it.show !== false)
                  .map((it) => (
                    <button key={it.a} onClick={() => onAction(it.a, msg)} className={`flex h-11 w-full items-center justify-between px-4 text-left text-[15px] hover:bg-glass ${it.danger ? 'text-danger' : 'text-ink'}`}>
                      {it.label}
                      <it.icon size={17} className={it.danger ? '' : 'text-muted'} />
                    </button>
                  ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Floating>
  )
}
