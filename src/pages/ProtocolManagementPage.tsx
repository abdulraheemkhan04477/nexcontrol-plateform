import { useMemo, useState } from 'react'
import { Bug, CheckCircle2, Cpu, Gauge, Search, Send, Waypoints } from 'lucide-react'
import { Line, LineChart, ResponsiveContainer } from 'recharts'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge, statusToTone } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, SubCard } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { cn } from '@/lib/utils'

const CAN_LOAD_SPARK = [{ v: 26 }, { v: 31 }, { v: 29 }, { v: 36 }, { v: 33 }, { v: 34.2 }]

export function ProtocolManagementPage() {
  const {
    canFrames,
    transmitCanFrame,
    rs485Frames,
    transmitRs485Frame,
    modbusRegisters,
    writeModbusRegister,
    pushToast,
  } = useNexcontrol()

  const [protocolTab, setProtocolTab] = useState<'can' | 'rs485' | 'modbus'>('can')

  // CAN state
  const [canIdInput, setCanIdInput] = useState('0x18FF50E5')
  const [frameType, setFrameType] = useState<'Extended' | 'Standard'>('Extended')
  const [dlc, setDlc] = useState(8)
  const [dataBytes, setDataBytes] = useState('0A 1F 00 4B 88 00 00 FF')
  const [busResistor, setBusResistor] = useState(true)
  const [silentMode, setSilentMode] = useState(false)
  const [canSearch, setCanSearch] = useState('')
  const [canDirFilter, setCanDirFilter] = useState<'ALL' | 'TX' | 'RX'>('ALL')

  // RS485 state
  const [rsSlave, setRsSlave] = useState('0x01')
  const [rsBaud, setRsBaud] = useState('115200 8N1')
  const [rsPayload, setRsPayload] = useState('01 03 00 00 00 04 44 09')

  // Modbus state
  const [mbAddress, setMbAddress] = useState('40001')
  const [mbWriteVal, setMbWriteVal] = useState('1500')

  const filteredCanFrames = useMemo(() => {
    return canFrames.filter((f) => {
      const q = canSearch.trim().toLowerCase()
      const matchesQ = !q || f.canId.toLowerCase().includes(q) || f.data.toLowerCase().includes(q)
      const matchesDir = canDirFilter === 'ALL' || f.direction === canDirFilter
      return matchesQ && matchesDir
    })
  }, [canFrames, canSearch, canDirFilter])

  const handleSendCan = (e: React.FormEvent) => {
    e.preventDefault()
    if (silentMode) {
      pushToast({
        title: 'CAN Listen-Only Mode Active',
        description: 'Disable Silent / Listen-Only before transmitting frames.',
        tone: 'warning',
      })
      return
    }
    transmitCanFrame({
      canId: canIdInput.trim() || '0x18FF50E5',
      frameType,
      dlc: Math.min(8, Math.max(1, Number(dlc) || 8)),
      data: dataBytes.trim() || '00 00 00 00',
    })
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={
          <>
            <span>02 / FIELDBUS &amp; SERIAL /</span>
            <span className="text-emerald-400">BUS_CTRL_READY</span>
          </>
        }
        title="Protocol Management"
        description="Configure and monitor industrial fieldbus and serial communication protocols."
        rightSlot={
          <div className="inline-flex items-center rounded-lg border border-[var(--nc-border)] bg-[var(--nc-card)] p-1 gap-1">
            <button
              type="button"
              onClick={() => setProtocolTab('can')}
              className={cn(
                'flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors',
                protocolTab === 'can'
                  ? 'bg-[#5596ff] text-[#08101d] font-semibold'
                  : 'text-[var(--nc-text-secondary)] hover:text-[var(--nc-text)]'
              )}
            >
              <Cpu className="h-3.5 w-3.5" />
              CAN Bus
              <span className="rounded bg-black/20 px-1.5 py-0.5 text-[10px] font-mono-tabular">500k</span>
            </button>
            <button
              type="button"
              onClick={() => setProtocolTab('rs485')}
              className={cn(
                'flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors',
                protocolTab === 'rs485'
                  ? 'bg-[#5596ff] text-[#08101d] font-semibold'
                  : 'text-[var(--nc-text-secondary)] hover:text-[var(--nc-text)]'
              )}
            >
              <Waypoints className="h-3.5 w-3.5" />
              RS485
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </button>
            <button
              type="button"
              onClick={() => setProtocolTab('modbus')}
              className={cn(
                'flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors',
                protocolTab === 'modbus'
                  ? 'bg-[#5596ff] text-[#08101d] font-semibold'
                  : 'text-[var(--nc-text-secondary)] hover:text-[var(--nc-text)]'
              )}
            >
              Modbus RTU
              <span className="rounded border border-[var(--nc-border-subtle)] px-1.5 py-0.5 text-[9px] font-mono-tabular">
                MASTER
              </span>
            </button>
          </div>
        }
      />

      {protocolTab === 'can' && (
        <>
          {/* Row 1: 4 Status Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
                  CAN CONTROLLER STATUS
                </span>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xl font-bold font-mono-tabular text-emerald-400">ACTIVE</span>
                <StatusBadge label="BUS_ON" tone="green" />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono-tabular">
                <span className="text-[var(--nc-text-muted)]">Interface: can0</span>
                <span className="text-emerald-400">99.98% Uptime</span>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
                  CAN BAUD RATE
                </span>
                <Gauge className="h-4 w-4 text-[#5596ff]" />
              </div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-xl font-bold font-mono-tabular">500 kbps</span>
                <span className="text-[11px] font-mono-tabular text-cyan-400">SP: 87.5%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="h-6 flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={CAN_LOAD_SPARK}>
                      <Line type="monotone" dataKey="v" stroke="#5596ff" strokeWidth={1.75} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <span className="text-[11px] font-mono-tabular text-[var(--nc-text-secondary)]">Load: 34.2%</span>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
                  FRAME FORMAT
                </span>
                <span className="text-xs font-mono-tabular text-[#5596ff]">[ ]</span>
              </div>
              <div className="text-sm font-semibold text-[var(--nc-text)] leading-snug mb-1">
                Standard 11-bit / Extended 29-bit
              </div>
              <div className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)] mb-2">
                CAN 2.0A &amp; 2.0B Auto-Detect
              </div>
              <div className="flex gap-1.5">
                <StatusBadge label="11-BIT" tone="slate" />
                <StatusBadge label="29-BIT" tone="blue" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
                  ERROR COUNTERS
                </span>
                <Bug className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <SubCard className="p-2">
                  <div className="text-[9px] font-mono-tabular text-[var(--nc-text-muted)]">TEC</div>
                  <div className="text-lg font-bold font-mono-tabular text-emerald-400">0</div>
                </SubCard>
                <SubCard className="p-2">
                  <div className="text-[9px] font-mono-tabular text-[var(--nc-text-muted)]">REC</div>
                  <div className="text-lg font-bold font-mono-tabular">2</div>
                </SubCard>
              </div>
              <div className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">
                State: Error Active (&lt; 128)
              </div>
            </Card>
          </div>

          {/* Row 2: TX Dispatcher + Live Frame Monitor */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <Card className="lg:col-span-4 p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#5596ff]">
                    TX_DISPATCHER
                  </div>
                  <div className="text-base font-semibold">Transmit CAN Frame</div>
                </div>
                <StatusBadge label="SIMULATED" tone="cyan" />
              </div>

              <form onSubmit={handleSendCan} className="space-y-3">
                <div>
                  <label className="block text-[11px] text-[var(--nc-text-secondary)] mb-1">
                    CAN Message ID (Hex)
                  </label>
                  <Input
                    className="font-mono-tabular"
                    value={canIdInput}
                    onChange={(e) => setCanIdInput(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-[var(--nc-text-secondary)] mb-1">Frame Type</label>
                    <Select
                      className="w-full"
                      value={frameType}
                      onChange={(e) => setFrameType(e.target.value as 'Extended' | 'Standard')}
                    >
                      <option value="Extended">Extended (29-bit)</option>
                      <option value="Standard">Standard (11-bit)</option>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[var(--nc-text-secondary)] mb-1">DLC (Bytes)</label>
                    <Input
                      type="number"
                      min={1}
                      max={8}
                      className="font-mono-tabular"
                      value={dlc}
                      onChange={(e) => setDlc(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="text-[var(--nc-text-secondary)]">Data Bytes (Hex)</span>
                    <span className="font-mono-tabular text-[var(--nc-text-muted)]">8 Bytes Max</span>
                  </div>
                  <Input
                    className="font-mono-tabular"
                    value={dataBytes}
                    onChange={(e) => setDataBytes(e.target.value)}
                  />
                </div>

                <Button type="submit" className="w-full">
                  <Send className="h-3.5 w-3.5" />
                  Send Frame (Simulated)
                </Button>
              </form>

              <SubCard className="p-3 mt-4 space-y-2.5">
                <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
                  HARDWARE TERMINATION
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-tabular">120Ω Bus Resistor</span>
                  <div className="flex items-center gap-2">
                    <span className={cn('text-[10px] font-mono-tabular', busResistor ? 'text-emerald-400' : 'text-[var(--nc-text-muted)]')}>
                      {busResistor ? 'ENABLED' : 'OFF'}
                    </span>
                    <Switch checked={busResistor} onCheckedChange={setBusResistor} />
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-tabular">Silent / Listen-Only</span>
                  <div className="flex items-center gap-2">
                    <span className={cn('text-[10px] font-mono-tabular', silentMode ? 'text-amber-400' : 'text-[var(--nc-text-muted)]')}>
                      {silentMode ? 'ON' : 'OFF'}
                    </span>
                    <Switch checked={silentMode} onCheckedChange={setSilentMode} />
                  </div>
                </div>
              </SubCard>
            </Card>

            <Card className="lg:col-span-8 p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
                <div>
                  <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-cyan-400">
                    LIVE_FRAME_MONITOR
                  </div>
                  <div className="text-base font-semibold">CAN Message Stream</div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nc-text-muted)]" />
                    <Input
                      value={canSearch}
                      onChange={(e) => setCanSearch(e.target.value)}
                      placeholder="Filter ID or Data..."
                      className="pl-8 w-44"
                    />
                  </div>
                  <div className="inline-flex rounded-md border border-[var(--nc-border)] bg-[var(--nc-input)] p-0.5 text-[11px] font-mono-tabular">
                    {(['ALL', 'TX', 'RX'] as const).map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => setCanDirFilter(dir)}
                        className={cn(
                          'px-2 py-1 rounded cursor-pointer',
                          canDirFilter === dir ? 'bg-[#5596ff] text-[#08101d] font-semibold' : 'text-[var(--nc-text-secondary)]'
                        )}
                      >
                        {dir}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--nc-border)] text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
                      <th className="pb-2 pr-3">TIMESTAMP</th>
                      <th className="pb-2 pr-3">CAN ID</th>
                      <th className="pb-2 pr-3">FRAME TYPE</th>
                      <th className="pb-2 pr-3">DLC</th>
                      <th className="pb-2 pr-3">DATA</th>
                      <th className="pb-2 pr-3">DIRECTION</th>
                      <th className="pb-2 text-right">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--nc-border)] font-mono-tabular">
                    {filteredCanFrames.map((f) => (
                      <tr key={f.id} className="hover:bg-[var(--nc-card-elevated)]">
                        <td className="py-2.5 pr-3 text-[var(--nc-text-muted)]">{f.timestamp}</td>
                        <td className="py-2.5 pr-3 text-cyan-400 font-semibold">{f.canId}</td>
                        <td className="py-2.5 pr-3 font-sans text-[var(--nc-text-secondary)]">{f.frameType}</td>
                        <td className="py-2.5 pr-3">{f.dlc}</td>
                        <td className="py-2.5 pr-3 text-[var(--nc-text)]">{f.data}</td>
                        <td className="py-2.5 pr-3">
                          <StatusBadge label={f.direction} tone={f.direction === 'RX' ? 'cyan' : 'blue'} />
                        </td>
                        <td className="py-2.5 text-right">
                          <StatusBadge label={f.status} tone={statusToTone(f.status)} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </>
      )}

      {protocolTab === 'rs485' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Card className="lg:col-span-4 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono-tabular uppercase text-[#5596ff]">SERIAL_TX</div>
                <div className="text-base font-semibold">RS485 Half-Duplex Transceiver</div>
              </div>
              <StatusBadge label="ACTIVE" tone="green" />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--nc-text-secondary)] mb-1">Port &amp; Baud Rate</label>
              <Select className="w-full" value={rsBaud} onChange={(e) => setRsBaud(e.target.value)}>
                <option value="115200 8N1">/dev/ttyAMA1 • 115200 8N1</option>
                <option value="9600 8N1">/dev/ttyAMA1 • 9600 8N1</option>
                <option value="38400 8E1">/dev/ttyUSB0 • 38400 8E1</option>
              </Select>
            </div>
            <div>
              <label className="block text-[11px] text-[var(--nc-text-secondary)] mb-1">Slave Address</label>
              <Input className="font-mono-tabular" value={rsSlave} onChange={(e) => setRsSlave(e.target.value)} />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--nc-text-secondary)] mb-1">Raw Hex Frame (with CRC16)</label>
              <Input className="font-mono-tabular" value={rsPayload} onChange={(e) => setRsPayload(e.target.value)} />
            </div>
            <Button className="w-full" onClick={() => transmitRs485Frame(rsSlave, rsPayload)}>
              <Send className="h-3.5 w-3.5" />
              Transmit RS485 Frame
            </Button>
          </Card>

          <Card className="lg:col-span-8 p-4">
            <div className="text-base font-semibold mb-3">RS485 Serial Bus Monitor (/dev/ttyAMA1)</div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono-tabular">
                <thead>
                  <tr className="border-b border-[var(--nc-border)] text-[10px] uppercase text-[var(--nc-text-muted)]">
                    <th className="pb-2 pr-3">TIMESTAMP</th>
                    <th className="pb-2 pr-3">SLAVE</th>
                    <th className="pb-2 pr-3">BAUD</th>
                    <th className="pb-2 pr-3">BYTES</th>
                    <th className="pb-2 pr-3">HEX PAYLOAD</th>
                    <th className="pb-2 pr-3">DIR</th>
                    <th className="pb-2 text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--nc-border)]">
                  {rs485Frames.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-3 text-[var(--nc-text-muted)]">{r.timestamp}</td>
                      <td className="py-2.5 pr-3 text-cyan-400">{r.slaveAddr}</td>
                      <td className="py-2.5 pr-3">{r.baud}</td>
                      <td className="py-2.5 pr-3">{r.bytes}</td>
                      <td className="py-2.5 pr-3">{r.hexPayload}</td>
                      <td className="py-2.5 pr-3">
                        <StatusBadge label={r.direction} tone={r.direction === 'RX' ? 'cyan' : 'blue'} />
                      </td>
                      <td className="py-2.5 text-right">
                        <StatusBadge label={r.status} tone={statusToTone(r.status)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {protocolTab === 'modbus' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Card className="lg:col-span-4 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono-tabular uppercase text-[#5596ff]">MODBUS_MASTER</div>
                <div className="text-base font-semibold">Holding Register Write (FC06)</div>
              </div>
              <StatusBadge label="MASTER" tone="blue" />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--nc-text-secondary)] mb-1">Target Holding Register</label>
              <Select className="w-full font-mono-tabular" value={mbAddress} onChange={(e) => setMbAddress(e.target.value)}>
                {modbusRegisters
                  .filter((r) => r.rw === 'R/W')
                  .map((r) => (
                    <option key={r.address} value={r.address}>
                      {r.address} — {r.tag}
                    </option>
                  ))}
              </Select>
            </div>
            <div>
              <label className="block text-[11px] text-[var(--nc-text-secondary)] mb-1">Register Raw Value (Uint16)</label>
              <Input
                type="number"
                className="font-mono-tabular"
                value={mbWriteVal}
                onChange={(e) => setMbWriteVal(e.target.value)}
              />
            </div>
            <Button className="w-full" onClick={() => writeModbusRegister(mbAddress, Number(mbWriteVal) || 0)}>
              Write Register (Simulated FC06)
            </Button>
          </Card>

          <Card className="lg:col-span-8 p-4">
            <div className="text-base font-semibold mb-3">Modbus RTU / TCP Live Register Map</div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono-tabular">
                <thead>
                  <tr className="border-b border-[var(--nc-border)] text-[10px] uppercase text-[var(--nc-text-muted)]">
                    <th className="pb-2 pr-3">ADDRESS</th>
                    <th className="pb-2 pr-3">TAG</th>
                    <th className="pb-2 pr-3">SLAVE</th>
                    <th className="pb-2 pr-3">FC</th>
                    <th className="pb-2 pr-3">RAW</th>
                    <th className="pb-2 pr-3">SCALED</th>
                    <th className="pb-2 pr-3">ACCESS</th>
                    <th className="pb-2 text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--nc-border)]">
                  {modbusRegisters.map((reg) => (
                    <tr key={reg.address}>
                      <td className="py-2.5 pr-3 text-cyan-400 font-semibold">{reg.address}</td>
                      <td className="py-2.5 pr-3">{reg.tag}</td>
                      <td className="py-2.5 pr-3">0x0{reg.slaveId}</td>
                      <td className="py-2.5 pr-3 text-[var(--nc-text-muted)]">{reg.fc}</td>
                      <td className="py-2.5 pr-3">{reg.rawValue}</td>
                      <td className="py-2.5 pr-3 text-emerald-400">{reg.scaledValue}</td>
                      <td className="py-2.5 pr-3">{reg.rw}</td>
                      <td className="py-2.5 text-right">
                        <StatusBadge label={reg.status} tone={statusToTone(reg.status)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
