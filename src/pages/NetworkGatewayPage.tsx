import { useState } from 'react'
import {
  Activity,
  ArrowRight,
  Cpu,
  Download,
  Network,
  RefreshCw,
  Terminal,
  Wifi,
} from 'lucide-react'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge, statusToTone } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, SubCard } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { GATEWAY_ROUTE_NODES, GATEWAY_RTT_SERIES, NETWORK_INTERFACES } from '@/data/mockData'
import { exportRowsToCsv } from '@/lib/utils'

export function NetworkGatewayPage() {
  const { pushToast } = useNexcontrol()
  const [consoleOpen, setConsoleOpen] = useState(false)
  const [consoleCmd, setConsoleCmd] = useState('')
  const [consoleOutput, setConsoleOutput] = useState<string[]>([
    'nexcontrol@rpi4-ind-gw-01:~$ ip -brief addr show',
    'lo               UNKNOWN        127.0.0.1/8',
    'eth0             UP             192.168.1.150/24',
    'wlan0            UP             192.168.10.1/24',
    'can0             UP             500000 bps (ERROR-ACTIVE)',
  ])

  const handleConsoleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cmd = consoleCmd.trim()
    if (!cmd) return
    let reply = `[sim-gw] Executed '${cmd}': OK (0 errors)`
    if (cmd.includes('arp')) {
      reply = '192.168.1.101 dev eth0 lladdr 00:1b:1b:4c:21:08 REACHABLE'
    } else if (cmd.includes('ping')) {
      reply = '64 bytes from 192.168.1.101: icmp_seq=1 ttl=64 time=0.91 ms'
    } else if (cmd.includes('route')) {
      reply = 'default via 192.168.1.1 dev eth0 proto static metric 100'
    }
    setConsoleOutput((prev) => [...prev, `nexcontrol@rpi4-ind-gw-01:~$ ${cmd}`, reply])
    setConsoleCmd('')
  }

  const exportRoutes = () => {
    exportRowsToCsv(
      'nexcontrol-gateway-routes.csv',
      ['IP / Subnet', 'Interface', 'Hostname', 'Protocol', 'RX/TX Packets', 'Latency', 'Status'],
      GATEWAY_ROUTE_NODES.map((r) => [r.ipOrSubnet, r.iface, r.hostname, r.protocol, r.rxTxPackets, r.latency, r.status])
    )
    pushToast({ title: 'Route Table Exported', description: 'Saved gateway leases to CSV.', tone: 'success' })
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={<span>NEXCONTROL &gt; INFRASTRUCTURE &gt; NETWORK &amp; GATEWAY</span>}
        title="Gateway Infrastructure & Fieldbus Routing"
        description="Centralized industrial network infrastructure, gateway connectivity, fieldbus interfaces, and communication health diagnostics."
        rightSlot={
          <>
            <StatusBadge label="GATEWAY LINK: ONLINE | LATENCY: 4.2ms | PACKET LOSS: 0.00%" tone="green" dot />
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                pushToast({ title: 'ARP Cache Flushed', description: 'Rebuilt neighbor table across eth0 and wlan0.', tone: 'info' })
              }
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Flush ARP
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                pushToast({ title: 'Interface Scan Complete', description: 'eth0, wlan0, can0, ttyUSB0 verified.', tone: 'success' })
              }
            >
              <Wifi className="h-3.5 w-3.5" />
              Interface Scan
            </Button>
            <Button size="sm" onClick={() => setConsoleOpen(true)}>
              <Terminal className="h-3.5 w-3.5" />
              Gateway Console
            </Button>
          </>
        }
      />

      {/* Row 1: 7 Identity KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2.5">
        {[
          { label: 'GATEWAY IDENTITY', value: 'RPI4-IND-GW-01', sub: 'ID: #GW-4982-EDGE', tone: 'text-[var(--nc-text)]' },
          { label: 'IPV4 ADDRESS', value: '192.168.1.150', sub: 'Static / eth0', tone: 'text-[#5596ff]' },
          { label: 'HARDWARE MAC', value: 'B8:27:EB:4A:91', sub: 'Verified OUI (RPI)', tone: 'text-[var(--nc-text)]' },
          { label: 'PRIMARY UPLINK', value: '1000 Mbps FD', sub: 'eth0 (Cat6 Shielded)', tone: 'text-emerald-400' },
          { label: 'SECONDARY UPLINK', value: '5GHz Mesh', sub: 'RSSI: -48 dBm', tone: 'text-cyan-400' },
          { label: 'SYSTEM UPTIME', value: '28d 14h 32m', sub: 'Zero Unscheduled Trips', tone: 'text-emerald-400' },
          { label: 'KERNEL & OS', value: 'Debian 12 rt', sub: 'PREEMPT_RT Patched', tone: 'text-[var(--nc-text)]' },
        ].map((item) => (
          <Card key={item.label} className="p-3">
            <div className="text-[9px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)] mb-1">
              {item.label}
            </div>
            <div className={`text-sm font-bold font-mono-tabular truncate ${item.tone}`}>{item.value}</div>
            <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-1 truncate">{item.sub}</div>
          </Card>
        ))}
      </div>

      {/* Row 2: Active Gateway Interconnect Topology */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#5596ff]">
              MULTI-TIER DATA FABRIC
            </div>
            <div className="text-sm font-semibold">Active Gateway Interconnect Topology</div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono-tabular">
            <span className="text-emerald-400">• ACTIVE CHANNEL</span>
            <span className="text-cyan-400">• SECURED TLS/ENCRYPTED</span>
            <span className="text-slate-400">• BUS TERMINATION OK</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-11 gap-3 items-stretch">
          {/* Field Level */}
          <SubCard className="lg:col-span-3 p-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mb-2">
                <span>FIELD LEVEL</span>
                <span>IO/L1</span>
              </div>
              <div className="space-y-2">
                <div className="rounded border border-[var(--nc-border)] bg-[var(--nc-card)] p-2.5">
                  <div className="flex items-center justify-between text-[10px] font-mono-tabular text-cyan-400">
                    <span>MCU-01</span>
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="text-xs font-semibold mt-0.5">STM32F429ZI</div>
                  <div className="text-[10px] text-[var(--nc-text-muted)] mb-1.5">Sensor Actuator Bank</div>
                  <div className="flex gap-1.5">
                    <StatusBadge label="CAN 2.0B 500K" tone="blue" />
                    <StatusBadge label="RS485-RTU" tone="slate" />
                  </div>
                </div>

                <div className="rounded border border-[var(--nc-border)] bg-[var(--nc-card)] p-2.5">
                  <div className="flex items-center justify-between text-[10px] font-mono-tabular text-cyan-400">
                    <span>IO-SLAVE-04</span>
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="text-xs font-semibold mt-0.5">Modbus RTU I/O</div>
                  <div className="text-[10px] text-[var(--nc-text-muted)] mb-1">16-Ch Opto-Isolated</div>
                  <div className="flex justify-between text-[10px] font-mono-tabular text-emerald-400">
                    <span className="text-[var(--nc-text-muted)]">Addr: 0x12</span>
                    <span>9600 8N1</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-[10px] font-mono-tabular text-emerald-400 text-center pt-2 mt-2 border-t border-[var(--nc-border)]">
              Fieldbus Latency &lt; 1.0 ms
            </div>
          </SubCard>

          <div className="hidden lg:flex lg:col-span-1 flex-col items-center justify-center text-[10px] font-mono-tabular text-emerald-400 gap-1">
            <span className="text-center">CAN / RS485</span>
            <ArrowRight className="h-4 w-4" />
          </div>

          {/* Gateway Node */}
          <SubCard className="lg:col-span-3 p-3 flex flex-col justify-between border-[#5596ff]/40">
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono-tabular mb-2">
                <span className="text-[var(--nc-text-muted)]">GATEWAY NODE</span>
                <span className="text-[#5596ff]">Raspberry Pi 4</span>
              </div>
              <div className="rounded border border-[#5596ff]/30 bg-[var(--nc-card)] p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <StatusBadge label="RPi4 CM4" tone="blue" />
                  <StatusBadge label="CORE: RT-READY" tone="green" />
                </div>
                <div className="text-sm font-bold">Dual CAN/RS485 HAT</div>
                <div className="text-[11px] text-[var(--nc-text-muted)]">MCP2515 CAN + SP3485 Isolated</div>
                <div className="space-y-1 pt-2 border-t border-[var(--nc-border)] text-[10px] font-mono-tabular">
                  <div className="flex justify-between">
                    <span className="text-[var(--nc-text-muted)]">SPI Bridge:</span>
                    <span className="text-emerald-400">10 MHz (spidev1.0) Active</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--nc-text-muted)]">UART DMA:</span>
                    <span className="text-cyan-400">(ttyAMA0) Enabled</span>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span>CPU Load: <strong>8.4%</strong></span>
                    <span>Temp: <strong className="text-emerald-400">44.2°C</strong></span>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] text-center pt-2 mt-2 border-t border-[var(--nc-border)]">
              IPC / SocketCAN: &lt;0.8 ms
            </div>
          </SubCard>

          <div className="hidden lg:flex lg:col-span-1 flex-col items-center justify-center text-[10px] font-mono-tabular text-cyan-400 gap-1">
            <span className="text-center">TCP :8883 (TLS)</span>
            <ArrowRight className="h-4 w-4" />
          </div>

          {/* Transport & Cloud */}
          <SubCard className="lg:col-span-3 p-3 flex flex-col justify-between">
            <div>
              <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mb-2">
                TRANSPORT &amp; CLOUD
              </div>
              <div className="space-y-2">
                <div className="rounded border border-[var(--nc-border)] bg-[var(--nc-card)] p-2.5">
                  <div className="text-[10px] font-mono-tabular text-cyan-400">MQTT BROKER</div>
                  <div className="text-xs font-semibold mt-0.5">Mosquitto 2.0.18</div>
                  <div className="flex justify-between text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-1">
                    <span>Port 8883</span>
                    <span className="text-emerald-400">TLS 1.3</span>
                  </div>
                </div>

                <div className="rounded border border-[var(--nc-border)] bg-[var(--nc-card)] p-2.5">
                  <div className="text-[10px] font-mono-tabular text-emerald-400">NEXCONTROL SCADA</div>
                  <div className="text-xs font-semibold mt-0.5">Enterprise Telemetry</div>
                  <div className="flex justify-between text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-1">
                    <span>gRPC / WebSockets</span>
                    <span className="text-cyan-400">Active</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-[10px] font-mono-tabular text-emerald-400 text-center pt-2 mt-2 border-t border-[var(--nc-border)]">
              Chain Reliability: 99.998%
            </div>
          </SubCard>
        </div>
      </Card>

      {/* Row 3: 4 Network Interface Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {NETWORK_INTERFACES.map((nic) => (
          <Card key={nic.id} className="p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded bg-[var(--nc-card-elevated)] border border-[var(--nc-border)] text-cyan-400">
                    {nic.id === 'can0' ? <Cpu className="h-3.5 w-3.5" /> : <Network className="h-3.5 w-3.5" />}
                  </span>
                  <div>
                    <div className="text-sm font-bold font-mono-tabular">{nic.name}</div>
                    <div className="text-[10px] text-[var(--nc-text-muted)]">{nic.subtitle}</div>
                  </div>
                </div>
                <StatusBadge label={nic.status} tone={nic.statusTone} />
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                {nic.metrics.map((m) => (
                  <SubCard key={m.label} className="p-2">
                    <div className="text-[9px] font-mono-tabular text-[var(--nc-text-muted)]">{m.label}</div>
                    <div
                      className={`text-sm font-bold font-mono-tabular mt-0.5 ${
                        m.accent === 'cyan'
                          ? 'text-cyan-400'
                          : m.accent === 'green'
                            ? 'text-emerald-400'
                            : ''
                      }`}
                    >
                      {m.value}
                    </div>
                  </SubCard>
                ))}
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t border-[var(--nc-border)] text-[11px] font-mono-tabular">
              {nic.details.map((d) => (
                <div key={d.label} className="flex justify-between gap-2">
                  <span className="text-[var(--nc-text-muted)]">{d.label}</span>
                  <span
                    className={
                      d.accent === 'green'
                        ? 'text-emerald-400'
                        : d.accent === 'cyan'
                          ? 'text-cyan-400'
                          : 'text-[var(--nc-text)]'
                    }
                  >
                    {d.value}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      {/* Row 4: RTT Trend + Quality of Service */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-7 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
                REAL-TIME TELEMETRY
              </div>
              <div className="text-sm font-semibold">Round-Trip Latency Trend (RTT)</div>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono-tabular">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <span className="h-2 w-2 rounded-full bg-cyan-400" /> Local Broker (8883)
              </span>
              <span className="flex items-center gap-1.5 text-[#5596ff]">
                <span className="h-2 w-2 rounded-full bg-[#5596ff]" /> Cloud Edge (NEXCONTROL)
              </span>
            </div>
          </div>

          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={GATEWAY_RTT_SERIES} margin={{ top: 5, right: 8, left: -24, bottom: 0 }}>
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
                <Line type="monotone" dataKey="local" stroke="#22d3ee" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="cloud" stroke="#5596ff" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="text-right text-[10px] font-mono-tabular text-emerald-400 mt-1">
            Real-time (Stable 3-6ms)
          </div>
        </Card>

        <Card className="lg:col-span-5 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
                QUALITY OF SERVICE
              </span>
              <StatusBadge label="ZERO PACKET LOSS" tone="green" />
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <SubCard className="p-3">
                <div className="text-2xl font-bold font-mono-tabular text-emerald-400">0.00 %</div>
                <div className="text-[11px] text-[var(--nc-text-muted)] mt-1">Cumulative Packet Drop Rate</div>
              </SubCard>
              <SubCard className="p-3">
                <div className="text-2xl font-bold font-mono-tabular">18,429,102</div>
                <div className="text-[11px] text-[var(--nc-text-muted)] mt-1">Validated Frames</div>
              </SubCard>
            </div>

            <div className="text-[11px] font-mono-tabular text-emerald-400 mb-3 flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5" />
              CRC / Frame Check Errors: 0 Errors (100% Integrity)
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mb-1.5">
              <span>PROTOCOL BANDWIDTH ALLOCATION</span>
              <span>Total: 61.0 MB/s</span>
            </div>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--nc-input)]">
              <div className="bg-[#5596ff]" style={{ width: '55%' }} />
              <div className="bg-cyan-400" style={{ width: '20%' }} />
              <div className="bg-emerald-400" style={{ width: '15%' }} />
              <div className="bg-amber-400" style={{ width: '10%' }} />
            </div>
            <div className="flex flex-wrap justify-between text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-1.5">
              <span>■ MQTT: 55%</span>
              <span>■ HTTP: 20%</span>
              <span>■ CAN: 15%</span>
              <span>■ SSH: 10%</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Row 5: Route Table */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <div className="text-sm font-semibold">Connected Industrial Edge Nodes &amp; Route Table</div>
            <div className="text-[11px] text-[var(--nc-text-muted)]">
              Active subnet nodes, socket endpoints, and routing table forwarding metrics.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge label="Active Leases: 6 Online" tone="green" />
            <Button variant="secondary" size="sm" onClick={exportRoutes}>
              <Download className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono-tabular">
            <thead>
              <tr className="border-b border-[var(--nc-border)] text-[10px] uppercase text-[var(--nc-text-muted)]">
                <th className="pb-2 pr-3">IP / SUBNET ADDRESS</th>
                <th className="pb-2 pr-3">INTERFACE</th>
                <th className="pb-2 pr-3">DEVICE HOSTNAME</th>
                <th className="pb-2 pr-3">ASSIGNED PROTOCOL</th>
                <th className="pb-2 pr-3">RX / TX PACKETS</th>
                <th className="pb-2 pr-3">LATENCY</th>
                <th className="pb-2 pr-3">STATUS</th>
                <th className="pb-2 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--nc-border)]">
              {GATEWAY_ROUTE_NODES.map((node) => (
                <tr key={node.hostname} className="hover:bg-[var(--nc-card-elevated)]">
                  <td className="py-2.5 pr-3 text-[var(--nc-text)]">{node.ipOrSubnet}</td>
                  <td className="py-2.5 pr-3 text-emerald-400">{node.iface}</td>
                  <td className="py-2.5 pr-3 font-semibold">{node.hostname}</td>
                  <td className="py-2.5 pr-3">
                    <StatusBadge label={node.protocol} tone="blue" />
                  </td>
                  <td className="py-2.5 pr-3 text-[var(--nc-text-secondary)]">{node.rxTxPackets}</td>
                  <td className="py-2.5 pr-3 text-emerald-400">{node.latency}</td>
                  <td className="py-2.5 pr-3">
                    <StatusBadge label={node.status} tone={statusToTone(node.status)} dot />
                  </td>
                  <td className="py-2.5 text-right space-x-1">
                    {node.actions.map((act) => (
                      <Button
                        key={act}
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          pushToast({
                            title: `${act}: ${node.hostname}`,
                            description: `Completed on ${node.iface} (${node.latency})`,
                            tone: 'info',
                          })
                        }
                      >
                        {act}
                      </Button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-2 border-t border-[var(--nc-border)] text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
          <span>Routing Engine: iproute2 / Kernel fib</span>
          <span>Forwarding: net.ipv4.ip_forward=1</span>
          <span>Filter: nftables industrial-preset-strict</span>
          <span>Default Gateway: 192.168.1.1 dev eth0 metric 100</span>
        </div>
      </Card>

      {/* Gateway Console Modal */}
      <Modal
        open={consoleOpen}
        onOpenChange={setConsoleOpen}
        title="Linux Gateway Diagnostic Console (Simulated)"
        subtitle="RPI4-IND-GW-01 • Debian 12 PREEMPT_RT"
        maxWidthClass="max-w-2xl"
      >
        <div className="nc-terminal rounded-md border border-[var(--nc-border)] p-3 font-mono-tabular text-xs text-emerald-400 h-60 overflow-y-auto space-y-1 mb-3">
          {consoleOutput.map((line, i) => (
            <div key={i} className={line.includes('$') ? 'text-cyan-300' : 'text-emerald-400'}>
              {line}
            </div>
          ))}
        </div>
        <form onSubmit={handleConsoleSubmit} className="flex gap-2">
          <Input
            className="font-mono-tabular"
            value={consoleCmd}
            onChange={(e) => setConsoleCmd(e.target.value)}
            placeholder="Type command (e.g. ip route, arp -a, ping 192.168.1.101)..."
          />
          <Button type="submit">Run</Button>
        </form>
      </Modal>
    </div>
  )
}
