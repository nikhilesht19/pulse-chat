export default function MessageBubble({ message, isOwn }) {
  const time = new Date(message.CreatedAt || message.timestamp).toLocaleTimeString([], {
    hour: '2-digit', minute: '2-digit',
  })

  return (
    <div style={{
      display: 'flex', flexDirection: isOwn ? 'row-reverse' : 'row',
      gap: '0.5rem', alignItems: 'flex-end', marginBottom: '0.5rem',
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: '50%', background: 'var(--accent)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '0.75rem', fontWeight: 700, flexShrink: 0,
      }}>
        {(message.User?.username || message.username || '?')[0].toUpperCase()}
      </div>
      <div style={{ maxWidth: '70%' }}>
        <div style={{
          display: 'flex', gap: '0.5rem', alignItems: 'baseline',
          flexDirection: isOwn ? 'row-reverse' : 'row', marginBottom: 2,
        }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            {message.User?.username || message.username}
          </span>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{time}</span>
        </div>
        <div style={{
          background: isOwn ? 'var(--accent)' : 'var(--bg-tertiary)',
          color: 'var(--text-primary)', borderRadius: isOwn ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
          padding: '0.5rem 0.75rem', fontSize: '0.9rem', lineHeight: 1.5, wordBreak: 'break-word',
        }}>
          {message.content || message.Content}
        </div>
      </div>
    </div>
  )
}
