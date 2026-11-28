import * as React from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          'flex h-8 w-full rounded-md border border-[var(--nc-border)] bg-[var(--nc-input)] px-3 py-1.5 text-xs text-[var(--nc-text)] placeholder:text-[var(--nc-text-muted)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--nc-accent)] disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        {...props}
      />
    )
  }
)
Input.displayName = 'Input'

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          'flex h-8 rounded-md border border-[var(--nc-border)] bg-[var(--nc-input)] px-2.5 py-1 text-xs text-[var(--nc-text)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--nc-accent)] cursor-pointer',
          className
        )}
        {...props}
      >
        {children}
      </select>
    )
  }
)
Select.displayName = 'Select'
