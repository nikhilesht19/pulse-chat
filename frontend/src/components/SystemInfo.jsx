import { useEffect, useState } from 'react'

export default function SystemInfo() {
  const [info, setInfo] = useState(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    fetch('/health')
      .then(r => r.json())
      .then(setInfo)
      .catch(() => setInfo({ status: 'unreachable' }))
  }, [open])

  return (
    <div style={{ position: 'relative' }}>
      <button onClick={() => setOpen(v => !v)}
        style={{ background: 'none', color: 'var(--text-muted)', fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}>
        ⚙ system
      </button>

      {open && info && (
        <div style={{
          position: 'absolute', right: 0, top: '110%', width: 220,
          background: 'var(--bg-secondary)', border: '1px solid var(--border)',
          borderRadius: 8, padding: '0.75rem', zIndex: 100, fontSize: '0.8rem',
          boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
        }}>
          {Object.entries(info).map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ color: 'var(--text-muted)' }}>{k}</span>
              <span style={{ color: info.status === 'ok' && k === 'status' ? 'var(--success)' : 'var(--text-primary)' }}>
                {String(v)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
