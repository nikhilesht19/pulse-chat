import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

export default function Login({ onLogin }) {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState({ username: '', email: '', password: '', displayName: '' })
  const { login, register, loading, error } = useAuth()

  const update = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (mode === 'login') {
        const user = await login(form.username, form.password)
        onLogin(user)
      } else {
        await register(form.username, form.email, form.password, form.displayName)
        const user = await login(form.username, form.password)
        onLogin(user)
      }
    } catch { /* error shown via hook */ }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-primary)',
    }}>
      <div style={{
        width: 360, background: 'var(--bg-secondary)', borderRadius: 12,
        border: '1px solid var(--border)', padding: '2rem',
      }}>
        <h1 style={{ textAlign: 'center', marginBottom: '0.25rem', color: 'var(--accent)', fontSize: '1.5rem' }}>
          PulseChat
        </h1>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </p>

        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid var(--danger)',
            borderRadius: 6, padding: '0.5rem 0.75rem', marginBottom: '1rem',
            color: 'var(--danger)', fontSize: '0.85rem',
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <input placeholder="Username" value={form.username} onChange={update('username')} required autoFocus />
          {mode === 'register' && (
            <>
              <input placeholder="Email" type="email" value={form.email} onChange={update('email')} required />
              <input placeholder="Display name (optional)" value={form.displayName} onChange={update('displayName')} />
            </>
          )}
          <input placeholder="Password" type="password" value={form.password} onChange={update('password')} required />
          <button type="submit" disabled={loading}
            style={{ background: 'var(--accent)', color: '#fff', padding: '0.6rem', marginTop: '0.25rem' }}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <a href="#" onClick={(e) => { e.preventDefault(); setMode(mode === 'login' ? 'register' : 'login') }}>
            {mode === 'login' ? 'Register' : 'Sign in'}
          </a>
        </p>
      </div>
    </div>
  )
}
