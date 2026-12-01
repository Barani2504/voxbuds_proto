import React, { useId } from 'react'

import { Palette, Song, albumById, artistById } from '../data'

/** Procedural album art: layered radial colour fields with a geometric motif per album. */
export function Cover({
  palette,
  shape = 0,
  className = '',
  rounded = 'rounded-2xl',
  label,
  children,
}: {
  palette: Palette
  shape?: number
  className?: string
  rounded?: string
  label?: string
  children?: React.ReactNode
}) {
  const [a, b, c] = palette
  return (
    <div
      className={`relative shrink-0 overflow-hidden ${rounded} ${className}`}
      style={{
        background: `radial-gradient(120% 90% at 12% 8%, ${a} 0%, transparent 58%), radial-gradient(90% 90% at 92% 18%, ${b} 0%, transparent 62%), radial-gradient(110% 80% at 50% 105%, ${c} 0%, transparent 68%), #0d0d16`,
      }}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full opacity-60 mix-blend-overlay" aria-hidden>
        <Motif shape={shape % 5} />
      </svg>
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/10" />
      {label && (
        <span className="absolute bottom-2 left-2.5 right-2.5 truncate font-display text-[13px] font-bold leading-tight text-white drop-shadow">
          {label}
        </span>
      )}
      {children}
    </div>
  )
}

function Motif({ shape }: { shape: number }) {
  const stroke = { stroke: 'white', fill: 'none' }
  if (shape === 0)
    return (
      <g {...stroke} strokeWidth="0.8">
        {[10, 18, 26, 34, 42].map((r) => (
          <circle key={r} cx="70" cy="66" r={r} />
        ))}
      </g>
    )
  if (shape === 1)
    return (
      <g {...stroke} strokeWidth="0.7">
        {Array.from({ length: 14 }, (_, i) => (
          <line key={i} x1={-20 + i * 9} y1="100" x2={30 + i * 9} y2="0" />
        ))}
      </g>
    )
  if (shape === 2) return <circle cx="32" cy="36" r="26" fill="white" opacity="0.55" />
  if (shape === 3)
    return (
      <g>
        <circle cx="50" cy="58" r="22" fill="white" opacity="0.6" />
        {[62, 68, 74, 80].map((y, i) => (
          <rect key={y} x="0" y={y} width="100" height={1.5 + i * 0.6} fill="#000" opacity="0.6" />
        ))}
      </g>
    )
  return (
    <g fill="white">
      {Array.from({ length: 49 }, (_, i) => (
        <circle key={i} cx={14 + (i % 7) * 12} cy={14 + Math.floor(i / 7) * 12} r={0.9 + ((i * 7) % 5) * 0.35} />
      ))}
    </g>
  )
}

export function SongArt({ song, className = '', rounded }: { song: Song; className?: string; rounded?: string }) {
  const al = albumById(song.albumId)
  return <Cover palette={al.palette} shape={al.shape} className={className} rounded={rounded} />
}

export function ArtistImage({ artistId, className = '' }: { artistId: string; className?: string }) {
  const a = artistById(artistId)
  if (a.photo) return <img src={a.photo} alt={a.name} className={`shrink-0 object-cover ${className}`} />
  return (
    <div
      className={`flex shrink-0 items-center justify-center font-display font-bold text-white ${className}`}
      style={{ background: `radial-gradient(circle at 30% 25%, ${a.palette[0]}, transparent 65%), radial-gradient(circle at 80% 80%, ${a.palette[1]}, ${a.palette[2]})` }}
    >
      <span className="text-[38%] opacity-90" style={{ fontSize: 'clamp(14px, 32%, 64px)' }}>
        {a.name
          .split(' ')
          .filter((w) => w !== '&')
          .map((w) => w[0])
          .slice(0, 2)
          .join('')}
      </span>
    </div>
  )
}

export function Avatar({
  name,
  color,
  size = 40,
  online,
  ring,
  className = '',
}: {
  name: string
  color: string
  size?: number
  online?: boolean
  ring?: boolean
  className?: string
}) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
  return (
    <div className={`relative shrink-0 ${className}`} style={{ width: size, height: size }}>
      <div
        className={`flex h-full w-full items-center justify-center rounded-full font-display font-semibold text-[#0B0B12] ${ring ? 'ring-2 ring-bg' : ''}`}
        style={{ background: `linear-gradient(145deg, ${color}, color-mix(in srgb, ${color} 55%, #ffffff))`, fontSize: size * 0.38 }}
      >
        {initials}
      </div>
      {online !== undefined && (
        <span
          className={`absolute bottom-0 right-0 rounded-full ring-2 ring-bg ${online ? 'bg-cyan' : 'bg-faint'}`}
          style={{ width: Math.max(9, size * 0.26), height: Math.max(9, size * 0.26) }}
        />
      )}
    </div>
  )
}

/** Headphones drawn from a sound waveform. */
export function Logo({ size = 32, wordmark = true, className = '' }: { size?: number; wordmark?: boolean; className?: string }) {
  const id = useId().replace(/:/g, '')
  const bars = [6, 11, 16, 11, 7]
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 40 40" aria-label="VoxBuds">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7C3AED" />
            <stop offset="0.55" stopColor="#EC4899" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <path d="M6.5 25 V20 a13.5 13.5 0 0 1 27 0 V25" stroke={`url(#${id})`} strokeWidth="3" fill="none" strokeLinecap="round" />
        {bars.map((h, i) => (
          <rect key={`l${i}`} x={2.2 + i * 2.1} y={28 - h / 2} width="1.4" height={h} rx="0.7" fill={`url(#${id})`} opacity={i === 0 || i === 4 ? 0.55 : 1} transform="translate(-0.5 0)" />
        ))}
        {bars.map((h, i) => (
          <rect key={`r${i}`} x={27.2 + i * 2.1} y={28 - h / 2} width="1.4" height={h} rx="0.7" fill={`url(#${id})`} opacity={i === 0 || i === 4 ? 0.55 : 1} transform="translate(-0.5 0)" />
        ))}
      </svg>
      {wordmark && (
        <span className="font-display font-bold tracking-tight text-ink" style={{ fontSize: size * 0.68 }}>
          Vox<span className="vb-grad-text">Buds</span>
        </span>
      )}
    </div>
  )
}
