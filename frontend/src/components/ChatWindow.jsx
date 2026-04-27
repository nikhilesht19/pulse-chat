import { useEffect, useRef, useState, useCallback } from 'react'
import client from '../api/client'
import MessageBubble from './MessageBubble'
import MessageInput from './MessageInput'
import { useWebSocket } from '../hooks/useWebSocket'

export default function ChatWindow({ channel, user }) {
  const [messages, setMessages] = useState([])
  const bottomRef = useRef(null)

  const handleWsMessage = useCallback((msg) => {
    if (msg.type === 'new_message' && msg.channel_id === channel?.ID) {
      setMessages(prev => [...prev, msg])
    }
  }, [channel?.ID])

  const { send, connected } = useWebSocket(handleWsMessage)

  useEffect(() => {
    if (!channel) return
    let cancelled = false
    setMessages([])
    client.get(`/channels/${channel.ID}/messages`)
      .then(r => { if (!cancelled) setMessages(r.data || []) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [channel])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = (content) => {
    if (!channel) return
    if (connected) {
      send({ type: 'message', channel_id: channel.ID, content })
    } else {
      // Fallback to REST
      client.post(`/channels/${channel.ID}/messages`, { content })
        .then(r => setMessages(prev => [...prev, r.data]))
        .catch(() => {})
    }
  }

  if (!channel) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        Select a channel to start chatting
      </div>
    )
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontWeight: 700 }}># {channel.name}</span>
        {channel.description && (
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>— {channel.description}</span>
        )}
        <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: connected ? 'var(--online)' : 'var(--text-muted)' }}>
          {connected ? '● live' : '○ reconnecting'}
        </span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
        {messages.length === 0 && (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '2rem' }}>
            No messages yet. Say hello!
          </p>
        )}
        {messages.map((msg, i) => (
          <MessageBubble
            key={msg.ID || msg.message_id || i}
            message={msg}
            isOwn={(msg.UserID || msg.user_id) === user?.id}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      <MessageInput onSend={sendMessage} channelName={channel.name} />
    </div>
  )
}
