import { RefObject, useEffect, useRef } from 'react'

import { useApp } from '../store'
import { CalmLevel, DUR, DurToken, SPRINGS, SpringToken, VM_EASE, beatAt, moodTempo, pulse, safeBeatDivisor, songEnergy } from './tokens'

/**
 * The one hook every Vox Motion effect reads.
 * full: everything · gentle: no beat pulses, parallax or trails; functional transitions stay · still: simple fades only.
 */
export function useVox() {
  const app = useApp()
  const level: CalmLevel = app.motionLevel
  const tempo = moodTempo(app.mood)
  return {
    level,
    full: level === 'full',
    gentle: level === 'gentle',
    still: level === 'still',
    /** BeatClock-driven decoration is allowed (pulses, drift, lean, Feel rings). */
    beatOn: level === 'full' && app.playing,
    parallax: level === 'full',
    trails: level === 'full',
    tempo,
    dur: (t: DurToken) => (level === 'still' ? Math.min(DUR[t], 0.2) : DUR[t] * tempo),
    spring: (s: SpringToken) => (level === 'still' ? { duration: 0.2, ease: VM_EASE } : SPRINGS[s]),
    haptic: app.haptic,
  }
}

/**
 * BeatClock: writes --beat (0..1 kick pulse), --bass (half-time swell) and --energy onto `ref` every frame,
 * from the playing song's BPM. Readers use them in CSS, capped at 2% scale and 6% glow.
 */
export function useBeatClock(ref: RefObject<HTMLElement>) {
  const app = useApp()
  const on = app.motionLevel === 'full' && app.playing
  const bpm = app.current.bpm
  const energy = Math.min(1, songEnergy(app.current) * 0.7 + app.mood.x * 0.3)
  const live = useRef({ bpm, energy, scrubbing: app.scrubbing })
  live.current = { bpm, energy, scrubbing: app.scrubbing }

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--energy', energy.toFixed(3))
  }, [ref, energy])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!on) {
      el.style.setProperty('--beat', '0')
      el.style.setProperty('--bass', '0')
      return
    }
    let raf = 0
    let last = -1
    const loop = (now: number) => {
      // ~60fps budget: skip a write when the value would not visibly change.
      const { bpm: b, energy: e, scrubbing } = live.current
      const eff = scrubbing ? b / 2 : b // scrubbing slows the room down
      const div = safeBeatDivisor(eff)
      const { count, phase } = beatAt(eff, now)
      const ph = ((count % div) + phase) / div
      const beat = pulse(ph) * (0.45 + e * 0.55)
      const bass = pulse(beatAt(eff / 2, now).phase) * (0.35 + e * 0.65)
      const key = Math.round(beat * 100)
      if (key !== last) {
        el.style.setProperty('--beat', beat.toFixed(3))
        el.style.setProperty('--bass', bass.toFixed(3))
        last = key
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [ref, on])
}

/** Calls `onBeat(count)` on every beat of `bpm` (rate-limited to ≤2.5 Hz). Pass bpm 0 to stop. */
export function useBeatTicks(bpm: number, onBeat: (count: number) => void) {
  const cb = useRef(onBeat)
  cb.current = onBeat
  useEffect(() => {
    if (!bpm) return
    const div = safeBeatDivisor(bpm)
    let raf = 0
    let last = -1
    const loop = (now: number) => {
      const { count } = beatAt(bpm, now)
      const c = Math.floor(count / div)
      if (c !== last) {
        if (last !== -1) cb.current(c)
        last = c
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [bpm])
}
