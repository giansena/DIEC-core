# 🚀 DIEC Core - Progressive Web App (PWA) + Azure

Una aplicación web progresiva moderna construida con **React + Vite** y conectada a **Azure SQL Database** mediante **Azure App Service**.

## 📋 Características

✅ **PWA Completa**
- Offline-first architecture
- Service Worker con caching inteligente
- Instalable en dispositivos
- Push notifications
- Background sync

✅ **Backend Node.js + Express**
- API REST full-featured
- Conexión a Azure SQL Database
- Manejo de errores robusto
- Pool de conexiones optimizado

✅ **Azure Cloud Ready**
- Desplegable a Azure App Service
- Base de datos SQL optimizada
- CI/CD con GitHub Actions
- Variables de entorno configuradas

## 🏗️ Arquitectura

```
DIEC-Core/
├── src/                  # Frontend React + Vite
│   ├── App.jsx          # Componente principal
│   ├── App.css          # Estilos
│   └── sw.js            # Service Worker
├── server/              # Backend Express
│   └── api.js           # API REST
├── public/              # Archivos estáticos
│   └── web.config       # Configuración IIS para Azure
├── .github/workflows/   # CI/CD
│   └── deploy.yml       # GitHub Actions workflow
└── package.json         # Dependencias
```

## 🔧 Configuración de Azure

### Recursos Creados

| Recurso | Nombre | Ubicación | SKU |
|---------|--------|-----------|-----|
| Resource Group | `diec-rg` | West US 3 | - |
| SQL Server | `diec-sql-8000` | West US 3 | - |
| SQL Database | `diec_db` | West US 3 | Basic |
| App Service Plan | `diec-plan-b1` | West US 3 | B1 |
| Web App | `diec-core` | West US 3 | Basic |

### Variables de Entorno

```env
# Base de datos
DB_HOST=diec-sql-8000.database.windows.net
DB_NAME=diec_db
DB_USER=diecadmin
DB_PASSWORD=[Tu contraseña]

# Aplicación
NODE_ENV=production
PORT=8080
```

## 🚀 Instalación Local

### Requisitos
- Node.js 18+
- npm o yarn
- SQL Server (local o Azure)

### Pasos

1. **Clonar el repositorio**
```bash
git clone <repo-url>
cd DIEC-core
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
# Copiar y editar .env
cp .env.example .env

# Editar con tus credenciales de SQL
# DB_HOST, DB_NAME, DB_USER, DB_PASSWORD
```

4. **Ejecutar en desarrollo**
```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend
npm run dev:server

# O en paralelo
npm run dev:all
```

5. **Acceder a la aplicación**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- Health check: http://localhost:3000/api/health

## 📦 Scripts

```bash
npm run dev              # Ejecutar frontend en modo desarrollo
npm run dev:server       # Ejecutar servidor en modo desarrollo
npm run dev:all          # Ejecutar frontend + backend simultáneamente
npm run build            # Compilar para producción
npm run lint             # Ejecutar linter
npm run preview          # Preview de la build
npm start                # Iniciar servidor (producción)
```

## 🔌 API REST

### Endpoints

#### Health Check
```bash
GET /api/health
# Response: { "status": "OK", "timestamp": "2024-01-01T00:00:00Z" }
```

#### Listar Usuarios
```bash
GET /api/users
# Response: [{ id, name, email, created_at, updated_at }, ...]
```

#### Crear Usuario
```bash
POST /api/users
Content-Type: application/json

{ "name": "John Doe", "email": "john@example.com" }
# Response: { id, name, email, created_at }
```

#### Obtener Usuario
```bash
GET /api/users/:id
# Response: { id, name, email, created_at, updated_at }
```

#### Actualizar Usuario
```bash
PUT /api/users/:id
Content-Type: application/json

{ "name": "Jane Doe", "email": "jane@example.com" }
# Response: { id, name, email, updated_at }
```

#### Eliminar Usuario
```bash
DELETE /api/users/:id
# Response: { "message": "User deleted" }
```

## 🌐 Desplegar a Azure

### Opción 1: Usando GitHub Actions (Recomendado)

1. **Configurar secrets en GitHub**
   - Ve a: Settings > Secrets and variables > Actions
   - Añade `AZURE_PUBLISH_PROFILE`:
   ```bash
   # Obtener el archivo de publicación
   az webapp deployment list-publishing-profiles \
     --resource-group diec-rg \
     --name diec-core \
     --query "[0].publishProfile" \
     --output tsv > publishprofile.xml
   
   # Copiar el contenido a GitHub Secrets
   ```

