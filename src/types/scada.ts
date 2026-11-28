export type NavPageId =
  | 'dashboard'
  | 'devices'
  | 'protocols'
  | 'control'
  | 'io-monitoring'
  | 'network'
  | 'mqtt'
  | 'linux-gateway'
  | 'comm-monitor'
  | 'alarms'
  | 'reports'
  | 'settings'

export type ThemeMode = 'dark' | 'light'
export type OperatingMode = 'demo' | 'hardware'
export type RefreshRateMs = 100 | 500 | 1000

export type DeviceStatus = 'ONLINE' | 'OFFLINE' | 'WARNING' | 'FAULT'
export type DeviceCategory =
  | 'STM32 Controllers'
  | 'ESP32 Controllers'
  | 'CAN Devices'
  | 'RS485 Devices'
  | 'Modbus Devices'
  | 'Sensors'
  | 'Actuators'

export interface ScadaDevice {
  id: string
  name: string
  deviceId: string
  category: DeviceCategory
  typeLabel: string
  protocol: string
  interfaceAddress: string
  status: DeviceStatus
  lastComm: string
  firmware: string
  uptime: string
  latencyMs: number
  cpuLoad: number
  pollIntervalMs: number
  baudOrPort: string
  description: string
  lastPingMs?: number
}

export interface ProtocolCardSummary {
  id: string
  name: string
  status: 'ACTIVE' | 'CONNECTED' | 'ONLINE' | '6 NODES' | '4 NODES'
  badgeTone: 'green' | 'cyan'
  line1: string
  line2: string
  metric: string
  updatedAgo: string
}

export interface CanFrame {
  id: string
  timestamp: string
  canId: string
  frameType: 'Extended' | 'Standard'
  dlc: number
  data: string
  direction: 'RX' | 'TX'
  status: 'OK' | 'ERR'
}

export interface Rs485Frame {
  id: string
  timestamp: string
  slaveAddr: string
  baud: string
  bytes: number
  hexPayload: string
  direction: 'RX' | 'TX'
  status: 'OK' | 'CRC_ERR'
}

export interface ModbusRegister {
  address: string
  tag: string
  slaveId: number
  fc: string
  rawValue: number
  scaledValue: string
  unit: string
  rw: 'R' | 'R/W'
  status: 'OK' | 'TIMEOUT'
}

export interface EquipmentUnit {
  id: string
  code: string
  name: string
  busInfo: string
  enabled: boolean
  statusText: string
  kind: 'motor' | 'pump' | 'conveyor' | 'relay' | 'actuator'
  value: number
  min: number
  max: number
  step: number
  unit: string
  controlLabel: string
  lastCommand: string
  lastTimestamp: string
  channels?: Array<{ id: string; label: string; on: boolean }>
}

export interface CommandLogEntry {
  id: string
  timestamp: string
  targetEquipment: string
  command: string
  operator: string
  status: 'PENDING' | 'ACKNOWLEDGED' | 'SIMULATED' | 'BLOCKED'
}

export interface DigitalChannel {
  id: string
  pin: string
  name: string
  direction: 'DI' | 'DO'
  voltage: string
  active: boolean
  stateLabel: string
  subLabel: string
  modeBadge: string
  deviceRef: string
  modbusReg: string
  signalRange: string
  rawHex: string
  mode: string
}

export interface AnalogChannel {
  id: string
  pin: string
  name: string
  direction: 'AI' | 'AO'
  value: number
  min: number
  max: number
  unit: string
  electricalText: string
  spanText: string
  percent: number
  history: number[]
  deviceRef: string
  modbusReg: string
  signalRange: string
  rawHex: string
  mode: string
}

export interface NetworkInterfaceCard {
  id: string
  name: string
  subtitle: string
  status: 'LINK UP' | 'STANDBY FAILOVER' | 'ERROR-ACTIVE' | 'ACTIVE POLLING'
  statusTone: 'green' | 'cyan'
  metrics: Array<{ label: string; value: string; accent?: string }>
  details: Array<{ label: string; value: string; accent?: string }>
}

export interface GatewayRouteNode {
  ipOrSubnet: string
  iface: string
  hostname: string
  protocol: string
  rxTxPackets: string
  latency: string
  status: 'ONLINE' | 'IDLE' | 'FAULT'
  actions: string[]
}

export interface MqttTopic {
  id: string
  namespace: string
  publisher: string
  subscribers: number
  qos: 'QoS 0' | 'QoS 1' | 'QoS 2'
  rate: string
  lastMessage: string
  status: 'ACTIVE' | 'IDLE'
  muted?: boolean
}

export interface MqttStreamPacket {
  id: string
  timestamp: string
  direction: 'IN' | 'OUT'
  topic: string
  qos: string
  payload: string
  bytes: number
}

export interface SystemdService {
  name: string
  description: string
  status: 'RUNNING' | 'STOPPED'
  pid: number
  memOrMetric1Label: string
  memOrMetric1Val: string
  metric2Label: string
  metric2Val: string
  metric3Label: string
  metric3Val: string
  metric4Label: string
  metric4Val: string
  footerNote: string
  logs: string[]
}

export interface HardwareInterfaceNode {
  name: string
  subtitle: string
  badge: string
  badgeTone: 'green' | 'cyan'
  specs: Array<{ label: string; value: string; accent?: string }>
  footerLeft: string
  footerRight: string
}

export interface CommStreamFrame {
  id: string
  timestamp: string
  dir: 'RX' | 'TX'
  protocol: 'CAN' | 'RS485' | 'Modbus' | 'MQTT'
  iface: string
  nodeId: string
  dlc: number
  rawHex: string
  decodedSummary: string
  status: 'OK' | 'CRC_ERR' | 'TIMEOUT'
}

export type AlarmSeverity = 'CRITICAL' | 'WARNING' | 'INFO' | 'RESOLVED'
export type AlarmResolution = 'Unacknowledged' | 'Acknowledged' | 'Resolved'

export interface AlarmEvent {
  id: string
  code: string
  severity: AlarmSeverity
  timestamp: string
  sourceDevice: string
  protocol: string
  description: string
  resolution: AlarmResolution
  errorCounter: string
  rawFrame: string
  recommendedActions: string[]
}

export interface ActivityFeedItem {
  id: string
  title: string
  detail: string
  timeAgo: string
  kind: 'connect' | 'disconnect' | 'mqtt' | 'can' | 'modbus' | 'config'
}

export interface ReportRecord {
  id: string
  period: string
  device: string
  protocol: 'MQTT' | 'CAN Bus' | 'Modbus RTU' | 'RS485'
  messagesTxRx: string
  avgLatencyMs: number
  errorRatePct: number
  uptimePct: number
  status: 'NOMINAL' | 'DEGRADED'
}

export interface PlatformSettings {
  platformName: string
  organizationName: string
  timezone: string
  language: string
  defaultCanBaud: string
  defaultRs485Baud: string
  modbusPollIntervalMs: number
  mqttBrokerPort: string
  operatorName: string
  operatorRole: string
  operatorEmail: string
  sessionTimeout: string
  hardwareEndpoint: {
    supabaseUrl: string
    mqttWsBroker: string
    linuxGatewayApi: string
    serialBridgeWs: string
  }
}

export interface ToastNotice {
  id: string
  title: string
  description?: string
  tone: 'info' | 'success' | 'warning' | 'error'
}
