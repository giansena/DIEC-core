# Guía de Despliegue DIEC-core en Azure

## Estado Actual

✅ **Infraestructura Azure**: 100% completada
✅ **Código PWA + Backend**: 100% completado  
✅ **Build**: 100% exitoso
⏳ **GitHub Integration**: Pendiente
⏳ **Despliegue a Azure**: Pendiente

## Próximos Pasos Inmediatos

### 1. Conectar Repositorio GitHub

```bash
# Si ya tiene un remoto configurado:
git remote -v

# Si necesita agregar el remoto (reemplazar con tu URL):
git remote add origin https://github.com/giansena/DIEC-core.git
git push -u origin main
```

### 2. Generar Publishing Profile

```bash
# Este comando genera las credenciales de Azure para GitHub Actions
az webapp deployment list-publishing-profiles \
  --resource-group diec-rg \
  --name diec-core \
  --query "[0].publishProfile" \
  --output tsv > publish-profile.xml
```

### 3. Configurar Secretos en GitHub

En tu repositorio GitHub:
1. Ve a **Settings > Secrets and variables > Actions**
2. Click en **New repository secret**
3. Crea estos secretos:

| Secret | Valor |
|--------|-------|
| `AZURE_PUBLISH_PROFILE` | Contenido completo de `publish-profile.xml` |
| `DB_HOST` | `diec-sql-8000.database.windows.net` |
| `DB_USER` | `diecsqladmin` |
| `DB_PASSWORD` | (La que fue generada - ver AZURE_CONFIG.md) |

### 4. Disparar el Despliegue

Una vez que GitHub Actions esté configurado:

```bash
# Simplemente haz push y el workflow se ejecutará automáticamente
git push origin main
```

Monitorea en: **Actions > deploy**

### 5. Verificar Despliegue

Una vez completado:

```bash
# Visita la aplicación en:
# https://diec-core.azurewebsites.net

# Prueba el endpoint de salud:
curl https://diec-core.azurewebsites.net/api/health

# Prueba crear un usuario:
curl -X POST https://diec-core.azurewebsites.net/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User", "email":"test@example.com"}'
```

## Arquitectura Desplegada

```
┌─────────────────────────────────────────┐
│   https://diec-core.azurewebsites.net   │
│      (Azure App Service - B1 SKU)       │
│  Node.js 24 LTS (Express + React SPA)   │
└──────────────┬──────────────────────────┘
               │
               ├─► /api/* → Backend Express (puerto 3000)
               │   - GET /api/users
               │   - POST /api/users
               │   - DELETE /api/users/:id
               │   - GET /api/health
               │
               └─► /* → React Frontend (Vite + PWA)
                   - Service Worker
                   - Offline support
                   - Install app on device
                   - Background sync
                   - Push notifications

┌─────────────────────────────────────────┐
│      Azure SQL Database (Basic)         │
│   Server: diec-sql-8000.database...     │
│   Database: diec_db                     │
│   Region: westus3                       │
└─────────────────────────────────────────┘
```

## Configuración del Servidor

**Azure App Service**
- Name: `diec-core`
- Plan: `diec-plan-b1` (B1 Basic = $11.60/mes)
- Runtime: Node.js 24 LTS
- Region: West US 3

**Azure SQL Database**
- Server: `diec-sql-8000`
- Database: `diec_db`
- Tier: Basic
- Max Size: 100 MB
- Region: West US 3
- Monthly Cost: ~$5

## Características PWA Desplegadas

✅ **Offline Mode**: App funciona sin conexión con Service Worker
✅ **Install App**: Botón "Install App" en la UI para instalar como app nativa
✅ **Caching Strategies**:
   - API calls: Network First (datos frescos con fallback a caché)
   - Assets: Cache First (máxima velocidad)
✅ **Background Sync**: Sincroniza datos cuando vuelve conexión
✅ **Push Notifications**: Preparado para notificaciones del servidor
✅ **Responsive Design**: Funciona en móvil, tablet y desktop

## Monitoreo y Troubleshooting

### Ver logs del App Service

```bash
az webapp log stream --name diec-core --resource-group diec-rg
```

### Ver logs de SQL

```bash
az sql db query \
  --server diec-sql-8000 \
  --database diec_db \
  --username diecsqladmin \
  --query "SELECT TOP 100 * FROM users"
```

### Reiniciar la app

```bash
az webapp restart --name diec-core --resource-group diec-rg
```

## Costos Estimados Mensuales

| Recurso | SKU | Costo |
|---------|-----|-------|
| App Service | B1 | $11.60 |
| SQL Database | Basic | $5.00 |
| **Total** | | **~$16.60/mes** |

Este es uno de los planes más baratos en Azure, perfectamente válido para MVP y desarrollo.

## Seguridad

✅ HTTPS habilitado automáticamente
✅ Firewall SQL permite solo servicios de Azure
✅ Variables de entorno seguros en Azure Key Vault (vía secrets)
✅ CORS configurado para servir solo desde el dominio
✅ Validación de entrada en backend

## Notas Importantes

1. **Primer despliegue**: Puede tardar 2-5 minutos la primera vez
2. **Inicialización de BD**: Se crea la tabla `users` automáticamente al iniciar
3. **Cold Start**: El primer request puede ser lento (< 10 segundos)
4. **Scaling**: Si necesitas más poder, puedes upgradear a S1 (Shared)

## Próximas Mejoras (Futuro)

- [ ] Autenticación JWT con login/registro
- [ ] Rate limiting en API
- [ ] Application Insights para monitoreo
- [ ] Custom domain (tunominio.com)
- [ ] SSL certificate personal
- [ ] Database replication para redundancia
- [ ] Admin dashboard

---

**¿Listo para desplegar?** 🚀

Ejecuta:
```bash
git remote add origin <tu-repo-url>
git push -u origin main
# GitHub Actions despliegará automáticamente!
```
