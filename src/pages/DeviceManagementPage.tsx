import { useMemo, useState } from 'react'
import { Cpu, Layers, Plus, RefreshCw, Search, Wifi } from 'lucide-react'
import { Line, LineChart, ResponsiveContainer } from 'recharts'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge, statusToTone } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, SubCard } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { cn } from '@/lib/utils'
import type { DeviceCategory, DeviceStatus } from '@/types/scada'

const CATEGORIES: Array<'All' | DeviceCategory> = [
  'All',
  'STM32 Controllers',
  'ESP32 Controllers',
  'CAN Devices',
  'RS485 Devices',
  'Modbus Devices',
  'Sensors',
  'Actuators',
]

const SPARK_DATA = [{ v: 18 }, { v: 19 }, { v: 21 }, { v: 20 }, { v: 22 }, { v: 24 }]

export function DeviceManagementPage() {
  const { devices, addDevice, updateDevice, pingDevice, scanBusDevices } = useNexcontrol()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ALL' | DeviceStatus>('ALL')
  const [categoryFilter, setCategoryFilter] = useState<'All' | DeviceCategory>('All')
  const [selectedId, setSelectedId] = useState(devices[0]?.id ?? 'dev-1')
  const [inspectorTab, setInspectorTab] = useState<'overview' | 'config' | 'comm'>('overview')
  const [addModalOpen, setAddModalOpen] = useState(false)

  // Add Device modal form state
  const [newName, setNewName] = useState('STM32H7-LINE-B2')
  const [newDevId, setNewDevId] = useState('DEV-STM32-014')
  const [newCategory, setNewCategory] = useState<DeviceCategory>('STM32 Controllers')
  const [newProtocol, setNewProtocol] = useState('Modbus TCP')
  const [newAddress, setNewAddress] = useState('eth0 / 192.168.1.58:502')
  const [newDesc, setNewDesc] = useState('Auxiliary Line B packaging actuator controller.')

  const filteredDevices = useMemo(() => {
    return devices.filter((d) => {
      const q = search.trim().toLowerCase()
      const matchesQ =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.deviceId.toLowerCase().includes(q) ||
        d.protocol.toLowerCase().includes(q) ||
        d.interfaceAddress.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter
      const matchesCat = categoryFilter === 'All' || d.category === categoryFilter
      return matchesQ && matchesStatus && matchesCat
    })
  }, [devices, search, statusFilter, categoryFilter])

  const selectedDevice = devices.find((d) => d.id === selectedId) ?? filteredDevices[0] ?? devices[0]

  // Local editable inspector fields synced when user switches device
  const [editPoll, setEditPoll] = useState(selectedDevice?.pollIntervalMs ?? 100)
  const [editBaud, setEditBaud] = useState(selectedDevice?.baudOrPort ?? '502 / TCP')
  const [editDesc, setEditDesc] = useState(selectedDevice?.description ?? '')

  const selectDeviceRow = (id: string) => {
    setSelectedId(id)
    const dev = devices.find((d) => d.id === id)
    if (dev) {
      setEditPoll(dev.pollIntervalMs)
      setEditBaud(dev.baudOrPort)
      setEditDesc(dev.description)
    }
  }

  const handleCreateDevice = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    addDevice({
      name: newName.trim(),
      deviceId: newDevId.trim(),
      category: newCategory,
      typeLabel: newCategory.replace(' Controllers', ' Node').replace(' Devices', ''),
      protocol: newProtocol,
      interfaceAddress: newAddress.trim(),
      status: 'ONLINE',
      lastComm: 'Just now',
      firmware: 'v4.2.1-rtos',
      uptime: '0d 00h 01m',
      latencyMs: 3.4,
      cpuLoad: 14,
      pollIntervalMs: 100,
      baudOrPort: newProtocol.includes('CAN') ? '500 kbps' : '502 / TCP',
      description: newDesc.trim(),
    })
    setAddModalOpen(false)
  }

  const onlineCount = devices.filter((d) => d.status === 'ONLINE').length
  const offlineCount = devices.filter((d) => d.status !== 'ONLINE').length

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={
          <>
            <span>01 / HARDWARE INVENTORY /</span>
            <span className="text-emerald-400">{21 + Math.max(0, onlineCount - 6)} ONLINE</span>
          </>
        }
        title="Device Management"
        description="Configure, monitor, and manage industrial controllers, gateways, and field devices."
        rightSlot={
          <>
            <Button variant="secondary" onClick={scanBusDevices}>
              <RefreshCw className="h-3.5 w-3.5" />
              Scan Bus
            </Button>
            <Button onClick={() => setAddModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              + Add Device
            </Button>
          </>
        }
      />

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)] mb-1">
              TOTAL DEVICES
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono-tabular">{devices.length + 16}</span>
              <span className="text-[11px] font-mono-tabular text-emerald-400">+2 this week</span>
            </div>
            <div className="text-[11px] text-[var(--nc-text-muted)] mt-1">Registered endpoints</div>
          </div>
          <div className="h-10 w-16">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={SPARK_DATA}>
                <Line type="monotone" dataKey="v" stroke="#5596ff" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)] mb-1">
              ONLINE DEVICES
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono-tabular">{21 + Math.max(0, onlineCount - 6)}</span>
              <span className="text-[11px] font-mono-tabular text-emerald-400">87.5%</span>
            </div>
            <div className="text-[11px] text-[var(--nc-text-muted)] mt-1">Active telemetry stream</div>
          </div>
          <div className="h-10 w-10 rounded-full border-4 border-emerald-500/80 border-t-transparent" />
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)] mb-1">
              OFFLINE DEVICES
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono-tabular">{offlineCount + 1}</span>
              <span className="text-[11px] font-mono-tabular text-red-400">12.5%</span>
            </div>
            <div className="text-[11px] text-[var(--nc-text-muted)] mt-1">Requires diagnostics</div>
          </div>
          <div className="flex items-end gap-1 h-8">
            <span className="w-1.5 h-3 bg-slate-500/50 rounded-t" />
            <span className="w-1.5 h-4 bg-slate-500/60 rounded-t" />
            <span className="w-1.5 h-5 bg-red-400/70 rounded-t" />
            <span className="w-1.5 h-7 bg-red-400 rounded-t" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)] mb-1">
              DEVICE CATEGORIES
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono-tabular">7</span>
              <span className="text-[11px] font-mono-tabular text-cyan-400">Multi-Bus</span>
            </div>
            <div className="text-[11px] text-[var(--nc-text-muted)] mt-1">PLC, MCU, Field I/O</div>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
            <Layers className="h-4 w-4" />
          </div>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="p-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nc-text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by device name, ID, protocol, or address..."
              className="pl-8"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">STATUS:</span>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | DeviceStatus)}
            >
              <option value="ALL">All Statuses</option>
              <option value="ONLINE">Online</option>
              <option value="WARNING">Warning</option>
              <option value="FAULT">Fault</option>
              <option value="OFFLINE">Offline</option>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer border',
                categoryFilter === cat
                  ? 'bg-[#c7d7fe] text-[#09111e] border-[#c7d7fe] font-semibold'
                  : 'bg-[var(--nc-card-elevated)] text-[var(--nc-text-secondary)] border-[var(--nc-border)] hover:text-[var(--nc-text)]'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      {/* Split Inventory + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <Card className="xl:col-span-8 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-[#5596ff]" />
              <span className="text-sm font-semibold">Device Inventory</span>
            </div>
            <span className="text-xs font-mono-tabular text-[var(--nc-text-muted)]">
              Showing {filteredDevices.length} of {devices.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--nc-border)] text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
                  <th className="pb-2 pr-3">DEVICE NAME</th>
                  <th className="pb-2 pr-3">DEVICE ID</th>
                  <th className="pb-2 pr-3">CATEGORY</th>
                  <th className="pb-2 pr-3">PROTOCOL</th>
                  <th className="pb-2 pr-3">INTERFACE / ADDRESS</th>
                  <th className="pb-2 text-right">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--nc-border)]">
                {filteredDevices.map((dev) => {
                  const isSel = selectedDevice?.id === dev.id
                  return (
                    <tr
                      key={dev.id}
                      onClick={() => selectDeviceRow(dev.id)}
                      className={cn(
                        'cursor-pointer transition-colors',
                        isSel ? 'bg-[#5596ff]/12' : 'hover:bg-[var(--nc-card-elevated)]'
                      )}
                    >
                      <td className="py-2.5 pr-3 font-mono-tabular font-semibold text-[var(--nc-text)]">
                        {dev.name}
                      </td>
                      <td className="py-2.5 pr-3 font-mono-tabular text-[var(--nc-text-muted)]">
                        {dev.deviceId}
                      </td>
                      <td className="py-2.5 pr-3 text-[var(--nc-text-secondary)]">{dev.category}</td>
                      <td className="py-2.5 pr-3 font-mono-tabular text-cyan-500 dark:text-cyan-400">
                        {dev.protocol}
                      </td>
                      <td className="py-2.5 pr-3 font-mono-tabular text-[var(--nc-text-secondary)]">
                        {dev.interfaceAddress}
                      </td>
                      <td className="py-2.5 text-right">
                        <StatusBadge label={dev.status} tone={statusToTone(dev.status)} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right Inspector */}
        {selectedDevice && (
          <Card className="xl:col-span-4 p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[var(--nc-border)]">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#5596ff]/15 border border-[#5596ff]/30 text-[#5596ff]">
                    <Cpu className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold truncate">{selectedDevice.name}</span>
                      <StatusBadge label={selectedDevice.status} tone={statusToTone(selectedDevice.status)} />
                    </div>
                    <div className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)] mt-0.5">
                      ID: {selectedDevice.deviceId} • {selectedDevice.category}
                    </div>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setInspectorTab('config')}
                >
                  Configure
                </Button>
              </div>

              {/* Inspector Tabs */}
              <div className="flex items-center gap-4 border-b border-[var(--nc-border)] mt-3 mb-3 text-xs">
                {[
                  { id: 'overview' as const, label: 'Overview' },
                  { id: 'config' as const, label: 'Configuration' },
                  { id: 'comm' as const, label: 'Communication Settings' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setInspectorTab(t.id)}
                    className={cn(
                      'pb-2 font-medium transition-colors cursor-pointer border-b-2 -mb-px',
                      inspectorTab === t.id
                        ? 'border-[#5596ff] text-[var(--nc-text)]'
                        : 'border-transparent text-[var(--nc-text-muted)] hover:text-[var(--nc-text)]'
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {inspectorTab === 'overview' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <SubCard className="p-2.5">
                      <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">FIRMWARE</div>
                      <div className="text-xs font-mono-tabular font-semibold mt-1">{selectedDevice.firmware}</div>
                    </SubCard>
                    <SubCard className="p-2.5">
                      <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">UPTIME</div>
                      <div className="text-xs font-mono-tabular font-semibold mt-1">{selectedDevice.uptime}</div>
                    </SubCard>
                    <SubCard className="p-2.5">
                      <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">LATENCY</div>
                      <div className="text-xs font-mono-tabular font-semibold text-emerald-400 mt-1">
                        {selectedDevice.lastPingMs ?? selectedDevice.latencyMs} ms
                      </div>
                    </SubCard>
                    <SubCard className="p-2.5">
                      <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">CPU LOAD</div>
                      <div className="text-xs font-mono-tabular font-semibold mt-1">{selectedDevice.cpuLoad}%</div>
                    </SubCard>
                  </div>

                  <SubCard className="p-3">
                    <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                      DESCRIPTION
                    </div>
                    <p className="text-xs text-[var(--nc-text-secondary)] leading-relaxed">
                      {selectedDevice.description}
                    </p>
                  </SubCard>
                </div>
              )}

              {inspectorTab === 'config' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                      POLL INTERVAL (MS)
                    </label>
                    <Input
                      type="number"
                      value={editPoll}
                      onChange={(e) => setEditPoll(Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                      DESCRIPTION
                    </label>
                    <Input value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
                  </div>
                  <Button
                    className="w-full"
                    onClick={() =>
                      updateDevice(selectedDevice.id, {
                        pollIntervalMs: editPoll,
                        description: editDesc,
                      })
                    }
                  >
                    Save Controller Config
                  </Button>
                </div>
              )}

              {inspectorTab === 'comm' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                      INTERFACE / ADDRESS
                    </label>
                    <Input value={selectedDevice.interfaceAddress} readOnly />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                      BAUD RATE / PORT
                    </label>
                    <Input value={editBaud} onChange={(e) => setEditBaud(e.target.value)} />
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => updateDevice(selectedDevice.id, { baudOrPort: editBaud })}
                  >
                    Apply Bus Parameters
                  </Button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-3 mt-4 border-t border-[var(--nc-border)]">
              <Button variant="secondary" className="flex-1" onClick={() => pingDevice(selectedDevice.id)}>
                <Wifi className="h-3.5 w-3.5" />
                Ping Node
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  updateDevice(selectedDevice.id, {
                    status: selectedDevice.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE',
                  })
                }
              >
                Toggle State
              </Button>
            </div>
          </Card>
        )}
      </div>

      {/* Add Device Modal */}
      <Modal
        open={addModalOpen}
        onOpenChange={setAddModalOpen}
        title="Register Industrial Device"
        subtitle="Add a new controller, gateway, or field sensor to the SCADA inventory."
      >
        <form onSubmit={handleCreateDevice} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                Device Name
              </label>
              <Input value={newName} onChange={(e) => setNewName(e.target.value)} required />
            </div>
            <div>
              <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                Device ID
              </label>
              <Input value={newDevId} onChange={(e) => setNewDevId(e.target.value)} required />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                Category
              </label>
              <Select
                className="w-full"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as DeviceCategory)}
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                Protocol
              </label>
              <Select className="w-full" value={newProtocol} onChange={(e) => setNewProtocol(e.target.value)}>
                <option value="Modbus TCP">Modbus TCP</option>
                <option value="Modbus RTU">Modbus RTU</option>
                <option value="CANopen">CANopen</option>
                <option value="MQTT v5.0">MQTT v5.0</option>
                <option value="OPC-UA">OPC-UA</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
              Interface / Address
            </label>
            <Input value={newAddress} onChange={(e) => setNewAddress(e.target.value)} required />
          </div>

          <div>
            <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
              Description
            </label>
            <Input value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Register Device</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
