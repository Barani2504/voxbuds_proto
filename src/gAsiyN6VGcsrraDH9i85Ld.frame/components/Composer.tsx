import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Smile, Keyboard, Plus, Mic, SendHorizontal, X, Lock, Trash2, ChevronLeft, Pencil, Reply } from 'lucide-react'

import { useApp } from '../../shared/store'
import { Avatar, Cover } from '../../shared/components/Art'
import { EASE, Press } from '../../shared/components/Motion'
import { MiniWave } from '../../shared/components/Chat'
import { Message } from '../../shared/chatData'
import { friendById, Palette } from '../../shared/data'

import { AttachSheet } from './AttachSheet'
import { snippet } from './Bubble'

type Mode = 'idle' | 'emoji' | 'attach' | 'recording' | 'locked'

export function Composer({
  chatId,
  isGroup,
  members,
  reply,
  editing,
  initialMode,
  onCancelReply,
  onSend,
}: {
  chatId: string
  isGroup: boolean
  members: string[]
  reply: Message | null
  editing: Message | null
  initialMode: Mode
  onCancelReply: () => void
  onSend: (m: Partial<Message>) => void
}) {
  const app = useApp()
  const [text, setText] = useState(app.drafts[chatId] ?? '')
  const [mode, setMode] = useState<Mode>(initialMode)
  const [secs, setSecs] = useState(0)
  const [slide, setSlide] = useState({ x: 0, y: 0 })
  const start = useRef({ x: 0, y: 0 })
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => setMode(initialMode), [initialMode])
  useEffect(() => setText(app.drafts[chatId] ?? ''), [chatId]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (editing) setText(editing.text ?? '')
  }, [editing])
  useEffect(() => {
    if (mode !== 'recording' && mode !== 'locked') return setSecs(0)
    const id = setInterval(() => setSecs((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [mode])

  const change = (v: string) => {
    setText(v)
    app.setDraft(chatId, v)
  }
  const sendText = () => {
    if (!text.trim()) return
    onSend({ type: 'text', text: text.trim() })
    change('')
  }
  const sendVoice = () => {
    onSend({ type: 'voice', duration: Math.max(3, secs), played: true, transcript: 'On my way, saving you a seat in the session.' })
    setMode('idle')
  }

  // Hold the mic: slide left to cancel, slide up to lock.
  const onMicDown = (e: React.PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY }
    setSlide({ x: 0, y: 0 })
    setMode('recording')
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
  }
  const onMicMove = (e: React.PointerEvent) => {
    if (mode !== 'recording') return
    const dx = Math.min(0, e.clientX - start.current.x)
    const dy = Math.min(0, e.clientY - start.current.y)
    setSlide({ x: dx, y: dy })
    if (dx < -110) {
      setMode('idle')
      app.notify('Recording cancelled')
    } else if (dy < -70) setMode('locked')
  }
  const onMicUp = () => {
    if (mode === 'recording') sendVoice()
  }

  const mention = isGroup ? text.match(/@(\w*)$/) : null
  const suggestions = mention
    ? [{ id: 'all', name: 'all', color: '#A78BFA', hint: 'Notify everyone' }, ...members.filter((x) => x !== 'me').map((id) => ({ id, name: friendById(id).name, color: friendById(id).color, hint: '@' + friendById(id).username }))].filter((s) =>
        s.name.toLowerCase().startsWith(mention[1].toLowerCase())
      )
    : []

  const recording = mode === 'recording' || mode === 'locked'

  return (
    <div className="relative z-20 shrink-0 border-t border-line pb-2 pt-1.5 backdrop-blur-xl" style={{ background: 'color-mix(in srgb, var(--vb-surface) 92%, transparent)' }}>
      {/* @mention suggestions */}
      <AnimatePresence>
        {suggestions.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.15, ease: EASE }} className="absolute inset-x-3 bottom-full mb-2 max-h-56 overflow-y-auto rounded-2xl border border-line bg-raised py-1 shadow-2xl">
            {suggestions.slice(0, 5).map((s) => (
              <button key={s.id} onClick={() => change(text.replace(/@(\w*)$/, `@${s.name.split(' ')[0]} `))} className="flex h-12 w-full items-center gap-3 px-3 text-left hover:bg-glass">
                <Avatar name={s.name} color={s.color} size={30} />
                <span className="min-w-0 flex-1 truncate text-[14px] text-ink">{s.id === 'all' ? '@all' : s.name}</span>
                <span className="text-xs text-faint">{s.hint}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reply / edit preview */}
      <AnimatePresence initial={false}>
        {(reply || editing) && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18, ease: EASE }} className="overflow-hidden">
            <div className="mx-3 mb-1.5 flex items-center gap-2 rounded-xl border-l-[3px] border-violet bg-raised px-3 py-2">
              {editing ? <Pencil size={15} className="shrink-0 text-accent" /> : <Reply size={15} className="shrink-0 text-accent" />}
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-accent">{editing ? 'Edit message' : reply!.from === 'me' ? 'Replying to yourself' : `Replying to ${friendById(reply!.from).name.split(' ')[0]}`}</p>
                <p className="truncate text-[13px] text-muted">{snippet((editing ?? reply)!)}</p>
              </div>
              <button aria-label="Cancel" onClick={() => (onCancelReply(), editing && change(''))} className="flex h-8 w-8 items-center justify-center rounded-full text-muted">
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto flex max-w-[760px] items-end gap-1.5 px-2">
        {recording ? (
          <div className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-full bg-raised px-3">
            {mode === 'locked' ? (
              <button aria-label="Discard recording" onClick={() => (setMode('idle'), app.notify('Recording discarded'))} className="flex h-9 w-9 items-center justify-center text-danger">
                <Trash2 size={19} />
              </button>
            ) : (
              <motion.span className="h-2.5 w-2.5 shrink-0 rounded-full bg-danger" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
            )}
            <span className="w-10 shrink-0 text-sm tabular-nums text-ink">0:{String(secs).padStart(2, '0')}</span>
            {mode === 'locked' ? (
              <MiniWave seed={secs + 1} progress={1} bars={30} className="min-w-0 flex-1" />
            ) : (
              <span className="flex min-w-0 flex-1 items-center justify-center gap-1 text-sm text-muted" style={{ transform: `translateX(${slide.x * 0.4}px)`, opacity: 1 + slide.x / 140 }}>
                <ChevronLeft size={16} /> Slide to cancel
              </span>
            )}
          </div>
        ) : (
          <div className="flex min-h-12 min-w-0 flex-1 items-center rounded-[24px] bg-raised pl-1 pr-1">
            <button aria-label={mode === 'emoji' ? 'Keyboard' : 'Emoji, stickers and GIFs'} onClick={() => setMode(mode === 'emoji' ? 'idle' : 'emoji')} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:text-ink">
              {mode === 'emoji' ? <Keyboard size={21} /> : <Smile size={21} />}
            </button>
            <input
              ref={input}
              value={text}
              onChange={(e) => change(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendText()}
              onFocus={() => mode === 'emoji' && setMode('idle')}
              placeholder={isGroup ? 'Message · type @ to mention' : 'Message'}
              className="h-10 min-w-0 flex-1 bg-transparent px-1 text-[15px] text-ink placeholder:text-faint focus:outline-none"
            />
            <button aria-label="Attach" onClick={() => setMode('attach')} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:text-ink">
              <Plus size={22} />
            </button>
          </div>
        )}

        {/* Send, or hold-to-record mic */}
        <div className="relative">
          <AnimatePresence>
            {mode === 'recording' && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18, ease: EASE }} className="absolute bottom-full left-1/2 mb-3 flex h-20 w-11 -translate-x-1/2 flex-col items-center justify-start gap-1 rounded-full border border-line bg-raised pt-3 text-muted">
                <Lock size={16} style={{ transform: `translateY(${Math.max(-10, slide.y * 0.15)}px)` }} />
                <ChevronLeft size={14} className="rotate-90" />
              </motion.div>
            )}
          </AnimatePresence>
          {text.trim() || mode === 'locked' ? (
            <Press label="Send" onClick={() => (mode === 'locked' ? sendVoice() : sendText())} className="flex h-12 w-12 items-center justify-center rounded-full vb-grad text-white">
              <SendHorizontal size={20} />
            </Press>
          ) : (
            <motion.button
              aria-label="Hold to record a voice note"
              onPointerDown={onMicDown}
              onPointerMove={onMicMove}
              onPointerUp={onMicUp}
              animate={{ scale: mode === 'recording' ? 1.35 : 1, x: mode === 'recording' ? slide.x * 0.25 : 0 }}
              transition={{ duration: 0.15, ease: EASE }}
              className={`flex h-12 w-12 touch-none items-center justify-center rounded-full ${mode === 'recording' ? 'bg-danger text-white' : 'vb-grad text-white'}`}
            >
              <Mic size={21} />
            </motion.button>
          )}
        </div>
      </div>

      {/* Emoji / sticker / GIF panel */}
      <AnimatePresence initial={false}>
        {mode === 'emoji' && <EmojiPanel onEmoji={(e) => change(text + e)} onSticker={(s) => (onSend({ type: 'sticker', sticker: s }), setMode('idle'))} onGif={(p) => (onSend({ type: 'gif', palette: p }), setMode('idle'))} />}
      </AnimatePresence>

      <AttachSheet open={mode === 'attach'} onClose={() => setMode('idle')} onSend={(m) => (onSend(m), setMode('idle'))} />
    </div>
  )
}

