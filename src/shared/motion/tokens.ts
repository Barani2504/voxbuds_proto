import type { Song } from '../data'
import type { Mood } from '../store'

/**
 * Vox Motion tokens. Every effect in the app picks one of these, scaled by the mood tempo.
 * micro: press feedback, ticks · standard: menus, bubbles · expressive: drops, portals · hero: once-per-flow moments.
 */
export const DUR = { micro: 0.12, standard: 0.24, expressive: 0.42, hero: 0.64 } as const
export type DurToken = keyof typeof DUR

export const SPRINGS = {
  snappy: { type: 'spring', stiffness: 420, damping: 32 },
  soft: { type: 'spring', stiffness: 220, damping: 26 },
  heavy: { type: 'spring', stiffness: 140, damping: 22 },
} as const
export type SpringToken = keyof typeof SPRINGS

/** Strong ease-out for anything entering or leaving. */
export const VM_EASE = [0.23, 1, 0.32, 1] as const
/** For movement across the screen (droplet arcs, portals). */
export const VM_EASE_INOUT = [0.65, 0, 0.35, 1] as const

export type CalmLevel = 'full' | 'gentle' | 'still'
export const CALM_ORDER: CalmLevel[] = ['full', 'gentle', 'still']
/** The stricter of two levels wins. */
export const stricter = (a: CalmLevel, b: CalmLevel): CalmLevel => (CALM_ORDER.indexOf(a) >= CALM_ORDER.indexOf(b) ? a : b)

/* ───────────── BeatClock maths (shared so every reader stays on the same beat) ───────────── */

/** Mock energy per song: tempo drives most of it, the id adds a little character. */
export function songEnergy(song: Song) {
  const base = (song.bpm - 70) / 100
  const wobble = (Number(song.id.slice(1)) % 5) * 0.03
  return Math.min(1, Math.max(0.1, base + wobble))
}

/** Beat position for a BPM on the shared clock: `count` whole beats, `phase` 0..1 within the beat. */
export function beatAt(bpm: number, now = performance.now()) {
  const t = (now / 1000) * (bpm / 60)
  return { count: Math.floor(t), phase: t - Math.floor(t) }
}

/** Pulse shape: an instant attack and a cubic decay, so it reads as a kick, not a sine wobble. */
export const pulse = (phase: number) => Math.pow(1 - phase, 3)

/** Never pulse faster than 2.5 Hz (well under the 3 Hz flash limit): fast songs pulse every other beat. */
export function safeBeatDivisor(bpm: number) {
  return bpm / 60 > 2.5 ? 2 : 1
}

/* ───────────── Mood-Morph: the Mood Compass expressed as interface variables ───────────── */

export function moodVars(m: Mood) {
  const energy = m.x // 0 calm → 1 energetic
  // Hue: violet when dark and calm, magenta when energetic, pulled toward cyan as it brightens.
  const warm = 295 + energy * 60 // 295 violet → 355 magenta
  const hue = warm + (205 - warm) * (m.y * 0.75) // → cyan (205) when bright
  return {
    '--vm-r': (1.3 - energy * 0.62).toFixed(3), // 1.3 soft → 0.68 crisp
    '--vm-hue': hue.toFixed(1),
    '--vm-glow': (16 + energy * 30).toFixed(1), // glow radius in px
    '--vm-tempo': (1.2 - energy * 0.4).toFixed(3), // calm moves slower, energetic snappier
  } as Record<string, string>
}

/** Duration multiplier from the mood: calm stretches motion, energy tightens it. */
export const moodTempo = (m: Mood) => 1.2 - m.x * 0.4
