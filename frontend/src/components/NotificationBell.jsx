import { useEffect, useState } from 'react'
import client from '../api/client'

export default function NotificationBell() {
  const [count, setCount] = useState(0)
  const [open, setOpen] = useState(false)
  const [notifs, setNotifs] = useState([])

  useEffect(() => {
    const fetchCount = () =>
      client.get('/notifications/unread-count')
        .then(r => setCount(r.data.count))
        .catch(() => {})
    fetchCount()
    const id = setInterval(fetchCount, 30000)
    return () => clearInterval(id)
  }, [])

  const handleOpen = () => {
    setOpen(v => !v)
    if (!open) {
      client.get('/notifications').then(r => setNotifs(r.data)).catch(() => {})
    }
  }

  const markAll = () => {
    client.put('/notifications/read-all').then(() => {
      setCount(0)
      setNotifs(prev => prev.map(n => ({ ...n, read: true })))
    }).catch(() => {})
  }

  return (
    <div style={{ position: 'relative' }}>
      <button onClick={handleOpen}
        style={{ background: 'none', color: 'var(--text-secondary)', fontSize: '1.25rem', padding: '0.25rem 0.5rem', position: 'relative' }}>
        🔔
        {count > 0 && (
          <span style={{
            position: 'absolute', top: 0, right: 0, background: 'var(--danger)',
            color: '#fff', borderRadius: '50%', fontSize: '0.65rem', width: 16, height: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>{count > 9 ? '9+' : count}</span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', right: 0, top: '110%', width: 280, background: 'var(--bg-secondary)',
          border: '1px solid var(--border)', borderRadius: 8, zIndex: 100, boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
        }}>
          <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Notifications</span>
            {count > 0 && (
              <button onClick={markAll} style={{ background: 'none', color: 'var(--accent)', fontSize: '0.8rem', padding: 0 }}>
                Mark all read
              </button>
            )}
          </div>
          <div style={{ maxHeight: 300, overflowY: 'auto' }}>
            {notifs.length === 0 ? (
              <p style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>
                No notifications
              </p>
            ) : notifs.map(n => (
              <div key={n.ID} style={{
                padding: '0.6rem 1rem', borderBottom: '1px solid var(--border)',
                background: n.read ? 'none' : 'rgba(124,106,247,0.08)',
                fontSize: '0.85rem', color: n.read ? 'var(--text-muted)' : 'var(--text-primary)',
              }}>
                {n.content}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
