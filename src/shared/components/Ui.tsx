import React from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft } from 'lucide-react'

import { useApp } from '../store'
import { EASE } from './Motion'

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${on ? 'vb-grad' : 'bg-line'}`}
    >
      <motion.span className="absolute top-1 h-5 w-5 rounded-full bg-white shadow" animate={{ left: on ? 24 : 4 }} transition={{ duration: 0.18, ease: EASE }} />
    </button>
  )
}

/** Back button + title, for pushed screens. */
export function TopBar({ title, children, onBack }: { title?: string; children?: React.ReactNode; onBack?: () => void }) {
  const app = useApp()
  return (
    <header className="flex items-center gap-2 px-3 pt-3 lg:px-6 lg:pt-6">
      <button aria-label="Back" onClick={onBack ?? app.back} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-glass">
        <ChevronLeft size={24} />
      </button>
      {title && <h1 className="min-w-0 flex-1 truncate font-display text-xl font-bold tracking-tight">{title}</h1>}
      {!title && <div className="flex-1" />}
      {children}
    </header>
  )
}

/** Section heading used across the new tabs: title, one-line subtitle, optional See all. */
export function SectionTitle({ title, sub, action = 'See all', onAction }: { title: string; sub?: string; action?: string | null; onAction?: () => void }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4 px-5 lg:px-8">
      <div className="min-w-0">
        <h2 className="truncate font-display text-xl font-bold tracking-tight text-ink">{title}</h2>
        {sub && <p className="truncate text-[13px] text-muted">{sub}</p>}
      </div>
      {action && (
        <button onClick={onAction} className="shrink-0 whitespace-nowrap py-2 text-sm font-medium text-accent">
          {action}
        </button>
      )}
    </div>
  )
}

/** Scrollable pill tabs with a sliding indicator. */
export function Pills<T extends string>({ items, value, onChange, id }: { items: readonly T[]; value: T; onChange: (v: T) => void; id: string }) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto">
      {items.map((it) => {
        const on = it === value
        return (
          <button key={it} onClick={() => onChange(it)} className={`relative h-9 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors duration-150 ${on ? 'text-white' : 'glass text-ink'}`}>
            {on && <motion.span layoutId={`pill-${id}`} className="absolute inset-0 rounded-full vb-grad" transition={{ duration: 0.22, ease: EASE }} />}
            <span className="relative">{it}</span>
          </button>
        )
      })}
    </div>
  )
}
