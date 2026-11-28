import { useState } from 'react'
import {
  Bell,
  CheckCircle2,
  Cpu,
  FlaskConical,
  KeyRound,
  Moon,
  RotateCcw,
  Save,
  Settings,
  Sliders,
  Sun,
  Users,
  WifiOff,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, SubCard } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { cn } from '@/lib/utils'
import type { RefreshRateMs } from '@/types/scada'

const SETTINGS_TABS = [
  { id: 'general', label: 'General', icon: Sliders },
  { id: 'mode', label: 'Operating Mode (Demo / Hardware)', icon: Cpu },
  { id: 'protocols', label: 'Protocol Defaults', icon: Settings },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'users', label: 'Users & Roles', icon: Users },
  { id: 'security', label: 'Security & API', icon: KeyRound },
] as const

type SettingsTabId = (typeof SETTINGS_TABS)[number]['id']

export function SettingsPage() {
  const {
    theme,
    setTheme,
    operatingMode,
    setOperatingMode,
    hardwareHandshake,
    runHardwareHandshake,
    compactSidebar,
    setCompactSidebar,
    refreshRateMs,
    setRefreshRateMs,
    settings,
    updateSettings,
    resetSettings,
  } = useNexcontrol()

  const [tab, setTab] = useState<SettingsTabId>('general')
  const [draft, setDraft] = useState(settings)
  const [notifyCritical, setNotifyCritical] = useState(true)
  const [notifyDisconnect, setNotifyDisconnect] = useState(true)

  const handleSave = () => {
    updateSettings(draft)
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={
          <>
            <span>SYS // CONFIG_01 /</span>
            <span className="text-emerald-400">SYNCED</span>
          </>
        }
        title="Settings"
        description="Platform preferences, operating mode, protocol defaults, security, and user management."
        rightSlot={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                resetSettings()
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </Button>
            <Button onClick={handleSave}>
              <Save className="h-3.5 w-3.5" />
              Save Changes
            </Button>
          </>
        }
      />

      {/* Settings Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[var(--nc-border)] pb-3">
        {SETTINGS_TABS.map((t) => {
          const Icon = t.icon
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer border transition-colors',
                tab === t.id
                  ? 'bg-[#5596ff] text-[#08101d] border-[#5596ff] font-semibold'
                  : 'bg-[var(--nc-card)] text-[var(--nc-text-secondary)] border-[var(--nc-border)] hover:text-[var(--nc-text)]'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          )
        })}
      </div>

      {/* Section 01: Operating Mode (Shown on General & Operating Mode tabs) */}
      {(tab === 'general' || tab === 'mode') && (
        <Card className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)]">
                <span>01 // RUNTIME ENGINE</span>
                <StatusBadge
                  label={operatingMode === 'demo' ? 'DEMO MODE ACTIVE' : 'HARDWARE STANDBY'}
                  tone={operatingMode === 'demo' ? 'cyan' : 'amber'}
                />
              </div>
              <div className="text-base font-semibold mt-0.5">
                Operating Mode (Demo vs Hardware Mode)
              </div>
              <div className="text-xs text-[var(--nc-text-muted)]">
                Select between simulated plant telemetry or live hardware-in-the-loop gateway communication.
              </div>
            </div>
            <StatusBadge
              label={operatingMode === 'demo' ? 'SIMULATION ENGINE: 60Hz' : 'GATEWAY HANDSHAKE STANDBY'}
              tone={operatingMode === 'demo' ? 'green' : 'amber'}
              dot
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Demo Mode Card */}
            <button
              type="button"
              onClick={() => setOperatingMode('demo')}
              className={cn(
                'text-left rounded-lg border p-4 transition-colors cursor-pointer flex flex-col justify-between',
                operatingMode === 'demo'
                  ? 'border-[#5596ff] bg-[#5596ff]/8'
                  : 'border-[var(--nc-border)] bg-[var(--nc-card-elevated)] hover:border-[var(--nc-border-subtle)]'
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
                      <FlaskConical className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">DEMO MODE</div>
                      <div className="text-[11px] text-cyan-400">Simulated Data &amp; Controls</div>
                    </div>
                  </div>
                  <StatusBadge
                    label={operatingMode === 'demo' ? 'ACTIVE' : 'STANDBY'}
                    tone={operatingMode === 'demo' ? 'green' : 'slate'}
                  />
                </div>
                <p className="text-xs text-[var(--nc-text-secondary)] leading-relaxed">
                  Generates synthetic Modbus TCP, CANopen, and MQTT telemetry streams for operator training and UI validation without physical PLC hardware.
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 mt-3 border-t border-[var(--nc-border)] text-[11px] font-mono-tabular text-[#5596ff]">
                <span>Virtual Nodes: 14 Online</span>
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </button>

            {/* Hardware Mode Card */}
            <button
              type="button"
              onClick={() => setOperatingMode('hardware')}
              className={cn(
                'text-left rounded-lg border p-4 transition-colors cursor-pointer flex flex-col justify-between',
                operatingMode === 'hardware'
                  ? 'border-amber-500 bg-amber-500/8'
                  : 'border-[var(--nc-border)] bg-[var(--nc-card-elevated)] hover:border-[var(--nc-border-subtle)]'
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[var(--nc-card)] border border-[var(--nc-border)] text-[var(--nc-text-secondary)]">
                      <Cpu className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">HARDWARE MODE</div>
                      <div className="text-[11px] text-[var(--nc-text-muted)]">
                        Live STM32 / ESP32 / Linux Gateway
                      </div>
                    </div>
                  </div>
                  <StatusBadge
                    label={operatingMode === 'hardware' ? 'AWAITING GW' : 'STANDBY'}
                    tone="red"
                  />
                </div>
                <p className="text-xs text-[var(--nc-text-secondary)] leading-relaxed">
                  Binds directly to physical serial/CAN interfaces and edge Linux gateways for deterministic industrial I/O control.
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 mt-3 border-t border-[var(--nc-border)] text-[11px] font-mono-tabular text-red-400">
                <span>• Gateway Disconnected — Awaiting Hardware Handshake</span>
                <WifiOff className="h-4 w-4" />
              </div>
            </button>
          </div>

          {operatingMode === 'hardware' && (
            <SubCard className="p-3 flex flex-wrap items-center justify-between gap-3 border-amber-500/40">
              <div className="text-xs font-mono-tabular text-amber-300">
                {hardwareHandshake?.message ??
                  `Ready to probe ${draft.hardwareEndpoint.linuxGatewayApi} (no fake hardware assumed).`}
              </div>
              <Button variant="secondary" size="sm" onClick={() => void runHardwareHandshake()}>
                Probe Gateway Handshake
              </Button>
            </SubCard>
          )}
        </Card>
      )}

      {/* Sections 02 & 03 */}
      {tab === 'general' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-4 space-y-4">
            <div>
              <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
                02 // INTERFACE
              </div>
              <div className="text-base font-semibold">Appearance &amp; Theme</div>
            </div>

            <div>
              <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1.5">
                COLOR THEME
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-medium cursor-pointer',
                    theme === 'light'
                      ? 'bg-[#5596ff] text-[#08101d] border-[#5596ff] font-semibold'
                      : 'bg-[var(--nc-card-elevated)] border-[var(--nc-border)] text-[var(--nc-text-secondary)]'
                  )}
                >
                  <Sun className="h-3.5 w-3.5" />
                  Light Mode
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-medium cursor-pointer',
                    theme === 'dark'
                      ? 'bg-[#5596ff] text-[#08101d] border-[#5596ff] font-semibold'
                      : 'bg-[var(--nc-card-elevated)] border-[var(--nc-border)] text-[var(--nc-text-secondary)]'
                  )}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Dark Mode
                  <span className="text-[9px] font-mono-tabular opacity-80">DEFAULT</span>
                </button>
              </div>
            </div>

            <SubCard className="p-3 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold">Sidebar Compact Mode</div>
                <div className="text-[11px] text-[var(--nc-text-muted)]">
                  Collapse navigation rail to 64px icons
                </div>
              </div>
              <Switch checked={compactSidebar} onCheckedChange={setCompactSidebar} />
            </SubCard>

            <div>
              <div className="flex justify-between text-[10px] font-mono-tabular mb-1.5">
                <span className="text-[var(--nc-text-muted)]">TELEMETRY REFRESH RATE</span>
                <span className="text-emerald-400">
                  {refreshRateMs === 100 ? '100ms (10 Hz)' : refreshRateMs === 500 ? '500ms (2 Hz)' : '1s (1 Hz)'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([100, 500, 1000] as RefreshRateMs[]).map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setRefreshRateMs(rate)}
                    className={cn(
                      'rounded-md border py-1.5 text-xs font-mono-tabular cursor-pointer',
                      refreshRateMs === rate
                        ? 'bg-[#5596ff] text-[#08101d] border-[#5596ff] font-bold'
                        : 'bg-[var(--nc-card-elevated)] border-[var(--nc-border)] text-[var(--nc-text-secondary)]'
                    )}
                  >
                    {rate === 1000 ? '1s' : `${rate}ms`}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div>
                <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
                  03 // INSTANCE METADATA
                </div>
                <div className="text-base font-semibold">General &amp; Platform Info</div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                    PLATFORM NAME
                  </label>
                  <Input
                    value={draft.platformName}
                    onChange={(e) => setDraft({ ...draft, platformName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                    ORGANIZATION / PLANT NAME
                  </label>
                  <Input
                    value={draft.organizationName}
                    onChange={(e) => setDraft({ ...draft, organizationName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                    TIMEZONE
                  </label>
                  <Select
                    className="w-full"
                    value={draft.timezone}
                    onChange={(e) => setDraft({ ...draft, timezone: e.target.value })}
                  >
                    <option>UTC / Industrial NTP (pool.ntp.org)</option>
                    <option>America/New_York (EST/EDT)</option>
                    <option>Europe/Berlin (CET)</option>
                  </Select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                    LANGUAGE
                  </label>
                  <Select
                    className="w-full"
                    value={draft.language}
                    onChange={(e) => setDraft({ ...draft, language: e.target.value })}
                  >
                    <option>English (US) — Industrial Standard</option>
                    <option>Deutsch — IEC Standard</option>
                  </Select>
                </div>
              </div>
            </div>

            <SubCard className="p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tabular">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                CORE FIRMWARE: v4.12.0-LTS
              </span>
              <span className="text-[var(--nc-text-muted)]">UPTIME: 42d 18h 11m</span>
            </SubCard>
          </Card>
        </div>
      )}

      {/* Sections 04 & 05 */}
      {(tab === 'general' || tab === 'protocols' || tab === 'users') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {(tab === 'general' || tab === 'protocols') && (
            <Card className={cn('p-4 space-y-3', tab === 'protocols' ? 'lg:col-span-12' : 'lg:col-span-7')}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
                    04 // FIELD BUS &amp; TELEMETRY
                  </div>
                  <div className="text-base font-semibold">Protocol Defaults</div>
                </div>
                <StatusBadge label="4 ACTIVE STACKS" tone="slate" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <SubCard className="p-3">
                  <div className="flex justify-between text-[10px] font-mono-tabular mb-1.5">
                    <span className="text-[var(--nc-text-muted)]">DEFAULT CAN BAUD RATE</span>
                    <span className="text-emerald-400">CAN 2.0B</span>
                  </div>
                  <Select
                    className="w-full"
                    value={draft.defaultCanBaud}
                    onChange={(e) => setDraft({ ...draft, defaultCanBaud: e.target.value })}
                  >
                    <option>500 kbps</option>
                    <option>250 kbps</option>
                    <option>1000 kbps</option>
                  </Select>
                </SubCard>

                <SubCard className="p-3">
                  <div className="flex justify-between text-[10px] font-mono-tabular mb-1.5">
                    <span className="text-[var(--nc-text-muted)]">DEFAULT RS485 BAUD RATE</span>
                    <span className="text-cyan-400">SERIAL</span>
                  </div>
                  <Select
                    className="w-full"
                    value={draft.defaultRs485Baud}
                    onChange={(e) => setDraft({ ...draft, defaultRs485Baud: e.target.value })}
                  >
                    <option>115200 8N1</option>
                    <option>38400 8E1</option>
                    <option>9600 8N1</option>
                  </Select>
                </SubCard>

                <SubCard className="p-3">
                  <div className="flex justify-between text-[10px] font-mono-tabular mb-1.5">
                    <span className="text-[var(--nc-text-muted)]">MODBUS POLL INTERVAL</span>
                    <span className="text-[var(--nc-text-muted)]">TCP/RTU</span>
                  </div>
                  <Input
                    className="font-mono-tabular"
                    value={`${draft.modbusPollIntervalMs} ms`}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        modbusPollIntervalMs: Number(e.target.value.replace(/\D/g, '')) || 100,
                      })
                    }
                  />
                </SubCard>

                <SubCard className="p-3">
                  <div className="flex justify-between text-[10px] font-mono-tabular mb-1.5">
                    <span className="text-[var(--nc-text-muted)]">MQTT BROKER PORT</span>
                    <span className="text-emerald-400">TLS 1.3</span>
                  </div>
                  <Input
                    className="font-mono-tabular"
                    value={draft.mqttBrokerPort}
                    onChange={(e) => setDraft({ ...draft, mqttBrokerPort: e.target.value })}
                  />
                </SubCard>
              </div>
            </Card>
          )}

          {(tab === 'general' || tab === 'users') && (
            <Card className={cn('p-4 space-y-3', tab === 'users' ? 'lg:col-span-12' : 'lg:col-span-5')}>
              <div>
                <div className="text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
                  05 // OPERATOR IDENTITY
                </div>
                <div className="text-base font-semibold">User Profile &amp; Role</div>
              </div>

              <SubCard className="p-3 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#5596ff]/20 border border-[#5596ff]/40 text-sm font-bold text-[#5596ff]">
                  AV
                </div>
                <div>
                  <div className="text-sm font-semibold">{draft.operatorName}</div>
                  <div className="text-[11px] font-mono-tabular text-cyan-400">{draft.operatorRole}</div>
                </div>
              </SubCard>

              <div>
                <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                  OPERATOR EMAIL
                </label>
                <Input
                  className="font-mono-tabular"
                  value={draft.operatorEmail}
                  onChange={(e) => setDraft({ ...draft, operatorEmail: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                  SESSION TIMEOUT
                </label>
                <Select
                  className="w-full"
                  value={draft.sessionTimeout}
                  onChange={(e) => setDraft({ ...draft, sessionTimeout: e.target.value })}
                >
                  <option>30 Minutes (Standard)</option>
                  <option>15 Minutes (High Security)</option>
                  <option>60 Minutes</option>
                </Select>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === 'notifications' && (
        <Card className="p-4 space-y-3">
          <div className="text-base font-semibold">Alarm &amp; Telemetry Alert Rules</div>
          <SubCard className="p-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold">Critical P1 Bus-Off &amp; Thermal Alerts</div>
              <div className="text-[11px] text-[var(--nc-text-muted)]">Trigger banner &amp; audit notification</div>
            </div>
            <Switch checked={notifyCritical} onCheckedChange={setNotifyCritical} />
          </SubCard>
          <SubCard className="p-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold">Edge Node Heartbeat Disconnect Alerts</div>
              <div className="text-[11px] text-[var(--nc-text-muted)]">Alert when STM32/ESP32 keepalive exceeds 15s</div>
            </div>
            <Switch checked={notifyDisconnect} onCheckedChange={setNotifyDisconnect} />
          </SubCard>
        </Card>
      )}

      {tab === 'security' && (
        <Card className="p-4 space-y-3">
          <div>
            <div className="text-base font-semibold">Future Hardware Integration Endpoints</div>
            <div className="text-xs text-[var(--nc-text-muted)]">
              Pre-wired adapter configuration for Supabase Realtime, MQTT over WebSockets, Linux Gateway API, and Fieldbus serial bridge.
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                SUPABASE PROJECT URL
              </label>
              <Input
                className="font-mono-tabular"
                value={draft.hardwareEndpoint.supabaseUrl}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    hardwareEndpoint: { ...draft.hardwareEndpoint, supabaseUrl: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                MQTT WEBSOCKET BROKER
              </label>
              <Input
                className="font-mono-tabular"
                value={draft.hardwareEndpoint.mqttWsBroker}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    hardwareEndpoint: { ...draft.hardwareEndpoint, mqttWsBroker: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                LINUX GATEWAY REST / WS API
              </label>
              <Input
                className="font-mono-tabular"
                value={draft.hardwareEndpoint.linuxGatewayApi}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    hardwareEndpoint: { ...draft.hardwareEndpoint, linuxGatewayApi: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                STM32 / CAN / RS485 BRIDGE WS
              </label>
              <Input
                className="font-mono-tabular"
                value={draft.hardwareEndpoint.serialBridgeWs}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    hardwareEndpoint: { ...draft.hardwareEndpoint, serialBridgeWs: e.target.value },
                  })
                }
              />
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
