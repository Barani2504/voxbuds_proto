import type { Song } from '../data'

/**
 * Drop bus: the liquid link between the Vox Orb and whatever it sends to or takes from.
 * A screen that can receive a song (a conversation) registers a sink; the Orb registers its element.
 */
export type DropEnd = HTMLElement | 'orb'
export interface DropRequest {
  from: DropEnd
  to: DropEnd
  color: string
  /** Called the moment the droplet lands; the receiver morphs it into its own shape. */
  onLand?: () => void
}

type Listener = (r: DropRequest) => void
const listeners = new Set<Listener>()

export const orbAnchor: { el: HTMLElement | null } = { el: null }
/** The screen that accepts a song from the Orb right now (null when there isn't one). */
export const songSink: { fn: ((song: Song) => void) | null } = { fn: null }

export function onDrop(l: Listener) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export function launchDrop(r: DropRequest) {
  if (!listeners.size) return r.onLand?.()
  listeners.forEach((l) => l(r))
}

/** Orb reactions to a drop: squeeze when it sends, gulp when it receives. */
type OrbEvent = 'squeeze' | 'gulp'
const orbListeners = new Set<(e: OrbEvent) => void>()
export function onOrb(l: (e: OrbEvent) => void) {
  orbListeners.add(l)
  return () => {
    orbListeners.delete(l)
  }
}
export const emitOrb = (e: OrbEvent) => orbListeners.forEach((l) => l(e))
