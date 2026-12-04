# 🚀 DIEC-Core Quick Start

## Estado
✅ **100% Listo para Producción**

## Infraestructura Azure
- **URL**: https://diec-core.azurewebsites.net
- **Region**: West US 3
- **Costo**: ~$16.60/mes (B1 App Service + Basic SQL)

## 5 Minutos para Desplegar

### 1️⃣ Generar Publishing Profile
```bash
az webapp deployment list-publishing-profiles \
  --resource-group diec-rg \
  --name diec-core \
  --query "[0].publishProfile" \
  --output tsv > pub.xml
```

### 2️⃣ GitHub Secrets
Ir a: `Settings > Secrets and variables > Actions`

Crear 4 secretos:
```
AZURE_PUBLISH_PROFILE = [contenido de pub.xml]
DB_HOST = diec-sql-8000.database.windows.net
DB_USER = diecsqladmin
DB_PASSWORD = [tu password SQL]
```

### 3️⃣ Push del Código
```bash
git remote add origin https://github.com/tu-usuario/DIEC-core.git
git push -u origin main
```

### 4️⃣ Esperar
GitHub Actions desplegará automáticamente (~5 min)

### 5️⃣ Verificar
```bash
curl https://diec-core.azurewebsites.net/api/health
```

## Desarrollo Local

```bash
npm run dev              # Frontend (5173)
npm run dev:server      # Backend (3000)
npm run dev:all         # Ambos
npm run build           # Producción
```

## API Endpoints

| Método | Ruta | Función |
|--------|------|---------|
| GET | `/api/users` | Listar usuarios |
| POST | `/api/users` | Crear usuario |
| DELETE | `/api/users/:id` | Eliminar usuario |
| GET | `/api/health` | Health check |

## PWA Features
✅ Offline Mode
✅ Install App
✅ Background Sync
✅ Push Notifications
✅ Smart Caching

## Monitoreo

```bash
# Logs en vivo
az webapp log stream --name diec-core --resource-group diec-rg

# Reiniciar
az webapp restart --name diec-core --resource-group diec-rg

# Ver configuración
az webapp config appsettings list --name diec-core --resource-group diec-rg
```

## Documentación Completa
- 📖 [README.md](./README.md) - Detalles desarrollo
- 🔧 [AZURE_CONFIG.md](./AZURE_CONFIG.md) - Infraestructura
- 📋 [DEPLOYMENT.md](./DEPLOYMENT.md) - Paso a paso
- 📊 [PROYECTO_COMPLETADO.md](./PROYECTO_COMPLETADO.md) - Resumen

## Tech Stack
- React 19 + Vite 8
- Express 4 + Node.js 24
- Azure App Service + SQL Database
- GitHub Actions CI/CD

---

**Estado**: PRODUCCIÓN READY ✓  
**Fecha**: 2024-12-04  
**Costo Mensual**: ~$16.60
