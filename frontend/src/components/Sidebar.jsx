import { useEffect, useState } from 'react'
import client from '../api/client'

export default function Sidebar({ user, activeChannel, onSelectChannel, onLogout }) {
  const [channels, setChannels] = useState([])
  const [newChannel, setNewChannel] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    client.get('/channels').then(r => setChannels(r.data)).catch(() => {})
  }, [])

  const createChannel = async (e) => {
    e.preventDefault()
    if (!newChannel.trim()) return
    try {
      const { data } = await client.post('/channels', { name: newChannel.trim() })
      setChannels(prev => [...prev, data])
      setNewChannel('')
      setCreating(false)
    } catch { /* ignore */ }
  }

  return (
    <aside style={{
      width: 240, background: 'var(--bg-secondary)', display: 'flex',
      flexDirection: 'column', borderRight: '1px solid var(--border)', flexShrink: 0,
    }}>
      <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent)' }}>PulseChat</h2>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
          {user?.display_name || user?.username}
        </p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem 0' }}>
        <div style={{ padding: '0.25rem 1rem 0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Channels
          </span>
          <button onClick={() => setCreating(v => !v)}
            style={{ background: 'none', color: 'var(--text-muted)', fontSize: '1.2rem', lineHeight: 1, padding: '0 2px' }}
            title="New channel">+</button>
        </div>

        {creating && (
          <form onSubmit={createChannel} style={{ padding: '0 0.75rem 0.5rem' }}>
            <input value={newChannel} onChange={e => setNewChannel(e.target.value)}
              placeholder="channel-name" autoFocus style={{ fontSize: '0.8rem', padding: '0.3rem 0.5rem' }} />
          </form>
        )}

        {channels.map(ch => (
          <button key={ch.ID} onClick={() => onSelectChannel(ch)}
            style={{
              width: '100%', textAlign: 'left', background: activeChannel?.ID === ch.ID ? 'var(--bg-tertiary)' : 'none',
              color: activeChannel?.ID === ch.ID ? 'var(--text-primary)' : 'var(--text-secondary)',
              padding: '0.4rem 1rem', borderRadius: 0, fontSize: '0.9rem',
            }}>
            # {ch.name}
          </button>
        ))}
      </div>

      <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--border)' }}>
        <button onClick={onLogout}
          style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', padding: '0.4rem 0.75rem', width: '100%' }}>
          Sign out
        </button>
      </div>
    </aside>
  )
}
