import { useMemo, useState } from 'react'
import { Check, CheckCheck, Download, Search, ShieldAlert } from 'lucide-react'
import { Line, LineChart, ResponsiveContainer } from 'recharts'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge, statusToTone } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, SubCard } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { cn, exportRowsToCsv } from '@/lib/utils'
import type { AlarmSeverity } from '@/types/scada'

const KPI_SPARK_RED = [{ v: 1 }, { v: 2 }, { v: 1 }, { v: 3 }, { v: 2 }]
const KPI_SPARK_CYAN = [{ v: 4 }, { v: 3 }, { v: 5 }, { v: 4 }, { v: 5 }]
const KPI_SPARK_BLUE = [{ v: 12 }, { v: 15 }, { v: 14 }, { v: 17 }, { v: 18 }]
const KPI_SPARK_GREEN = [{ v: 30 }, { v: 34 }, { v: 38 }, { v: 40 }, { v: 42 }]

export function AlarmsEventsPage() {
  const { alarms, acknowledgeAlarm, resolveAlarm, acknowledgeAllAlarms, pushToast } = useNexcontrol()
  const [severityTab, setSeverityTab] = useState<'ALL' | AlarmSeverity>('ALL')
  const [deviceFilter, setDeviceFilter] = useState('ALL')
  const [protocolFilter, setProtocolFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(alarms[0]?.id ?? 'alm-1')

  const uniqueDevices = useMemo(() => Array.from(new Set(alarms.map((a) => a.sourceDevice))), [alarms])
  const uniqueProtocols = useMemo(() => Array.from(new Set(alarms.map((a) => a.protocol))), [alarms])

  const filteredAlarms = useMemo(() => {
    const q = search.trim().toLowerCase()
    return alarms.filter((a) => {
      const matchesSev = severityTab === 'ALL' || a.severity === severityTab
      const matchesDev = deviceFilter === 'ALL' || a.sourceDevice === deviceFilter
      const matchesProto = protocolFilter === 'ALL' || a.protocol === protocolFilter
      const matchesQ =
        !q ||
        a.code.toLowerCase().includes(q) ||
        a.sourceDevice.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q)
      return matchesSev && matchesDev && matchesProto && matchesQ
    })
  }, [alarms, severityTab, deviceFilter, protocolFilter, search])

  const selectedEvent = alarms.find((a) => a.id === selectedId) ?? filteredAlarms[0] ?? alarms[0]

  const criticalCount = alarms.filter((a) => a.severity === 'CRITICAL' && a.resolution !== 'Resolved').length
  const warningCount = alarms.filter((a) => a.severity === 'WARNING' && a.resolution !== 'Resolved').length

  const handleExport = () => {
    exportRowsToCsv(
      'nexcontrol-alarms-events.csv',
      ['Code', 'Severity', 'Timestamp', 'Source Device', 'Protocol', 'Description', 'Resolution'],
      filteredAlarms.map((a) => [a.code, a.severity, a.timestamp, a.sourceDevice, a.protocol, a.description, a.resolution])
    )
    pushToast({ title: 'Event Log Exported', description: `${filteredAlarms.length} events saved to CSV.`, tone: 'success' })
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1.5 text-red-400">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            FAULT &amp; TELEMETRY OPERATIONS
          </span>
        }
        title="Alarms & Events"
        description="Real-time industrial fault monitoring, threshold alerts, and operator acknowledgement."
        rightSlot={
          <>
            <Button variant="secondary" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" />
              Export Event Log
            </Button>
            <Button onClick={acknowledgeAllAlarms}>
              <CheckCheck className="h-3.5 w-3.5" />
              Acknowledge All
            </Button>
          </>
        }
      />

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
              CRITICAL ALARMS
            </span>
            <StatusBadge label="P1" tone="red" />
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-bold font-mono-tabular">{criticalCount}</span>
            <span className="text-[11px] font-mono-tabular text-red-400">ACTIVE</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-[var(--nc-text-muted)]">Bus-Off &amp; Thermal</span>
            <div className="h-7 w-16">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={KPI_SPARK_RED}>
                  <Line type="monotone" dataKey="v" stroke="#ef4444" strokeWidth={1.75} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
              WARNINGS
            </span>
            <StatusBadge label="P2" tone="cyan" />
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-bold font-mono-tabular">{warningCount + 2}</span>
            <span className="text-[11px] font-mono-tabular text-cyan-400">ACTIVE</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-[var(--nc-text-muted)]">Timeouts &amp; CRC</span>
            <div className="h-7 w-16">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={KPI_SPARK_CYAN}>
                  <Line type="monotone" dataKey="v" stroke="#22d3ee" strokeWidth={1.75} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
              INFORMATIONAL EVENTS
            </span>
            <StatusBadge label="LOG" tone="slate" />
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-bold font-mono-tabular">18</span>
            <span className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">24H</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-[var(--nc-text-muted)]">TLS &amp; State Sync</span>
            <div className="h-7 w-16">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={KPI_SPARK_BLUE}>
                  <Line type="monotone" dataKey="v" stroke="#5596ff" strokeWidth={1.75} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
              RESOLVED TODAY
            </span>
            <StatusBadge label="OK" tone="green" />
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-bold font-mono-tabular">42</span>
            <span className="text-[11px] font-mono-tabular text-emerald-400">+12%</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-[var(--nc-text-muted)]">MTTR 4m 18s</span>
            <div className="h-7 w-16">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={KPI_SPARK_GREEN}>
                  <Line type="monotone" dataKey="v" stroke="#22c55e" strokeWidth={1.75} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'ALL', label: 'All' },
              { id: 'CRITICAL', label: 'Critical' },
              { id: 'WARNING', label: 'Warning' },
              { id: 'INFO', label: 'Info' },
              { id: 'RESOLVED', label: 'Resolved' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSeverityTab(t.id)}
              className={cn(
                'rounded-md px-3 py-1 text-xs font-medium cursor-pointer border transition-colors',
                severityTab === t.id
                  ? 'bg-[#5596ff] text-[#08101d] border-[#5596ff] font-semibold'
                  : 'bg-[var(--nc-card-elevated)] text-[var(--nc-text-secondary)] border-[var(--nc-border)] hover:text-[var(--nc-text)]'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={deviceFilter} onChange={(e) => setDeviceFilter(e.target.value)}>
            <option value="ALL">All Source Devices</option>
            {uniqueDevices.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
          <Select value={protocolFilter} onChange={(e) => setProtocolFilter(e.target.value)}>
            <option value="ALL">All Protocols</option>
            {uniqueProtocols.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nc-text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search fault code, device..."
              className="pl-8 w-48"
            />
          </div>
        </div>
      </Card>

      {/* Main Alarms Table */}
      <Card className="p-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--nc-border)] text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
                <th className="pb-2 pr-3">SEVERITY</th>
                <th className="pb-2 pr-3">TIMESTAMP</th>
                <th className="pb-2 pr-3">SOURCE DEVICE</th>
                <th className="pb-2 pr-3">EVENT DESCRIPTION</th>
                <th className="pb-2 text-right">RESOLUTION STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--nc-border)]">
              {filteredAlarms.map((alm) => {
                const isSel = selectedEvent?.id === alm.id
                return (
                  <tr
                    key={alm.id}
                    onClick={() => setSelectedId(alm.id)}
                    className={cn(
                      'cursor-pointer transition-colors',
                      isSel ? 'bg-[#5596ff]/12' : 'hover:bg-[var(--nc-card-elevated)]'
                    )}
                  >
                    <td className="py-2.5 pr-3">
                      <StatusBadge
                        label={alm.severity}
                        tone={
                          alm.severity === 'CRITICAL'
                            ? 'red'
                            : alm.severity === 'WARNING'
                              ? 'cyan'
                              : alm.severity === 'INFO'
                                ? 'blue'
                                : 'green'
                        }
                        dot
                      />
                    </td>
                    <td className="py-2.5 pr-3 font-mono-tabular text-[var(--nc-text-secondary)]">
                      {alm.timestamp}
                    </td>
                    <td className="py-2.5 pr-3 font-mono-tabular font-semibold text-[var(--nc-text)]">
                      {alm.sourceDevice}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--nc-text)]">{alm.description}</td>
                    <td className="py-2.5 text-right">
                      <span
                        className={cn(
                          'font-mono-tabular text-xs font-medium',
                          alm.resolution === 'Unacknowledged'
                            ? 'text-red-400'
                            : alm.resolution === 'Acknowledged'
                              ? 'text-cyan-400'
                              : 'text-emerald-400'
                        )}
                      >
                        {alm.resolution}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Selected Event Diagnostics Panel */}
      {selectedEvent && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Card className="lg:col-span-8 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
                  SELECTED EVENT DIAGNOSTICS
                </span>
                <StatusBadge label={selectedEvent.code} tone="slate" />
              </div>
              <span className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">
                {selectedEvent.timestamp} UTC
              </span>
            </div>

            <div className="text-sm font-semibold">{selectedEvent.description}</div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <SubCard className="p-2.5">
                <div className="text-[10px] text-[var(--nc-text-muted)]">Source Device</div>
                <div className="text-xs font-mono-tabular font-semibold mt-1 truncate">
                  {selectedEvent.sourceDevice}
                </div>
              </SubCard>
              <SubCard className="p-2.5">
                <div className="text-[10px] text-[var(--nc-text-muted)]">Protocol</div>
                <div className="text-xs font-mono-tabular font-semibold mt-1">{selectedEvent.protocol}</div>
              </SubCard>
              <SubCard className="p-2.5">
                <div className="text-[10px] text-[var(--nc-text-muted)]">Error Counter</div>
                <div className="text-xs font-mono-tabular font-semibold text-red-400 mt-1">
                  {selectedEvent.errorCounter}
                </div>
              </SubCard>
              <SubCard className="p-2.5">
                <div className="text-[10px] text-[var(--nc-text-muted)]">Status</div>
                <div className="mt-1">
                  <StatusBadge label={selectedEvent.resolution} tone={statusToTone(selectedEvent.resolution)} />
                </div>
              </SubCard>
            </div>

            <div>
              <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                RAW TELEMETRY FRAME
              </div>
              <div className="nc-terminal rounded-md border border-[var(--nc-border)] p-3 font-mono-tabular text-xs overflow-x-auto">
                {selectedEvent.rawFrame}
              </div>
            </div>
          </Card>

          <Card className="lg:col-span-4 p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-secondary)]">
                  RECOMMENDED OPERATOR ACTION
                </span>
                <ShieldAlert className="h-4 w-4 text-[#5596ff]" />
              </div>

              <ul className="space-y-2 text-xs text-[var(--nc-text-secondary)]">
                {selectedEvent.recommendedActions.map((act, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#5596ff] font-bold">›</span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center gap-2 pt-4 mt-4 border-t border-[var(--nc-border)]">
              <Button
                className="flex-1"
                disabled={selectedEvent.resolution !== 'Unacknowledged'}
                onClick={() => acknowledgeAlarm(selectedEvent.id)}
              >
                <Check className="h-3.5 w-3.5" />
                {selectedEvent.resolution === 'Unacknowledged' ? 'Acknowledge Event' : selectedEvent.resolution}
              </Button>
              {selectedEvent.resolution !== 'Resolved' && (
                <Button variant="secondary" onClick={() => resolveAlarm(selectedEvent.id)}>
                  Resolve
                </Button>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