2. **Push a main o develop**
   ```bash
   git push origin main
   ```
   El workflow se ejecutará automáticamente

### Opción 2: Manual con Azure CLI

```bash
# 1. Compilar
npm run build

# 2. Crear archivo de despliegue
az webapp deployment source config-zip \
  --resource-group diec-rg \
  --name diec-core \
  --src deploy.zip

# 3. Verificar
curl https://diec-core.azurewebsites.net/api/health
```

## 🗄️ Base de Datos

### Tablas Creadas Automáticamente

#### users
```sql
CREATE TABLE users (
  id INT PRIMARY KEY IDENTITY(1,1),
  name NVARCHAR(255) NOT NULL,
  email NVARCHAR(255) UNIQUE NOT NULL,
  created_at DATETIME DEFAULT GETDATE(),
  updated_at DATETIME DEFAULT GETDATE()
);
```

#### logs
```sql
CREATE TABLE logs (
  id INT PRIMARY KEY IDENTITY(1,1),
  message NVARCHAR(MAX),
  level NVARCHAR(50),
  created_at DATETIME DEFAULT GETDATE()
);
```

### Conectarse a la Base de Datos

```bash
# Instalar Azure Data Studio o SQL Server Management Studio

# Connection string
Server=tcp:diec-sql-8000.database.windows.net,1433;Initial Catalog=diec_db;Persist Security Info=False;User ID=diecadmin;Password=[tu_password];Encrypt=True;TrustServerCertificate=False;Connection Timeout=30;
```

## 🔐 Seguridad

- ✅ Conexión a SQL encriptada (TLS 1.2+)
- ✅ Credenciales en variables de entorno
- ✅ CORS configurado
- ✅ Validación de entrada en API
- ✅ Firewall de Azure SQL activado
- ✅ HTTPS habilitado en Azure App Service

## 📱 PWA Features

### Offline Mode
- La app funciona sin conexión a internet
- Sincronización automática cuando vuelve la conexión
- Caché local de datos

### Instalable
- Botón "Instalar App" en navegadores soportados
- Se puede usar como app nativa
- Acceso directo desde home screen

### Push Notifications
Preparado para notificaciones push (configuración pendiente)

### Background Sync
Sincronización automática en background (si está permitida por el navegador)

## 🐛 Troubleshooting

### "Cannot connect to database"
```bash
# Verificar conectividad
az sql server firewall-rule list \
  --resource-group diec-rg \
  --server diec-sql-8000
```

### "Service Worker not registering"
- Limpiar caché del navegador
- Verificar que la app está en HTTPS (en producción)
- Revisar console de DevTools

### "API requests failing"
- Verificar `VITE_API_URL` en `.env`
- Comprobar que el backend está corriendo
- Revisar CORS settings en `server/api.js`

## 📊 Monitoreo

### Logs de Azure App Service
```bash
az webapp log tail \
  --resource-group diec-rg \
  --name diec-core \
  --provider application
```

### Application Insights
Para monitoreo avanzado, habilitar Application Insights en el portal de Azure.

## 💰 Costos Estimados

| Servicio | Plan | Costo/mes |
|----------|------|-----------|
| App Service (B1) | 1 instance | ~$10-13 USD |
| SQL Database (Basic) | 5 DTUs | ~$5-10 USD |
| **Total aproximado** | - | **~$15-23 USD** |

*Nota: Los primeros 12 meses de Azure tienen crédito gratuito.*

## 🔄 Actualizar la App

### Desde local
```bash
# Realizar cambios
git add .
git commit -m "feat: tu cambio"
git push origin main

# El workflow de GitHub Actions se ejecutará automáticamente
```

### Desplegar sin GitHub Actions
```bash
npm run build
az webapp deployment source config-zip \
  --resource-group diec-rg \
  --name diec-core \
  --src dist.zip
```

## 📚 Documentación

- [Azure App Service](https://learn.microsoft.com/es-es/azure/app-service/)
- [Azure SQL Database](https://learn.microsoft.com/es-es/azure/azure-sql/database/)
- [MDN - Progressive Web Apps](https://developer.mozilla.org/es/docs/Web/Progressive_web_apps)
- [Vite Documentation](https://vite.dev/)
- [Express.js Guide](https://expressjs.com/)

## 📄 Licencia

Este proyecto está bajo licencia MIT.

## 👨‍💻 Autor

**Giansena** - [GitHub](https://github.com/giansena)

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el repositorio
2. Crear una rama (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

---

**Última actualización:** 2024-12-04
**Versión:** 1.0.0
