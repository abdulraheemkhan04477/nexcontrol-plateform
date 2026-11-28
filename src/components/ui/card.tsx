import * as React from 'react'
import { cn } from '@/lib/utils'

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-lg border border-[var(--nc-border)] bg-[var(--nc-card)] text-[var(--nc-text)] shadow-[var(--nc-card-shadow)]',
        className
      )}
      {...props}
    />
  )
}

export function SubCard({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-md border border-[var(--nc-border)] bg-[var(--nc-card-elevated)] text-[var(--nc-text)]',
        className
      )}
      {...props}
    />
  )
}
