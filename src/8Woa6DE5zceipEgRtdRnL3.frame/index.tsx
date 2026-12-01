import React, { useState } from 'react'
import { ChevronRight, Moon, Sun } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { useApp } from '../shared/store'
import { Avatar } from '../shared/components/Art'
import { Toggle, TopBar } from '../shared/components/Ui'
import { me } from '../shared/data'
import { CalmSwitch } from '../shared/motion/CalmSwitch'
import { useVox } from '../shared/motion/useVox'

type Props = Partial<typeof args>

export default function Settings(props: Props) {
  const p = { ...args, ...props }
  return (
    <Shell tab="home">
      <SettingsView {...p} />
    </Shell>
  )
}

function SettingsView({ streamQuality }: typeof args) {
  const app = useApp()
  const [quality, setQuality] = useState({ wifi: streamQuality, cell: 'High', download: 'Lossless' })
  const [crossfade, setCrossfade] = useState(6)
  const [on, setOn] = useState<Record<string, boolean>>({
    gapless: true,
    normalize: true,
    autoplay: true,
    activity: true,
    privateSession: false,
    dataSaver: false,
    wifiOnly: true,
    canvas: true,
  })
  const flip = (k: string) => (v: boolean) => setOn((o) => ({ ...o, [k]: v }))

  return (
    <div className="mx-auto w-full max-w-2xl pb-10">
      <TopBar title="Settings" />
      <div className="px-5 lg:px-8">
        <button onClick={() => app.go('profile')} className="mt-3 flex w-full items-center gap-3 rounded-[22px] bg-raised p-3 text-left">
          <Avatar name={me.name} color={me.color} size={48} />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{me.name}</span>
            <span className="block text-sm text-muted">View profile</span>
          </span>
          <ChevronRight size={18} className="text-faint" />
        </button>

        <Group title="Motion">
          <div className="py-3">
            <CalmSwitch />
            <MotionPreview />
          </div>
          <Row label="Haptics" hint="Taps on sends, reactions and kick drums in Feel Mode">
            <Toggle on={app.haptics} onChange={(v) => (app.setHaptics(v), v && navigator.vibrate?.(12))} label="Haptics" />
          </Row>
          <Row label="Low Power Mode" hint="Drops motion to Gentle while it’s on">
            <Toggle on={app.lowPower} onChange={app.setLowPower} label="Low Power Mode" />
          </Row>
          <Row label="Focus Flow" hint="Quiets the interface to Gentle while you work">
            <Toggle on={app.focusFlow} onChange={app.setFocusFlow} label="Focus Flow" />
          </Row>
        </Group>

        <Group title="Appearance">
          <Row label="Theme" hint={app.theme === 'dark' ? 'Dark' : 'Light'}>
            <div className="flex rounded-full bg-raised p-0.5">
              {(['dark', 'light'] as const).map((t) => (
                <button key={t} aria-label={`${t} theme`} onClick={() => app.theme !== t && app.toggleTheme()} className={`flex h-8 w-10 items-center justify-center rounded-full ${app.theme === t ? 'bg-surface text-ink shadow' : 'text-muted'}`}>
                  {t === 'dark' ? <Moon size={15} /> : <Sun size={15} />}
                </button>
              ))}
            </div>
          </Row>
          <Row label="Animated backgrounds" hint="Colour mesh from album art">
            <Toggle on={on.canvas} onChange={flip('canvas')} label="Animated backgrounds" />
          </Row>
        </Group>

        <Group title="Audio quality">
          {(
            [
              ['wifi', 'Streaming on Wi-Fi'],
              ['cell', 'Streaming on mobile data'],
              ['download', 'Downloads'],
            ] as const
          ).map(([k, label]) => (
            <Row key={k} label={label}>
              <label className="relative flex h-9 items-center gap-1 rounded-full bg-raised px-3 text-sm font-medium">
                {quality[k]}
                <ChevronRight size={14} className="rotate-90 text-faint" />
                <select value={quality[k]} onChange={(e) => setQuality((q) => ({ ...q, [k]: e.target.value }))} aria-label={label} className="absolute inset-0 cursor-pointer opacity-0">
                  <option>Normal</option>
                  <option>High</option>
                  <option>Lossless</option>
                </select>
              </label>
            </Row>
          ))}
          <Row label="Data saver" hint="Normal quality on mobile data">
            <Toggle on={on.dataSaver} onChange={flip('dataSaver')} label="Data saver" />
          </Row>
        </Group>

        <Group title="Playback">
          <div className="py-3">
            <div className="flex items-center justify-between">
              <span className="text-[15px]">Crossfade</span>
              <span className="text-sm tabular-nums text-muted">{crossfade ? `${crossfade}s` : 'Off'}</span>
            </div>
            <input type="range" min={0} max={12} value={crossfade} onChange={(e) => setCrossfade(Number(e.target.value))} aria-label="Crossfade seconds" className="vb-range mt-3 w-full" />
          </div>
          <Row label="Gapless playback">
            <Toggle on={on.gapless} onChange={flip('gapless')} label="Gapless playback" />
          </Row>
          <Row label="Normalise volume">
            <Toggle on={on.normalize} onChange={flip('normalize')} label="Normalise volume" />
          </Row>
          <Row label="Autoplay similar songs" hint="When your queue ends">
            <Toggle on={on.autoplay} onChange={flip('autoplay')} label="Autoplay" />
          </Row>
        </Group>

        <Group title="Social">
          <Row label="Share listening activity" hint="Buds see what you play live">
            <Toggle on={on.activity} onChange={flip('activity')} label="Share activity" />
          </Row>
          <Row label="Private session" hint="Hide activity for 6 hours">
            <Toggle on={on.privateSession} onChange={flip('privateSession')} label="Private session" />
          </Row>
        </Group>

        <Group title="Storage">
          <Row label="Download on Wi-Fi only">
            <Toggle on={on.wifiOnly} onChange={flip('wifiOnly')} label="Wi-Fi only" />
          </Row>
          <button onClick={() => app.go('downloads')} className="flex min-h-[52px] w-full items-center justify-between py-3 text-left">
            <span className="text-[15px]">Manage downloads</span>
            <span className="flex items-center gap-1 text-sm text-muted">
              4.2 GB <ChevronRight size={16} />
            </span>
          </button>
        </Group>

        <Group title="Developer">
          <button onClick={() => app.go('vmDemo')} className="flex min-h-[52px] w-full items-center justify-between py-3 text-left">
            <span className="text-[15px]">Vox Motion demo</span>
            <ChevronRight size={16} className="text-muted" />
          </button>
          <button onClick={() => app.go('states')} className="flex min-h-[52px] w-full items-center justify-between py-3 text-left">
            <span className="text-[15px]">System states</span>
            <ChevronRight size={16} className="text-muted" />
          </button>
        </Group>

        <button onClick={() => app.go('onboarding')} className="mt-8 h-12 w-full rounded-full border border-line text-sm font-semibold text-danger">
          Log out
        </button>
        <p className="mt-4 text-center text-xs text-faint">VoxBuds 3.4.0 · No ads, ever.</p>
      </div>
    </div>
  )
}

