import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-xs font-medium transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nc-accent)]',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--nc-accent)] text-[var(--nc-accent-fg)] font-semibold hover:bg-[var(--nc-accent-bright)] shadow-sm',
        secondary:
          'bg-[var(--nc-card-elevated)] text-[var(--nc-text)] border border-[var(--nc-border-subtle)] hover:bg-[var(--nc-border)]/70',
        destructive:
          'bg-[#dc2626] dark:bg-[#b91c1c] text-white hover:bg-[#b91c1c] dark:hover:bg-[#dc2626] font-semibold shadow-sm',
        outline:
          'border border-[var(--nc-border-subtle)] bg-transparent text-[var(--nc-text-secondary)] hover:text-[var(--nc-text)] hover:bg-[var(--nc-card-elevated)]',
        ghost:
          'text-[var(--nc-text-secondary)] hover:text-[var(--nc-text)] hover:bg-[var(--nc-card-elevated)]',
        cyan:
          'bg-[#0891b2] dark:bg-[#06b6d4] text-white dark:text-[#05131a] font-semibold hover:bg-[#0e7490] dark:hover:bg-[#22d3ee]',
      },
      size: {
        default: 'h-8 px-3.5 py-1.5',
        sm: 'h-7 px-2.5 text-[11px]',
        lg: 'h-9 px-4 text-sm',
        icon: 'h-8 w-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'
