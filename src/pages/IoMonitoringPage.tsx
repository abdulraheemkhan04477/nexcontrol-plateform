import { useMemo, useState } from 'react'
import { Download, RefreshCw, Search, ShieldCheck, Sliders } from 'lucide-react'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, SubCard } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { cn, exportRowsToCsv } from '@/lib/utils'

type IoTab = 'ALL' | 'DI' | 'DO' | 'AI' | 'AO'

export function IoMonitoringPage() {
  const {
    digitalChannels,
    toggleDigitalChannel,
    analogChannels,
    setAnalogOutputValue,
    calibrateChannel,
    pushToast,
    operatingMode,
  } = useNexcontrol()

  const [tab, setTab] = useState<IoTab>('ALL')
  const [search, setSearch] = useState('')
  const [loopMs, setLoopMs] = useState<10 | 50>(10)

  const diList = digitalChannels.filter((c) => c.direction === 'DI')
  const doList = digitalChannels.filter((c) => c.direction === 'DO')
  const aiList = analogChannels.filter((c) => c.direction === 'AI')
  const aoList = analogChannels.filter((c) => c.direction === 'AO')

  const activeDigitalCount = digitalChannels.filter((c) => c.active).length
  const avgAnalogVoltage = (
    aiList.reduce((acc, c) => acc + (c.percent / 100) * 10, 0) / Math.max(1, aiList.length)
  ).toFixed(2)

  const registerRows = useMemo(() => {
    const combined = [
      ...digitalChannels.map((d) => ({
        id: d.id,
        name: d.name,
        type: d.direction,
        pin: `${d.pin} (Pin ${d.direction === 'DI' ? 23 + Number(d.id.slice(-1)) : 35 + Number(d.id.slice(-1))})`,
        range: d.signalRange,
        liveVal: `${d.voltage.replace(' DC', '')} (${d.stateLabel})`,
        active: d.active,
        rawHex: d.rawHex,
        mcu: d.deviceRef,
        mode: d.mode,
        modbusReg: d.modbusReg,
      })),
      ...analogChannels.map((a) => ({
        id: a.id,
        name: a.name,
        type: a.direction,
        pin: `${a.pin} (${a.direction === 'AI' ? 'ADC' : 'DAC'})`,
        range: a.signalRange,
        liveVal: `${a.value.toFixed(2)} ${a.unit} (${a.percent}%)`,
        active: true,
        rawHex: a.rawHex,
        mcu: a.deviceRef,
        mode: a.mode,
        modbusReg: a.modbusReg,
      })),
    ]

    return combined.filter((row) => {
      const matchesTab = tab === 'ALL' || row.type === tab
      const q = search.trim().toLowerCase()
      const matchesQ =
        !q ||
        row.id.toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.pin.toLowerCase().includes(q) ||
        row.modbusReg.includes(q)
      return matchesTab && matchesQ
    })
  }, [digitalChannels, analogChannels, tab, search])

  const handleExportCsv = () => {
    exportRowsToCsv(
      'nexcontrol-io-registers.csv',
      ['Pin ID', 'Tag Name', 'Type', 'Hardware Pin', 'Signal Range', 'Live Value', 'Raw Hex', 'Target MCU', 'Mode', 'Modbus Reg'],
      registerRows.map((r) => [r.id, r.name, r.type, r.pin, r.range, r.liveVal, r.rawHex, r.mcu, r.mode, r.modbusReg])
    )
    pushToast({ title: 'I/O Register Map Exported', description: `${registerRows.length} rows saved to CSV.`, tone: 'success' })
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={<span>NEXCONTROL &gt; Operations &gt; I/O Monitoring</span>}
        title="I/O Monitoring & Hardware Mapping"
        description="Real-time Digital and Analog I/O signal monitoring, pin status, voltage levels, and PLC/MCU hardware bus mapping."
        rightSlot={
          <>
            <StatusBadge label="ACTIVE CHANNELS: 32/32" tone="green" dot />
            <StatusBadge label="100HZ POLLING" tone="slate" />
            <StatusBadge label={operatingMode === 'demo' ? 'DEMO SIMULATION' : 'HW STANDBY'} tone="cyan" />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setLoopMs((m) => (m === 10 ? 50 : 10))}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {loopMs}ms Loop
            </Button>
          </>
        }
      />

      {/* Tab Strip + Legend */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 border-b border-[var(--nc-border)] pb-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'ALL', label: 'ALL (32)' },
              { id: 'DI', label: 'DIGITAL INPUTS (8)' },
              { id: 'DO', label: 'DIGITAL OUTPUTS (8)' },
              { id: 'AI', label: 'ANALOG INPUTS (8)' },
              { id: 'AO', label: 'ANALOG OUTPUTS (8)' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'rounded-md px-3 py-1.5 text-[11px] font-mono-tabular font-semibold transition-colors cursor-pointer border',
                tab === t.id
                  ? 'bg-[#5596ff] text-[#08101d] border-[#5596ff]'
                  : 'bg-[var(--nc-card)] text-[var(--nc-text-secondary)] border-[var(--nc-border)] hover:text-[var(--nc-text)]'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> HIGH / TRIGGERED
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-500" /> LOW / QUIESCENT
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-cyan-400" /> ANALOG ACTIVE
          </span>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
        <Card className="p-3.5">
          <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
            TOTAL CHANNELS
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono-tabular">32</span>
            <span className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">ONLINE</span>
          </div>
          <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-1.5">
            8 DI • 8 DO • 8 AI • 8 AO
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
            ACTIVE HIGH (TRIGGERED)
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono-tabular text-emerald-400">{activeDigitalCount}</span>
            <span className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">/ 16 DIGITAL</span>
          </div>
          <div className="text-[10px] font-mono-tabular text-emerald-400 mt-1.5">
            {((activeDigitalCount / 16) * 100).toFixed(2)}% BUS ENGAGED
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
            ANALOG AVG VOLTAGE
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono-tabular">{avgAnalogVoltage} V</span>
            <span className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">0-10V SPAN</span>
          </div>
          <div className="text-[10px] font-mono-tabular text-cyan-400 mt-1.5">16-BIT ADC ISOLATED</div>
        </Card>

        <Card className="p-3.5">
          <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
            SIGNAL HEALTH
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono-tabular">99.98%</span>
            <span className="text-[11px] font-mono-tabular text-emerald-400">CRC OK</span>
          </div>
          <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-1.5">
            PACKET DROP: 0.02% • LOW NOISE
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
            REFRESH RATE
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono-tabular">{loopMs} ms</span>
            <span className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">DMA DUAL BUFFER</span>
          </div>
          <div className="text-[10px] font-mono-tabular text-emerald-400 mt-1.5">
            JITTER &lt; 0.4ms • SYNC LOCK
          </div>
        </Card>
      </div>

      {/* DI & DO Grid */}
      {(tab === 'ALL' || tab === 'DI' || tab === 'DO') && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {(tab === 'ALL' || tab === 'DI') && (
            <Card className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="text-sm font-semibold">Digital Inputs (DI)</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono-tabular">
                  <span className="text-[var(--nc-text-muted)]">8 CHANNELS • 24V SINK/SOURCE</span>
                  <span className="text-cyan-400">STM32F407 PORT-A</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {diList.map((ch) => (
                  <SubCard
                    key={ch.id}
                    onClick={() => toggleDigitalChannel(ch.id)}
                    title="Click to simulate digital input state toggle"
                    className={cn(
                      'p-2.5 cursor-pointer transition-colors hover:border-[#5596ff]/60',
                      ch.active && 'border-emerald-500/35'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
                          <span>{ch.id}</span>
                          <span className="rounded bg-[var(--nc-card)] px-1 border border-[var(--nc-border)]">
                            {ch.modeBadge}
                          </span>
                        </div>
                        <div className="text-xs font-medium text-[var(--nc-text)] truncate mt-0.5">
                          {ch.name}
                        </div>
                        <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-1">
                          {ch.voltage} • {ch.deviceRef}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <StatusBadge
                          label={ch.stateLabel}
                          tone={ch.active ? 'green' : 'slate'}
                          dot={ch.active}
                        />
                        <div className="text-[9px] font-mono-tabular text-[var(--nc-text-muted)] mt-1">
                          {ch.subLabel}
                        </div>
                      </div>
                    </div>
                  </SubCard>
                ))}
              </div>
            </Card>
          )}

          {(tab === 'ALL' || tab === 'DO') && (
            <Card className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#5596ff]" />
                  <span className="text-sm font-semibold">Digital Outputs (DO)</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono-tabular">
                  <span className="text-[var(--nc-text-muted)]">8 RELAY / MOSFET • 24V DRIVER</span>
                  <span className="text-cyan-400">STM32F407 PORT-B</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {doList.map((ch) => (
                  <SubCard key={ch.id} className={cn('p-2.5', ch.active && 'border-emerald-500/35')}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
                          <span>{ch.id}</span>
                          <span>{ch.pin}</span>
                          <span className="rounded bg-[var(--nc-card)] px-1 border border-[var(--nc-border)] text-cyan-400">
                            {ch.modeBadge}
                          </span>
                        </div>
                        <div className="text-xs font-medium text-[var(--nc-text)] truncate mt-0.5">
                          {ch.name}
                        </div>
                        <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-1">
                          {ch.voltage} • {ch.subLabel}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Switch checked={ch.active} onCheckedChange={() => toggleDigitalChannel(ch.id)} />
                        <span
                          className={cn(
                            'text-[10px] font-mono-tabular font-bold w-6',
                            ch.active ? 'text-emerald-400' : 'text-[var(--nc-text-muted)]'
                          )}
                        >
                          {ch.active ? 'ON' : 'OFF'}
                        </span>
                      </div>
                    </div>
                  </SubCard>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* AI & AO Grid */}
      {(tab === 'ALL' || tab === 'AI' || tab === 'AO') && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {(tab === 'ALL' || tab === 'AI') && (
            <Card className={cn('p-4', tab === 'AI' ? 'xl:col-span-12' : 'xl:col-span-7')}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-cyan-400" />
                  <span className="text-sm font-semibold">Analog Inputs (AI) — Dynamic Telemetry</span>
                </div>
                <span className="text-[10px] font-mono-tabular text-cyan-400">
                  16-BIT ADC • ISOLATED SENSORS • PORT-C (PC0-PC5)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(tab === 'AI' ? aiList : aiList.slice(0, 4)).map((ch) => {
                  const chartPoints = ch.history.map((val, i) => ({ i, val }))
                  return (
                    <SubCard key={ch.id} className="p-3 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
                            <span>{ch.id}</span>
                            <span className="rounded bg-[var(--nc-card)] px-1 border border-[var(--nc-border)]">
                              {ch.pin}
                            </span>
                          </div>
                          <div className="text-xs font-semibold mt-0.5">{ch.name}</div>
                          <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-0.5">
                            {ch.spanText}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-lg font-bold font-mono-tabular text-cyan-400">
                            {ch.value.toFixed(ch.unit === 'mm/s' || ch.unit === '°C' ? 1 : 2)}{' '}
                            <span className="text-[11px] font-normal text-[var(--nc-text-muted)]">{ch.unit}</span>
                          </div>
                          <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
                            {ch.electricalText}
                          </div>
                        </div>
                      </div>

                      <div className="h-12 w-full my-1.5">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartPoints}>
                            <Area
                              type="monotone"
                              dataKey="val"
                              stroke={ch.id === 'AI-01' ? '#22c55e' : '#22d3ee'}
                              fill={ch.id === 'AI-01' ? 'rgba(34,197,94,0.16)' : 'rgba(34,211,238,0.16)'}
                              strokeWidth={1.75}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 rounded-full bg-[var(--nc-card)] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-cyan-400 transition-all"
                            style={{ width: `${Math.min(100, Math.max(2, ch.percent))}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
                          {ch.percent.toFixed(1)}%
                        </span>
                      </div>
                    </SubCard>
                  )
                })}
              </div>
            </Card>
          )}

          {(tab === 'ALL' || tab === 'AO') && (
            <Card className={cn('p-4 flex flex-col justify-between', tab === 'AO' ? 'xl:col-span-12' : 'xl:col-span-5')}>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <Sliders className="h-3.5 w-3.5 text-[#5596ff]" />
                    <span className="text-sm font-semibold">Analog Outputs (AO)</span>
                  </div>
                  <span className="text-[10px] font-mono-tabular text-cyan-400">
                    12-BIT DAC • 0-10V / 4-20mA
                  </span>
                </div>

                <div className="space-y-3">
                  {(tab === 'AO' ? aoList : aoList.slice(0, 3)).map((ch) => {
                    const pct = ((ch.value - ch.min) / (ch.max - ch.min)) * 100
                    return (
                      <SubCard key={ch.id} className="p-3 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-semibold">
                              <span className="font-mono-tabular text-[var(--nc-text-muted)] mr-1.5">{ch.id}</span>
                              {ch.name}
                            </div>
                            <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
                              {ch.spanText}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-bold font-mono-tabular text-emerald-400">
                              {ch.value.toFixed(2)} {ch.unit}
                            </div>
                            <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
                              {ch.electricalText}
                            </div>
                          </div>
                        </div>
                        <input
                          type="range"
                          min={ch.min}
                          max={ch.max}
                          step={ch.unit === 'mA' ? 0.2 : 0.1}
                          value={ch.value}
                          onChange={(e) => setAnalogOutputValue(ch.id, Number(e.target.value))}
                          className="scada-slider w-full"
                          style={{
                            background: `linear-gradient(to right, #22c55e ${pct}%, var(--nc-border) ${pct}%)`,
                          }}
                        />
                      </SubCard>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-[var(--nc-border)] text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
                <span className="flex items-center gap-1 text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  MCU: STM32F407VGT6
                </span>
                <span>BUS: SPI-DMA CH3</span>
                <span>CALIBRATED: 2025-01-14</span>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* I/O Register & Target Pin Configuration Table */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold">I/O Register &amp; Target Pin Configuration</span>
            <StatusBadge label="MODBUS REG: 40001 - 40032" tone="slate" />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nc-text-muted)]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter pin, tag, address..."
                className="pl-8 w-48"
              />
            </div>
            <Button variant="secondary" size="sm" onClick={handleExportCsv}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--nc-border)] text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
                <th className="pb-2 pr-3">PIN ID</th>
                <th className="pb-2 pr-3">TAG / PIN NAME</th>
                <th className="pb-2 pr-3">TYPE</th>
                <th className="pb-2 pr-3">HARDWARE PIN</th>
                <th className="pb-2 pr-3">SIGNAL RANGE</th>
                <th className="pb-2 pr-3">LIVE VALUE</th>
                <th className="pb-2 pr-3">RAW ADC/HEX</th>
                <th className="pb-2 pr-3">TARGET MCU</th>
                <th className="pb-2 pr-3">MODE</th>
                <th className="pb-2 pr-3">STATUS</th>
                <th className="pb-2 text-right">OVERRIDE ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--nc-border)]">
              {registerRows.slice(0, 12).map((row) => (
                <tr key={row.id} className="hover:bg-[var(--nc-card-elevated)]">
                  <td className="py-2.5 pr-3 font-mono-tabular text-[#5596ff] font-semibold">{row.id}</td>
                  <td className="py-2.5 pr-3 font-medium">{row.name}</td>
                  <td className="py-2.5 pr-3">
                    <StatusBadge
                      label={row.type}
                      tone={row.type.startsWith('D') ? 'blue' : 'cyan'}
                    />
                  </td>
                  <td className="py-2.5 pr-3 font-mono-tabular text-[var(--nc-text-secondary)]">{row.pin}</td>
                  <td className="py-2.5 pr-3 font-mono-tabular text-[var(--nc-text-muted)]">{row.range}</td>
                  <td className="py-2.5 pr-3 font-mono-tabular font-semibold text-emerald-400">
                    {row.liveVal}
                  </td>
                  <td className="py-2.5 pr-3 font-mono-tabular text-[var(--nc-text-muted)]">{row.rawHex}</td>
                  <td className="py-2.5 pr-3 font-mono-tabular text-[var(--nc-text-secondary)]">{row.mcu}</td>
                  <td className="py-2.5 pr-3 font-mono-tabular text-cyan-400">{row.mode}</td>
                  <td className="py-2.5 pr-3">
                    <StatusBadge label="OK" tone="green" />
                  </td>
                  <td className="py-2.5 text-right">
                    {row.type === 'DI' || row.type === 'DO' ? (
                      <Button
                        variant={row.type === 'DO' && row.active ? 'destructive' : 'secondary'}
                        size="sm"
                        onClick={() => toggleDigitalChannel(row.id)}
                      >
                        {row.type === 'DO' ? (row.active ? 'Trip Relay' : 'Energize') : 'Force Invert'}
                      </Button>
                    ) : (
                      <Button variant="secondary" size="sm" onClick={() => calibrateChannel(row.id)}>
                        {row.type === 'AI' ? 'Calibrate' : 'Test Force'}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-2 border-t border-[var(--nc-border)] text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
          <span>
            SHOWING {Math.min(12, registerRows.length)} OF {registerRows.length} MAPPED REGISTERS{' '}
            <strong className="text-emerald-400">BUS INTEGRITY: VERIFIED</strong>
          </span>
          <span className="text-cyan-400">• HARDWARE SYNC: DEV-STM32-001 (REV 3.2)</span>
        </div>
      </Card>
    </div>
  )
}
