import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Network,
  RefreshCw,
  Server,
  Settings2,
  Terminal,
  Wifi,
  WifiOff,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge, statusToTone } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, SubCard } from '@/components/ui/card'
import { useNexcontrol } from '@/context/NexcontrolContext'
import {
  DASHBOARD_ERROR_BARS,
  DASHBOARD_OVERVIEW_NODES,
  DASHBOARD_THROUGHPUT_SERIES,
  PROTOCOL_DISTRIBUTION,
  PROTOCOL_SUMMARIES,
} from '@/data/mockData'
import { cn } from '@/lib/utils'

export function DashboardPage() {
  const { utcClock, syncAllNodes, devices, setActivePage, pingDevice, activityFeed, operatingMode } = useNexcontrol()

  const onlineCount = devices.filter((d) => d.status === 'ONLINE').length
  const offlineCount = devices.filter((d) => d.status !== 'ONLINE').length
  const totalCount = Math.max(24, devices.length + 16)
  const displayOnline = Math.max(21, totalCount - offlineCount)

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={
          <>
            <span>01 // SCADA TELEMETRY OVERVIEW</span>
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {operatingMode === 'demo' ? 'LIVE STREAM' : 'STANDBY'}
            </span>
          </>
        }
        title="Industrial Control Dashboard"
        description="Monitor devices, communication protocols, gateways, and industrial operations."
        rightSlot={
          <>
            <div className="inline-flex items-center gap-1.5 rounded-md border border-[var(--nc-border)] bg-[var(--nc-card)] px-3 py-1.5 text-xs font-mono-tabular text-[var(--nc-text-secondary)]">
              <Clock className="h-3.5 w-3.5 text-[var(--nc-text-muted)]" />
              <span>{utcClock}</span>
            </div>
            <Button onClick={syncAllNodes}>
              <RefreshCw className="h-3.5 w-3.5" />
              Sync Nodes
            </Button>
          </>
        }
      />

      {/* Row 1: 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <Card className="p-3.5">
          <div className="flex items-start justify-between mb-2">
            <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
              TOTAL DEVICES
            </span>
            <span className="rounded p-1 bg-[var(--nc-card-elevated)] border border-[var(--nc-border)] text-[#5596ff]">
              <Settings2 className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-bold font-mono-tabular">{totalCount}</span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-mono-tabular text-emerald-400">
              +2 this week
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--nc-text-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5596ff]" />
            Registered endpoints
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="flex items-start justify-between mb-2">
            <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
              ONLINE DEVICES
            </span>
            <span className="rounded p-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-bold font-mono-tabular">{displayOnline}</span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-mono-tabular text-emerald-400">
              {((displayOnline / totalCount) * 100).toFixed(1)}% uptime
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--nc-text-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Nominal telemetry
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="flex items-start justify-between mb-2">
            <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
              OFFLINE DEVICES
            </span>
            <span className="rounded p-1 bg-red-500/10 border border-red-500/20 text-red-400">
              <AlertTriangle className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-bold font-mono-tabular">{offlineCount + 1}</span>
            <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] font-mono-tabular text-red-400">
              2 warn / 1 fault
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--nc-text-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
            Requires inspection
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="flex items-start justify-between mb-2">
            <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
              ACTIVE PROTOCOLS
            </span>
            <span className="rounded p-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Network className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-bold font-mono-tabular">4</span>
            <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-mono-tabular text-cyan-400">
              Multi-bus
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--nc-text-muted)] truncate">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
            <span className="truncate">CAN/RS485/Modbus/MQTT</span>
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="flex items-start justify-between mb-2">
            <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
              ACTIVE COMMANDS
            </span>
            <span className="rounded p-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Terminal className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-bold font-mono-tabular">18</span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-mono-tabular text-emerald-400">
              100% ack rate
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--nc-text-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Avg latency 12ms
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="flex items-start justify-between mb-2">
            <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
              COMM ERRORS
            </span>
            <span className="rounded p-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Activity className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-bold font-mono-tabular">2</span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-mono-tabular text-emerald-400">
              -14% vs 24h
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--nc-text-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            CRC / Timeout
          </div>
        </Card>
      </div>

      {/* Row 2: Protocol & Controller Status */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--nc-text-secondary)]">
            02 // Protocol &amp; Controller Status
          </h2>
          <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
            7 INTERFACES MONITORED
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2.5">
          {PROTOCOL_SUMMARIES.map((p) => (
            <Card
              key={p.id}
              onClick={() =>
                setActivePage(
                  p.id === 'mqtt'
                    ? 'mqtt'
                    : p.id === 'linux'
                      ? 'linux-gateway'
                      : p.id === 'stm32' || p.id === 'esp32'
                        ? 'devices'
                        : 'protocols'
                )
              }
              className="p-3 hover:border-[#5596ff]/60 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-1 mb-1.5">
                <span className="text-xs font-semibold text-[var(--nc-text)] leading-tight">{p.name}</span>
                <StatusBadge label={p.status} tone={p.badgeTone} className="text-[9px] px-1.5 py-0" />
              </div>
              <div className="text-[11px] font-mono-tabular text-cyan-500 dark:text-cyan-400 mb-2 leading-snug">
                {p.line1}
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono-tabular pt-1.5 border-t border-[var(--nc-border)]">
                <span className="text-[var(--nc-text)] font-medium">{p.metric}</span>
                <span className="text-[var(--nc-text-muted)]">{p.updatedAgo}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Row 3: System Overview Architecture */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--nc-text-secondary)]">
            03 // System Overview Architecture
          </span>
          <div className="flex items-center gap-3 text-[10px] font-mono-tabular">
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              DATA PIPELINE HEALTHY
            </span>
            <span className="text-[var(--nc-text-muted)]">E2E LATENCY: 14ms</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
          {[
            {
              title: 'Industrial Devices',
              sub: 'VFDs, Sensors, Relays',
              footer: `${totalCount} Endpoints`,
              icon: Cpu,
              page: 'devices' as const,
              arrow: 'CAN/RS485',
            },
            {
              title: 'STM32 Controller',
              sub: 'STM32F407 RTOS',
              footer: '6 Active Nodes',
              icon: Cpu,
              page: 'io-monitoring' as const,
              arrow: 'SPI/UART',
            },
            {
              title: 'ESP32 / Linux GW',
              sub: 'RPi4-GW-01 Edge',
              footer: 'Online • 18% CPU',
              icon: Server,
              page: 'linux-gateway' as const,
              arrow: 'TLS 1.3',
            },
            {
              title: 'MQTT Broker',
              sub: 'Mosquitto :1883',
              footer: '1.2k msg/sec',
              icon: Network,
              page: 'mqtt' as const,
              arrow: 'WS/gRPC',
            },
          ].map((node, i) => {
            const Icon = node.icon
            return (
              <div key={node.title} className="flex items-center gap-2">
                <SubCard
                  onClick={() => setActivePage(node.page)}
                  className="flex-1 p-3 hover:border-[#5596ff]/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <Icon className="h-4 w-4 text-cyan-400" />
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="text-xs font-semibold text-[var(--nc-text)]">{node.title}</div>
                  <div className="text-[11px] text-[var(--nc-text-muted)] mb-1.5">{node.sub}</div>
                  <div className="text-[11px] font-mono-tabular text-emerald-400">{node.footer}</div>
                </SubCard>
                {i < 3 && (
                  <div className="hidden md:flex flex-col items-center shrink-0 text-[9px] font-mono-tabular text-cyan-400">
                    <span>{node.arrow}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Card>

      {/* Row 4: Telemetry Throughput + Error Rate + Traffic Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <Card className="lg:col-span-6 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
            <div>
              <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
                04 // TELEMETRY THROUGHPUT
              </div>
              <div className="text-sm font-semibold text-[var(--nc-text)]">
                Message Transmission &amp; Reception
              </div>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono-tabular">
              <span className="flex items-center gap-1.5 text-[var(--nc-text-secondary)]">
                <span className="h-2 w-2 rounded-full bg-[#5596ff]" /> TX (1.4k/s)
              </span>
              <span className="flex items-center gap-1.5 text-[var(--nc-text-secondary)]">
                <span className="h-2 w-2 rounded-full bg-[#22d3ee]" /> RX (1.2k/s)
              </span>
            </div>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DASHBOARD_THROUGHPUT_SERIES} margin={{ top: 5, right: 6, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="txGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5596ff" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#5596ff" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="rxGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--nc-card)',
                    borderColor: 'var(--nc-border-subtle)',
                    fontSize: '11px',
                    borderRadius: '6px',
                  }}
                />
                <Area type="monotone" dataKey="tx" stroke="#5596ff" strokeWidth={2} fill="url(#txGrad)" />
                <Area type="monotone" dataKey="rx" stroke="#22d3ee" strokeWidth={2} fill="url(#rxGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-3 p-4 flex flex-col justify-between">
          <div>
            <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
              ERROR RATE
            </div>
            <div className="text-sm font-semibold text-[var(--nc-text)] mb-1">CRC &amp; Timeout</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono-tabular">0.08%</span>
              <span className="text-[11px] font-mono-tabular text-emerald-400">-14% vs 24h</span>
            </div>
          </div>
          <div className="h-28 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DASHBOARD_ERROR_BARS} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--nc-card)',
                    borderColor: 'var(--nc-border-subtle)',
                    fontSize: '11px',
                    borderRadius: '6px',
                  }}
                />
                <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                  {DASHBOARD_ERROR_BARS.map((entry, idx) => (
                    <Cell key={idx} fill={entry.tone} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-1">
            Last 8 intervals (15m)
          </div>
        </Card>

        <Card className="lg:col-span-3 p-4 flex flex-col justify-between">
          <div>
            <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
              TRAFFIC MIX
            </div>
            <div className="text-sm font-semibold text-[var(--nc-text)]">Protocol Distribution</div>
          </div>
          <div className="flex items-center gap-3 my-2">
            <div className="h-28 w-28 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={PROTOCOL_DISTRIBUTION}
                    dataKey="value"
                    innerRadius={30}
                    outerRadius={46}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {PROTOCOL_DISTRIBUTION.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-1.5 text-xs font-mono-tabular">
              {PROTOCOL_DISTRIBUTION.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[var(--nc-text-secondary)]">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <span className="font-semibold text-[var(--nc-text)]">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Row 5: Device Overview Table + Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3">
        <Card className="xl:col-span-8 p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--nc-text-secondary)]">
              05 // Device Overview
            </span>
            <button
              type="button"
              onClick={() => setActivePage('devices')}
              className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)] hover:text-[#5596ff] cursor-pointer"
            >
              SHOWING 5 OF {totalCount} NODES →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--nc-border)] text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
                  <th className="pb-2 pr-3">DEVICE NAME</th>
                  <th className="pb-2 pr-3">DEVICE ID</th>
                  <th className="pb-2 pr-3">DEVICE TYPE</th>
                  <th className="pb-2 pr-3">PROTOCOL</th>
                  <th className="pb-2 pr-3">STATUS</th>
                  <th className="pb-2 pr-3">LAST COMM</th>
                  <th className="pb-2 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--nc-border)]">
                {DASHBOARD_OVERVIEW_NODES.map((node, idx) => {
                  const matchedDev = devices[idx]
                  return (
                    <tr key={node.id} className="hover:bg-[var(--nc-card-elevated)]/70">
                      <td className="py-2.5 pr-3 font-mono-tabular font-semibold text-[var(--nc-text)]">
                        {node.name}
                      </td>
                      <td className="py-2.5 pr-3 font-mono-tabular text-[var(--nc-text-muted)]">{node.id}</td>
                      <td className="py-2.5 pr-3 text-[var(--nc-text-secondary)]">{node.type}</td>
                      <td className="py-2.5 pr-3 font-mono-tabular text-cyan-500 dark:text-cyan-400">
                        {node.protocol}
                      </td>
                      <td className="py-2.5 pr-3">
                        <StatusBadge label={node.status} tone={statusToTone(node.status)} />
                      </td>
                      <td className="py-2.5 pr-3 font-mono-tabular text-[var(--nc-text-secondary)]">
                        {node.lastComm}
                      </td>
                      <td className="py-2.5 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => pingDevice(matchedDev ? matchedDev.id : devices[0].id)}
                        >
                          Ping
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-2 text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
            Active inventory live nodes: {onlineCount} verified in session
          </div>
        </Card>

        <Card className="xl:col-span-4 p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--nc-text-secondary)]">
              06 // Recent Activity
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="space-y-2">
            {activityFeed.slice(0, 6).map((item) => (
              <SubCard key={item.id} className="flex items-start gap-2.5 p-2.5">
                <span
                  className={cn(
                    'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border',
                    item.kind === 'disconnect'
                      ? 'border-red-500/30 bg-red-500/10 text-red-400'
                      : item.kind === 'connect'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                        : 'border-[#5596ff]/30 bg-[#5596ff]/10 text-[#5596ff]'
                  )}
                >
                  {item.kind === 'disconnect' ? (
                    <WifiOff className="h-3 w-3" />
                  ) : item.kind === 'connect' ? (
                    <Wifi className="h-3 w-3" />
                  ) : (
                    <Activity className="h-3 w-3" />
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--nc-text)] truncate">{item.title}</span>
                    <span className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] shrink-0">
                      {item.timeAgo}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)] truncate">
                    {item.detail}
                  </div>
                </div>
              </SubCard>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
