import React, { useId } from 'react'
import { motion } from 'framer-motion'

import { useApp } from '../store'
import { CALM_ORDER, CalmLevel } from './tokens'
import { useVox } from './useVox'

/**
 * Calm Switch: the one control for how much the app moves.
 * Lives in Settings and in the Orb's long-press panel. Shows why it is being held stricter, when it is.
 */
export function CalmSwitch({ compact }: { compact?: boolean }) {
  const app = useApp()
  const v = useVox()
  const id = useId()
  return (
    <div>
      <div role="radiogroup" aria-label="Calm Switch" className="grid grid-cols-3 gap-1 rounded-full bg-raised p-1">
        {CALM_ORDER.map((l) => {
          const on = app.calm === l
          return (
            <button
              key={l}
              role="radio"
              aria-checked={on}
              onClick={() => {
                app.setCalm(l)
                app.haptic(8)
              }}
              className="relative flex h-9 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold"
            >
              {on && <motion.span layoutId={`calm-${id}`} className="absolute inset-0 rounded-full bg-ink" transition={v.spring('snappy')} />}
              <LevelGlyph level={l} on={on} />
              <span className={`relative transition-colors duration-150 ${on ? 'text-bg' : 'text-muted'}`}>{LABEL[l]}</span>
            </button>
          )
        })}
      </div>
      {!compact && <p className="mt-2 text-[13px] leading-snug text-muted">{HINT[app.calm]}</p>}
      {app.motionReason && app.motionLevel !== app.calm && (
        <p className="mt-1.5 text-[12px] leading-snug text-warn">
          Running at {LABEL[app.motionLevel]}: {REASON[app.motionReason]}
        </p>
      )}
    </div>
  )
}

/** A tiny picture of each level: three bars that bounce, sway or sit still. */
function LevelGlyph({ level, on }: { level: CalmLevel; on: boolean }) {
  const heights = level === 'full' ? [5, 11, 8] : level === 'gentle' ? [6, 8, 7] : [6, 6, 6]
  return (
    <span className="relative flex h-3 items-end gap-[2px]" aria-hidden>
      {heights.map((h, i) => (
        <span key={i} className={`w-[2.5px] rounded-full ${on ? 'bg-bg' : 'bg-muted'}`} style={{ height: h }} />
      ))}
    </span>
  )
}

const LABEL: Record<CalmLevel, string> = { full: 'Full', gentle: 'Gentle', still: 'Still' }
const HINT: Record<CalmLevel, string> = {
  full: 'Everything moves with the music: beat pulses, drift, trails and liquid sends.',
  gentle: 'No beat pulses, parallax or trails. Transitions that explain what happened stay.',
  still: 'Every change is a simple fade. Nothing moves across the screen.',
}
const REASON = {
  os: 'your device asks apps to reduce motion.',
  lowPower: 'Low Power Mode is on.',
  focus: 'Focus Flow is on.',
}
