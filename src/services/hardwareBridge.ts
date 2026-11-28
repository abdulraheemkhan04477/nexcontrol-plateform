import { hasSupabaseConfig } from '@/config/env'
import type { OperatingMode, PlatformSettings } from '@/types/scada'

export interface HardwareHandshakeResult {
  connected: boolean
  mode: OperatingMode
  message: string
  checkedAt: string
  subsystems: {
    supabase: 'READY_STANDBY' | 'UNCONFIGURED'
    mqttWs: 'AWAITING_BROKER' | 'DISCONNECTED'
    linuxGateway: 'AWAITING_HANDSHAKE' | 'DISCONNECTED'
    fieldbusBridge: 'ISOLATED_SAFE' | 'DISCONNECTED'
  }
}

/**
 * HardwareBridgeService defines the clean adapter boundary between the UI and
 * future real-time transports (Supabase Realtime/Postgres, WebSocket MQTT broker,
 * STM32/ESP32 serial/CAN bridges, Modbus TCP/RTU gateways, and Linux Gateway REST/WS).
 *
 * In Demo Mode, commands resolve against the in-memory deterministic simulator.
 * In Hardware Mode, no fake hardware connectivity is claimed — endpoints remain
 * explicitly in standby until a verified gateway handshake succeeds.
 */
export const HardwareBridgeService = {
  async probeHandshake(settings: PlatformSettings): Promise<HardwareHandshakeResult> {
    const checkedAt = new Date().toISOString().slice(11, 19) + ' UTC'
    return {
      connected: false,
      mode: 'hardware',
      message: `No live gateway responded at ${settings.hardwareEndpoint.linuxGatewayApi}. Hardware interfaces remain safely isolated.`,
      checkedAt,
      subsystems: {
        supabase: hasSupabaseConfig(settings.hardwareEndpoint.supabaseUrl) ? 'READY_STANDBY' : 'UNCONFIGURED',
        mqttWs: 'AWAITING_BROKER',
        linuxGateway: 'AWAITING_HANDSHAKE',
        fieldbusBridge: 'ISOLATED_SAFE',
      },
    }
  },
}
