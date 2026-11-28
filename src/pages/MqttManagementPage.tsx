import { useMemo, useState } from 'react'
import {
  Bell,
  BellOff,
  Check,
  Copy,
  Eye,
  Pause,
  Play,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge, statusToTone } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { useNexcontrol } from '@/context/NexcontrolContext'
import { cn } from '@/lib/utils'

export function MqttManagementPage() {
  const {
    mqttTopics,
    registerMqttTopic,
    toggleTopicMute,
    mqttStream,
    publishMqttMessage,
    pushToast,
  } = useNexcontrol()

  const [topicFilter, setTopicFilter] = useState('')
  const [registerOpen, setRegisterOpen] = useState(false)
  const [newNamespace, setNewNamespace] = useState('nexcontrol/line2/telemetry')
  const [newPublisher, setNewPublisher] = useState('ESP32-NODE-08')
  const [newQos, setNewQos] = useState<'QoS 0' | 'QoS 1' | 'QoS 2'>('QoS 1')

  // Publish Console state
  const [pubTopic, setPubTopic] = useState('nexcontrol/control/commands')
  const [pubQos, setPubQos] = useState<'QoS 0' | 'QoS 1' | 'QoS 2 (Exact)'>('QoS 2 (Exact)')
  const [pubRetain, setPubRetain] = useState(false)
  const [pubPayload, setPubPayload] = useState(
    JSON.stringify(
      {
        target: 'MTR-01',
        command: 'SET_SPEED',
        value: 1450,
        timestamp: 1718895720,
        interlock_auth: true,
      },
      null,
      2
    )
  )

  // Subscriber & Inspector state
  const [subInput, setSubInput] = useState('nexcontrol/device/#')
  const [subscriptions, setSubscriptions] = useState<string[]>([
    'nexcontrol/device/+/data',
    'nexcontrol/alarms/#',
    'nexcontrol/can/receive',
  ])

  // Stream Monitor state
  const [streamSearch, setStreamSearch] = useState('')
  const [streamTopicSelect, setStreamTopicSelect] = useState('ALL')
  const [streamPaused, setStreamPaused] = useState(false)
  const [autoScroll, setAutoScroll] = useState(true)
  const [cliInput, setCliInput] = useState('')

  const filteredTopics = useMemo(() => {
    const q = topicFilter.trim().toLowerCase()
    return mqttTopics.filter(
      (t) => !q || t.namespace.toLowerCase().includes(q) || t.publisher.toLowerCase().includes(q)
    )
  }, [mqttTopics, topicFilter])

  const filteredStream = useMemo(() => {
    const q = streamSearch.trim().toLowerCase()
    return mqttStream.filter((p) => {
      const matchesTopic = streamTopicSelect === 'ALL' || p.topic === streamTopicSelect
      const matchesQ = !q || p.topic.toLowerCase().includes(q) || p.payload.toLowerCase().includes(q)
      return matchesTopic && matchesQ
    })
  }, [mqttStream, streamSearch, streamTopicSelect])

  const latestPacket = mqttStream[0]

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault()
    publishMqttMessage(pubTopic.trim(), pubQos.replace(' (Exact)', ''), pubPayload, pubRetain)
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    const val = subInput.trim()
    if (val && !subscriptions.includes(val)) {
      setSubscriptions((prev) => [...prev, val])
      pushToast({ title: 'Subscribed to Topic', description: val, tone: 'info' })
    }
  }

  const handleCliCommand = (e: React.FormEvent) => {
    e.preventDefault()
    const cmd = cliInput.trim()
    if (!cmd) return
    pushToast({
      title: `broker-cli: ${cmd}`,
      description: '48 active clients • 128 retained topics • TLS 1.3 healthy',
      tone: 'info',
    })
    setCliInput('')
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={<span>NEXCONTROL &gt; Communication &gt; MQTT Management</span>}
        title="MQTT Management"
        description="Enterprise MQTT broker administration, topic trees, telemetry publish/subscribe console, and live protocol stream."
        rightSlot={
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-mono-tabular">
            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              BROKER: CONNECTED (EMQX / Mosquitto v2.0.18)
            </span>
            <span className="text-[var(--nc-text-secondary)]">PORT: 8883 (MQTTS/TLS 1.3)</span>
            <span className="text-cyan-400">MSG RATE: 1,420 msg/sec</span>
          </div>
        }
      />

      {/* Row 1: 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {[
          { label: 'BROKER ENDPOINT', value: 'ind-broker.nexc...', sub: '99.99% Uptime (42d 18h)', accent: 'text-[var(--nc-text)]' },
          { label: 'TLS / CIPHER SUITE', value: 'Port 8883 (MQTTS)', sub: 'TLS 1.3 Mutual X.509', accent: 'text-emerald-400' },
          { label: 'ACTIVE CLIENTS', value: '48 Nodes Online', sub: '4 STM32 • 12 ESP32...', accent: 'text-[var(--nc-text)]' },
          { label: 'LIVE THROUGHPUT', value: '1,420 msg/s', sub: '▲ 980 in ▼ 440 out', accent: 'text-cyan-400' },
          { label: 'MESSAGES PROCESSED', value: '48.21M', sub: 'Total packets delivered', accent: 'text-[var(--nc-text)]' },
          { label: 'RETAINED TOPICS', value: '128', sub: 'Buffer: 4.8MB NVRAM', accent: 'text-[var(--nc-text)]' },
        ].map((k) => (
          <Card key={k.label} className="p-3.5">
            <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--nc-text-muted)] mb-1">
              {k.label}
            </div>
            <div className={`text-sm sm:text-base font-bold font-mono-tabular truncate ${k.accent}`}>
              {k.value}
            </div>
            <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mt-1 truncate">{k.sub}</div>
          </Card>
        ))}
      </div>

      {/* Row 2: Configured Industrial Topic Hierarchy */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
          <div>
            <div className="text-sm font-semibold">Configured Industrial Topic Hierarchy</div>
            <div className="text-[11px] text-[var(--nc-text-muted)]">
              Strict telemetry mappings and SCADA register bus
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nc-text-muted)]" />
              <Input
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                placeholder="Filter topic tree..."
                className="pl-8 w-48"
              />
            </div>
            <Button size="sm" onClick={() => setRegisterOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Register Topic
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--nc-border)] text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)]">
                <th className="pb-2 pr-3">TOPIC NAMESPACE</th>
                <th className="pb-2 pr-3">PUBLISHER NODE</th>
                <th className="pb-2 pr-3">SUBSCRIBERS</th>
                <th className="pb-2 pr-3">QOS LEVEL</th>
                <th className="pb-2 pr-3">RATE</th>
                <th className="pb-2 pr-3">LAST MESSAGE</th>
                <th className="pb-2 pr-3">STATUS</th>
                <th className="pb-2 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--nc-border)] font-mono-tabular">
              {filteredTopics.map((t) => (
                <tr key={t.id} className="hover:bg-[var(--nc-card-elevated)]">
                  <td className="py-2.5 pr-3 text-cyan-400 font-medium">• {t.namespace}</td>
                  <td className="py-2.5 pr-3">
                    <span className="rounded bg-[var(--nc-card-elevated)] border border-[var(--nc-border)] px-2 py-0.5 text-[11px]">
                      {t.publisher}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3">{t.subscribers}</td>
                  <td className="py-2.5 pr-3">
                    <StatusBadge label={t.qos} tone={t.qos === 'QoS 2' ? 'blue' : 'slate'} />
                  </td>
                  <td className="py-2.5 pr-3 text-cyan-400">{t.rate}</td>
                  <td className="py-2.5 pr-3 text-emerald-400">{t.lastMessage}</td>
                  <td className="py-2.5 pr-3">
                    <StatusBadge label={t.status} tone={statusToTone(t.status)} />
                  </td>
                  <td className="py-2.5 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => setPubTopic(t.namespace)}
                      title="Load into Publish Console"
                      className="rounded p-1 text-[var(--nc-text-muted)] hover:text-[var(--nc-text)] hover:bg-[var(--nc-card-elevated)] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleTopicMute(t.id)}
                      title={t.muted ? 'Unmute alerts' : 'Mute alerts'}
                      className="rounded p-1 text-[var(--nc-text-muted)] hover:text-[var(--nc-text)] hover:bg-[var(--nc-card-elevated)] cursor-pointer"
                    >
                      {t.muted ? <BellOff className="h-3.5 w-3.5 text-amber-400" /> : <Bell className="h-3.5 w-3.5" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Row 3: Publish Message + Subscriber & Payload Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4 flex flex-col justify-between">
          <form onSubmit={handlePublish} className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Send className="h-4 w-4 text-[#5596ff]" />
                <span className="text-sm font-semibold">Publish Message</span>
              </div>
              <StatusBadge label="SIMULATOR ACTIVE" tone="slate" />
            </div>

            <div>
              <div className="flex justify-between text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mb-1">
                <span>TARGET TOPIC</span>
                <span className="text-emerald-400">Validated</span>
              </div>
              <Input
                className="font-mono-tabular"
                value={pubTopic}
                onChange={(e) => setPubTopic(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mb-1">
                  QUALITY OF SERVICE
                </div>
                <div className="inline-flex rounded-md border border-[var(--nc-border)] bg-[var(--nc-input)] p-0.5 text-[11px] font-mono-tabular">
                  {(['QoS 0', 'QoS 1', 'QoS 2 (Exact)'] as const).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setPubQos(q)}
                      className={cn(
                        'px-2.5 py-1 rounded cursor-pointer',
                        pubQos === q
                          ? 'bg-[#5596ff] text-[#08101d] font-semibold'
                          : 'text-[var(--nc-text-secondary)]'
                      )}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[var(--nc-text-secondary)] cursor-pointer mt-4">
                <input
                  type="checkbox"
                  checked={pubRetain}
                  onChange={(e) => setPubRetain(e.target.checked)}
                  className="rounded border-[var(--nc-border)]"
                />
                Retain Message
              </label>
            </div>

            <div>
              <div className="flex justify-between text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mb-1">
                <span>PAYLOAD (APPLICATION/JSON)</span>
                <span>Size: ~{pubPayload.length} bytes</span>
              </div>
              <textarea
                rows={7}
                value={pubPayload}
                onChange={(e) => setPubPayload(e.target.value)}
                className="nc-terminal w-full rounded-md border border-[var(--nc-border)] p-3 font-mono-tabular text-xs text-cyan-300 focus:outline-none focus:ring-1 focus:ring-[var(--nc-accent)]"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--nc-border)]">
              <span className="flex items-center gap-1.5 text-[11px] font-mono-tabular text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Mutual TLS Handshake Verified
              </span>
              <Button type="submit">
                <Send className="h-3.5 w-3.5" />
                Publish Message (Simulated)
              </Button>
            </div>
          </form>
        </Card>

        <Card className="p-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Subscriber &amp; Payload Inspector</span>
              <StatusBadge label="LISTENING" tone="green" dot />
            </div>

            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input
                className="font-mono-tabular flex-1"
                value={subInput}
                onChange={(e) => setSubInput(e.target.value)}
              />
              <Button type="submit" variant="secondary">
                Subscribe
              </Button>
            </form>

            <div>
              <div className="text-[11px] text-[var(--nc-text-muted)] mb-1.5">Active Subscriptions:</div>
              <div className="flex flex-wrap gap-1.5">
                {subscriptions.map((sub) => (
                  <span
                    key={sub}
                    className="inline-flex items-center gap-1.5 rounded bg-[var(--nc-card-elevated)] border border-[var(--nc-border)] px-2 py-0.5 text-[11px] font-mono-tabular text-cyan-400"
                  >
                    {sub}
                    <button
                      type="button"
                      onClick={() => setSubscriptions((p) => p.filter((x) => x !== sub))}
                      className="text-[var(--nc-text-muted)] hover:text-red-400 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[10px] font-mono-tabular text-[var(--nc-text-muted)] mb-1">
                <span>LATEST RECEIVED PACKET</span>
                <div className="flex items-center gap-2">
                  <span className="text-cyan-400">{latestPacket?.topic}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (latestPacket) {
                        void navigator.clipboard?.writeText(latestPacket.payload)
                        pushToast({ title: 'Payload Copied', description: latestPacket.topic, tone: 'info' })
                      }
                    }}
                    className="inline-flex items-center gap-1 text-[var(--nc-text-secondary)] hover:text-[var(--nc-text)] cursor-pointer"
                  >
                    <Copy className="h-3 w-3" /> Copy Payload
                  </button>
                </div>
              </div>
              <pre className="nc-terminal rounded-md border border-[var(--nc-border)] p-3 font-mono-tabular text-xs text-emerald-300 overflow-x-auto max-h-48">
                {latestPacket
                  ? (() => {
                      try {
                        return JSON.stringify(JSON.parse(latestPacket.payload), null, 2)
                      } catch {
                        return latestPacket.payload
                      }
                    })()
                  : '{}'}
              </pre>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 mt-3 border-t border-[var(--nc-border)] text-[11px] font-mono-tabular">
            <span className="text-[var(--nc-text-muted)]">
              Latency: 1.8ms | Size: {latestPacket?.bytes ?? 0} bytes
            </span>
            <span className="flex items-center gap-1 text-emerald-400">
              <Check className="h-3.5 w-3.5" /> {latestPacket?.qos ?? 'QoS 1'} ACK Received
            </span>
          </div>
        </Card>
      </div>

      {/* Row 4: Live Stream Monitor */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 mb-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="text-sm font-semibold ml-1">Live Stream Monitor (MQTTS:8883)</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nc-text-muted)]" />
              <Input
                value={streamSearch}
                onChange={(e) => setStreamSearch(e.target.value)}
                placeholder="Filter payload or topic..."
                className="pl-8 w-44"
              />
            </div>
            <Select value={streamTopicSelect} onChange={(e) => setStreamTopicSelect(e.target.value)}>
              <option value="ALL">All Topics (#)</option>
              {mqttTopics.map((t) => (
                <option key={t.id} value={t.namespace}>
                  {t.namespace}
                </option>
              ))}
            </Select>
            <Button variant="secondary" size="sm" onClick={() => setStreamPaused((p) => !p)}>
              {streamPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {streamPaused ? 'Resume' : 'Pause'}
            </Button>
            <Button
              variant={autoScroll ? 'default' : 'secondary'}
              size="sm"
              onClick={() => setAutoScroll((a) => !a)}
            >
              Auto-Scroll
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => pushToast({ title: 'Stream View Reset', tone: 'info' })}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="nc-terminal rounded-md border border-[var(--nc-border)] p-3 font-mono-tabular text-[11px] space-y-1.5 max-h-56 overflow-y-auto">
          {filteredStream.map((pkt) => (
            <div key={pkt.id} className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="text-slate-500">{pkt.timestamp}</span>
                <span
                  className={cn(
                    'rounded px-1.5 py-0.2 text-[10px] font-bold',
                    pkt.direction === 'IN' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-400'
                  )}
                >
                  [{pkt.direction}]
                </span>
                <span className="text-cyan-400">{pkt.topic}</span>
                <span className="text-slate-500">[{pkt.qos}]</span>
                <span className="text-slate-200 truncate max-w-xl">{pkt.payload}</span>
              </div>
              <span className="text-slate-500 shrink-0">{pkt.bytes}B</span>
            </div>
          ))}
        </div>

        <form onSubmit={handleCliCommand} className="mt-2.5 flex items-center gap-2 rounded-md border border-[var(--nc-border)] bg-[var(--nc-input)] px-3 py-1.5 font-mono-tabular text-xs">
          <span className="text-cyan-400 shrink-0">broker-cli &gt;</span>
          <input
            type="text"
            value={cliInput}
            onChange={(e) => setCliInput(e.target.value)}
            placeholder="Type diagnostic command (e.g. mosquitto_sub -t '#' -v, ping, clients, retain-list)..."
            className="flex-1 bg-transparent text-xs text-[var(--nc-text)] placeholder:text-[var(--nc-text-muted)] focus:outline-none"
          />
          <span className="text-[10px] text-[var(--nc-text-muted)] hidden sm:inline">Press Enter ↵</span>
        </form>
      </Card>

      {/* Register Topic Modal */}
      <Modal
        open={registerOpen}
        onOpenChange={setRegisterOpen}
        title="Register MQTT Topic Namespace"
        subtitle="Add a new structured telemetry or control topic to the broker hierarchy."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            registerMqttTopic({
              namespace: newNamespace.trim(),
              publisher: newPublisher.trim(),
              subscribers: 3,
              qos: newQos,
              rate: '10 msg/s',
              lastMessage: 'Just now',
              status: 'ACTIVE',
            })
            setRegisterOpen(false)
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
              Topic Namespace
            </label>
            <Input className="font-mono-tabular" value={newNamespace} onChange={(e) => setNewNamespace(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                Publisher Node
              </label>
              <Input className="font-mono-tabular" value={newPublisher} onChange={(e) => setNewPublisher(e.target.value)} required />
            </div>
            <div>
              <label className="block text-[10px] font-mono-tabular uppercase text-[var(--nc-text-muted)] mb-1">
                QoS Level
              </label>
              <Select className="w-full" value={newQos} onChange={(e) => setNewQos(e.target.value as 'QoS 0' | 'QoS 1' | 'QoS 2')}>
                <option value="QoS 0">QoS 0</option>
                <option value="QoS 1">QoS 1</option>
                <option value="QoS 2">QoS 2</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setRegisterOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Register Topic</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
