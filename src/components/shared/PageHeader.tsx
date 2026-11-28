import * as React from 'react'

interface PageHeaderProps {
  eyebrow: React.ReactNode
  title: string
  description: string
  rightSlot?: React.ReactNode
}

export function PageHeader({ eyebrow, title, description, rightSlot }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between mb-4">
      <div>
        <div className="text-[11px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)] mb-1 flex flex-wrap items-center gap-2">
          {eyebrow}
        </div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--nc-text)]">{title}</h1>
        <p className="text-xs text-[var(--nc-text-secondary)] mt-0.5">{description}</p>
      </div>
      {rightSlot && <div className="flex flex-wrap items-center gap-2 shrink-0">{rightSlot}</div>}
    </div>
  )
}
