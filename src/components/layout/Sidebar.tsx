import {
  Activity,
  AlertTriangle,
  BarChart3,
  Cpu,
  LayoutGrid,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  Repeat,
  Server,
  Settings,
  Sliders,
  Waypoints,
  X,
} from 'lucide-react'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { cn } from '@/lib/utils'
import type { NavPageId } from '@/types/scada'

interface NavItem {
  id: NavPageId
  label: string
  icon: React.ComponentType<{ className?: string }>
}

interface NavGroup {
  id: string
  title: string
  items: NavItem[]
}

export const SIDEBAR_GROUPS: NavGroup[] = [
  {
    id: 'operations',
    title: 'Core Operations',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
      { id: 'devices', label: 'Device Management', icon: Cpu },
      { id: 'protocols', label: 'Protocol Management', icon: Waypoints },
      { id: 'control', label: 'Control Center', icon: Sliders },
      { id: 'io-monitoring', label: 'I/O Monitoring', icon: Radio },
    ],
  },
  {
    id: 'infrastructure',
    title: 'Infrastructure & Bus',
    items: [
      { id: 'network', label: 'Network & Gateway', icon: Network },
      { id: 'mqtt', label: 'MQTT Management', icon: Repeat },
      { id: 'linux-gateway', label: 'Linux Gateway', icon: Server },
      { id: 'comm-monitor', label: 'Communication Monitor', icon: Activity },
    ],
  },
  {
    id: 'system',
    title: 'Diagnostics & System',
    items: [
      { id: 'alarms', label: 'Alarms & Events', icon: AlertTriangle },
      { id: 'reports', label: 'Data & Reports', icon: BarChart3 },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
]

export const SIDEBAR_ITEMS: NavItem[] = SIDEBAR_GROUPS.flatMap((group) => group.items)

function NexcontrolLogoMark() {
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#5596ff]/15 border border-[#5596ff]/35 text-[#5596ff]">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.1">
        <path d="M4 17V7l8 10V7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15 7h5v10h-5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="17.5" cy="12" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    </div>
  )
}

export function Sidebar() {
  const {
    activePage,
    setActivePage,
    compactSidebar,
    setCompactSidebar,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    alarms,
  } = useNexcontrol()

  const unackCount = alarms.filter((a) => a.resolution === 'Unacknowledged').length

  const handleSelect = (id: NavPageId) => {
    setActivePage(id)
    setMobileSidebarOpen(false)
  }

  return (
    <>
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[var(--nc-border)] bg-[var(--nc-sidebar)] transition-all duration-200 lg:static lg:translate-x-0',
          compactSidebar ? 'lg:w-[64px]' : 'lg:w-[238px]',
          mobileSidebarOpen ? 'w-[248px] translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand Header */}
        <div
          className={cn(
            'flex h-14 items-center border-b border-[var(--nc-border)] px-3',
            compactSidebar ? 'justify-center' : 'justify-between'
          )}
        >
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <NexcontrolLogoMark />
            {!compactSidebar && (
              <div className="min-w-0">
                <div className="text-[12.5px] font-bold tracking-wider text-[var(--nc-text)] leading-tight">
                  NEXCONTROL
                </div>
                <div className="text-[10.5px] text-[var(--nc-text-muted)] leading-tight truncate">
                  Industrial Automation Platform
                </div>
              </div>
            )}
          </button>

          {!compactSidebar && (
            <button
              type="button"
              onClick={() => setCompactSidebar(true)}
              title="Collapse sidebar"
              className="hidden lg:inline-flex h-6 w-6 items-center justify-center rounded text-[var(--nc-text-muted)] hover:text-[var(--nc-text)] hover:bg-[var(--nc-card-elevated)] cursor-pointer"
            >
              <PanelLeftClose className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden rounded p-1 text-[var(--nc-text-muted)] hover:text-[var(--nc-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Grouped Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-3">
          {SIDEBAR_GROUPS.map((group, groupIdx) => (
            <div
              key={group.id}
              className={cn(groupIdx > 0 && 'border-t border-[var(--nc-border)] pt-3')}
            >
              {!compactSidebar && (
                <div className="px-2.5 mb-1.5 text-[10px] font-mono-tabular font-semibold uppercase tracking-[0.1em] text-[var(--nc-text-muted)]">
                  {group.title}
                </div>
              )}

              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const isActive = activePage === item.id
                  const showAlarmCount = item.id === 'alarms' && unackCount > 0

                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={compactSidebar ? item.label : undefined}
                      onClick={() => handleSelect(item.id)}
                      className={cn(
                        'group flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] font-medium transition-colors cursor-pointer',
                        compactSidebar && 'justify-center px-0',
                        isActive
                          ? 'bg-[var(--nc-accent)] text-[var(--nc-accent-fg)] font-semibold shadow-sm'
                          : 'text-[var(--nc-text-secondary)] hover:bg-[var(--nc-card-elevated)] hover:text-[var(--nc-text)]'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isActive
                            ? 'text-[var(--nc-accent-fg)]'
                            : 'text-[var(--nc-text-muted)] group-hover:text-[var(--nc-text)]'
                        )}
                      />
                      {!compactSidebar && <span className="truncate flex-1 text-left">{item.label}</span>}
                      {!compactSidebar && showAlarmCount && (
                        <span
                          className={cn(
                            'rounded px-1.5 py-0.5 text-[10px] font-mono-tabular font-semibold leading-none',
                            isActive
                              ? 'bg-black/15 text-[var(--nc-accent-fg)]'
                              : 'bg-red-500/15 text-red-600 dark:text-red-400'
                          )}
                        >
                          {unackCount}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Expand button when collapsed */}
        {compactSidebar && (
          <div className="border-t border-[var(--nc-border)] p-2 hidden lg:flex justify-center">
            <button
              type="button"
              onClick={() => setCompactSidebar(false)}
              title="Expand sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--nc-text-muted)] hover:text-[var(--nc-text)] hover:bg-[var(--nc-card-elevated)] cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
