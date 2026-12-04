import { useState } from 'react'
import './Dashboard.css'

function Dashboard({ user, onLogout }) {
  const [activeSection, setActiveSection] = useState(null)

  const sections = [
    {
      id: 'egreso-materiales',
      title: 'Egreso Materiales',
      icon: '📦',
      description: 'Gestionar salida de materiales'
    },
    {
      id: 'egreso-mano-obra',
      title: 'Egreso Mano de Obra',
      icon: '👷',
      description: 'Registrar gastos de mano de obra'
    },
    {
      id: 'gastos-diec',
      title: 'Gastos y Movimientos DIEC',
      icon: '💰',
      description: 'Movimientos y gastos de la empresa'
    },
    {
      id: 'ingresos',
      title: 'Ingresos',
      icon: '📈',
      description: 'Registrar ingresos'
    }
  ]

  const handleLogout = () => {
    if (window.confirm('¿Deseas cerrar sesión?')) {
      onLogout()
    }
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>DIEC Core</h1>
          <p className="welcome">Bienvenido, {user.fullName}</p>
        </div>
        <div className="header-right">
          <div className="user-badge">
            <span className="user-initial">{user.fullName[0]}</span>
            <div className="user-info-badge">
              <p className="badge-name">{user.fullName}</p>
              <p className="badge-username">@{user.username}</p>
            </div>
          </div>
          <button className="logout-button" onClick={handleLogout}>
            🚪 Cerrar sesión
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-content">
          <div className="intro-section">
            <h2>Sistema de Gestión</h2>
            <p>Selecciona una opción para comenzar</p>
          </div>

          <div className="sections-grid">
            {sections.map((section) => (
              <button
                key={section.id}
                className={`section-card ${activeSection === section.id ? 'active' : ''}`}
                onClick={() => setActiveSection(section.id)}
              >
                <div className="section-icon">{section.icon}</div>
                <h3>{section.title}</h3>
                <p>{section.description}</p>
                <div className="section-arrow">→</div>
              </button>
            ))}
          </div>

          {activeSection && (
            <div className="active-section">
              <div className="section-container">
                <button
                  className="close-section"
                  onClick={() => setActiveSection(null)}
                >
                  ✕
                </button>
                <h2>
                  {sections.find(s => s.id === activeSection)?.title}
                </h2>
                <p className="section-placeholder">
                  Contenido de {sections.find(s => s.id === activeSection)?.title}
                </p>
                <div className="placeholder-content">
                  <p>Esta sección está en desarrollo...</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="dashboard-footer">
        <p>DIEC Core v1.0.0 | Sistema de Gestión Integrado</p>
      </footer>
    </div>
  )
}

export default Dashboard
