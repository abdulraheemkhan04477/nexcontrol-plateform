import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { cn } from '@/lib/utils'

export function ToastContainer() {
  const { toasts, dismissToast } = useNexcontrol()
  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-80 max-w-[92vw]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            'flex items-start gap-2.5 rounded-lg border bg-[var(--nc-card)] p-3 shadow-2xl text-xs',
            t.tone === 'success' && 'border-emerald-500/40',
            t.tone === 'warning' && 'border-amber-500/40',
            t.tone === 'error' && 'border-red-500/50',
            t.tone === 'info' && 'border-[#5596ff]/40'
          )}
        >
          {t.tone === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />}
          {t.tone === 'warning' && <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />}
          {t.tone === 'error' && <XCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />}
          {t.tone === 'info' && <Info className="h-4 w-4 text-[#5596ff] shrink-0 mt-0.5" />}

          <div className="flex-1 min-w-0">
            <div className="font-semibold text-[var(--nc-text)]">{t.title}</div>
            {t.description && (
              <div className="text-[11px] text-[var(--nc-text-secondary)] mt-0.5">{t.description}</div>
            )}
          </div>

          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            className="text-[var(--nc-text-muted)] hover:text-[var(--nc-text)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}
