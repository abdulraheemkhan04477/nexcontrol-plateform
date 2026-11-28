import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  DEFAULT_SETTINGS,
  INITIAL_ACTIVITY_FEED,
  INITIAL_ALARMS,
  INITIAL_ANALOG_CHANNELS,
  INITIAL_CAN_FRAMES,
  INITIAL_COMMAND_HISTORY,
  INITIAL_COMM_FRAMES,
  INITIAL_DEVICES,
  INITIAL_DIGITAL_CHANNELS,
  INITIAL_EQUIPMENT,
  INITIAL_MODBUS_REGISTERS,
  INITIAL_MQTT_STREAM,
  INITIAL_MQTT_TOPICS,
  INITIAL_RS485_FRAMES,
  INITIAL_SYSTEMD_SERVICES,
} from '@/data/mockData'
import { HardwareBridgeService, type HardwareHandshakeResult } from '@/services/hardwareBridge'
import type {
  ActivityFeedItem,
  AlarmEvent,
  AnalogChannel,
  CanFrame,
  CommandLogEntry,
  CommStreamFrame,
  DigitalChannel,
  EquipmentUnit,
  ModbusRegister,
  MqttStreamPacket,
  MqttTopic,
  NavPageId,
  OperatingMode,
  PlatformSettings,
  RefreshRateMs,
  Rs485Frame,
  ScadaDevice,
  SystemdService,
  ThemeMode,
  ToastNotice,
} from '@/types/scada'
import { formatTimestampMs } from '@/lib/utils'

interface NexcontrolContextValue {
  activePage: NavPageId
  setActivePage: (page: NavPageId) => void
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  operatingMode: OperatingMode
  setOperatingMode: (mode: OperatingMode) => void
  hardwareHandshake: HardwareHandshakeResult | null
  runHardwareHandshake: () => Promise<void>
  compactSidebar: boolean
  setCompactSidebar: (compact: boolean) => void
  mobileSidebarOpen: boolean
  setMobileSidebarOpen: (open: boolean) => void
  refreshRateMs: RefreshRateMs
  setRefreshRateMs: (rate: RefreshRateMs) => void
  utcClock: string
  eStopEngaged: boolean
  triggerEStop: () => void
  resetEStop: () => void
  devices: ScadaDevice[]
  addDevice: (device: Omit<ScadaDevice, 'id'>) => void
  updateDevice: (id: string, patch: Partial<ScadaDevice>) => void
  pingDevice: (id: string) => void
  scanBusDevices: () => void
  canFrames: CanFrame[]
  transmitCanFrame: (frame: Omit<CanFrame, 'id' | 'timestamp' | 'direction' | 'status'>) => void
  rs485Frames: Rs485Frame[]
  transmitRs485Frame: (slaveAddr: string, hexPayload: string) => void
  modbusRegisters: ModbusRegister[]
  writeModbusRegister: (address: string, newValue: number) => void
  equipment: EquipmentUnit[]
  toggleEquipmentPower: (id: string) => void
  setEquipmentValue: (id: string, value: number) => void
  toggleRelayChannel: (unitId: string, channelId: string) => void
  commandHistory: CommandLogEntry[]
  executeCriticalCommand: (target: string, action: string) => void
  digitalChannels: DigitalChannel[]
  toggleDigitalChannel: (id: string) => void
  analogChannels: AnalogChannel[]
  setAnalogOutputValue: (id: string, value: number) => void
  calibrateChannel: (id: string) => void
  mqttTopics: MqttTopic[]
  registerMqttTopic: (topic: Omit<MqttTopic, 'id'>) => void
  toggleTopicMute: (id: string) => void
  mqttStream: MqttStreamPacket[]
  publishMqttMessage: (topic: string, qos: string, payload: string, retain: boolean) => void
  systemdServices: SystemdService[]
  toggleSystemdService: (name: string) => void
  restartSystemdService: (name: string) => void
  restartAllDaemons: () => void
  commStream: CommStreamFrame[]
  commStreamPaused: boolean
  setCommStreamPaused: (paused: boolean) => void
  clearCommStream: () => void
  alarms: AlarmEvent[]
  acknowledgeAlarm: (id: string) => void
  resolveAlarm: (id: string) => void
  acknowledgeAllAlarms: () => void
  activityFeed: ActivityFeedItem[]
  syncAllNodes: () => void
  settings: PlatformSettings
  updateSettings: (patch: Partial<PlatformSettings>) => void
  resetSettings: () => void
  toasts: ToastNotice[]
  pushToast: (notice: Omit<ToastNotice, 'id'>) => void
  dismissToast: (id: string) => void
  globalSearchQuery: string
  setGlobalSearchQuery: (q: string) => void
}

