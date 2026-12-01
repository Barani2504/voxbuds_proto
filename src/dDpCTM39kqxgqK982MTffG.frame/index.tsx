import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Mail, Phone, ArrowRight, Check, ChevronLeft } from 'lucide-react'

import { Shell } from '../shared/components/Shell'
import { Logo, ArtistImage, Avatar } from '../shared/components/Art'
import { EASE, Press, Visualizer } from '../shared/components/Motion'
import { artists, friends, genres } from '../shared/data'

type Step = 'splash' | 'intro' | 'signup' | 'genres' | 'artists'
type Props = Partial<typeof args> & { onDone?: () => void }

export default function Onboarding(props: Props) {
  const { step: startStep, slide: startSlide, onDone } = { ...args, ...props }
  const [step, setStep] = useState<Step>(startStep as Step)
  const [slide, setSlide] = useState(startSlide)
  const [mode, setMode] = useState<'email' | 'phone'>('email')
  const [picked, setPicked] = useState<string[]>(['Pop', 'Electronic', 'R&B'])
  const [pickedArtists, setPickedArtists] = useState<string[]>(['a1', 'a6'])
  useEffect(() => setStep(startStep as Step), [startStep])
  useEffect(() => setSlide(startSlide), [startSlide])
  useEffect(() => {
    if (step !== 'splash') return
    const t = setTimeout(() => setStep('intro'), 1800)
    return () => clearTimeout(t)
  }, [step])

  return (
    <Shell bare>
      <div className="relative flex h-full min-h-full flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          {step === 'splash' && (
            <motion.div key="splash" exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="flex flex-1 flex-col items-center justify-center gap-6">
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, ease: EASE }}>
                <Logo size={64} wordmark={false} />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: EASE, delay: 0.15 }}>
                <Logo size={40} wordmark className="[&>svg]:hidden" />
              </motion.div>
              <Visualizer playing count={24} className="mt-2 h-6 w-40 opacity-50" />
            </motion.div>
          )}

          {step === 'intro' && (
            <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-8 pt-10">
              <div className="flex items-center justify-between">
                <Logo size={26} />
                <button onClick={() => setStep('signup')} className="h-11 px-2 text-sm font-medium text-muted hover:text-ink">
                  Skip
                </button>
              </div>
              <div className="relative mt-8 flex flex-1 items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.div key={slide} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25, ease: EASE }} className="w-full">
                    <SlideArt index={slide} />
                  </motion.div>
                </AnimatePresence>
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={slide} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE }} className="mt-8">
                  <h1 className="font-display text-[32px] font-bold leading-[1.1] tracking-tight">{SLIDES[slide].title}</h1>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{SLIDES[slide].body}</p>
                </motion.div>
              </AnimatePresence>
              <div className="mt-8 flex items-center justify-between">
                <div className="flex gap-1.5">
                  {SLIDES.map((_, i) => (
                    <button key={i} aria-label={`Slide ${i + 1}`} onClick={() => setSlide(i)} className="flex h-6 items-center">
                      <span className={`block h-1.5 rounded-full transition-[width,background-color] duration-200 ${i === slide ? 'w-6 vb-grad' : 'w-1.5 bg-line'}`} />
                    </button>
                  ))}
                </div>
                <Press onClick={() => (slide < 2 ? setSlide(slide + 1) : setStep('signup'))} className="flex h-14 items-center gap-2 rounded-full vb-grad px-6 font-semibold text-white glow-violet">
                  {slide < 2 ? 'Next' : 'Get started'} <ArrowRight size={18} />
                </Press>
              </div>
            </motion.div>
          )}

          {step === 'signup' && (
            <motion.div key="signup" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.24, ease: EASE }} className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-8 pt-10">
              <Logo size={30} />
              <h1 className="mt-10 font-display text-[32px] font-bold leading-tight tracking-tight">Create your account</h1>
              <p className="mt-2 text-[15px] text-muted">No ads. No upgrade nags. Just your music and your Buds.</p>

              <div className="mt-8 grid grid-cols-2 rounded-2xl bg-raised p-1">
                {(['email', 'phone'] as const).map((m) => (
                  <button key={m} onClick={() => setMode(m)} className={`relative h-11 rounded-xl text-sm font-semibold capitalize transition-colors duration-150 ${mode === m ? 'text-ink' : 'text-muted'}`}>
                    {mode === m && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-xl bg-surface shadow" transition={{ duration: 0.2, ease: EASE }} />}
                    <span className="relative">{m}</span>
                  </button>
                ))}
              </div>
              <label className="mt-5 block text-sm font-medium text-muted" htmlFor="auth">
                {mode === 'email' ? 'Email' : 'Phone number'}
              </label>
              <div className="glass mt-2 flex h-14 items-center gap-3 rounded-2xl px-4">
                {mode === 'email' ? <Mail size={18} className="text-faint" /> : <Phone size={18} className="text-faint" />}
                <input id="auth" defaultValue={mode === 'email' ? 'ari@vance.studio' : '+44 7700 900 412'} className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none" />
              </div>
              <Press onClick={() => setStep('genres')} className="mt-4 h-14 w-full rounded-full vb-grad font-semibold text-white glow-violet">
                Continue
              </Press>
              <div className="my-6 flex items-center gap-3 text-xs text-faint">
                <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
              </div>
              <Press onClick={() => setStep('genres')} className="glass flex h-14 w-full items-center justify-center gap-3 rounded-full font-semibold text-ink">
                <GoogleMark /> Continue with Google
              </Press>
              <p className="mt-auto pt-8 text-center text-sm text-muted">
                Already have an account?{' '}
                <button onClick={() => onDone?.()} className="font-semibold text-ink underline-offset-4 hover:underline">
                  Log in
                </button>
              </p>
            </motion.div>
          )}

          {(step === 'genres' || step === 'artists') && (
            <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.24, ease: EASE }} className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 pb-6 pt-8">
              <div className="flex items-center gap-2">
                <button aria-label="Back" onClick={() => setStep(step === 'artists' ? 'genres' : 'signup')} className="-ml-3 flex h-11 w-11 items-center justify-center text-muted">
                  <ChevronLeft size={22} />
                </button>
                <div className="flex flex-1 gap-1.5">
                  <span className="h-1 flex-1 rounded-full vb-grad" />
                  <span className={`h-1 flex-1 rounded-full ${step === 'artists' ? 'vb-grad' : 'bg-line'}`} />
                </div>
              </div>
              <h1 className="mt-6 font-display text-[28px] font-bold leading-tight tracking-tight">{step === 'genres' ? 'What do you love?' : 'Pick a few artists'}</h1>
              <p className="mt-2 text-[15px] text-muted">{step === 'genres' ? 'Pick 3 or more. This tunes your first Daily Mixes.' : 'We’ll find more like them, and Buds who share your taste.'}</p>

              <div className="no-scrollbar mt-6 min-h-0 flex-1 overflow-y-auto">
                {step === 'genres' ? (
                  <div className="flex flex-wrap justify-center gap-3 py-2">
                    {genres.map((g, i) => {
                      const on = picked.includes(g.name)
                      const size = [92, 78, 86, 100, 74, 84, 72, 80, 76, 88, 70, 82][i]
                      return (
                        <motion.button
                          key={g.name}
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: on ? 1.06 : 1 }}
                          whileTap={{ scale: 0.92 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 22, delay: Math.min(i, 8) * 0.03 }}
                          onClick={() => setPicked((p) => (on ? p.filter((x) => x !== g.name) : [...p, g.name]))}
                          className="relative flex items-center justify-center rounded-full text-sm font-semibold"
                          style={{
                            width: size,
                            height: size,
                            background: on ? g.color : 'var(--vb-glass)',
                            border: `1px solid ${on ? 'transparent' : 'var(--vb-line)'}`,
                            color: on ? '#fff' : 'var(--vb-ink)',
                          }}
                        >
                          {g.name}
                          {on && (
                            <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0B0B12]">
                              <Check size={12} strokeWidth={3} />
                            </span>
                          )}
                        </motion.button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-x-3 gap-y-5 py-2 sm:grid-cols-4">
                    {artists.map((a, i) => {
                      const on = pickedArtists.includes(a.id)
                      return (
                        <motion.button
                          key={a.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.22, ease: EASE, delay: Math.min(i, 8) * 0.035 }}
                          whileTap={{ scale: 0.94 }}
                          onClick={() => setPickedArtists((p) => (on ? p.filter((x) => x !== a.id) : [...p, a.id]))}
                          className="flex flex-col items-center gap-2"
                        >
                          <span className={`relative rounded-full p-[3px] ${on ? 'vb-grad' : ''}`}>
                            <ArtistImage artistId={a.id} className="h-20 w-20 rounded-full sm:h-24 sm:w-24" />
                            {on && (
                              <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0B0B12] ring-2 ring-bg">
                                <Check size={14} strokeWidth={3} />
                              </span>
                            )}
                          </span>
                          <span className="w-full truncate text-center text-[13px] font-medium text-ink">{a.name}</span>
                        </motion.button>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="pt-4">
                {step === 'artists' && (
                  <p className="mb-3 flex items-center justify-center gap-2 text-xs text-muted">
                    <span className="flex -space-x-2">
                      {friends.slice(0, 3).map((f) => (
                        <Avatar key={f.id} name={f.name} color={f.color} size={20} ring />
                      ))}
                    </span>
                    14 people you may know also love {artists.find((a) => a.id === pickedArtists[0])?.name ?? 'these'}
                  </p>
                )}
                <Press
                  disabled={step === 'genres' ? picked.length < 3 : pickedArtists.length < 1}
                  onClick={() => (step === 'genres' ? setStep('artists') : onDone?.())}
                  className="h-14 w-full rounded-full vb-grad font-semibold text-white"
                >
                  {step === 'genres' ? `Continue · ${picked.length} picked` : 'Start listening'}
                </Press>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Shell>
  )
}

const SLIDES = [
  { title: 'Every song. Zero interruptions.', body: 'Lossless audio, no ads, no banners and no upgrade popups. Ever.' },
  { title: 'Listen together, live.', body: 'See what your Buds are playing and jump into a Vox Room to hear it in sync.' },
  { title: 'Playlists you build with friends.', body: 'Invite with a code, choose who can add or edit, and keep it private or public.' },
]

function SlideArt({ index }: { index: number }) {
  if (index === 0)
    return (
      <div className="relative mx-auto aspect-square w-full max-w-[300px]">
        <ArtistImage artistId="a1" className="absolute inset-0 h-full w-full rounded-[32px]" />
        <div className="glass absolute -bottom-4 left-4 right-4 rounded-[22px] p-3" style={{ background: 'color-mix(in srgb, var(--vb-surface) 75%, transparent)' }}>
          <p className="text-sm font-semibold">Midnight Frequencies</p>
          <p className="text-xs text-muted">Nova Lux · Lossless</p>
          <Visualizer playing count={32} className="mt-2 h-6" />
        </div>
      </div>
    )
  if (index === 1)
    return (
      <div className="relative mx-auto flex aspect-square w-full max-w-[300px] items-center justify-center">
        {friends.slice(0, 6).map((f, i) => {
          const ang = (i / 6) * Math.PI * 2
          return (
            <div key={f.id} className="absolute" style={{ transform: `translate(${Math.cos(ang) * 110}px, ${Math.sin(ang) * 110}px)` }}>
              <Avatar name={f.name} color={f.color} size={56} online={f.online} />
            </div>
          )
        })}
        <ArtistImage artistId="a4" className="h-28 w-28 rounded-full ring-4 ring-violet/50" />
      </div>
    )
  return (
    <div className="mx-auto w-full max-w-[300px] space-y-3">
      {['Road Trip ’25', 'Late Night Drive', 'Gym Mode'].map((t, i) => (
        <div key={t} className="glass flex items-center gap-3 rounded-[22px] p-3" style={{ marginLeft: i * 18 }}>
          <span className="h-12 w-12 rounded-xl vb-grad" style={{ opacity: 1 - i * 0.2 }} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{t}</p>
            <p className="text-xs text-muted">{['Invite-only · 5 Buds', 'Friends only', 'Public'][i]}</p>
          </div>
          <div className="flex -space-x-2">
            {friends.slice(i, i + 3).map((f) => (
              <Avatar key={f.id} name={f.name} color={f.color} size={24} ring />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

export const args = {
  step: 'splash',
  slide: 0,
}

export const argTypes = {
  step: { control: 'select', options: ['splash', 'intro', 'signup', 'genres', 'artists'] },
  slide: { control: 'radio', options: [0, 1, 2] },
}
