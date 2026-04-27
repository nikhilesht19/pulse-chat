import { useState } from 'react'
import Login from './pages/Login'
import Chat from './pages/Chat'

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
  })

  const handleLogin = (u) => setUser(u)

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  if (!user) return <Login onLogin={handleLogin} />
  return <Chat user={user} onLogout={handleLogout} />
}
