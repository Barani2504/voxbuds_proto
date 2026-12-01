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

  const isPicker = step === 'genres' || step === 'artists'

  return (
    <Shell bare>
      <div className={`relative flex w-full flex-1 flex-col ${isPicker ? 'h-full min-h-[420px]' : 'min-h-full'}`}>
        <AnimatePresence mode="wait">
          {step === 'splash' && (
            <motion.div
              key="splash"
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative flex flex-1 flex-col items-center justify-center gap-4 px-6 py-8 text-center sm:gap-6"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 h-[min(65vw,320px)] w-[min(65vw,320px)] -translate-x-1/2 -translate-y-1/2 rounded-full vb-grad opacity-20 blur-3xl"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="relative scale-90 sm:scale-100 md:scale-110"
              >
                <Logo size={64} wordmark={false} />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: EASE, delay: 0.15 }}
                className="relative scale-90 sm:scale-100 md:scale-110"
              >
                <Logo size={40} wordmark className="[&>svg]:hidden" />
              </motion.div>
              <Visualizer playing count={24} className="relative mt-1 h-5 w-[min(160px,46vw)] opacity-50 sm:mt-2 sm:h-6 sm:w-48" />
            </motion.div>
          )}

          {step === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mx-auto flex w-full max-w-md flex-1 flex-col justify-between px-5 pb-6 pt-5 sm:px-6 sm:pb-8 sm:pt-8 lg:max-w-5xl lg:px-10 lg:py-10"
            >
              <div className="flex shrink-0 items-center justify-between">
                <Logo size={26} />
                <button onClick={() => setStep('signup')} className="h-11 px-2 text-sm font-medium text-muted hover:text-ink">
                  Skip
                </button>
              </div>
              <div className="my-auto flex flex-1 flex-col justify-center gap-6 py-4 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-8">
                <div className="relative flex items-center justify-center lg:col-span-6">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={slide}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -24 }}
                      transition={{ duration: 0.25, ease: EASE }}
                      className="w-full"
                    >
                      <SlideArt index={slide} />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="flex flex-col justify-center lg:col-span-6">
                  <AnimatePresence mode="wait">
                    <motion.div key={slide} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE }}>
                      <h1 className="font-display text-[clamp(1.5rem,4.8vw,2.5rem)] font-bold leading-[1.1] tracking-tight">{SLIDES[slide].title}</h1>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted sm:mt-3 sm:text-[15px] lg:text-base">{SLIDES[slide].body}</p>
                    </motion.div>
                  </AnimatePresence>
                  <div className="mt-6 flex items-center justify-between gap-4 sm:mt-8">
                    <div className="flex gap-1.5">
                      {SLIDES.map((_, i) => (
                        <button key={i} aria-label={`Slide ${i + 1}`} onClick={() => setSlide(i)} className="flex h-6 items-center">
                          <span className={`block h-1.5 rounded-full transition-[width,background-color] duration-200 ${i === slide ? 'w-6 vb-grad' : 'w-1.5 bg-line'}`} />
                        </button>
                      ))}
                    </div>
                    <Press
                      onClick={() => (slide < 2 ? setSlide(slide + 1) : setStep('signup'))}
                      className="flex h-12 shrink-0 items-center gap-2 rounded-full vb-grad px-5 text-sm font-semibold text-white glow-violet sm:h-14 sm:px-6 sm:text-base"
                    >
                      {slide < 2 ? 'Next' : 'Get started'} <ArrowRight size={18} />
                    </Press>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'signup' && (
            <motion.div
              key="signup"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: EASE }}
              className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-6 sm:px-6 sm:py-10"
            >
              <div className="my-auto flex w-full flex-col">
                <Logo size={30} />
                <h1 className="mt-6 font-display text-[clamp(1.625rem,5vw,2rem)] font-bold leading-tight tracking-tight sm:mt-8">Create your account</h1>
                <p className="mt-2 text-sm text-muted sm:text-[15px]">No ads. No upgrade nags. Just your music and your Buds.</p>

                <div className="mt-6 grid grid-cols-2 rounded-2xl bg-raised p-1 sm:mt-8">
                  {(['email', 'phone'] as const).map((m) => (
                    <button key={m} onClick={() => setMode(m)} className={`relative h-11 rounded-xl text-sm font-semibold capitalize transition-colors duration-150 ${mode === m ? 'text-ink' : 'text-muted'}`}>
                      {mode === m && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-xl bg-surface shadow" transition={{ duration: 0.2, ease: EASE }} />}
                      <span className="relative">{m}</span>
                    </button>
                  ))}
                </div>
                <label className="mt-4 block text-sm font-medium text-muted sm:mt-5" htmlFor="auth">
                  {mode === 'email' ? 'Email' : 'Phone number'}
                </label>
                <div className="glass mt-2 flex h-12 items-center gap-3 rounded-2xl px-4 sm:h-14">
                  {mode === 'email' ? <Mail size={18} className="shrink-0 text-faint" /> : <Phone size={18} className="shrink-0 text-faint" />}
                  <input id="auth" defaultValue={mode === 'email' ? 'ari@vance.studio' : '+44 7700 900 412'} className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none" />
                </div>
                <Press onClick={() => setStep('genres')} className="mt-4 h-12 w-full rounded-full vb-grad font-semibold text-white glow-violet sm:h-14">
                  Continue
                </Press>
                <div className="my-5 flex items-center gap-3 text-xs text-faint sm:my-6">
                  <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
                </div>
                <Press onClick={() => setStep('genres')} className="glass flex h-12 w-full items-center justify-center gap-3 rounded-full text-sm font-semibold text-ink sm:h-14 sm:text-base">
                  <GoogleMark /> Continue with Google
                </Press>
                <p className="mt-6 pt-2 text-center text-sm text-muted sm:mt-8">
                  Already have an account?{' '}
                  <button onClick={() => onDone?.()} className="font-semibold text-ink underline-offset-4 hover:underline">
                    Log in
                  </button>
                </p>
              </div>
            </motion.div>
          )}

          {isPicker && (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.24, ease: EASE }}
              className="mx-auto flex h-full min-h-0 w-full max-w-3xl flex-1 flex-col px-4 pb-4 pt-4 sm:px-6 sm:pb-6 sm:pt-8"
            >
              <div className="flex shrink-0 items-center gap-2">
                <button aria-label="Back" onClick={() => setStep(step === 'artists' ? 'genres' : 'signup')} className="-ml-3 flex h-11 w-11 items-center justify-center text-muted">
                  <ChevronLeft size={22} />
                </button>
                <div className="flex flex-1 gap-1.5">
                  <span className="h-1 flex-1 rounded-full vb-grad" />
                  <span className={`h-1 flex-1 rounded-full ${step === 'artists' ? 'vb-grad' : 'bg-line'}`} />
                </div>
              </div>
              <h1 className="mt-3 shrink-0 font-display text-[clamp(1.375rem,4.5vw,1.85rem)] font-bold leading-tight tracking-tight sm:mt-6">
                {step === 'genres' ? 'What do you love?' : 'Pick a few artists'}
              </h1>
              <p className="mt-1.5 shrink-0 text-sm text-muted sm:mt-2 sm:text-[15px]">
                {step === 'genres' ? 'Pick 3 or more. This tunes your first Daily Mixes.' : 'We’ll find more like them, and Buds who share your taste.'}
              </p>

              <div className="no-scrollbar mt-4 min-h-0 flex-1 overflow-y-auto sm:mt-6">
                {step === 'genres' ? (
                  <div className="flex flex-wrap justify-center gap-2.5 py-2 sm:gap-3.5">
                    {genres.map((g, i) => {
                      const on = picked.includes(g.name)
                      const size = [92, 78, 86, 100, 74, 84, 72, 80, 76, 88, 70, 82][i]
                      const ratio = size / 84
                      const bubbleSize = `clamp(${Math.round(62 * ratio)}px, ${(18.5 * ratio).toFixed(1)}vw, ${Math.round(size * 1.15)}px)`
                      return (
                        <motion.button
                          key={g.name}
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: on ? 1.05 : 1 }}
                          whileTap={{ scale: 0.92 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 22, delay: Math.min(i, 8) * 0.03 }}
                          onClick={() => setPicked((p) => (on ? p.filter((x) => x !== g.name) : [...p, g.name]))}
                          className="relative flex items-center justify-center rounded-full px-2 text-center text-xs font-semibold leading-tight sm:text-sm"
                          style={{
                            width: bubbleSize,
                            height: bubbleSize,
                            background: on ? g.color : 'var(--vb-glass)',
                            border: `1px solid ${on ? 'transparent' : 'var(--vb-line)'}`,
                            color: on ? '#fff' : 'var(--vb-ink)',
                          }}
                        >
                          {g.name}
                          {on && (
                            <span className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0B0B12] sm:right-1 sm:top-1">
                              <Check size={12} strokeWidth={3} />
                            </span>
                          )}
                        </motion.button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-x-3 gap-y-4 py-2 sm:grid-cols-[repeat(auto-fill,minmax(112px,1fr))] sm:gap-y-5">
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
                            <ArtistImage artistId={a.id} className="h-[72px] w-[72px] rounded-full sm:h-24 sm:w-24" />
                            {on && (
                              <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0B0B12] ring-2 ring-bg sm:h-6 sm:w-6">
                                <Check size={13} strokeWidth={3} />
                              </span>
                            )}
                          </span>
                          <span className="w-full truncate text-center text-xs font-medium text-ink sm:text-[13px]">{a.name}</span>
                        </motion.button>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="shrink-0 pt-3 sm:pt-4">
                {step === 'artists' && (
                  <p className="mb-2.5 flex items-center justify-center gap-2 text-center text-xs text-muted sm:mb-3">
                    <span className="flex shrink-0 -space-x-2">
                      {friends.slice(0, 3).map((f) => (
                        <Avatar key={f.id} name={f.name} color={f.color} size={20} ring />
                      ))}
                    </span>
                    <span className="truncate">14 people you may know also love {artists.find((a) => a.id === pickedArtists[0])?.name ?? 'these'}</span>
                  </p>
                )}
                <Press
                  disabled={step === 'genres' ? picked.length < 3 : pickedArtists.length < 1}
                  onClick={() => (step === 'genres' ? setStep('artists') : onDone?.())}
                  className="h-12 w-full rounded-full vb-grad font-semibold text-white sm:h-14"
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
      <div className="relative mx-auto aspect-square w-full max-w-[min(250px,64vw,30dvh)] pb-3 sm:max-w-[min(290px,65vw,34dvh)] lg:max-w-[340px]">
        <ArtistImage artistId="a1" className="absolute inset-0 h-full w-full rounded-[28px] sm:rounded-[32px]" />
        <div
          className="glass absolute -bottom-2 left-3 right-3 rounded-[20px] p-2.5 sm:-bottom-3 sm:left-4 sm:right-4 sm:rounded-[22px] sm:p-3"
          style={{ background: 'color-mix(in srgb, var(--vb-surface) 75%, transparent)' }}
        >
          <p className="text-xs font-semibold sm:text-sm">Midnight Frequencies</p>
          <p className="text-[11px] text-muted sm:text-xs">Nova Lux · Lossless</p>
          <Visualizer playing count={32} className="mt-1.5 h-5 sm:mt-2 sm:h-6" />
        </div>
      </div>
    )
  if (index === 1)
    return (
      <div className="relative mx-auto flex aspect-square w-full max-w-[min(250px,68vw,32dvh)] items-center justify-center sm:max-w-[min(290px,65vw,36dvh)] lg:max-w-[340px]">
        {friends.slice(0, 6).map((f, i) => {
          const ang = (i / 6) * Math.PI * 2
          const left = 50 + Math.cos(ang) * 37
          const top = 50 + Math.sin(ang) * 37
          return (
            <div
              key={f.id}
              className="absolute scale-[0.78] sm:scale-95 lg:scale-105"
              style={{ left: `${left}%`, top: `${top}%`, transform: 'translate(-50%, -50%)' }}
            >
              <Avatar name={f.name} color={f.color} size={56} online={f.online} />
            </div>
          )
        })}
        <ArtistImage artistId="a4" className="h-[38%] w-[38%] rounded-full ring-4 ring-violet/50" />
      </div>
    )
  return (
    <div className="mx-auto w-full max-w-[min(310px,88vw)] space-y-2.5 sm:space-y-3 lg:max-w-[380px]">
      {['Road Trip ’25', 'Late Night Drive', 'Gym Mode'].map((t, i) => (
        <div key={t} className={`glass flex items-center gap-3 rounded-[20px] p-2.5 sm:rounded-[22px] sm:p-3 ${['ml-0', 'ml-3 sm:ml-5', 'ml-6 sm:ml-10'][i]}`}>
          <span className="h-10 w-10 shrink-0 rounded-xl vb-grad sm:h-12 sm:w-12" style={{ opacity: 1 - i * 0.2 }} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold sm:text-sm">{t}</p>
            <p className="truncate text-[11px] text-muted sm:text-xs">{['Invite-only · 5 Buds', 'Friends only', 'Public'][i]}</p>
          </div>
          <div className="flex shrink-0 -space-x-2">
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
