import { useState } from 'react'
import {
  Cpu,
  HardDrive,
  Network,
  Power,
  RefreshCw,
  RotateCcw,
  Save,
  Server,
  Terminal,
  Thermometer,
} from 'lucide-react'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge, statusToTone } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, SubCard } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { PHYSICAL_GATEWAY_INTERFACES } from '@/data/mockData'
import { cn } from '@/lib/utils'
import type { SystemdService } from '@/types/scada'

const NET_IO_SPARK = [
  { t: 1, inb: 12.1, outb: 7.4 },
  { t: 2, inb: 13.8, outb: 8.1 },
  { t: 3, inb: 13.2, outb: 8.9 },
  { t: 4, inb: 14.5, outb: 8.2 },
  { t: 5, inb: 14.2, outb: 8.6 },
]

export function LinuxGatewayPage() {
  const {
    systemdServices,
    toggleSystemdService,
    restartSystemdService,
    restartAllDaemons,
    operatingMode,
    pushToast,
  } = useNexcontrol()

  const [configTab, setConfigTab] = useState<'network' | 'fieldbus' | 'mqtt' | 'dmesg'>('network')
  const [logModalSvc, setLogModalSvc] = useState<SystemdService | null>(null)
  const [rebootModalOpen, setRebootModalOpen] = useState(false)

  // Network config form
  const [ipv4Mode, setIpv4Mode] = useState('Static (Manual Production Setup)')
  const [staticIp, setStaticIp] = useState('192.168.1.150')
  const [gatewayDns, setGatewayDns] = useState('192.168.1.1')
  const [vpnIp, setVpnIp] = useState('10.8.4.1/32')
  const [ntpServer, setNtpServer] = useState('pool.ntp.org')
  const [firewallRule, setFirewallRule] = useState('Strict (Drop non-industrial ports)')

  const healthyCount = systemdServices.filter((s) => s.status === 'RUNNING').length

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={
          <div className="flex flex-wrap items-center gap-2">
            <span>NEXCONTROL &gt; INFRASTRUCTURE &gt; LINUX GATEWAY</span>
            <span className="rounded border border-[var(--nc-border)] bg-[var(--nc-card)] px-2 py-0.5 text-[10px]">
              • HOST: <strong className="text-[var(--nc-text)]">nex-edge-rpi4</strong> OS: Debian 12 (rt-preempt)
              KERNEL: 6.6.20-rt25-v8+ <strong className="text-emerald-400">STATUS: OPERATIONAL</strong>
            </span>
          </div>
        }
        title="Embedded Linux Gateway Node"
        description="Embedded Linux edge computing gateway administration, system telemetry, industrial daemon services, and fieldbus hardware interfaces."
        rightSlot={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                pushToast({
                  title: 'Gateway Telemetry Refreshed',
                  description: 'CPU 18.4% • SoC 44.8°C • All sysfs interfaces nominal.',
                  tone: 'info',
                })
              }
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh Telemetry
            </Button>
            <Button variant="destructive" size="sm" onClick={() => setRebootModalOpen(true)}>
              <Power className="h-3.5 w-3.5" />
              Safe Reboot
            </Button>
          </>
        }
      />

      {/* Row 1: 5 Identity Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        <Card className="p-3.5">
          <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
            GATEWAY IDENTITY
          </div>
          <div className="text-base font-bold font-mono-tabular">NEX-EDGE-GW01</div>
          <div className="text-[10px] font-mono-tabular text-cyan-400">rpi4-industrial-node01.local</div>
          <div className="text-[10px] text-[var(--nc-text-muted)] mt-2 pt-2 border-t border-[var(--nc-border)]">
            RPi 4B • 8GB LPDDR4 • Quad Cortex-A72 @ 1.8GHz
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
            NETWORK BINDINGS
          </div>
          <div className="space-y-1 text-[11px] font-mono-tabular">
            <div className="flex justify-between">
              <span className="text-[var(--nc-text-muted)]">eth0:</span>
              <span className="font-semibold">192.168.1.150</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--nc-text-muted)]">tun0 (VPN):</span>
              <span className="text-cyan-400">10.8.4.1</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--nc-text-muted)]">DNS:</span>
              <span>192.168.1.1</span>
            </div>
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
            SYSTEM UPTIME
          </div>
          <div className="text-base font-bold font-mono-tabular">42d 18h 24m</div>
          <div className="flex items-center justify-between text-[10px] font-mono-tabular mt-1">
            <span className="text-emerald-400">RT-PREEMPT</span>
            <span className="text-cyan-400">Jitter: &lt;14µs</span>
          </div>
          <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-2 pt-2 border-t border-[var(--nc-border)]">
            Booted: 2024-03-01 02:11 UTC
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
            ENGINE STATE
          </div>
          <div className="my-1">
            <StatusBadge
              label={operatingMode === 'demo' ? 'DEMO MODE' : 'HARDWARE STANDBY'}
              tone="cyan"
              dot
            />
          </div>
          <div className="text-[11px] text-[var(--nc-text-secondary)] mt-1">Simulated HW Telemetry Loop</div>
          <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-1">
            Watchdog daemon: active
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
            SOC THERMALS
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono-tabular text-emerald-400">44.8°C</span>
            <span className="text-[10px] font-mono-tabular text-emerald-400">OPTIMAL</span>
          </div>
          <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-2 pt-2 border-t border-[var(--nc-border)]">
            PWM Fan Speed: 32% (1820 RPM)
          </div>
        </Card>
      </div>

      {/* Row 2: 5 Hardware Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        <Card className="p-3.5">
          <div className="flex justify-between text-[10px] font-mono-tabular mb-2">
            <span className="text-[var(--nc-text-muted)]">CPU LOAD (BCM2711)</span>
            <span className="text-cyan-400 font-bold">18.4%</span>
          </div>
          <div className="space-y-1.5 text-[10px] font-mono-tabular">
            {[
              { core: 'Core 0', pct: 22 },
              { core: 'Core 1', pct: 17 },
              { core: 'Core 2', pct: 19 },
              { core: 'Core 3', pct: 15 },
            ].map((c) => (
              <div key={c.core} className="flex items-center gap-2">
                <span className="w-11 text-[var(--nc-text-muted)]">{c.core}</span>
                <div className="flex-1 h-1.5 rounded-full bg-[var(--nc-input)] overflow-hidden">
                  <div className="h-full bg-[#5596ff] rounded-full" style={{ width: `${c.pct}%` }} />
                </div>
                <span className="w-7 text-right">{c.pct}%</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-2 pt-2 border-t border-[var(--nc-border)]">
            <span>Freq: 1800 MHz</span>
            <span>Gov: performance</span>
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="flex justify-between text-[10px] font-mono-tabular mb-2">
            <span className="text-[var(--nc-text-muted)]">RAM UTILIZATION</span>
            <span className="text-[#5596ff] font-bold">26.9%</span>
          </div>
          <div className="space-y-1 text-[11px] font-mono-tabular">
            <div className="flex justify-between">
              <span className="text-[var(--nc-text-muted)]">Physical Used:</span>
              <span>2.1 GB / 7.8 GB</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--nc-text-muted)]">OS Buffer/Cache:</span>
              <span>1.4 GB</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--nc-text-muted)]">ZRAM Swap:</span>
              <span>0.0 MB / 4.0 GB</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--nc-text-muted)]">Shared / SHM:</span>
              <span>38.4 MB</span>
            </div>
          </div>
          <div className="flex justify-between text-[10px] font-mono-tabular mt-2 pt-2 border-t border-[var(--nc-border)]">
            <span className="text-emerald-400">ECC Parity: Active</span>
            <span>Free: 4.3 GB</span>
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="flex justify-between text-[10px] font-mono-tabular mb-2">
            <span className="text-[var(--nc-text-muted)]">EMMC / FLASH NVME</span>
            <span className="text-cyan-400 font-bold">23.1%</span>
          </div>
          <div className="space-y-1 text-[11px] font-mono-tabular">
            <div className="flex justify-between">
              <span className="text-[var(--nc-text-muted)]">Capacity:</span>
              <span>14.8 GB / 64.0 GB</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--nc-text-muted)]">Wear Level:</span>
              <span className="text-emerald-400">98% (Good)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--nc-text-muted)]">Read/Write:</span>
              <span>3.4 MB/s | 1.1 MB/s</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--nc-text-muted)]">FS:</span>
              <span>ext4 (overlayroot)</span>
            </div>
          </div>
          <div className="text-[10px] font-mono-tabular text-emerald-400 mt-2 pt-2 border-t border-[var(--nc-border)] flex items-center gap-1">
            <HardDrive className="h-3 w-3" /> Fail-safe A/B Partitioning
          </div>
        </Card>

        <Card className="p-3.5 flex flex-col justify-between">
          <div className="flex justify-between text-[10px] font-mono-tabular">
            <span className="text-[var(--nc-text-muted)]">THERMAL JUNCTION</span>
            <span className="text-emerald-400 font-bold">44.8°C</span>
          </div>
          <div className="flex flex-col items-center justify-center my-2">
            <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full border-4 border-emerald-400/70 border-b-slate-700">
              <span className="text-sm font-bold font-mono-tabular">44.8°</span>
              <span className="text-[9px] font-mono-tabular text-[var(--nc-text-muted)]">TARGET 55°</span>
            </div>
          </div>
          <div className="flex justify-between text-[10px] font-mono-tabular text-[var(--nc-text-muted)] pt-2 border-t border-[var(--nc-border)]">
            <span>Trip: 80.0°C</span>
            <span className="text-emerald-400">Fan Throttle: Safe</span>
          </div>
        </Card>

        <Card className="p-3.5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between text-[10px] font-mono-tabular mb-1">
              <span className="text-[var(--nc-text-muted)]">REAL-TIME NETWORK I/O</span>
              <span className="text-cyan-400">eth0/tun0</span>
            </div>
            <div className="flex justify-between text-xs font-mono-tabular mb-2">
              <div>
                <div className="text-[9px] text-[var(--nc-text-muted)]">INBOUND</div>
                <div className="font-bold">14.2 MB/s</div>
              </div>
              <div className="text-right">
                <div className="text-[9px] text-[var(--nc-text-muted)]">OUTBOUND</div>
                <div className="font-bold text-cyan-400">8.6 MB/s</div>
              </div>
            </div>
            <div className="h-14 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={NET_IO_SPARK}>
                  <Area type="monotone" dataKey="inb" stroke="#5596ff" fill="rgba(85,150,255,0.2)" strokeWidth={1.75} />
                  <Area type="monotone" dataKey="outb" stroke="#22d3ee" fill="rgba(34,211,238,0.15)" strokeWidth={1.75} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="flex justify-between text-[10px] font-mono-tabular text-[var(--nc-text-muted)] pt-2 border-t border-[var(--nc-border)]">
            <span>Packets: 28.4k pps</span>
            <span className="text-emerald-400">Drops: 0.00%</span>
          </div>
        </Card>
      </div>

      {/* Row 3: Industrial Daemon Services */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-cyan-400" />
            <span className="text-sm font-semibold">Industrial Daemon Services (Systemd Units)</span>
            <StatusBadge label={`${healthyCount} / ${systemdServices.length} HEALTHY`} tone="green" />
          </div>
          <Button variant="secondary" size="sm" onClick={restartAllDaemons}>
            <RotateCcw className="h-3.5 w-3.5" />
            Restart All Daemons
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {systemdServices.map((svc) => (
            <SubCard key={svc.name} className="p-3.5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-mono-tabular font-semibold">
                      <span
                        className={cn(
                          'h-2 w-2 rounded-full',
                          svc.status === 'RUNNING' ? 'bg-emerald-400' : 'bg-red-400'
                        )}
                      />
                      {svc.name}
                    </div>
                    <div className="text-[11px] text-[var(--nc-text-muted)] mt-0.5">{svc.description}</div>
                  </div>
                  <StatusBadge label={svc.status} tone={statusToTone(svc.status)} />
                </div>

                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-mono-tabular py-2 border-y border-[var(--nc-border)] my-2">
                  <div className="flex justify-between">
                    <span className="text-[var(--nc-text-muted)]">PID:</span>
                    <span>{svc.pid}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--nc-text-muted)]">{svc.memOrMetric1Label}</span>
                    <span>{svc.memOrMetric1Val}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--nc-text-muted)]">{svc.metric2Label}</span>
                    <span>{svc.metric2Val}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--nc-text-muted)]">{svc.metric3Label}</span>
                    <span className="text-emerald-400">{svc.metric3Val}</span>
                  </div>
                </div>

                <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] truncate mb-2.5">
                  {svc.footerNote}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  <Button variant="secondary" size="sm" onClick={() => restartSystemdService(svc.name)}>
                    Restart
                  </Button>
                  <Button
                    variant={svc.status === 'RUNNING' ? 'outline' : 'default'}
                    size="sm"
                    onClick={() => toggleSystemdService(svc.name)}
                  >
                    {svc.status === 'RUNNING' ? 'Stop' : 'Start'}
                  </Button>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setLogModalSvc(svc)}>
                  <Terminal className="h-3 w-3" />
                  Logs
                </Button>
              </div>
            </SubCard>
          ))}
        </div>
      </Card>

      {/* Row 4: Physical Fieldbus & Hardware Interfaces */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-cyan-400" />
            <span className="text-sm font-semibold">Physical Fieldbus &amp; Hardware Interfaces</span>
          </div>
          <span className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
            Auto-detecting sysfs nodes (/sys/class/net, /dev/tty*)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PHYSICAL_GATEWAY_INTERFACES.map((iface) => (
            <SubCard key={iface.name} className="p-3 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-1 mb-2">
                  <div>
                    <div className="text-xs font-bold font-mono-tabular">{iface.name}</div>
                    <div className="text-[10px] text-[var(--nc-text-muted)]">{iface.subtitle}</div>
                  </div>
                  <StatusBadge label={iface.badge} tone={iface.badgeTone} />
                </div>

                <div className="space-y-1 text-[10px] font-mono-tabular my-2 pt-2 border-t border-[var(--nc-border)]">
                  {iface.specs.map((s) => (
                    <div key={s.label} className="flex justify-between gap-1">
                      <span className="text-[var(--nc-text-muted)]">{s.label}</span>
                      <span className={s.accent === 'green' ? 'text-emerald-400' : ''}>{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between text-[10px] font-mono-tabular pt-2 border-t border-[var(--nc-border)] text-[var(--nc-text-muted)]">
                <span>{iface.footerLeft}</span>
                <span className="text-emerald-400">{iface.footerRight}</span>
              </div>
            </SubCard>
          ))}
        </div>
      </Card>

      {/* Row 5: Bottom Configuration Panel */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--nc-border)] pb-3 mb-4">
          <div className="flex flex-wrap gap-3 text-xs">
            {[
              { id: 'network' as const, label: 'Network Settings', icon: Network },
              { id: 'fieldbus' as const, label: 'CAN / RS485 Interface Config', icon: Cpu },
              { id: 'mqtt' as const, label: 'MQTT Bridge & Gateway', icon: Server },
              { id: 'dmesg' as const, label: 'Kernel Logs (dmesg -k)', icon: Terminal },
            ].map((t) => {
              const Icon = t.icon
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setConfigTab(t.id)}
                  className={cn(
                    'flex items-center gap-1.5 pb-1 font-medium cursor-pointer border-b-2 transition-colors',
                    configTab === t.id
                      ? 'border-[#5596ff] text-[#5596ff]'
                      : 'border-transparent text-[var(--nc-text-secondary)] hover:text-[var(--nc-text)]'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              )
            })}
          </div>
          <span className="text-[11px] font-mono-tabular text-emerald-400">• System config synced</span>
        </div>

        {configTab === 'network' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                  IPV4 ASSIGNMENT MODE
                </label>
                <Select className="w-full" value={ipv4Mode} onChange={(e) => setIpv4Mode(e.target.value)}>
                  <option>Static (Manual Production Setup)</option>
                  <option>DHCP (Managed Reservation)</option>
                </Select>
                <div className="text-[10px] text-[var(--nc-text-muted)] mt-1">
                  Recommended for high reliability SCADA field networks
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                  STATIC IP ADDRESS
                </label>
                <Input className="font-mono-tabular" value={staticIp} onChange={(e) => setStaticIp(e.target.value)} />
                <div className="text-[10px] text-[var(--nc-text-muted)] mt-1">Subnet Mask: 255.255.255.0 (/24)</div>
              </div>
              <div>
                <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                  GATEWAY ROUTER &amp; DNS
                </label>
                <Input className="font-mono-tabular" value={gatewayDns} onChange={(e) => setGatewayDns(e.target.value)} />
                <div className="text-[10px] text-[var(--nc-text-muted)] mt-1">Secondary Fallback DNS: 1.1.1.1</div>
              </div>
              <div>
                <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                  WIREGUARD VPN TUNNEL (TUN0)
                </label>
                <Input className="font-mono-tabular" value={vpnIp} onChange={(e) => setVpnIp(e.target.value)} />
                <div className="text-[10px] text-[var(--nc-text-muted)] mt-1">
                  Endpoint: vpn.nexcontrol-cloud.net:51820
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                  NTP TIME SERVER
                </label>
                <Input className="font-mono-tabular" value={ntpServer} onChange={(e) => setNtpServer(e.target.value)} />
                <div className="text-[10px] text-[var(--nc-text-muted)] mt-1">
                  PTP IEEE 1588 Hardware Timestamping: Enabled
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                  FIREWALL RULESET (NFTABLES)
                </label>
                <Select className="w-full" value={firewallRule} onChange={(e) => setFirewallRule(e.target.value)}>
                  <option>Strict (Drop non-industrial ports)</option>
                  <option>Maintenance (Allow SSH on LAN)</option>
                </Select>
                <div className="text-[10px] text-[var(--nc-text-muted)] mt-1">
                  Denies external SSH except over tun0 VPN
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--nc-border)]">
              <span className="text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">
                Configuration target: /etc/network/interfaces.d/eth0
              </span>
              <Button
                onClick={() =>
                  pushToast({
                    title: 'Network Config Reloaded',
                    description: `Applied ${staticIp} (${ipv4Mode}) to eth0.`,
                    tone: 'success',
                  })
                }
              >
                <Save className="h-3.5 w-3.5" />
                Save &amp; Reload Network
              </Button>
            </div>
          </div>
        )}

        {configTab === 'fieldbus' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <SubCard className="p-3 space-y-2">
              <div className="font-semibold">SocketCAN (can0) Kernel Parameters</div>
              <div className="font-mono-tabular text-[var(--nc-text-secondary)]">
                ip link set can0 type can bitrate 500000 restart-ms 100 berr-reporting on
              </div>
            </SubCard>
            <SubCard className="p-3 space-y-2">
              <div className="font-semibold">RS485 UART (/dev/ttyAMA1) Driver</div>
              <div className="font-mono-tabular text-[var(--nc-text-secondary)]">
                SER_RS485_ENABLED | RTS_ON_SEND | Baud 115200 8N1
              </div>
            </SubCard>
          </div>
        )}

        {configTab === 'mqtt' && (
          <div className="nc-terminal text-xs font-mono-tabular rounded p-3 border border-[var(--nc-border)]">
            connection nexcontrol-cloud-bridge | address hub.nexcontrol.industrial:8883 | bridge_protocol_version mqttv50 | topic nexcontrol/# both 1
          </div>
        )}

        {configTab === 'dmesg' && (
          <div className="nc-terminal text-[11px] font-mono-tabular text-emerald-400 rounded p-3 border border-[var(--nc-border)] space-y-1">
            <div>[    2.148902] mcp251x spi0.0 can0: MCP2515 successfully initialized.</div>
            <div>[    2.410221] bcmgenet fd580000.ethernet eth0: Link is Up - 1Gbps/Full - flow control rx/tx</div>
            <div>[    3.004118] spi_bcm2835 fe204000.spi: DMA enabled for spidev0.1 (STM32H753 bridge)</div>
          </div>
        )}
      </Card>

      {/* Journalctl Logs Modal */}
      <Modal
        open={Boolean(logModalSvc)}
        onOpenChange={(o) => !o && setLogModalSvc(null)}
        title={`journalctl -u ${logModalSvc?.name ?? ''}`}
        subtitle={logModalSvc?.description}
        maxWidthClass="max-w-2xl"
      >
        <div className="nc-terminal rounded-md border border-[var(--nc-border)] p-3 font-mono-tabular text-[11px] text-emerald-300 space-y-1 max-h-64 overflow-y-auto">
          {logModalSvc?.logs.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      </Modal>

      {/* Safe Reboot Confirmation Modal */}
      <Modal
        open={rebootModalOpen}
        onOpenChange={setRebootModalOpen}
        title="Confirm Gateway Safe Reboot"
        subtitle="Flush SQLite telemetry ring buffer and gracefully stop systemd units before reboot."
      >
        <div className="flex items-center gap-2.5 text-xs text-[var(--nc-text-secondary)] mb-4">
          <Thermometer className="h-4 w-4 text-amber-400 shrink-0" />
          <span>Active fieldbus polling will pause briefly during the simulated reboot sequence.</span>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setRebootModalOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setRebootModalOpen(false)
              pushToast({
                title: 'Safe Reboot Sequence Initiated (Simulated)',
                description: 'All buffers flushed cleanly. Gateway watchdog active.',
                tone: 'warning',
              })
            }}
          >
            Confirm Safe Reboot
          </Button>
        </div>
      </Modal>
    </div>
  )
}
