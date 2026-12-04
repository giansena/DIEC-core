import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '' })
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [deferredPrompt, setDeferredPrompt] = useState(null)

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

  useEffect(() => {
    fetchUsers()
    
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    const beforeInstallPromptHandler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    
    window.addEventListener('beforeinstallprompt', beforeInstallPromptHandler)
    
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' })
        .then(reg => console.log('✅ Service Worker registrado'))
        .catch(err => console.error('❌ Error registrando SW:', err))
    }
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('beforeinstallprompt', beforeInstallPromptHandler)
    }
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/users`)
      if (!response.ok) throw new Error('Error fetching users')
      const data = await response.json()
      setUsers(data)
    } catch (error) {
      console.error('Error:', error)
      if (!isOnline) {
        console.log('⚠️ Offline: Usando datos en caché')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email) return
    
    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      
      if (!response.ok) throw new Error('Error creating user')
      
      setForm({ name: '', email: '' })
      fetchUsers()
    } catch (error) {
      console.error('Error:', error)
      alert('Error creando usuario: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro?')) return
    
    try {
      const response = await fetch(`${API_URL}/users/${id}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) throw new Error('Error deleting user')
      fetchUsers()
    } catch (error) {
      console.error('Error:', error)
      alert('Error eliminando usuario')
    }
  }

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      console.log(`Usuario eligió: ${outcome}`)
      setDeferredPrompt(null)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🚀 DIEC Core - PWA</h1>
        <div className="status-bar">
          <span className={`status ${isOnline ? 'online' : 'offline'}`}>
            {isOnline ? '🟢 En línea' : '🔴 Offline'}
          </span>
          {deferredPrompt && (
            <button onClick={handleInstall} className="install-btn">
              📲 Instalar App
            </button>
          )}
        </div>
      </header>

      <main className="app-main">
        <section className="form-section">
          <h2>Crear Usuario</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Nombre"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              disabled={!isOnline || loading}
            />
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              disabled={!isOnline || loading}
            />
            <button type="submit" disabled={!isOnline || loading}>
              {loading ? '⏳ Enviando...' : '➕ Crear'}
            </button>
          </form>
        </section>

        <section className="users-section">
          <h2>Usuarios ({users.length})</h2>
          {loading && <p>⏳ Cargando...</p>}
          {users.length === 0 && !loading && (
            <p className="empty">No hay usuarios. Crea uno para comenzar.</p>
          )}
          <div className="users-grid">
            {users.map((user) => (
              <div key={user.id} className="user-card">
                <div className="user-info">
                  <h3>{user.name}</h3>
                  <p>{user.email}</p>
                  <small>{new Date(user.created_at).toLocaleDateString()}</small>
                </div>
                <button
                  onClick={() => handleDelete(user.id)}
                  className="delete-btn"
                  disabled={!isOnline || loading}
                >
                  🗑️ Eliminar
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <p>DIEC Core v{import.meta.env.VITE_APP_VERSION} | Powered by Azure ☁️</p>
      </footer>
    </div>
  )
}

export default App
