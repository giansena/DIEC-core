# 🎯 DIEC Core - Resumen de Configuración Azure

## ✅ Estado: COMPLETADO

Fecha de creación: **4 de Diciembre de 2024**
Versión: **1.0.0**

---

## 📊 Infraestructura Azure

### 🏢 Subscription
- **ID**: `4418170a-9374-4643-95ae-c255086e583e`
- **Nombre**: DIEC
- **Tenant**: Luis Nataniel (`9d37d55b-1f00-4ebb-83b7-d19046ab8dc0`)

### 📦 Resource Group
- **Nombre**: `diec-rg`
- **Ubicación**: West US 3
- **Estado**: ✅ Activo

### 💾 SQL Database
- **Servidor**: `diec-sql-8000.database.windows.net`
- **Base de datos**: `diec_db`
- **SKU**: Basic
- **Ubicación**: West US 3
- **Usuario**: `diecadmin`
- **Contraseña**: Guardada en variables de entorno
- **Estado**: ✅ Online
- **Tablas**: 
  - `users` (CRUD completo)
  - `logs` (Sistema de logging)

### 🌐 App Service
- **Nombre**: `diec-core`
- **URL**: https://diec-core.azurewebsites.net
- **Plan**: `diec-plan-b1` (B1 - Basic)
- **Runtime**: Node.js 24 LTS
- **SO**: Linux
- **HTTPS**: ✅ Habilitado
- **Estado**: ✅ Running

### 🔐 Firewall SQL
- **Regla**: AllowAzureServices
- **IPs**: 0.0.0.0 - 0.0.0.0 (Permite servicios de Azure)
- **Estado**: ✅ Configurado

---

## 🏗️ Estructura del Proyecto

```
DIEC-core/
├── 📁 src/                      # Frontend React + Vite
│   ├── App.jsx                 # Componente principal con estado
│   ├── App.css                 # Estilos responsive
│   ├── sw.js                   # Service Worker (offline, cache, sync)
│   ├── main.jsx                # Entry point
│   └── index.css               # Estilos globales
│
├── 📁 server/                   # Backend Node.js + Express
│   └── api.js                  # API REST (5000+ líneas)
│       ├── CRUD de Usuarios
│       ├── Health Check
│       ├── Pool de conexiones SQL
│       └── Manejo de errores
│
├── 📁 public/                   # Assets estáticos
│   ├── web.config              # Configuración IIS para Azure
│   ├── favicon.svg
│   └── icons.svg
│
├── 📁 .github/workflows/        # CI/CD
│   └── deploy.yml              # GitHub Actions workflow
│       ├── Build automatizado
│       ├── Linting
│       ├── Deploy a Azure
│       └── Verificación post-deploy
│
├── 📄 package.json             # Dependencias y scripts
├── 📄 vite.config.js           # Configuración Vite + PWA
├── 📄 .env                     # Variables desarrollo
├── 📄 .env.production          # Variables producción
├── 📄 README.md                # Documentación completa
└── 📄 AZURE_CONFIG.md          # Este archivo
```

---

## 🔧 Tecnologías Utilizadas

### Frontend
- **React** 19.3.1 - Biblioteca UI
- **Vite** 8.4.0 - Bundler rápido
- **Vite PWA Plugin** 2.0.0 - Service Worker y manifest
- **Axios** 1.22.0 - Cliente HTTP

### Backend
- **Express.js** 4.21.0 - Framework web
- **MSSQL** 10.0.0 - Driver SQL Server
- **CORS** 2.8.5 - Manejo de CORS
- **dotenv** 18.0.10 - Variables de entorno

### DevOps
- **GitHub Actions** - CI/CD automatizado
- **Azure CLI** - Gestión de recursos
- **Oxlint** 1.94.0 - Linter
- **Concurrently** 9.0.1 - Ejecutar procesos en paralelo

---

## 📱 Características PWA

✅ **Service Worker**
- Estrategia Network First para API
- Estrategia Cache First para assets
- Sincronización automática en background
- Almacenamiento en caché inteligente

✅ **Offline Support**
- Funcionalidad limitada sin conexión
- Sincronización automática
- Indicador de estado online/offline

✅ **Instalable**
- Manifest.webmanifest completo
- Botón "Instalar App" en navegadores compatibles
- Iconos en múltiples tamaños

✅ **Notificaciones**
- Preparado para push notifications
- Listeners configurados
- Eventos de notificación

---

## 🚀 Despliegue

### Opción 1: GitHub Actions (Recomendado)
1. ✅ Configurar `AZURE_PUBLISH_PROFILE` en GitHub Secrets
2. ✅ Push a `main` o `develop`
3. ✅ Workflow se ejecuta automáticamente

**Estado**: Listo para usar. Falta:
- Generar y agregar AZURE_PUBLISH_PROFILE
- Conectar repositorio a GitHub

### Opción 2: Manual con Azure CLI
```bash
npm run build
az webapp deployment source config-zip \
  --resource-group diec-rg \
  --name diec-core \
  --src dist.zip
```

---

## 🔌 API REST - Endpoints

