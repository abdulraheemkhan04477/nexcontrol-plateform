import { useState } from 'react'
import {
  AlertTriangle,
  Cog,
  Droplets,
  FlaskConical,
  Grid,
  MoveHorizontal,
  ShieldCheck,
  ShieldOff,
  Sliders,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge, statusToTone } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, SubCard } from '@/components/ui/card'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { cn } from '@/lib/utils'

export function ControlCenterPage() {
  const {
    equipment,
    eStopEngaged,
    triggerEStop,
    resetEStop,
    toggleEquipmentPower,
    setEquipmentValue,
    toggleRelayChannel,
    commandHistory,
    executeCriticalCommand,
    settings,
    operatingMode,
    pushToast,
  } = useNexcontrol()

  const [guardTarget, setGuardTarget] = useState('MTR-01 / ALL_DRIVES')
  const [guardAction, setGuardAction] = useState('HARD_TRIP_INTERLOCK')

  const pendingCount = commandHistory.filter((c) => c.status === 'PENDING').length

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={
          <>
            <span>03 // DIRECT ACTUATION •</span>
            <span className={eStopEngaged ? 'text-red-400' : 'text-emerald-400'}>
              INTERLOCKBUS: {eStopEngaged ? 'TRIPPED' : 'ACTIVE'}
            </span>
          </>
        }
        title="Control Center"
        description="Direct equipment control, command execution, and safety interlocks."
        rightSlot={
          <>
            <div className="inline-flex items-center gap-1.5 rounded-md border border-[var(--nc-border)] bg-[var(--nc-card)] px-2.5 py-1 text-[11px] font-mono-tabular text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              PLC SYNC: 12ms
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-md border border-[var(--nc-border)] bg-[var(--nc-card)] px-2.5 py-1 text-[11px] font-mono-tabular text-[var(--nc-text-secondary)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#5596ff]" />
              OP: {settings.operatorName.toUpperCase()} (LVL-3)
            </div>
          </>
        }
      />

      {/* Safety Banner */}
      <Card className="p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-md bg-[#0891b2] px-3 py-2 text-[11px] font-mono-tabular font-bold text-white uppercase tracking-wide">
            <FlaskConical className="h-4 w-4" />
            {operatingMode === 'demo' ? 'DEMO MODE — SIMULATED CONTROLS ONLY' : 'HARDWARE STANDBY — ISOLATED'}
          </div>

          <SubCard className="flex items-center gap-2.5 px-3 py-1.5 text-[11px] font-mono-tabular">
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                eStopEngaged ? 'bg-red-500 animate-ping' : 'bg-emerald-400'
              )}
            />
            <span className="text-[var(--nc-text-muted)]">SAFETY INTERLOCK:</span>
            <span className={eStopEngaged ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
              {eStopEngaged ? 'E-STOP ENGAGED' : 'ARMED / NOMINAL'}
            </span>
          </SubCard>

          <span className="text-xs text-[var(--nc-text-secondary)]">
            Hardware relays isolated. Commands logged to simulation buffer.
          </span>
        </div>

        {eStopEngaged ? (
          <Button variant="cyan" size="lg" onClick={resetEStop}>
            <ShieldCheck className="h-4 w-4" />
            RESET E-STOP LATCH
          </Button>
        ) : (
          <Button variant="destructive" size="lg" onClick={triggerEStop}>
            <ShieldOff className="h-4 w-4" />
            EMERGENCY STOP (E-STOP)
          </Button>
        )}
      </Card>

      {/* Equipment Section */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[11px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-secondary)]">
            ACTIVE FIELD EQUIPMENT ({equipment.length} UNITS)
          </span>
          <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-cyan-400">
            ALL CONTROLS SIMULATED
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {equipment.map((unit) => {
            const Icon =
              unit.kind === 'motor'
                ? Cog
                : unit.kind === 'pump'
                  ? Droplets
                  : unit.kind === 'conveyor'
                    ? MoveHorizontal
                    : unit.kind === 'relay'
                      ? Grid
                      : Sliders

            const pct =
              unit.max > unit.min ? ((unit.value - unit.min) / (unit.max - unit.min)) * 100 : 0

            return (
              <Card key={unit.id} className="p-4 flex flex-col justify-between">
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={cn(
                          'flex h-9 w-9 items-center justify-center rounded-md border',
                          unit.enabled
                            ? 'bg-[#5596ff]/15 border-[#5596ff]/30 text-[#5596ff]'
                            : 'bg-[var(--nc-card-elevated)] border-[var(--nc-border)] text-[var(--nc-text-muted)]'
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">{unit.name}</span>
                          <span className="rounded bg-[var(--nc-card-elevated)] px-1.5 py-0.5 text-[10px] font-mono-tabular text-[var(--nc-text-muted)] border border-[var(--nc-border)]">
                            {unit.code}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] font-mono-tabular mt-0.5">
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              unit.enabled ? 'bg-emerald-400' : 'bg-slate-500'
                            )}
                          />
                          <span className={unit.enabled ? 'text-emerald-400' : 'text-[var(--nc-text-muted)]'}>
                            {unit.statusText}
                          </span>
                          <span className="text-[var(--nc-text-muted)]">• {unit.busInfo}</span>
                        </div>
                      </div>
                    </div>

                    {unit.kind === 'relay' ? (
                      <span className="text-xs font-mono-tabular text-[var(--nc-text-muted)]">4-CH</span>
                    ) : unit.kind === 'actuator' ? (
                      <span className="text-xl font-bold font-mono-tabular text-[#5596ff]">
                        {unit.value}%
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleEquipmentPower(unit.id)}
                        className={cn(
                          'rounded px-2.5 py-1 text-[10px] font-mono-tabular font-bold uppercase cursor-pointer border transition-colors',
                          unit.enabled
                            ? 'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:text-[#062012] dark:border-emerald-400'
                            : 'bg-[var(--nc-card-elevated)] text-[var(--nc-text-secondary)] border-[var(--nc-border-subtle)]'
                        )}
                      >
                        {unit.enabled ? 'ON' : 'OFF'}
                      </button>
                    )}
                  </div>

                  {/* Body Controls */}
                  {unit.kind === 'relay' && unit.channels ? (
                    <SubCard className="p-3 grid grid-cols-2 gap-2">
                      {unit.channels.map((ch) => (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => toggleRelayChannel(unit.id, ch.id)}
                          className="flex items-center justify-between rounded border border-[var(--nc-border)] bg-[var(--nc-card)] px-2.5 py-2 text-xs font-mono-tabular cursor-pointer hover:border-[#5596ff]/50"
                        >
                          <span>{ch.label}</span>
                          <span
                            className={cn(
                              'rounded px-1.5 py-0.5 text-[10px] font-bold',
                              ch.on
                                ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-[#052010]'
                                : 'bg-slate-200 text-slate-600 dark:bg-slate-600/40 dark:text-[var(--nc-text-muted)]'
                            )}
                          >
                            {ch.on ? 'ON' : 'OFF'}
                          </span>
                        </button>
                      ))}
                    </SubCard>
                  ) : unit.kind === 'actuator' ? (
                    <SubCard className="p-3 space-y-3">
                      <div className="flex items-center justify-between text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
                        <span>{unit.controlLabel}</span>
                        <span>0 — 100%</span>
                      </div>
                      <input
                        type="range"
                        min={unit.min}
                        max={unit.max}
                        step={unit.step}
                        value={unit.value}
                        onChange={(e) => setEquipmentValue(unit.id, Number(e.target.value))}
                        className="scada-slider w-full"
                      style={{
                        background: `linear-gradient(to right, var(--nc-accent) ${pct}%, var(--nc-border) ${pct}%)`,
                      }}
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setEquipmentValue(unit.id, 100)}
                        >
                          OPEN
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setEquipmentValue(unit.id, 0)}
                        >
                          CLOSE
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => {
                            setEquipmentValue(unit.id, unit.value)
                            pushToast({
                              title: `Actuator ${unit.code} Set`,
                              description: `Target stroke ${unit.value}% dispatched.`,
                              tone: 'success',
                            })
                          }}
                        >
                          SET
                        </Button>
                      </div>
                    </SubCard>
                  ) : (
                    <SubCard className="p-3 space-y-2.5">
                      <div className="flex items-end justify-between">
                        <span className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] max-w-[130px] leading-snug">
                          {unit.controlLabel}
                        </span>
                        <div className="text-right">
                          <span className="text-2xl font-bold font-mono-tabular text-[#60a5fa]">
                            {unit.kind === 'motor' ? unit.value : unit.value.toFixed(1)}
                          </span>
                          <span className="ml-1 text-[11px] font-mono-tabular text-[var(--nc-text-muted)]">
                            {unit.unit}
                          </span>
                        </div>
                      </div>
                      <input
                        type="range"
                        min={unit.min}
                        max={unit.max}
                        step={unit.step}
                        value={unit.value}
                        onChange={(e) => setEquipmentValue(unit.id, Number(e.target.value))}
                        className="scada-slider w-full"
                      style={{
                        background: `linear-gradient(to right, var(--nc-accent) ${pct}%, var(--nc-border) ${pct}%)`,
                      }}
                      />
                      <div className="flex justify-between text-[10px] font-mono-tabular text-[var(--nc-text-muted)]">
                        <span>
                          {unit.min} {unit.unit}
                        </span>
                        <span>
                          {(unit.max / 2).toFixed(unit.kind === 'motor' ? 0 : 1)} {unit.unit}
                        </span>
                        <span>
                          {unit.max} {unit.unit}
                        </span>
                      </div>
                    </SubCard>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2.5 mt-3 border-t border-[var(--nc-border)] text-[10px] font-mono-tabular">
                  <span className="text-[var(--nc-text-muted)] truncate">
                    Last: {unit.lastCommand} ({unit.lastTimestamp})
                  </span>
                  <StatusBadge label="SIM" tone="cyan" className="text-[9px] px-1.5" />
                </div>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Bottom Split: Command History + Critical Command Guard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-8 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <div className="text-sm font-semibold">Command Execution &amp; History</div>
              <div className="text-[11px] text-[var(--nc-text-muted)]">
                Real-time simulated command queue, acknowledgement status, and audit log.
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono-tabular">
              <span className="rounded bg-[var(--nc-card-elevated)] border border-[var(--nc-border)] px-2 py-1">
                PENDING QUEUE: <strong className="text-cyan-400">{pendingCount}</strong>
              </span>
              <span className="rounded bg-[var(--nc-card-elevated)] border border-[var(--nc-border)] px-2 py-1">
                ACK RATE: <strong className="text-emerald-400">100%</strong>
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--nc-border)] text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
                  <th className="pb-2 pr-3">TIMESTAMP</th>
                  <th className="pb-2 pr-3">TARGET EQUIPMENT</th>
                  <th className="pb-2 pr-3">COMMAND</th>
                  <th className="pb-2 pr-3">OPERATOR</th>
                  <th className="pb-2 text-right">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--nc-border)]">
                {commandHistory.slice(0, 6).map((cmd) => (
                  <tr key={cmd.id}>
                    <td className="py-2.5 pr-3 font-mono-tabular text-[var(--nc-text-muted)]">{cmd.timestamp}</td>
                    <td className="py-2.5 pr-3 font-medium">{cmd.targetEquipment}</td>
                    <td className="py-2.5 pr-3 font-mono-tabular text-[var(--nc-text-secondary)]">{cmd.command}</td>
                    <td className="py-2.5 pr-3 text-[var(--nc-text-secondary)]">{cmd.operator}</td>
                    <td className="py-2.5 text-right">
                      <StatusBadge label={cmd.status} tone={statusToTone(cmd.status)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-secondary)]">
                CRITICAL COMMAND GUARD
              </span>
              <StatusBadge label="PREVIEW" tone="slate" />
            </div>

            <div className="rounded-lg border border-red-500/40 bg-red-500/8 p-3.5 space-y-3">
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-red-500/20 text-red-400">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[var(--nc-text)]">Confirm Critical Action</div>
                  <div className="text-[11px] text-[var(--nc-text-secondary)]">
                    Safety interlock verification required
                  </div>
                </div>
              </div>

              <SubCard className="p-2.5 space-y-1.5 text-[11px] font-mono-tabular">
                <div className="flex justify-between">
                  <span className="text-[var(--nc-text-muted)]">TARGET:</span>
                  <span className="text-[var(--nc-text)]">{guardTarget}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--nc-text-muted)]">ACTION:</span>
                  <span className="text-red-400">{guardAction}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--nc-text-muted)]">MODE:</span>
                  <span className="text-cyan-400">SIMULATED_ONLY</span>
                </div>
              </SubCard>

              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setGuardTarget('MTR-01 / ALL_DRIVES')
                    setGuardAction('HARD_TRIP_INTERLOCK')
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => executeCriticalCommand(guardTarget, guardAction)}
                >
                  Execute (Sim)
                </Button>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[var(--nc-text-muted)] mt-3">
            Critical commands require explicit operator confirmation before dispatching to fieldbus.
          </p>
        </Card>
      </div>
    </div>
  )
}
