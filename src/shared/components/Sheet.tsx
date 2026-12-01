import React, { createContext, useContext } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

import { EASE } from './Motion'

/** The shell's overlay layer. Sheets and floating buttons portal here so they never scroll with a screen. */
export const OverlayHost = createContext<HTMLElement | null>(null)

/** Render children in the shell's overlay layer, pinned to the frame rather than the scrolling page. */
export function Floating({ children }: { children: React.ReactNode }) {
  const host = useContext(OverlayHost)
  return host ? createPortal(children, host) : <>{children}</>
}

/** Bottom sheet on phones, centred dialog from sm up. */
export function Sheet(props: { open: boolean; onClose: () => void; title?: string; children: React.ReactNode; className?: string }) {
  return (
    <Floating>
      <SheetInner {...props} />
    </Floating>
  )
}

function SheetInner({
  open,
  onClose,
  title,
  children,
  className = '',
}: {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-label={title}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.26, ease: EASE }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => info.offset.y > 80 && onClose()}
            className={`relative max-h-[88%] w-full overflow-y-auto rounded-t-[28px] border border-line bg-surface pb-6 shadow-2xl sm:max-w-md sm:rounded-[28px] ${className}`}
          >
            <div className="sticky top-0 z-10 bg-surface pt-2.5">
              <div className="mx-auto h-1 w-10 rounded-full bg-line sm:hidden" />
              {title && (
                <div className="flex items-center justify-between px-5 pb-2 pt-3">
                  <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
                  <button aria-label="Close" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink">
                    <X size={20} />
                  </button>
                </div>
              )}
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
