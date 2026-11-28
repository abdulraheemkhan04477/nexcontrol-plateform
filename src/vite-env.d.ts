/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
  readonly VITE_MQTT_WS_URL?: string
  readonly VITE_LINUX_GATEWAY_API_URL?: string
  readonly VITE_FIELDBUS_BRIDGE_WS_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