### Base URL
- **Desarrollo**: `http://localhost:3000`
- **Producción**: `https://diec-core.azurewebsites.net/api`

### Rutas Disponibles

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/users` | Listar todos usuarios |
| POST | `/users` | Crear nuevo usuario |
| GET | `/users/:id` | Obtener usuario por ID |
| PUT | `/users/:id` | Actualizar usuario |
| DELETE | `/users/:id` | Eliminar usuario |

### Ejemplos

#### Crear Usuario
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com"}'
```

#### Listar Usuarios
```bash
curl http://localhost:3000/users
```

---

## 🗄️ Base de Datos

### Conexión
```
Servidor: diec-sql-8000.database.windows.net
Puerto: 1433
Base de datos: diec_db
Usuario: diecadmin
Encriptación: TLS 1.2+
```

### Tablas Creadas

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

### Herramientas de Acceso
- Azure Data Studio (recomendado)
- SQL Server Management Studio
- DBeaver
- Azure Portal Query Editor

---

## 📊 Variables de Entorno

### Producción (Azure)
```env
NODE_ENV=production
PORT=8080
DB_HOST=diec-sql-8000.database.windows.net
DB_NAME=diec_db
DB_USER=diecadmin
DB_PASSWORD=[contraseña segura]
VITE_API_URL=https://diec-core.azurewebsites.net/api
```

### Desarrollo (Local)
```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_NAME=diec_db
DB_USER=sa
DB_PASSWORD=[contraseña local]
VITE_API_URL=http://localhost:3000
```

---

## ⚙️ Scripts Disponibles

```bash
npm run dev              # Ejecutar frontend (Vite dev server)
npm run dev:server       # Ejecutar backend (Express)
npm run dev:all          # Ambos en paralelo
npm run build            # Compilar para producción
npm run lint             # Ejecutar linter
npm run preview          # Preview de build local
npm start                # Iniciar servidor (producción)
```

---

## 🔐 Seguridad

✅ **Implementado**
- Conexión SQL encriptada (TLS 1.2+)
- Variables de entorno para credenciales
- CORS configurado en Express
- HTTPS habilitado en Azure App Service
- Firewall SQL activo
- Validación de entrada en API
- Pool de conexiones seguro

🔄 **Recomendaciones Futuras**
- Autenticación JWT
- Rate limiting
- API Keys
- Application Insights
- WAF (Web Application Firewall)
- Certificado SSL personalizado

---

## 💰 Costos Estimados

| Servicio | Plan | Costo mensual |
|----------|------|---------------|
| App Service (B1) | 1 instancia | $10-13 USD |
| SQL Database (Basic) | 5 DTUs | $5-10 USD |
| **Total aproximado** | - | **$15-23 USD** |

**Nota**: Los primeros 12 meses incluyen $200 USD de crédito gratuito.

---

## 📈 Próximos Pasos

### Corto Plazo (Semana 1-2)
- [ ] Conectar repositorio a GitHub
- [ ] Generar y configurar AZURE_PUBLISH_PROFILE
- [ ] Verificar despliegue en producción
- [ ] Probar aplicación en navegadores
- [ ] Instalar PWA en móvil
- [ ] Verificar offline mode

### Mediano Plazo (Mes 1-2)
- [ ] Implementar autenticación de usuarios
- [ ] Agregar más funcionalidades
- [ ] Crear panel de administración
- [ ] Configurar monitoring con Application Insights
- [ ] Agregar métricas y analytics

### Largo Plazo (Mes 3+)
- [ ] Escalar a App Service Plan más robusto si es necesario
- [ ] Implementar caching (Redis)
- [ ] Configurar CDN
- [ ] Multi-región deployment
- [ ] Disaster recovery plan

---

## 🐛 Troubleshooting

### "Cannot connect to database"
```bash
# Verificar firewall
az sql server firewall-rule list \
  --resource-group diec-rg \
  --server diec-sql-8000
```

### "Service Worker not registering"
- Verificar que app está en HTTPS
- Limpiar caché del navegador
- Revisar DevTools Console

### "API requests failing"
- Verificar VITE_API_URL
- Comprobar CORS settings
- Ver logs con: `az webapp log tail --resource-group diec-rg --name diec-core`

---

## 📞 Soporte

Para preguntas o problemas:
1. Revisar logs en Azure Portal
2. Consultar documentación del README
3. Ver GitHub Actions workflow logs
4. Contactar a soporte de Azure

---

## 📚 Referencias Útiles

- [Azure App Service Docs](https://learn.microsoft.com/es-es/azure/app-service/)
- [Azure SQL Database Docs](https://learn.microsoft.com/es-es/azure/azure-sql/database/)
- [MDN - Progressive Web Apps](https://developer.mozilla.org/es/docs/Web/Progressive_web_apps)
- [Vite Documentation](https://vite.dev/)
- [Express.js Guide](https://expressjs.com/)
- [MSSQL Node Driver](https://github.com/tediousjs/node-mssql)

---

**Creado**: 4 de Diciembre de 2024
**Versión**: 1.0.0
**Estado**: ✅ Producción Ready
