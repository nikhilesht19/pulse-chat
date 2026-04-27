import { useState } from 'react'

export default function MessageInput({ onSend, disabled, channelName }) {
  const [text, setText] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!text.trim() || disabled) return
    onSend(text.trim())
    setText('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{
      padding: '1rem', borderTop: '1px solid var(--border)',
      display: 'flex', gap: '0.5rem', alignItems: 'flex-end',
    }}>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={channelName ? `Message #${channelName}` : 'Select a channel'}
        disabled={disabled}
        rows={1}
        style={{
          flex: 1, resize: 'none', lineHeight: 1.5,
          maxHeight: 120, overflowY: 'auto',
        }}
      />
      <button type="submit" disabled={!text.trim() || disabled}
        style={{ background: 'var(--accent)', color: '#fff', padding: '0.5rem 1rem', flexShrink: 0 }}>
        Send
      </button>
    </form>
  )
}
