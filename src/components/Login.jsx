import { useState } from 'react'
import './Login.css'

const USERS = [
  {
    id: 1,
    fullName: 'Pamela Pérez',
    username: 'pamela_perez',
    password: 'mesa-nube-lapiz'
  },
  {
    id: 2,
    fullName: 'Alen García',
    username: 'alen_garcia',
    password: 'puente-cobre-rio'
  },
  {
    id: 3,
    fullName: 'Nataniel Goyechea',
    username: 'nataniel_goyechea',
    password: 'libro-sombra-valle'
  },
  {
    id: 4,
    fullName: 'Roberto Martín',
    username: 'roberto_martin',
    password: 'llave-piedra-sol'
  },
  {
    id: 5,
    fullName: 'David Maglione',
    username: 'david_maglione',
    password: 'motor-arena-farol'
  },
  {
    id: 6,
    fullName: 'DIEC SAS',
    username: 'diec_sas',
    password: 'plano-acero-campo'
  }
]

function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    // Simular validación asincrónica
    await new Promise(resolve => setTimeout(resolve, 300))

    const user = USERS.find(
      u => u.username === username && u.password === password
    )

    if (user) {
      onLogin(user)
    } else {
      setError('Usuario o contraseña incorrectos')
      setPassword('')
    }

    setIsLoading(false)
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-logo">
          <img src="/icon.png" alt="DIEC Core Logo" />
        </div>

        <div className="login-header">
          <h1>DIEC Core</h1>
          <p>Sistema de Gestión</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Usuario</label>
            <input
              id="username"
              type="text"
              placeholder="Ingresa tu usuario"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button
            type="submit"
            className="login-button"
            disabled={isLoading || !username || !password}
          >
            {isLoading ? '⏳ Verificando...' : '🔓 Inicia sesión'}
          </button>
        </form>

        <div className="login-footer">
          <p className="hint">
            💡 Usa uno de los 6 usuarios predefinidos
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
