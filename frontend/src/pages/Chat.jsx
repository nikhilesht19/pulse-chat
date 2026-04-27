import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import ChatWindow from '../components/ChatWindow'
import NotificationBell from '../components/NotificationBell'
import SystemInfo from '../components/SystemInfo'

export default function Chat({ user, onLogout }) {
  const [activeChannel, setActiveChannel] = useState(null)

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar
        user={user}
        activeChannel={activeChannel}
        onSelectChannel={setActiveChannel}
        onLogout={onLogout}
      />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{
          padding: '0.5rem 1rem', borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '0.5rem',
          background: 'var(--bg-secondary)',
        }}>
          <SystemInfo />
          <NotificationBell />
        </div>
        <ChatWindow channel={activeChannel} user={user} />
      </div>
    </div>
  )
}
