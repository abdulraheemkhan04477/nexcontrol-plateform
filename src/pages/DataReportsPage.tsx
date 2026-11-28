import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  Calendar,
  CheckCircle2,
  Cpu,
  Download,
  FileText,
  RotateCcw,
  Waypoints,
} from 'lucide-react'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge, statusToTone } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, SubCard } from '@/components/ui/card'
import { Select } from '@/components/ui/input'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { REPORT_HISTORY_SERIES, REPORT_RECORDS } from '@/data/mockData'
import { cn, downloadTextFile, exportRowsToCsv } from '@/lib/utils'

const REPORT_TABS = [
  'Device Activity',
  'Communication Reports',
  'Protocol Statistics',
  'Command History',
  'Gateway Performance',
  'Error Reports',
] as const

type ReportTab = (typeof REPORT_TABS)[number]

export function DataReportsPage() {
  const { pushToast } = useNexcontrol()
  const [activeTab, setActiveTab] = useState<ReportTab>('Device Activity')
  const [rangeFilter, setRangeFilter] = useState('Last 7 Days')
  const [deviceFilter, setDeviceFilter] = useState('All Devices & Gateways')
  const [protoFilter, setProtoFilter] = useState('All Protocols')
  const [sortDesc, setSortDesc] = useState(true)

  const filteredRecords = useMemo(() => {
    const list = REPORT_RECORDS.filter((r) => {
      const mDev = deviceFilter === 'All Devices & Gateways' || r.device === deviceFilter
      const mProto = protoFilter === 'All Protocols' || r.protocol === protoFilter
      return mDev && mProto
    })
    return sortDesc ? list : [...list].reverse()
  }, [deviceFilter, protoFilter, sortDesc])

  const handleExportCsv = () => {
    exportRowsToCsv(
      'nexcontrol-compliance-report.csv',
      ['Timestamp / Period', 'Device / Gateway', 'Protocol', 'Messages TX/RX', 'Avg Latency (ms)', 'Error Rate %', 'Uptime %', 'Status'],
      filteredRecords.map((r) => [
        r.period,
        r.device,
        r.protocol,
        r.messagesTxRx,
        r.avgLatencyMs,
        r.errorRatePct,
        r.uptimePct,
        r.status,
      ])
    )
    pushToast({ title: 'Report Exported (CSV)', description: `${activeTab} dataset downloaded.`, tone: 'success' })
  }

  const handleExportPdfReport = () => {
    const htmlSummary = `<!doctype html><html><head><title>NEXCONTROL Compliance Report</title></head><body style="font-family:sans-serif;padding:24px;"><h1>NEXCONTROL — ${activeTab} (${rangeFilter})</h1><p>Generated: ${new Date().toISOString()}</p><table border="1" cellpadding="8" cellspacing="0"><tr><th>Period</th><th>Device</th><th>Protocol</th><th>TX/RX</th><th>Latency</th><th>Uptime</th></tr>${filteredRecords
      .map(
        (r) =>
          `<tr><td>${r.period}</td><td>${r.device}</td><td>${r.protocol}</td><td>${r.messagesTxRx}</td><td>${r.avgLatencyMs} ms</td><td>${r.uptimePct}%</td></tr>`
      )
      .join('')}</table></body></html>`
    downloadTextFile('nexcontrol-compliance-report.html', htmlSummary, 'text/html;charset=utf-8;')
    pushToast({
      title: 'Compliance Report Generated',
      description: 'Printable HTML/PDF report bundle downloaded.',
      tone: 'success',
    })
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={<span>ANALYTICS &amp; COMPLIANCE / ARCHIVE NODE 04</span>}
        title="Data & Reports"
        description="Historical telemetry, protocol statistics, gateway performance, and compliance exports."
        rightSlot={
          <>
            <Button variant="secondary" onClick={handleExportCsv}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
            <Button onClick={handleExportPdfReport}>
              <FileText className="h-3.5 w-3.5" />
              Export PDF
            </Button>
          </>
        }
      />

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {REPORT_TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setActiveTab(t)}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer border transition-colors',
              activeTab === t
                ? 'bg-[#5596ff] text-[#08101d] border-[#5596ff] font-semibold'
                : 'bg-[var(--nc-card)] text-[var(--nc-text-secondary)] border-[var(--nc-border)] hover:text-[var(--nc-text)]'
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <Card className="p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[var(--nc-text-muted)]" />
            <Select value={rangeFilter} onChange={(e) => setRangeFilter(e.target.value)}>
              <option>Last 24 Hours</option>
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </Select>
          </div>
          <div className="flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-[var(--nc-text-muted)]" />
            <Select value={deviceFilter} onChange={(e) => setDeviceFilter(e.target.value)}>
              <option>All Devices &amp; Gateways</option>
              <option>GW-NORTH-01</option>
              <option>CAN-DRV-12</option>
              <option>RTU-SUB-09</option>
              <option>PLC-LINE-A4</option>
            </Select>
          </div>
          <div className="flex items-center gap-1.5">
            <Waypoints className="h-3.5 w-3.5 text-[var(--nc-text-muted)]" />
            <Select value={protoFilter} onChange={(e) => setProtoFilter(e.target.value)}>
              <option>All Protocols</option>
              <option>MQTT</option>
              <option>CAN Bus</option>
              <option>Modbus RTU</option>
              <option>RS485</option>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">
            LAST SYNC: 14:32:08 UTC
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setRangeFilter('Last 7 Days')
              setDeviceFilter('All Devices & Gateways')
              setProtoFilter('All Protocols')
            }}
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </Button>
        </div>
      </Card>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
              TOTAL MESSAGES LOGGED
            </span>
            <Activity className="h-3.5 w-3.5 text-[#5596ff]" />
          </div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-2xl font-bold font-mono-tabular">4.82M</span>
            <StatusBadge label="+12.4%" tone="green" />
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--nc-input)] overflow-hidden">
            <div className="h-full bg-[#5596ff] rounded-full" style={{ width: '78%' }} />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
              AVERAGE BUS UTILIZATION
            </span>
            <Activity className="h-3.5 w-3.5 text-cyan-400" />
          </div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-2xl font-bold font-mono-tabular">34.2%</span>
            <StatusBadge label="NOMINAL" tone="cyan" />
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--nc-input)] overflow-hidden">
            <div className="h-full bg-cyan-400 rounded-full" style={{ width: '34.2%' }} />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
              SYSTEM UPTIME
            </span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-2xl font-bold font-mono-tabular">99.94%</span>
            <StatusBadge label="SLA MET" tone="green" />
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--nc-input)] overflow-hidden">
            <div className="h-full bg-emerald-400 rounded-full" style={{ width: '99%' }} />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
              TOTAL FAULTS RECORDED
            </span>
            <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
          </div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-2xl font-bold font-mono-tabular">14</span>
            <StatusBadge label="-3 vs prev" tone="red" />
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--nc-input)] overflow-hidden">
            <div className="h-full bg-red-400 rounded-full" style={{ width: '14%' }} />
          </div>
        </Card>
      </div>

      {/* Charts Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-8 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
            <div>
              <div className="text-sm font-semibold">Protocol Traffic &amp; Throughput History</div>
              <div className="text-[11px] text-[var(--nc-text-muted)]">
                Messages per second (msg/s) across active industrial buses • {activeTab}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-tabular">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#7c9cff]" /> MQTT</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#22d3ee]" /> CAN Bus</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#22c55e]" /> Modbus RTU</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#f87171]" /> RS485</span>
            </div>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REPORT_HISTORY_SERIES} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="repMqtt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c9cff" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#7c9cff" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="repCan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.2} />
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
                <Area type="monotone" dataKey="mqtt" stroke="#7c9cff" strokeWidth={2} fill="url(#repMqtt)" />
                <Area type="monotone" dataKey="can" stroke="#22d3ee" strokeWidth={2} fill="url(#repCan)" />
                <Area type="monotone" dataKey="modbus" stroke="#22c55e" strokeWidth={1.75} fill="transparent" />
                <Area type="monotone" dataKey="rs485" stroke="#f87171" strokeDasharray="4 4" strokeWidth={1.5} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-4 flex flex-col justify-between">
          <div>
            <div className="text-sm font-semibold">Error &amp; Timeout Distribution</div>
            <div className="text-[11px] text-[var(--nc-text-muted)] mb-4">
              Fault count by protocol ({rangeFilter})
            </div>

            <div className="space-y-3">
              {[
                { name: 'Modbus RTU', detail: '6 timeouts', pct: 60, color: 'bg-red-400', text: 'text-red-400' },
                { name: 'RS485', detail: '4 CRC errs', pct: 40, color: 'bg-cyan-400', text: 'text-cyan-400' },
                { name: 'CAN Bus', detail: '3 arb lost', pct: 30, color: 'bg-[#7c9cff]', text: 'text-[#7c9cff]' },
                { name: 'MQTT', detail: '1 retry', pct: 12, color: 'bg-emerald-400', text: 'text-emerald-400' },
              ].map((row) => (
                <div key={row.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono-tabular">
                    <span>{row.name}</span>
                    <span className={row.text}>{row.detail}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--nc-input)] overflow-hidden">
                    <div className={`h-full rounded-full ${row.color}`} style={{ width: `${row.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <SubCard className="p-2.5 flex items-center justify-between text-xs mt-4">
            <span className="flex items-center gap-1.5 text-[var(--nc-text-secondary)]">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Auto-recovery rate
            </span>
            <span className="font-mono-tabular font-bold text-emerald-400">98.6%</span>
          </SubCard>
        </Card>
      </div>

      {/* Bottom Table */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <div className="text-sm font-semibold">Device Activity &amp; Telemetry Log</div>
            <div className="text-[11px] text-[var(--nc-text-muted)]">
              Showing {filteredRecords.length} aggregated gateway &amp; node records
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setSortDesc((s) => !s)}>
            <ArrowUpDown className="h-3 w-3" />
            SORT: TIMESTAMP {sortDesc ? 'DESC' : 'ASC'}
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono-tabular">
            <thead>
              <tr className="border-b border-[var(--nc-border)] text-[10px] uppercase text-[var(--nc-text-muted)]">
                <th className="pb-2 pr-3">TIMESTAMP / PERIOD</th>
                <th className="pb-2 pr-3">DEVICE / GATEWAY</th>
                <th className="pb-2 pr-3">PROTOCOL</th>
                <th className="pb-2 pr-3">MESSAGES TX / RX</th>
                <th className="pb-2 pr-3">AVG LATENCY</th>
                <th className="pb-2 pr-3">ERROR RATE</th>
                <th className="pb-2 pr-3">UPTIME %</th>
                <th className="pb-2 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--nc-border)]">
              {filteredRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-[var(--nc-card-elevated)]">
                  <td className="py-2.5 pr-3 text-[var(--nc-text-secondary)]">{rec.period}</td>
                  <td className="py-2.5 pr-3 font-semibold">{rec.device}</td>
                  <td className="py-2.5 pr-3">
                    <StatusBadge
                      label={rec.protocol}
                      tone={rec.protocol === 'MQTT' ? 'blue' : rec.protocol === 'CAN Bus' ? 'cyan' : rec.protocol === 'Modbus RTU' ? 'green' : 'amber'}
                    />
                  </td>
                  <td className="py-2.5 pr-3">{rec.messagesTxRx}</td>
                  <td className="py-2.5 pr-3">{rec.avgLatencyMs.toFixed(1)} ms</td>
                  <td
                    className={cn(
                      'py-2.5 pr-3',
                      rec.errorRatePct > 0.1 ? 'text-red-400' : 'text-emerald-400'
                    )}
                  >
                    {rec.errorRatePct.toFixed(3)}%
                  </td>
                  <td className="py-2.5 pr-3">{rec.uptimePct.toFixed(2)}%</td>
                  <td className="py-2.5 text-right">
                    <StatusBadge label={rec.status} tone={statusToTone(rec.status)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
