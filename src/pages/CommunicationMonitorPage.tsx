import { useMemo, useState } from 'react'
import {
  Activity,
  AlertCircle,
  ArrowUpDown,
  Clock,
  Cpu,
  Download,
  Pause,
  Play,
  Repeat,
  Search,
  Trash2,
  Waypoints,
} from 'lucide-react'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge, statusToTone } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, SubCard } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { cn, exportRowsToCsv } from '@/lib/utils'

const BUS_LOAD_SERIES = [
  { t: '-60s', load: 24 },
  { t: '-52s', load: 31 },
  { t: '-45s', load: 28 },
  { t: '-38s', load: 38 },
  { t: '-30s', load: 33 },
  { t: '-22s', load: 43 },
  { t: '-15s', load: 36 },
  { t: '-7s', load: 41 },
  { t: 'NOW', load: 34.8 },
]

export function CommunicationMonitorPage() {
  const { commStream, commStreamPaused, setCommStreamPaused, clearCommStream, pushToast } = useNexcontrol()
  const [protoTab, setProtoTab] = useState<'CAN' | 'RS485' | 'Modbus' | 'MQTT'>('CAN')
  const [search, setSearch] = useState('')
  const [dirFilter, setDirFilter] = useState<'ALL' | 'RX' | 'TX'>('ALL')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OK' | 'CRC_ERR' | 'TIMEOUT'>('ALL')
  const [autoScroll, setAutoScroll] = useState(true)

  const filteredFrames = useMemo(() => {
    const q = search.trim().toLowerCase()
    return commStream.filter((f) => {
      const matchesProto = f.protocol === protoTab
      const matchesDir = dirFilter === 'ALL' || f.dir === dirFilter
      const matchesStatus = statusFilter === 'ALL' || f.status === statusFilter
      const matchesQ =
        !q ||
        f.nodeId.toLowerCase().includes(q) ||
        f.rawHex.toLowerCase().includes(q) ||
        f.decodedSummary.toLowerCase().includes(q)
      return matchesProto && matchesDir && matchesStatus && matchesQ
    })
  }, [commStream, protoTab, search, dirFilter, statusFilter])

  const crcCount = commStream.filter((f) => f.status === 'CRC_ERR').length + 2
  const timeoutCount = commStream.filter((f) => f.status === 'TIMEOUT').length

  const exportCapture = () => {
    exportRowsToCsv(
      `nexcontrol-${protoTab.toLowerCase()}-capture.csv`,
      ['Timestamp', 'Direction', 'Interface', 'Node / ID', 'DLC', 'Raw Hex', 'Decoded Summary', 'Status'],
      filteredFrames.map((f) => [f.timestamp, f.dir, f.iface, f.nodeId, f.dlc, f.rawHex, f.decodedSummary, f.status])
    )
    pushToast({ title: 'Packet Log Exported', description: `${filteredFrames.length} ${protoTab} frames saved.`, tone: 'success' })
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={
          <>
            <span>09 / DIAGNOSTICS •</span>
            <span className="text-emerald-400">
              LIVE CAPTURE: {protoTab === 'CAN' ? 'can0 (500 kbps)' : protoTab === 'RS485' ? 'ttyAMA1 (115200)' : protoTab === 'Modbus' ? 'eth0:502' : 'mqtts:8883'}
            </span>
          </>
        }
        title="Communication Monitor"
        description="Real-time multi-protocol packet inspection, bus diagnostics, and error telemetry."
        rightSlot={
          <>
            <Button onClick={() => setCommStreamPaused(!commStreamPaused)}>
              {commStreamPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {commStreamPaused ? 'Resume Stream' : 'Pause Stream'}
            </Button>
            <Button variant="secondary" onClick={clearCommStream}>
              <Trash2 className="h-3.5 w-3.5" />
              Clear Buffer
            </Button>
            <Button variant="secondary" onClick={exportCapture}>
              <Download className="h-3.5 w-3.5" />
              Export Log (CSV/PCAP)
            </Button>
          </>
        }
      />

      {/* Protocol Monitor Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'CAN' as const, label: 'CAN Monitor', icon: Cpu },
            { id: 'RS485' as const, label: 'RS485 Monitor', icon: Waypoints },
            { id: 'Modbus' as const, label: 'Modbus Monitor', icon: Activity },
            { id: 'MQTT' as const, label: 'MQTT Monitor', icon: Repeat },
          ]
        ).map((tab) => {
          const Icon = tab.icon
          const active = protoTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setProtoTab(tab.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer border transition-colors',
                active
                  ? 'bg-[#5596ff] text-[#08101d] border-[#5596ff] font-semibold'
                  : 'bg-[var(--nc-card)] text-[var(--nc-text-secondary)] border-[var(--nc-border)] hover:text-[var(--nc-text)]'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Row 1: 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
              TOTAL FRAMES
            </span>
            <Activity className="h-3.5 w-3.5 text-[var(--nc-text-muted)]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono-tabular">{(148910 + commStream.length).toLocaleString()}</span>
            <span className="text-[11px] font-mono-tabular text-emerald-400">+342 /s</span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
              TX / RX RATIO
            </span>
            <ArrowUpDown className="h-3.5 w-3.5 text-cyan-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono-tabular">42% / 58%</span>
            <span className="text-[11px] font-mono-tabular text-cyan-400">Balanced</span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
              CRC / CHECKSUM ERRORS
            </span>
            <AlertCircle className="h-3.5 w-3.5 text-red-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono-tabular text-red-400">{crcCount}</span>
            <span className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">0.002% rate</span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
              TIMEOUT DETECTIONS
            </span>
            <Clock className="h-3.5 w-3.5 text-[var(--nc-text-muted)]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono-tabular">{timeoutCount}</span>
            <span className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">Last: 14s ago</span>
          </div>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="p-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nc-text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID (0x18FF...), payload, or node..."
            className="pl-8"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={dirFilter} onChange={(e) => setDirFilter(e.target.value as 'ALL' | 'RX' | 'TX')}>
            <option value="ALL">Direction: All</option>
            <option value="RX">Direction: RX</option>
            <option value="TX">Direction: TX</option>
          </Select>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'OK' | 'CRC_ERR' | 'TIMEOUT')}
          >
            <option value="ALL">Status: All</option>
            <option value="OK">Status: OK</option>
            <option value="CRC_ERR">Status: CRC_ERR</option>
            <option value="TIMEOUT">Status: TIMEOUT</option>
          </Select>
          <div className="flex items-center gap-2 pl-2">
            <Switch checked={autoScroll} onCheckedChange={setAutoScroll} />
            <span className="text-xs text-[var(--nc-text-secondary)]">Auto-scroll</span>
          </div>
        </div>
      </Card>

      {/* Live Message Stream Table */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--nc-text-secondary)]">
              LIVE MESSAGE STREAM
            </span>
            <StatusBadge
              label={commStreamPaused ? 'PAUSED' : 'STREAMING'}
              tone={commStreamPaused ? 'amber' : 'green'}
            />
          </div>
          <span className="text-xs font-mono-tabular text-[var(--nc-text-muted)]">
            Showing {filteredFrames.length} frames
          </span>
        </div>

        <div className="overflow-x-auto max-h-80 overflow-y-auto">
          <table className="w-full text-left text-xs font-mono-tabular">
            <thead>
              <tr className="border-b border-[var(--nc-border)] text-[10px] uppercase text-[var(--nc-text-muted)]">
                <th className="pb-2 pr-3">TIMESTAMP</th>
                <th className="pb-2 pr-3">DIR</th>
                <th className="pb-2 pr-3">INTERFACE</th>
                <th className="pb-2 pr-3">NODE / ID</th>
                <th className="pb-2 pr-3">DLC</th>
                <th className="pb-2 pr-3">RAW HEX PAYLOAD</th>
                <th className="pb-2 pr-3">DECODED SUMMARY</th>
                <th className="pb-2 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--nc-border)]">
              {filteredFrames.map((f) => (
                <tr key={f.id} className="hover:bg-[var(--nc-card-elevated)]">
                  <td className="py-2 pr-3 text-[var(--nc-text-muted)]">{f.timestamp}</td>
                  <td className="py-2 pr-3">
                    <span className={f.dir === 'RX' ? 'text-cyan-400' : 'text-[#5596ff]'}>[{f.dir}]</span>
                  </td>
                  <td className="py-2 pr-3 text-[var(--nc-text-secondary)]">{f.iface}</td>
                  <td className="py-2 pr-3 text-[var(--nc-text)] font-semibold">{f.nodeId}</td>
                  <td className="py-2 pr-3">{f.dlc}</td>
                  <td
                    className={cn(
                      'py-2 pr-3',
                      f.status === 'CRC_ERR' ? 'text-red-400' : 'text-[var(--nc-text)]'
                    )}
                  >
                    {f.rawHex}
                  </td>
                  <td className="py-2 pr-3 font-sans text-[var(--nc-text-secondary)]">{f.decodedSummary}</td>
                  <td className="py-2 text-right">
                    <StatusBadge label={f.status} tone={statusToTone(f.status)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Bottom Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-7 p-4">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="text-sm font-semibold">Communication Timeline &amp; Bus Load</div>
              <div className="text-[11px] text-[var(--nc-text-muted)]">
                60-second rolling utilization (can0 @ 500 kbps)
              </div>
            </div>
            <div className="text-right font-mono-tabular">
              <span className="text-lg font-bold text-cyan-400">34.8%</span>
              <span className="ml-2 text-[11px] text-[var(--nc-text-muted)]">PEAK 48%</span>
            </div>
          </div>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={BUS_LOAD_SERIES} margin={{ top: 5, right: 6, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="busLoadGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="t" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--nc-card)',
                    borderColor: 'var(--nc-border-subtle)',
                    fontSize: '11px',
                    borderRadius: '6px',
                  }}
                />
                <Area type="monotone" dataKey="load" stroke="#22d3ee" strokeWidth={2} fill="url(#busLoadGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-sm font-semibold">Error Monitoring &amp; Timeouts</div>
                <div className="text-[11px] text-[var(--nc-text-muted)]">Hardware &amp; protocol fault counters</div>
              </div>
              <StatusBadge label="HEALTHY" tone="green" />
            </div>

            <div className="space-y-2.5">
              <SubCard className="p-3 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold">CRC / Checksum Errors</div>
                  <div className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">
                    Last: 0x18FEF200 @ 14:22:08.245
                  </div>
                </div>
                <span className="text-lg font-bold font-mono-tabular text-red-400">{crcCount}</span>
              </SubCard>

              <SubCard className="p-3 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold">Bus-Off Events</div>
                  <div className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">
                    Controller state: ERROR-ACTIVE
                  </div>
                </div>
                <span className="text-lg font-bold font-mono-tabular text-emerald-400">0</span>
              </SubCard>

              <SubCard className="p-3 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold">Frame Timeouts</div>
                  <div className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">
                    Node 0xF9 PGN request timeout
                  </div>
                </div>
                <span className="text-lg font-bold font-mono-tabular text-[var(--nc-text)]">{timeoutCount}</span>
              </SubCard>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