const EMOJI = ['😀', '😂', '🥹', '😭', '😍', '🥰', '😎', '🤯', '🫠', '🙃', '😴', '🤔', '💜', '🩵', '🔥', '✨', '🎧', '🎶', '🎤', '🪩', '🙌', '👏', '🫶', '💀']
const STICKERS = ['🪩', '🎧', '💿', '📼', '🎹', '🎸', '🥁', '🎺']
const GIFS: Palette[] = [
  ['#7C3AED', '#EC4899', '#22D3EE'],
  ['#F472B6', '#FBBF24', '#7C3AED'],
  ['#22D3EE', '#A78BFA', '#083344'],
  ['#FB7185', '#FBBF24', '#431407'],
  ['#93C5FD', '#C4B5FD', '#0C0A24'],
  ['#E879F9', '#38BDF8', '#170F2E'],
]

function EmojiPanel({ onEmoji, onSticker, onGif }: { onEmoji: (e: string) => void; onSticker: (s: string) => void; onGif: (p: Palette) => void }) {
  const [tab, setTab] = useState<'Emoji' | 'Stickers' | 'GIFs'>('Emoji')
  return (
    <motion.div initial={{ height: 0 }} animate={{ height: 248 }} exit={{ height: 0 }} transition={{ duration: 0.22, ease: EASE }} className="overflow-hidden">
      <div className="mx-auto flex h-[248px] max-w-[760px] flex-col px-3 pt-2">
        <div className="flex gap-1 rounded-full bg-raised p-1">
          {(['Emoji', 'Stickers', 'GIFs'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`h-8 flex-1 rounded-full text-[13px] font-semibold transition-colors duration-150 ${tab === t ? 'bg-ink text-bg' : 'text-muted'}`}>
              {t}
            </button>
          ))}
        </div>
        <div className="no-scrollbar mt-2 min-h-0 flex-1 overflow-y-auto">
          {tab === 'Emoji' && (
            <div className="grid grid-cols-8 gap-1">
              {EMOJI.map((e) => (
                <button key={e} onClick={() => onEmoji(e)} className="flex h-10 items-center justify-center rounded-xl text-[24px] hover:bg-glass">
                  {e}
                </button>
              ))}
            </div>
          )}
          {tab === 'Stickers' && (
            <div className="grid grid-cols-4 gap-2">
              {STICKERS.map((s) => (
                <button key={s} onClick={() => onSticker(s)} className="flex aspect-square items-center justify-center rounded-2xl bg-raised text-[40px]">
                  {s}
                </button>
              ))}
            </div>
          )}
          {tab === 'GIFs' && (
            <div className="grid grid-cols-3 gap-2">
              {GIFS.map((p, i) => (
                <button key={i} onClick={() => onGif(p)}>
                  <Cover palette={p} shape={i} className="aspect-square w-full" rounded="rounded-xl">
                    <span className="absolute left-1.5 top-1.5 rounded bg-black/50 px-1 text-[9px] font-bold text-white">GIF</span>
                  </Cover>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
