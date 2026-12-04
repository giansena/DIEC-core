# 🚀 Guía de Despliegue en Azure App Service

Este documento describe cómo desplegar DIEC-core en Azure App Service de forma automática usando GitHub Actions.

## ✅ Estado Actual

- ✅ Código completo (Login + Dashboard)
- ✅ Build de producción lista
- ✅ Cambios commiteados en git
- ⏳ **PRÓXIMO PASO**: Configurar Azure y GitHub

---

## 🎯 Opción 1: Despliegue Automático (GitHub Actions) - RECOMENDADO

### Paso 1: Verificar que el repositorio está en GitHub

```bash
# Ver remoto actual
git remote -v

# Si no existe "origin", agregarlo:
git remote add origin https://github.com/giansena/DIEC-core.git

# Push a main branch
git push -u origin main
```

### Paso 2: Generar Publishing Profile de Azure

**Necesitas Azure CLI instalado.** Si no lo tienes:

```bash
# En Windows o macOS
curl https://aka.ms/installazurecliwindows -o AzureCLI.msi  # Windows
# o para macOS: brew install azure-cli

# En Linux
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash
```

**Generar el perfil:**

```bash
# Login en Azure (abre navegador para autenticarse)
az login

# Generar Publishing Profile
az webapp deployment list-publishing-profiles \
  --resource-group diec-rg \
  --name diec-core \
  --query "[0].publishProfile" \
  --output tsv > publish-profile.xml

# Verificar que se generó
cat publish-profile.xml
```

### Paso 3: Agregar Secretos en GitHub

1. Ve a tu repositorio en GitHub
2. Click en **Settings** → **Secrets and variables** → **Actions**
3. Click en **New repository secret** y agrega:

| Nombre del Secret | Valor |
|-------------------|-------|
| `AZURE_PUBLISH_PROFILE` | Contenido completo de `publish-profile.xml` (copiar todo) |

**Para copiar el contenido:**
```bash
cat publish-profile.xml | xclip -selection clipboard  # Linux
# o manualmente: abre publish-profile.xml con editor y copia todo
```

### Paso 4: Verificar que el Workflow está en GitHub

El archivo de workflow ya debe estar en:
`.github/workflows/deploy-azure.yml`

Verifica en GitHub que esté visible en la pestaña **Actions**.

### Paso 5: Desplegar

**Opción A - Despliegue automático:**
```bash
# Simplemente haz push a main
git push origin main
# GitHub Actions se ejecutará automáticamente
```

**Opción B - Despliegue manual desde GitHub Actions:**
1. Ve a GitHub → **Actions**
2. Click en el workflow "Deploy to Azure"
3. Click en **Run workflow** → **Run workflow**

### Paso 6: Monitorear el Despliegue

1. Ve a **Actions** en GitHub
2. Haz click en el run que se está ejecutando
3. Verás logs en tiempo real

**Tiempo estimado:** 2-5 minutos

---

## 🎯 Opción 2: Despliegue Manual con Azure CLI

Si prefieres desplegar directamente sin GitHub Actions:

```bash
# 1. Instalar Azure CLI (si no lo hiciste)
# (ver instrucciones arriba)

# 2. Login
az login

# 3. Compilar

 $ npm run build

# 4. Desplegar usando ZIP
zip -r diec-core.zip dist/ node_modules/ package.json server.js

az webapp deployment source config-zip \
  --resource-group diec-rg \
  --name diec-core \
  --src diec-core.zip

# 5. Ver logs
az webapp log stream --name diec-core --resource-group diec-rg
```

---

## ✨ Verificar que el Despliegue Funcionó

Una vez que GitHub Actions termine (o después del despliegue manual):

```bash
# Visitar la app
# https://diec-core.azurewebsites.net

# Desde terminal, verificar que responde
curl https://diec-core.azurewebsites.net

# Ver logs en tiempo real
az webapp log stream --name diec-core --resource-group diec-rg
```

