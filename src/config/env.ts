export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL?.trim() ?? '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '',
  supabasePublishableKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '',
  mqttWsUrl: import.meta.env.VITE_MQTT_WS_URL?.trim() || 'wss://ind-broker.nexcontrol.local:8884/mqtt',
  linuxGatewayApiUrl:
    import.meta.env.VITE_LINUX_GATEWAY_API_URL?.trim() || 'https://192.168.1.150:8443/api/v1',
  fieldbusBridgeWsUrl:
    import.meta.env.VITE_FIELDBUS_BRIDGE_WS_URL?.trim() || 'ws://192.168.1.150:9001/fieldbus',
} as const

export function hasSupabaseConfig(url = env.supabaseUrl): boolean {
  const key = env.supabasePublishableKey || env.supabaseAnonKey
  return Boolean(url && key && !url.includes('your-project'))
}
