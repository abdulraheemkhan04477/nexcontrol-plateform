import * as React from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { Navbar } from '@/components/layout/Navbar'
import { ToastContainer } from '@/components/layout/ToastContainer'

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--nc-bg)] text-[var(--nc-text)]">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">{children}</main>
      </div>
      <ToastContainer />
    </div>
  )
}