### Checklist de Verificación

- [ ] ¿La URL responde? (`curl https://diec-core.azurewebsites.net`)
- [ ] ¿Se ve la página de login?
- [ ] ¿Funciona el login con usuario "pamela_perez" y contraseña "mesa-nube-lapiz"?
- [ ] ¿Se ven los 4 botones del dashboard?
- [ ] ¿El icono (favicon) se muestra en la pestaña?
- [ ] ¿Los estilos verdes-grisáceos se ven correctamente?

---

## 🔧 Troubleshooting

### "Publishing profile not found"

```bash
# Verificar que el App Service existe
az webapp show --name diec-core --resource-group diec-rg

# Si no existe, leer AZURE_CONFIG.md para crear la infraestructura
```

### Error en GitHub Actions: "AZURE_PUBLISH_PROFILE not set"

- Verifica que agregaste el secreto correctamente en GitHub Settings
- El nombre debe ser **exactamente** `AZURE_PUBLISH_PROFILE` (mayúsculas)
- Espera 1 minuto después de agregar el secreto antes de hacer push

### Despliegue muy lento o timeout

- El primer despliegue puede tardar hasta 5 minutos
- Verifica los logs: `az webapp log stream --name diec-core --resource-group diec-rg`

### App dice "Cannot GET /"

Verifica que el archivo `server.js` existe y está configurado correctamente:

```bash
ls -la server.js

# Debe servir archivos estáticos desde dist/
# y hacer proxy de /api a puerto 3000
```

---

## 📊 Monitoreo Después del Despliegue

### Ver logs en tiempo real

```bash
az webapp log stream --name diec-core --resource-group diec-rg
```

### Reiniciar la app

```bash
az webapp restart --name diec-core --resource-group diec-rg
```

### Ver métricas de CPU y memoria

```bash
az monitor metrics list \
  --resource-group diec-rg \
  --resource-type "Microsoft.Web/sites" \
  --resource-names diec-core \
  --start-time 2024-12-01T00:00:00Z \
  --interval PT1H \
  --metric "CpuTime,MemoryPercentage"
```

---

## 🌐 URLs Importantes

| Recurso | URL |
|---------|-----|
| **App Desplegada** | https://diec-core.azurewebsites.net |
| **Logs en Vivo** | Portal Azure → diec-core → Log stream |
| **GitHub Actions** | github.com/giansena/DIEC-core/actions |
| **GitHub Secrets** | github.com/giansena/DIEC-core/settings/secrets/actions |

---

## 💰 Costos

| Servicio | Plan | Costo/mes |
|----------|------|-----------|
| App Service | B1 Basic | $11.60 |
| SQL Database | (si se usa) | $5.00 |
| **Total** | | **~$16.60** |

---

## 🎓 Próximos Pasos (Opcionales)

Una vez desplegado:

1. **Custom Domain**
   ```bash
   az webapp config hostname add --resource-group diec-rg \
     --webapp-name diec-core --hostname tunominio.com
   ```

2. **Escalar verticalmente**
   ```bash
   az appservice plan update --name diec-plan-b1 \
     --resource-group diec-rg --sku S1
   ```

3. **Agregar Application Insights**
   - En Portal Azure → diec-core → Application Insights

4. **Configurar Alertas**
   - En Portal Azure → diec-core → Alerts → New alert rule

---

## 📞 Soporte

Si algo falla:

1. Revisa los logs: `az webapp log stream --name diec-core --resource-group diec-rg`
2. Verifica GitHub Actions para ver error en el workflow
3. Consulta AZURE_CONFIG.md para validar que la infraestructura existe

---

**¡Listo para desplegar? 🚀**

```bash
# Asegúrate que todo está commiteado
git status

# Haz push a main
git push origin main

# GitHub Actions desplegará automáticamente en 2-5 minutos
# Monitorea en: github.com/giansena/DIEC-core/actions
```
