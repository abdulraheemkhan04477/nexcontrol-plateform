import * as React from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  subtitle?: string
  children: React.ReactNode
  maxWidthClass?: string
}

export function Modal({
  open,
  onOpenChange,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-lg',
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px]" />
        <Dialog.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-[94vw] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-card)] p-5 text-[var(--nc-text)] shadow-2xl focus:outline-none',
            maxWidthClass
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-[var(--nc-border)] pb-3 mb-4">
            <div>
              <Dialog.Title className="text-sm font-semibold text-[var(--nc-text)]">{title}</Dialog.Title>
              {subtitle && (
                <Dialog.Description className="text-xs text-[var(--nc-text-secondary)] mt-0.5">
                  {subtitle}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close className="rounded-md p-1 text-[var(--nc-text-muted)] hover:bg-[var(--nc-card-elevated)] hover:text-[var(--nc-text)] cursor-pointer">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
