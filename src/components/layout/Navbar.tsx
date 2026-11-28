import { useMemo, useState } from 'react'
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Menu,
  Moon,
  Search,
  ShieldAlert,
  Sun,
  User,
} from 'lucide-react'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { SIDEBAR_ITEMS } from '@/components/layout/Sidebar'
import { cn } from '@/lib/utils'
import type { NavPageId } from '@/types/scada'

const PAGE_BREADCRUMBS: Record<NavPageId, { section: string; sub?: string }> = {
  dashboard: { section: 'Operations' },
  devices: { section: 'Operations' },
  protocols: { section: 'Operations' },
  control: { section: 'Operations' },
  'io-monitoring': { section: 'Operations', sub: 'I/O Monitoring' },
  network: { section: 'Infrastructure', sub: 'Network & Gateway' },
  mqtt: { section: 'Communication', sub: 'MQTT Management' },
  'linux-gateway': { section: 'Infrastructure', sub: 'Linux Gateway' },
  'comm-monitor': { section: 'Operations' },
  alarms: { section: 'Operations' },
  reports: { section: 'Operations' },
  settings: { section: 'Operations' },
}

export function Navbar() {
  const {
    activePage,
    setActivePage,
    theme,
    toggleTheme,
    operatingMode,
    setOperatingMode,
    eStopEngaged,
    alarms,
    devices,
    mqttTopics,
    setMobileSidebarOpen,
    settings,
    globalSearchQuery,
    setGlobalSearchQuery,
  } = useNexcontrol()

  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const unackAlarms = alarms.filter((a) => a.resolution === 'Unacknowledged')
  const crumb = PAGE_BREADCRUMBS[activePage]

  const searchResults = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase()
    if (!q) return []
    const pageMatches = SIDEBAR_ITEMS.filter((p) => p.label.toLowerCase().includes(q)).map((p) => ({
      kind: 'Page' as const,
      title: p.label,
      subtitle: 'Navigate to module',
      page: p.id,
    }))
    const deviceMatches = devices
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.deviceId.toLowerCase().includes(q) ||
          d.protocol.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((d) => ({
        kind: 'Device' as const,
        title: d.name,
        subtitle: `${d.deviceId} • ${d.protocol} • ${d.status}`,
        page: 'devices' as NavPageId,
      }))
    const topicMatches = mqttTopics
      .filter((t) => t.namespace.toLowerCase().includes(q))
      .slice(0, 3)
      .map((t) => ({
        kind: 'MQTT Topic' as const,
        title: t.namespace,
        subtitle: `${t.publisher} • ${t.qos}`,
        page: 'mqtt' as NavPageId,
      }))
    return [...pageMatches, ...deviceMatches, ...topicMatches].slice(0, 8)
  }, [globalSearchQuery, devices, mqttTopics])

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--nc-border)] bg-[var(--nc-navbar)] px-3 sm:px-5">
      {/* Left: Mobile toggle + Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="lg:hidden rounded-md p-1.5 text-[var(--nc-text-secondary)] hover:bg-[var(--nc-card-elevated)] hover:text-[var(--nc-text)] cursor-pointer"
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="hidden sm:flex items-center gap-1.5 text-xs">
          <span className="font-semibold tracking-wider text-[var(--nc-text)]">{settings.platformName}</span>
          <ChevronRight className="h-3.5 w-3.5 text-[var(--nc-text-muted)]" />
          <span className="text-[var(--nc-text-secondary)] font-medium">{crumb.section}</span>
          {crumb.sub && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--nc-text-muted)]" />
              <span className="text-[var(--nc-text)] font-medium">{crumb.sub}</span>
            </>
          )}
        </div>
      </div>

      {/* Center: Global Search */}
      <div className="relative flex-1 max-w-md mx-2">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nc-text-muted)]" />
        <input
          type="text"
          value={globalSearchQuery}
          onFocus={() => setSearchOpen(true)}
          onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
          onChange={(e) => {
            setGlobalSearchQuery(e.target.value)
            setSearchOpen(true)
          }}
          placeholder="Search tags, PLCs, registers..."
          className="h-8 w-full rounded-md border border-[var(--nc-border)] bg-[var(--nc-input)] pl-8 pr-3 text-xs text-[var(--nc-text)] placeholder:text-[var(--nc-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--nc-accent)]"
        />

        {searchOpen && globalSearchQuery.trim().length > 0 && (
          <div className="absolute left-0 right-0 top-9 z-50 rounded-md border border-[var(--nc-border-subtle)] bg-[var(--nc-card)] shadow-xl overflow-hidden">
            {searchResults.length === 0 ? (
              <div className="px-3 py-2.5 text-xs text-[var(--nc-text-muted)]">
                No matching tags, PLCs, or topics found.
              </div>
            ) : (
              <div className="divide-y divide-[var(--nc-border)]">
                {searchResults.map((res, idx) => (
                  <button
                    key={`${res.title}-${idx}`}
                    type="button"
                    onMouseDown={() => {
                      setActivePage(res.page)
                      setGlobalSearchQuery('')
                      setSearchOpen(false)
                    }}
                    className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-[var(--nc-card-elevated)] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[var(--nc-text)] truncate">{res.title}</div>
                      <div className="text-[11px] text-[var(--nc-text-muted)] truncate">{res.subtitle}</div>
                    </div>
                    <span className="ml-2 shrink-0 rounded bg-[var(--nc-card-elevated)] px-1.5 py-0.5 text-[10px] font-mono-tabular text-[var(--nc-accent)] border border-[var(--nc-border)]">
                      {res.kind}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 shrink-0">
        {/* System Status Pill */}
        <button
          type="button"
          onClick={() => setActivePage(eStopEngaged ? 'control' : 'alarms')}
          className={cn(
            'hidden md:flex items-center gap-2 rounded-md border px-2.5 py-1 text-[10px] font-mono-tabular uppercase tracking-wider cursor-pointer transition-colors',
            eStopEngaged
              ? 'border-red-500/50 bg-red-500/15 text-red-400'
              : 'border-[var(--nc-border-subtle)] bg-[var(--nc-card-elevated)] text-emerald-500 dark:text-emerald-400'
          )}
        >
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full animate-pulse',
              eStopEngaged ? 'bg-red-500' : 'bg-emerald-400'
            )}
          />
          <span className="leading-tight text-left">
            SYSTEM STATUS: {eStopEngaged ? 'E-STOP TRIPPED' : 'OPERATIONAL'}
          </span>
        </button>

        {/* Demo / Hardware Mode Pill */}
        <button
          type="button"
          onClick={() => setOperatingMode(operatingMode === 'demo' ? 'hardware' : 'demo')}
          title="Click to toggle Demo Mode / Hardware Mode"
          className={cn(
            'rounded-md px-2.5 py-1.5 text-[10px] font-mono-tabular font-bold uppercase tracking-wider cursor-pointer transition-colors',
            operatingMode === 'demo'
              ? 'bg-[#0891b2] text-white hover:bg-[#06b6d4]'
              : 'bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-amber-500/30'
          )}
        >
          {operatingMode === 'demo' ? 'DEMO MODE' : 'HW STANDBY'}
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((p) => !p)
              setProfileOpen(false)
            }}
            className="relative flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-[var(--nc-text-secondary)] hover:border-[var(--nc-border)] hover:bg-[var(--nc-card-elevated)] hover:text-[var(--nc-text)] cursor-pointer"
            title="Alarms & Notifications"
          >
            <Bell className="h-4 w-4" />
            {unackAlarms.length > 0 && (
              <span className="absolute right-1 top-1 flex h-2 w-2 rounded-full bg-red-500" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-10 z-50 w-80 rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-card)] shadow-2xl p-3">
              <div className="flex items-center justify-between border-b border-[var(--nc-border)] pb-2 mb-2">
                <span className="text-xs font-semibold text-[var(--nc-text)]">
                  Active Faults ({unackAlarms.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActivePage('alarms')
                    setNotifOpen(false)
                  }}
                  className="text-[11px] text-[#5596ff] hover:underline cursor-pointer"
                >
                  Open Alarms
                </button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {unackAlarms.slice(0, 4).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      setActivePage('alarms')
                      setNotifOpen(false)
                    }}
                    className="flex w-full items-start gap-2 rounded-md bg-[var(--nc-card-elevated)] p-2 text-left hover:bg-[var(--nc-border)]/40 cursor-pointer"
                  >
                    <ShieldAlert
                      className={cn(
                        'h-3.5 w-3.5 mt-0.5 shrink-0',
                        a.severity === 'CRITICAL' ? 'text-red-400' : 'text-amber-400'
                      )}
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-[var(--nc-text)] truncate">
                        {a.sourceDevice}
                      </div>
                      <div className="text-[10px] text-[var(--nc-text-muted)] line-clamp-2">
                        {a.description}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Light / Dark Mode Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-[var(--nc-text-secondary)] hover:border-[var(--nc-border)] hover:bg-[var(--nc-card-elevated)] hover:text-[var(--nc-text)] cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Operator Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((p) => !p)
              setNotifOpen(false)
            }}
            className="flex items-center gap-1.5 rounded-full bg-blue-100 text-blue-900 dark:bg-[#c7d7fe] dark:text-[#1e293b] border border-blue-200 dark:border-transparent px-2 py-1 text-xs font-semibold hover:opacity-90 cursor-pointer"
          >
            <User className="h-3.5 w-3.5" />
            <ChevronDown className="h-3 w-3" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-10 z-50 w-60 rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-card)] shadow-2xl p-3">
              <div className="border-b border-[var(--nc-border)] pb-2 mb-2">
                <div className="text-xs font-semibold text-[var(--nc-text)]">{settings.operatorName}</div>
                <div className="text-[11px] text-[var(--nc-text-secondary)]">{settings.operatorRole}</div>
                <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-0.5">
                  {settings.operatorEmail}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActivePage('settings')
                  setProfileOpen(false)
                }}
                className="w-full rounded-md px-2.5 py-1.5 text-left text-xs text-[var(--nc-text-secondary)] hover:bg-[var(--nc-card-elevated)] hover:text-[var(--nc-text)] cursor-pointer"
              >
                Platform &amp; Operator Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleTheme()
                  setProfileOpen(false)
                }}
                className="w-full rounded-md px-2.5 py-1.5 text-left text-xs text-[var(--nc-text-secondary)] hover:bg-[var(--nc-card-elevated)] hover:text-[var(--nc-text)] cursor-pointer"
              >
                Switch to {theme === 'dark' ? 'Light' : 'Dark'} Theme
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
