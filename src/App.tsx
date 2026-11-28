import { AppShell } from '@/components/layout/AppShell'
import { NexcontrolProvider, useNexcontrol } from '@/context/NexcontrolContext'
import { AlarmsEventsPage } from '@/pages/AlarmsEventsPage'
import { CommunicationMonitorPage } from '@/pages/CommunicationMonitorPage'
import { ControlCenterPage } from '@/pages/ControlCenterPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { DataReportsPage } from '@/pages/DataReportsPage'
import { DeviceManagementPage } from '@/pages/DeviceManagementPage'
import { IoMonitoringPage } from '@/pages/IoMonitoringPage'
import { LinuxGatewayPage } from '@/pages/LinuxGatewayPage'
import { MqttManagementPage } from '@/pages/MqttManagementPage'
import { NetworkGatewayPage } from '@/pages/NetworkGatewayPage'
import { ProtocolManagementPage } from '@/pages/ProtocolManagementPage'
import { SettingsPage } from '@/pages/SettingsPage'

function PageRouter() {
  const { activePage } = useNexcontrol()

  switch (activePage) {
    case 'dashboard':
      return <DashboardPage />
    case 'devices':
      return <DeviceManagementPage />
    case 'protocols':
      return <ProtocolManagementPage />
    case 'control':
      return <ControlCenterPage />
    case 'io-monitoring':
      return <IoMonitoringPage />
    case 'network':
      return <NetworkGatewayPage />
    case 'mqtt':
      return <MqttManagementPage />
    case 'linux-gateway':
      return <LinuxGatewayPage />
    case 'comm-monitor':
      return <CommunicationMonitorPage />
    case 'alarms':
      return <AlarmsEventsPage />
    case 'reports':
      return <DataReportsPage />
    case 'settings':
      return <SettingsPage />
    default:
      return <DashboardPage />
  }
}

export function App() {
  return (
    <NexcontrolProvider>
      <AppShell>
        <PageRouter />
      </AppShell>
    </NexcontrolProvider>
  )
}

export default App
