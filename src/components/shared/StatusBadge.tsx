import { cn } from '@/lib/utils'

export type BadgeTone = 'green' | 'cyan' | 'blue' | 'amber' | 'red' | 'slate'

const toneClasses: Record<BadgeTone, string> = {
  green: 'bg-emerald-500/12 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-600/25 dark:border-emerald-500/30',
  cyan: 'bg-cyan-500/12 dark:bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-600/25 dark:border-cyan-500/30',
  blue: 'bg-blue-500/12 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-600/25 dark:border-blue-500/30',
  amber: 'bg-amber-500/15 text-amber-800 dark:text-amber-400 border-amber-600/30 dark:border-amber-500/30',
  red: 'bg-red-500/12 dark:bg-red-500/15 text-red-700 dark:text-red-400 border-red-600/25 dark:border-red-500/30',
  slate: 'bg-slate-500/10 dark:bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-400/30 dark:border-slate-500/30',
}

interface StatusBadgeProps {
  label: string
  tone?: BadgeTone
  dot?: boolean
  className?: string
}

export function StatusBadge({ label, tone = 'green', dot = false, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[10px] font-mono-tabular font-semibold tracking-wider uppercase border',
        toneClasses[tone],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            tone === 'green' && 'bg-emerald-600 dark:bg-emerald-400',
            tone === 'cyan' && 'bg-cyan-600 dark:bg-cyan-400',
            tone === 'blue' && 'bg-blue-600 dark:bg-blue-400',
            tone === 'amber' && 'bg-amber-600 dark:bg-amber-400',
            tone === 'red' && 'bg-red-600 dark:bg-red-400',
            tone === 'slate' && 'bg-slate-500 dark:bg-slate-400'
          )}
        />
      )}
      {label}
    </span>
  )
}

export function statusToTone(status: string): BadgeTone {
  const s = status.toUpperCase()
  if (
    s.includes('ONLINE') ||
    s.includes('ACTIVE') ||
    s.includes('CONNECTED') ||
    s.includes('RUNNING') ||
    s.includes('LINK UP') ||
    s.includes('ACKNOWLEDGED') ||
    s.includes('RESOLVED') ||
    s === 'OK' ||
    s === 'ON' ||
    s === 'HIGH' ||
    s === 'NOMINAL' ||
    s === 'HEALTHY' ||
    s === 'ENABLED'
  ) {
    return 'green'
  }
  if (s.includes('FAULT') || s.includes('CRITICAL') || s.includes('ERR') || s.includes('STOP') || s.includes('UNACK')) {
    return 'red'
  }
  if (s.includes('WARN') || s.includes('TIMEOUT') || s.includes('DEGRADED')) {
    return 'amber'
  }
  if (s.includes('SIM') || s.includes('PENDING') || s.includes('STANDBY') || s.includes('DEMO')) {
    return 'cyan'
  }
  if (s.includes('TX') || s.includes('OUT') || s.includes('QOS')) {
    return 'blue'
  }
  return 'slate'
}
