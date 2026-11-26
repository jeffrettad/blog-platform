import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { dismiss, useToasts } from '../lib/toast'

const icons = { success: CheckCircle2, error: XCircle, info: Info }
const tones = { success: 'text-emerald-500', error: 'text-rose-500', info: 'text-indigo-500' }

export default function Toaster() {
  const toasts = useToasts()
  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2" aria-live="polite">
      {toasts.map((t) => {
        const Icon = icons[t.tone]
        return (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 rounded-xl bg-white p-4 text-sm shadow-lg ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800"
          >
            <Icon className={`mt-0.5 size-4 shrink-0 ${tones[t.tone]}`} />
            <p className="flex-1 text-zinc-700 dark:text-zinc-200">{t.message}</p>
            <button onClick={() => dismiss(t.id)} className="text-zinc-400 hover:text-zinc-600" aria-label="Dismiss">
              <X className="size-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