const NexcontrolContext = createContext<NexcontrolContextValue | null>(null)

export function NexcontrolProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<NavPageId>('dashboard')
  const [theme, setThemeState] = useState<ThemeMode>('dark')
  const [operatingMode, setOperatingModeState] = useState<OperatingMode>('demo')
  const [hardwareHandshake, setHardwareHandshake] = useState<HardwareHandshakeResult | null>(null)
  const [compactSidebar, setCompactSidebar] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [refreshRateMs, setRefreshRateMs] = useState<RefreshRateMs>(500)
  const [utcClock, setUtcClock] = useState(() => new Date().toISOString().slice(11, 19) + ' UTC')
  const [eStopEngaged, setEStopEngaged] = useState(false)

  const [devices, setDevices] = useState<ScadaDevice[]>(INITIAL_DEVICES)
  const [canFrames, setCanFrames] = useState<CanFrame[]>(INITIAL_CAN_FRAMES)
  const [rs485Frames, setRs485Frames] = useState<Rs485Frame[]>(INITIAL_RS485_FRAMES)
  const [modbusRegisters, setModbusRegisters] = useState<ModbusRegister[]>(INITIAL_MODBUS_REGISTERS)
  const [equipment, setEquipment] = useState<EquipmentUnit[]>(INITIAL_EQUIPMENT)
  const [commandHistory, setCommandHistory] = useState<CommandLogEntry[]>(INITIAL_COMMAND_HISTORY)
  const [digitalChannels, setDigitalChannels] = useState<DigitalChannel[]>(INITIAL_DIGITAL_CHANNELS)
  const [analogChannels, setAnalogChannels] = useState<AnalogChannel[]>(INITIAL_ANALOG_CHANNELS)
  const [mqttTopics, setMqttTopics] = useState<MqttTopic[]>(INITIAL_MQTT_TOPICS)
  const [mqttStream, setMqttStream] = useState<MqttStreamPacket[]>(INITIAL_MQTT_STREAM)
  const [systemdServices, setSystemdServices] = useState<SystemdService[]>(INITIAL_SYSTEMD_SERVICES)
  const [commStream, setCommStream] = useState<CommStreamFrame[]>(INITIAL_COMM_FRAMES)
  const [commStreamPaused, setCommStreamPaused] = useState(false)
  const [alarms, setAlarms] = useState<AlarmEvent[]>(INITIAL_ALARMS)
  const [activityFeed, setActivityFeed] = useState<ActivityFeedItem[]>(INITIAL_ACTIVITY_FEED)
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_SETTINGS)
  const [toasts, setToasts] = useState<ToastNotice[]>([])
  const [globalSearchQuery, setGlobalSearchQuery] = useState('')

  const pushToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev.slice(-3), { ...notice, id }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3600)
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // Sync HTML class for Tailwind Dark/Light mode
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [theme])

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next)
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const runHardwareHandshake = useCallback(async () => {
    const result = await HardwareBridgeService.probeHandshake(settings)
    setHardwareHandshake(result)
    pushToast({
      title: 'Hardware Mode Standby',
      description: result.message,
      tone: 'warning',
    })
  }, [settings, pushToast])

  const setOperatingMode = useCallback(
    (mode: OperatingMode) => {
      setOperatingModeState(mode)
      if (mode === 'hardware') {
        void runHardwareHandshake()
      } else {
        pushToast({
          title: 'Demo Simulation Engine Active',
          description: 'Synthetic Modbus, CANopen, and MQTT streams resumed at 60Hz.',
          tone: 'info',
        })
      }
    },
    [runHardwareHandshake, pushToast]
  )

  // Live UTC Clock
  useEffect(() => {
    const timer = setInterval(() => {
      setUtcClock(new Date().toISOString().slice(11, 19) + ' UTC')
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Live Demo Mode telemetry simulation tick (respects refreshRateMs & commStreamPaused)
  useEffect(() => {
    if (operatingMode !== 'demo') return
    const intervalMs = Math.max(refreshRateMs * 3, 1200)
    const timer = setInterval(() => {
      const ts = formatTimestampMs()

      // Subtle analog input drift
      setAnalogChannels((prev) =>
        prev.map((ch) => {
          if (ch.direction !== 'AI') return ch
          const jitter = (Math.random() - 0.5) * (ch.max - ch.min) * 0.012
          const nextVal = Number(Math.min(ch.max, Math.max(ch.min, ch.value + jitter)).toFixed(2))
          const pct = Number((((nextVal - ch.min) / (ch.max - ch.min)) * 100).toFixed(1))
          return {
            ...ch,
            value: nextVal,
            percent: pct,
            history: [...ch.history.slice(-7), nextVal],
          }
        })
      )

      if (!commStreamPaused) {
        const samplePool: Array<Omit<CommStreamFrame, 'id' | 'timestamp'>> = [
          {
            dir: 'RX',
            protocol: 'CAN',
            iface: 'can0',
            nodeId: '0x18FF50E5',
            dlc: 8,
            rawHex: '04 A2 1F 00 7C 88 01 FF',
            decodedSummary: 'VFD_01 Speed: 1450 RPM | Torque: 42%',
            status: 'OK',
          },
          {
            dir: 'TX',
            protocol: 'Modbus',
            iface: 'eth0:502',
            nodeId: '192.168.1.41',
            dlc: 12,
            rawHex: '00 1B 00 00 00 06 01 03 00 00 00 08',
            decodedSummary: 'Modbus-TCP Poll Holding Reg 40001-40008',
            status: 'OK',
          },
          {
            dir: 'RX',
            protocol: 'RS485',
            iface: 'ttyAMA1',
            nodeId: 'Slave 0x01',
            dlc: 13,
            rawHex: '01 03 08 09 62 00 E4 01 F4 00 32 B8 4A',
            decodedSummary: 'Power Meter Busbar 240.2V | 50.0 Hz',
            status: 'OK',
          },
          {
            dir: 'RX',
            protocol: 'MQTT',
            iface: 'mqtts:8883',
            nodeId: 'ESP32-NODE-04',
            dlc: 68,
            rawHex: '7B 22 63 68 30 22 3A 34 2E 31 32 7D',
            decodedSummary: 'Telemetry Publish nexcontrol/device/esp32/data',
            status: 'OK',
          },
        ]
        const chosen = samplePool[Math.floor(Math.random() * samplePool.length)]
        setCommStream((prev) => [{ ...chosen, id: `cm-${Date.now()}`, timestamp: ts }, ...prev.slice(0, 29)])
      }
    }, intervalMs)

    return () => clearInterval(timer)
  }, [operatingMode, refreshRateMs, commStreamPaused])

  const addDevice = useCallback(
    (device: Omit<ScadaDevice, 'id'>) => {
      const id = `dev-${Date.now()}`
      setDevices((prev) => [{ ...device, id }, ...prev])
      setActivityFeed((prev) => [
        {
          id: `act-${Date.now()}`,
          title: 'Device registered',
          detail: `${device.name} (${device.protocol})`,
          timeAgo: 'Just now',
          kind: 'connect',
        },
        ...prev.slice(0, 7),
      ])
      pushToast({ title: 'Device Registered', description: `${device.name} added to inventory.`, tone: 'success' })
    },
    [pushToast]
  )

  const updateDevice = useCallback(
    (id: string, patch: Partial<ScadaDevice>) => {
      setDevices((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)))
      pushToast({ title: 'Device Configuration Saved', description: 'Controller parameters updated.', tone: 'success' })
    },
    [pushToast]
  )

  const pingDevice = useCallback(
    (id: string) => {
      const target = devices.find((d) => d.id === id)
      if (!target) return
      if (operatingMode === 'hardware') {
        pushToast({
          title: `Ping Blocked (Hardware Standby)`,
          description: `Gateway disconnected; cannot ICMP/fieldbus ping ${target.name}.`,
          tone: 'warning',
        })
        return
      }
      const rtt = target.status === 'FAULT' ? 0 : Number((1.1 + Math.random() * 6.5).toFixed(1))
      setDevices((prev) =>
        prev.map((d) =>
          d.id === id
            ? { ...d, lastPingMs: rtt, lastComm: d.status === 'FAULT' ? d.lastComm : 'Just now' }
            : d
        )
      )
      pushToast({
        title: target.status === 'FAULT' ? `Ping Timeout: ${target.name}` : `Ping Reply: ${target.name}`,
        description: target.status === 'FAULT' ? 'No response from fieldbus endpoint.' : `RTT ${rtt} ms (${target.protocol})`,
        tone: target.status === 'FAULT' ? 'error' : 'success',
      })
    },
    [devices, operatingMode, pushToast]
  )

  const scanBusDevices = useCallback(() => {
    pushToast({
      title: 'Fieldbus Discovery Scan Complete',
      description: `Verified ${devices.length} endpoints across CAN0, RS485, and Ethernet.`,
      tone: 'info',
    })
  }, [devices.length, pushToast])

  const transmitCanFrame = useCallback(
    (frame: Omit<CanFrame, 'id' | 'timestamp' | 'direction' | 'status'>) => {
      const ts = formatTimestampMs()
      const newFrame: CanFrame = {
        ...frame,
        id: `cf-${Date.now()}`,
        timestamp: ts,
        direction: 'TX',
        status: 'OK',
      }
      setCanFrames((prev) => [newFrame, ...prev.slice(0, 29)])
      setCommStream((prev) => [
        {
          id: `cm-tx-${Date.now()}`,
          timestamp: ts,
          dir: 'TX',
          protocol: 'CAN',
          iface: 'can0',
          nodeId: frame.canId,
          dlc: frame.dlc,
          rawHex: frame.data,
          decodedSummary: `Operator TX (${frame.frameType})`,
          status: 'OK',
        },
        ...prev.slice(0, 29),
      ])
      pushToast({ title: 'CAN Frame Dispatched (Simulated)', description: `ID ${frame.canId} • DLC ${frame.dlc}`, tone: 'success' })
    },
    [pushToast]
  )

  const transmitRs485Frame = useCallback(
    (slaveAddr: string, hexPayload: string) => {
      const ts = formatTimestampMs()
      const newFrame: Rs485Frame = {
        id: `rs-${Date.now()}`,
        timestamp: ts,
        slaveAddr,
        baud: settings.defaultRs485Baud,
        bytes: hexPayload.trim().split(/\s+/).filter(Boolean).length,
        hexPayload,
        direction: 'TX',
        status: 'OK',
      }
      setRs485Frames((prev) => [newFrame, ...prev.slice(0, 24)])
      pushToast({ title: 'RS485 Frame Sent (Simulated)', description: `Slave ${slaveAddr} @ ${settings.defaultRs485Baud}`, tone: 'success' })
    },
    [settings.defaultRs485Baud, pushToast]
  )

  const writeModbusRegister = useCallback(
    (address: string, newValue: number) => {
      setModbusRegisters((prev) =>
        prev.map((reg) =>
          reg.address === address
            ? {
                ...reg,
                rawValue: newValue,
                scaledValue: reg.unit === 'bar' ? `${(newValue / 100).toFixed(2)} bar` : `${newValue} ${reg.unit}`,
              }
            : reg
        )
      )
      pushToast({ title: `Modbus FC06 Write OK`, description: `Register ${address} updated to ${newValue}`, tone: 'success' })
    },
    [pushToast]
  )

  const appendCommandLog = useCallback((targetEquipment: string, command: string, status: CommandLogEntry['status'] = 'ACKNOWLEDGED') => {
    const ts = new Date().toISOString().slice(11, 19)
    setCommandHistory((prev) => [
      {
        id: `cmd-${Date.now()}`,
        timestamp: ts,
        targetEquipment,
        command,
        operator: settings.operatorName,
        status,
      },
      ...prev.slice(0, 19),
    ])
  }, [settings.operatorName])

  const triggerEStop = useCallback(() => {
    setEStopEngaged(true)
    const ts = new Date().toISOString().slice(11, 19)
    setEquipment((prev) =>
      prev.map((u) => ({
        ...u,
        enabled: false,
        statusText: 'E-STOP HALT',
        value: u.kind === 'relay' ? 0 : u.min,
        lastCommand: 'EMERGENCY_STOP',
        lastTimestamp: ts,
        channels: u.channels?.map((c) => ({ ...c, on: false })),
      }))
    )
    appendCommandLog('ALL_DRIVES / INTERLOCK', 'HARD_TRIP_E_STOP', 'ACKNOWLEDGED')
    setAlarms((prev) => [
      {
        id: `alm-${Date.now()}`,
        code: `EVT-${Math.floor(9045 + Math.random() * 50)}`,
        severity: 'CRITICAL',
        timestamp: `${new Date().toISOString().slice(0, 10)} ${formatTimestampMs()}`,
        sourceDevice: 'INTERLOCK-BUS-01',
        protocol: 'Safety Bus',
        description: 'Emergency Stop (E-STOP) Engaged by Operator — Field drives halted',
        resolution: 'Unacknowledged',
        errorCounter: 'INTERLOCK: TRIPPED',
        rawFrame: 'safety0  0x001 [2] FF 00 // E_STOP_LATCHED_BY_OPERATOR',
        recommendedActions: [
          'Inspect physical E-Stop pushbuttons and perimeter light curtains.',
          'Reset E-Stop latch from Control Center once plant floor is clear.',
        ],
      },
      ...prev,
    ])
    pushToast({
      title: 'EMERGENCY STOP ENGAGED',
      description: 'All simulated actuators, motors, and relays de-energized.',
      tone: 'error',
    })
  }, [appendCommandLog, pushToast])

  const resetEStop = useCallback(() => {
    setEStopEngaged(false)
    const ts = new Date().toISOString().slice(11, 19)
    setEquipment((prev) =>
      prev.map((u) => ({
        ...u,
        statusText: u.enabled ? 'RUNNING' : 'STANDBY',
        lastCommand: 'INTERLOCK_RESET',
        lastTimestamp: ts,
      }))
    )
    appendCommandLog('INTERLOCK-BUS-01', 'RESET_E_STOP_LATCH', 'SIMULATED')
    pushToast({ title: 'Safety Interlock Reset', description: 'Equipment returned to standby. Manual start required.', tone: 'info' })
  }, [appendCommandLog, pushToast])

  const toggleEquipmentPower = useCallback(
    (id: string) => {
      if (eStopEngaged) {
        pushToast({ title: 'Interlock Active', description: 'Reset E-Stop before energizing equipment.', tone: 'warning' })
        return
      }
      const ts = new Date().toISOString().slice(11, 19)
      setEquipment((prev) =>
        prev.map((u) => {
          if (u.id !== id) return u
          const nextEnabled = !u.enabled
          const cmd = `${nextEnabled ? 'START' : 'HALT'}_${u.code.replace('-', '_')}`
          appendCommandLog(`${u.name} (${u.code})`, cmd, 'ACKNOWLEDGED')
          return {
            ...u,
            enabled: nextEnabled,
            statusText: nextEnabled ? (u.kind === 'relay' ? 'ACTIVE' : 'RUNNING') : 'STANDBY',
            lastCommand: cmd,
            lastTimestamp: ts,
          }
        })
      )
    },
    [eStopEngaged, appendCommandLog, pushToast]
  )

  const setEquipmentValue = useCallback(
    (id: string, value: number) => {
      if (eStopEngaged) return
      const ts = new Date().toISOString().slice(11, 19)
      setEquipment((prev) =>
        prev.map((u) => {
          if (u.id !== id) return u
          const cmd =
            u.kind === 'motor'
              ? `SET_SPEED ${value} ${u.unit}`
              : u.kind === 'pump'
                ? `SET_PRESSURE ${value} ${u.unit}`
                : u.kind === 'conveyor'
                  ? `SET_VELOCITY ${value} ${u.unit}`
                  : `SET_STROKE ${value}${u.unit}`
          appendCommandLog(`${u.name} (${u.code})`, cmd, 'SIMULATED')
          return {
            ...u,
            value,
            enabled: value > u.min ? true : u.enabled,
            statusText: u.kind === 'actuator' ? 'POSITIONED' : value > u.min ? 'RUNNING' : 'STANDBY',
            lastCommand: cmd,
            lastTimestamp: ts,
          }
        })
      )
    },
    [eStopEngaged, appendCommandLog]
  )

  const toggleRelayChannel = useCallback(
    (unitId: string, channelId: string) => {
      if (eStopEngaged) return
      const ts = new Date().toISOString().slice(11, 19)
      setEquipment((prev) =>
        prev.map((u) => {
          if (u.id !== unitId || !u.channels) return u
          const nextChannels = u.channels.map((ch) => (ch.id === channelId ? { ...ch, on: !ch.on } : ch))
          const toggled = nextChannels.find((c) => c.id === channelId)
          const cmd = `TOGGLE ${channelId} ${toggled?.on ? 'ON' : 'OFF'}`
          appendCommandLog(`${u.name} (${u.code})`, cmd, 'ACKNOWLEDGED')
          return {
            ...u,
            channels: nextChannels,
            lastCommand: cmd,
            lastTimestamp: ts,
          }
        })
      )
    },
    [eStopEngaged, appendCommandLog]
  )

  const executeCriticalCommand = useCallback(
    (target: string, action: string) => {
      appendCommandLog(target, action, 'SIMULATED')
      pushToast({ title: 'Critical Command Executed (Sim)', description: `${action} -> ${target}`, tone: 'warning' })
    },
    [appendCommandLog, pushToast]
  )

  const toggleDigitalChannel = useCallback(
    (id: string) => {
      setDigitalChannels((prev) =>
        prev.map((ch) => {
          if (ch.id !== id) return ch
          const nextActive = !ch.active
          return {
            ...ch,
            active: nextActive,
            voltage: nextActive ? '24.0V DC' : '0.0V DC',
            stateLabel: ch.direction === 'DI' ? (nextActive ? 'HIGH' : 'LOW') : nextActive ? 'ON' : 'OFF',
            rawHex: nextActive ? '0x0001' : '0x0000',
          }
        })
      )
    },
    []
  )

  const setAnalogOutputValue = useCallback((id: string, value: number) => {
    setAnalogChannels((prev) =>
      prev.map((ch) => {
        if (ch.id !== id) return ch
        const pct = Number((((value - ch.min) / (ch.max - ch.min)) * 100).toFixed(1))
        return {
          ...ch,
          value,
          percent: pct,
          electricalText: `${pct.toFixed(1)}% OUTPUT`,
        }
      })
    )
  }, [])

  const calibrateChannel = useCallback(
    (id: string) => {
      pushToast({ title: `Calibration Verified (${id})`, description: 'Zero/Span offset within ±0.02% tolerance.', tone: 'success' })
    },
    [pushToast]
  )

  const registerMqttTopic = useCallback(
    (topic: Omit<MqttTopic, 'id'>) => {
      setMqttTopics((prev) => [{ ...topic, id: `mt-${Date.now()}` }, ...prev])
      pushToast({ title: 'MQTT Topic Registered', description: topic.namespace, tone: 'success' })
    },
    [pushToast]
  )

  const toggleTopicMute = useCallback((id: string) => {
    setMqttTopics((prev) => prev.map((t) => (t.id === id ? { ...t, muted: !t.muted } : t)))
  }, [])

  const publishMqttMessage = useCallback(
    (topic: string, qos: string, payload: string, retain: boolean) => {
      const ts = formatTimestampMs()
      const pkt: MqttStreamPacket = {
        id: `mq-${Date.now()}`,
        timestamp: ts,
        direction: 'OUT',
        topic,
        qos,
        payload: payload.replace(/\s+/g, ' ').trim(),
        bytes: payload.length,
      }
      setMqttStream((prev) => [pkt, ...prev.slice(0, 39)])
      pushToast({
        title: `Published to ${topic}`,
        description: `${qos}${retain ? ' • Retained' : ''} • ${payload.length} bytes`,
        tone: 'success',
      })
    },
    [pushToast]
  )

  const toggleSystemdService = useCallback(
    (name: string) => {
      setSystemdServices((prev) =>
        prev.map((svc) =>
          svc.name === name
            ? { ...svc, status: svc.status === 'RUNNING' ? 'STOPPED' : 'RUNNING' }
            : svc
        )
      )
      pushToast({ title: `Systemd Unit Updated`, description: `${name} state toggled.`, tone: 'info' })
    },
    [pushToast]
  )

  const restartSystemdService = useCallback(
    (name: string) => {
      setSystemdServices((prev) =>
        prev.map((svc) =>
          svc.name === name
            ? {
                ...svc,
                status: 'RUNNING',
                pid: svc.pid + Math.floor(Math.random() * 20 + 1),
                logs: [`${new Date().toISOString().slice(0, 19).replace('T', ' ')} systemd: Restarted ${name} cleanly`, ...svc.logs],
              }
            : svc
        )
      )
      pushToast({ title: `Service Restarted`, description: `${name} is healthy and running.`, tone: 'success' })
    },
    [pushToast]
  )

  const restartAllDaemons = useCallback(() => {
    setSystemdServices((prev) => prev.map((s) => ({ ...s, status: 'RUNNING' })))
    pushToast({ title: 'All Gateway Daemons Restarted', description: '6/6 systemd industrial units healthy.', tone: 'success' })
  }, [pushToast])

  const clearCommStream = useCallback(() => {
    setCommStream([])
    pushToast({ title: 'Capture Buffer Cleared', description: 'Ready for incoming frames.', tone: 'info' })
  }, [pushToast])

  const acknowledgeAlarm = useCallback((id: string) => {
    setAlarms((prev) =>
      prev.map((a) => (a.id === id && a.resolution === 'Unacknowledged' ? { ...a, resolution: 'Acknowledged' } : a))
    )
  }, [])

  const resolveAlarm = useCallback(
    (id: string) => {
      setAlarms((prev) =>
        prev.map((a) => (a.id === id ? { ...a, severity: 'RESOLVED', resolution: 'Resolved' } : a))
      )
      pushToast({ title: 'Alarm Marked Resolved', description: 'Event moved to resolved history.', tone: 'success' })
    },
    [pushToast]
  )

  const acknowledgeAllAlarms = useCallback(() => {
    setAlarms((prev) =>
      prev.map((a) => (a.resolution === 'Unacknowledged' ? { ...a, resolution: 'Acknowledged' } : a))
    )
    pushToast({ title: 'All Active Alarms Acknowledged', description: 'Operator acknowledgement logged.', tone: 'success' })
  }, [pushToast])

  const syncAllNodes = useCallback(() => {
    setActivityFeed((prev) => [
      {
        id: `act-${Date.now()}`,
        title: 'Nodes synchronized',
        detail: '24 endpoints telemetry poll completed',
        timeAgo: 'Just now',
        kind: 'config',
      },
      ...prev.slice(0, 7),
    ])
    pushToast({ title: 'All Nodes Synchronized', description: 'Telemetry & register cache refreshed.', tone: 'success' })
  }, [pushToast])

  const updateSettings = useCallback(
    (patch: Partial<PlatformSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }))
      pushToast({ title: 'Configuration Saved', description: 'Platform settings synchronized.', tone: 'success' })
    },
    [pushToast]
  )

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
    setThemeState('dark')
    setCompactSidebar(false)
    setRefreshRateMs(500)
    pushToast({ title: 'Defaults Restored', description: 'Settings reverted to factory SCADA profile.', tone: 'info' })
  }, [pushToast])

  return (
    <NexcontrolContext.Provider
      value={{
        activePage,
        setActivePage,
        theme,
        setTheme,
        toggleTheme,
        operatingMode,
        setOperatingMode,
        hardwareHandshake,
        runHardwareHandshake,
        compactSidebar,
        setCompactSidebar,
        mobileSidebarOpen,
        setMobileSidebarOpen,
        refreshRateMs,
        setRefreshRateMs,
        utcClock,
        eStopEngaged,
        triggerEStop,
        resetEStop,
        devices,
        addDevice,
        updateDevice,
        pingDevice,
        scanBusDevices,
        canFrames,
        transmitCanFrame,
        rs485Frames,
        transmitRs485Frame,
        modbusRegisters,
        writeModbusRegister,
        equipment,
        toggleEquipmentPower,
        setEquipmentValue,
        toggleRelayChannel,
        commandHistory,
        executeCriticalCommand,
        digitalChannels,
        toggleDigitalChannel,
        analogChannels,
        setAnalogOutputValue,
        calibrateChannel,
        mqttTopics,
        registerMqttTopic,
        toggleTopicMute,
        mqttStream,
        publishMqttMessage,
        systemdServices,
        toggleSystemdService,
        restartSystemdService,
        restartAllDaemons,
        commStream,
        commStreamPaused,
        setCommStreamPaused,
        clearCommStream,
        alarms,
        acknowledgeAlarm,
        resolveAlarm,
        acknowledgeAllAlarms,
        activityFeed,
        syncAllNodes,
        settings,
        updateSettings,
        resetSettings,
        toasts,
        pushToast,
        dismissToast,
        globalSearchQuery,
        setGlobalSearchQuery,
      }}
    >
      {children}
    </NexcontrolContext.Provider>
  )
}

export function useNexcontrol() {
  const ctx = useContext(NexcontrolContext)
  if (!ctx) {
    throw new Error('useNexcontrol must be used inside NexcontrolProvider')
  }
  return ctx
}
