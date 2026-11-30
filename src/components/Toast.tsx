import { AnimatePresence, motion } from 'framer-motion'

export type ToastMsg = { id: number; text: string }

/** Невеликий тост угорі екрана (показується ~1,5 с). */
export function Toast({ toast }: { toast: ToastMsg | null }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-2 z-[70] flex justify-center px-6" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="max-w-sm rounded-2xl bg-wine px-4 py-3 text-center text-[15px] leading-snug font-semibold text-cream shadow-card"
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