/** What the running level actually does, shown on a little orb that reads the BeatClock. */
function MotionPreview() {
  const app = useApp()
  const v = useVox()
  const text = v.still
    ? 'Still: every change is a fade. The orb sits quietly.'
    : v.gentle
      ? 'Gentle: the orb holds steady; screens still slide to show where you went.'
      : app.playing
        ? `Full: the orb breathes with ${app.current.title} at ${app.current.bpm} BPM.`
        : 'Full: press play and the orb starts breathing with the beat.'
  return (
    <div className="mt-3 flex items-center gap-3 rounded-2xl bg-raised px-3 py-3">
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center" aria-hidden>
        <span className="vm-beat vm-beat-glow absolute inset-0 rounded-full" style={{ background: 'var(--vm-mood-color)' }} />
        <span className="relative h-3 w-3 rounded-full bg-white/90" />
      </span>
      <p className="min-w-0 text-[13px] leading-snug text-muted" aria-live="polite">
        {text}
      </p>
    </div>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-sm font-semibold text-muted">{title}</h2>
      <div className="mt-1 divide-y divide-line">{children}</div>
    </section>
  )
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[56px] items-center gap-4 py-3">
      <span className="min-w-0 flex-1">
        <span className="block text-[15px]">{label}</span>
        {hint && <span className="block text-xs text-faint">{hint}</span>}
      </span>
      {children}
    </div>
  )
}

export const args = {
  streamQuality: 'Lossless',
}

export const argTypes = {
  streamQuality: { control: 'radio', options: ['Normal', 'High', 'Lossless'] },
}
