# 📦 DIEC-CORE COMPLETO - ZIP PARA REVIEW

Este ZIP contiene **TODO** el código fuente y configuración del proyecto DIEC-Core.

## 🔍 RESUMEN DEL PROBLEMA

**URL**: https://diec-core.azurewebsites.net  
**Status**: HTTP 503 Service Unavailable  
**Plataforma**: Azure App Service Linux, Node.js 24  

El servidor está desplegado pero retorna 503. Puede ser:
- Servidor no inicia correctamente
- Puerto no es el correcto
- Rutas de archivos inválidas
- Configuración de startup incorrecta

---

## 📂 ARCHIVOS CLAVE QUE SE MODIFICARON

### ✅ **server.js** (CORREGIDO)
- **Ubicación**: `/server.js` (raíz)
- **Cambio**: Ahora sirve desde `dist/` (compilado por Vite)
- **Puerto**: `process.env.PORT || 8080`
- **Escucha en**: `0.0.0.0` (vinculado a todas las interfaces)
- **Ruta**: `/health` endpoint para verificar estado

### ✅ **Procfile** (NUEVO - CRÍTICO)
- **Ubicación**: `/Procfile`
- **Contenido**: `web: node server.js`
- **Propósito**: Le dice a Azure Linux qué comando ejecutar
- **Sin esto**: Azure no sabe cómo iniciar la app

### ✅ **package.json**
- **Cambio**: Actualizar `engines.node` a `>=20.0.0`
- **Script**: `"start": "node server.js"` ya existe

### ✅ **deploy.sh** (MEJORADO)
- **Ubicación**: `/deploy.sh`
- **Acción**: Compila, prepara ZIP y despliega a Azure
- **Incluye**: Procfile, server.js, dist/, package.json
- **Excluye**: node_modules (Azure los instala)

### ✅ **.deployment**
- **Ubicación**: `/.deployment`
- **Contenido**: Apunta a `deploy.cmd`

### ✅ **deploy.cmd** (MEJORADO)
- **Ubicación**: `/deploy.cmd`
- **Cambio**: Agregó `--production` a `npm install`
- **Nota**: Para Windows/IIS SOLAMENTE (el proyecto está en Linux)

### ❌ **web.config** (NO USAR PARA LINUX)
- **Ubicación**: `/web.config` y `/dist/web.config`
- **Problema**: Solo funciona en Windows/IIS
- **Azure Linux**: Lo ignora completamente
- **Solución**: Usar Procfile en su lugar

---

## 📋 ESTRUCTURA DEL ZIP

```
diec-core-complete.zip (56 MB)
│
├── 🚀 ARCHIVOS DE DEPLOY
│   ├── .deployment              ← Configuración de despliegue
│   ├── deploy.cmd               ← Script para Windows (si se usa)
│   ├── deploy.sh                ← Script principal (USAR ESTO)
│   ├── deploy_direct.sh         ← Alternativa histórica
│   └── Procfile                 ← CRÍTICO para Azure Linux ✅ NUEVO
│
├── 📝 SERVIDOR
│   ├── server.js                ← Express servidor (CORREGIDO)
│   ├── package.json             ← Dependencias (engines actualizado)
│   ├── package-lock.json        ← Lock file
│   └── server/
│       └── api.js               ← API REST (SQL Server backend)
│
├── 🎨 FRONTEND - COMPILADO
│   └── dist/
│       ├── index.html           ← SPA HTML
│       ├── assets/
│       │   ├── index-C402ErT1.js    ← Bundle JS compilado
│       │   └── index-CzbqmUay.css   ← Bundle CSS compilado
│       ├── manifest.webmanifest ← PWA manifest
│       ├── sw.js                ← Service Worker
│       ├── icon.png, favicon.svg, etc.
│       └── web.config           ← Histórico (no se usa en Linux)
│
├── 🔧 FRONTEND - CÓDIGO FUENTE
│   └── src/
│       ├── main.jsx             ← Punto de entrada React
│       ├── App.jsx              ← Componente principal
│       ├── App.css              ← Estilos
│       ├── index.css            ← Estilos globales
│       ├── sw.js                ← Service Worker source
│       └── components/
│           ├── Login.jsx        ← Componente Login
│           ├── Login.css        ← Estilos Login
│           ├── Dashboard.jsx    ← Componente Dashboard
│           └── Dashboard.css    ← Estilos Dashboard
│
├── 🛠️ CONFIGURACIÓN
│   ├── vite.config.js           ← Configuración de Vite (bundler)
│   ├── .oxlintrc.json           ← Linter config
│   ├── .gitignore               ← Git ignore list
│   ├── .env                     ← Env variables (dev)
│   ├── .env.production          ← Env variables (prod)
│   └── index.html               ← Histórico
│
├── 📚 DOCUMENTACIÓN
│   ├── AZURE_TROUBLESHOOTING.md ← Diagnóstico completo ✅ NUEVO
│   ├── AZURE_CONFIG.md          ← Configuración de Azure
│   ├── AZURE_DEPLOYMENT_GUIDE.md ← Guía de despliegue
│   ├── DEPLOYMENT.md            ← Info de despliegue
│   ├── DESPLIEGUE_COMANDOS.md   ← Comandos de despliegue
│   ├── QUICK_START.md           ← Inicio rápido
│   ├── README.md                ← Readme principal
│   ├── USERS_REFERENCE.md       ← Referencia de usuarios
│   └── PROYECTO_COMPLETADO.md   ← Status del proyecto
│
├── 🐙 CI/CD
│   └── .github/workflows/
│       └── deploy.yml           ← GitHub Actions workflow
│
├── 🎨 ASSETS
│   ├── public/
│   │   ├── icon.png
│   │   ├── favicon.svg
│   │   ├── icons.svg
│   │   └── web.config
│   └── diec-core-icon.jpeg
│
├── 📦 HISTÓRICO
│   ├── diec-core.zip            ← ZIP anterior
│   ├── dev-dist/                ← Build de desarrollo
│   └── public/diec-core (3).PublishSettings
│
└── ⚙️ HERRAMIENTAS (NO INCLUIDAS)
    └── node_modules/            ← EXCLUIDO (Azure lo instala)

```

---

## 🔍 PUNTOS CLAVE PARA REVISAR

### 1️⃣ **server.js** (Líneas críticas)
```javascript
const PORT = process.env.PORT || 8080;        // ✅ Dinámico
const distPath = path.join(__dirname, 'dist'); // ✅ Sirve dist/
app.use(express.static(distPath));             // ✅ Estáticos
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html')); // ✅ SPA fallback
});
app.listen(PORT, '0.0.0.0', () => {           // ✅ Escucha en 0.0.0.0
```

### 2️⃣ **Procfile** (Debe existir)
```
web: node server.js
```
Sin esto, Azure no sabe qué ejecutar en Linux.

### 3️⃣ **package.json** (Versión Node)
```json
"engines": {
  "node": ">=20.0.0",
  "npm": ">=9.0.0"
}
```

### 4️⃣ **dist/** (Debe estar compilado)
- `index.html` ✅
- `assets/index-*.js` ✅
- `assets/index-*.css` ✅
- Todos los assets compilados

### 5️⃣ **web.config** (NO USAR)
- Está en `/web.config` y `/dist/web.config`
- Fue creado para Windows/IIS
- **Azure Linux lo ignora**
- Se puede eliminar

---

## 🚀 QUÉ VERIFICAR

### LOCAL (antes de desplegar)
```bash
# 1. Compilar
npm run build

# 2. Iniciar servidor
PORT=8080 node server.js

# 3. Verificar (otra terminal)
curl http://localhost:8080
curl http://localhost:8080/health
```

Esperado:
- HTTP 200
- HTML válido (SPA)
- `/health` → JSON `{status: 'ok', timestamp: ...}`

### AZURE PORTAL
1. Ir a **diec-core** → **Configuration**
2. Verificar **Startup command** esté vacío O sea `node server.js`
3. Ir a **Stack settings**
4. Verificar **Node version** sea 18+ (preferentemente 20+)

### KUDU SSH
```
https://diec-core.scm.azurewebsites.net/webssh/host
```

Comandos:
```bash
# Ver contenido desplegado
ls -la /home/site/wwwroot/

# Ver si Procfile existe
cat /home/site/wwwroot/Procfile

# Ver si dist existe
ls -la /home/site/wwwroot/dist/

# Ver si server.js existe
cat /home/site/wwwroot/server.js

# Ver procesos
ps aux | grep node

# Ver logs
tail -50 /home/site/LogFiles/Application/*/default_docker.log
```

### LOGS EN VIVO
```bash
curl -u '$diec-core:WyK9p4WzqSmZYLyYFF5tosnJm11aCHyFoqjfiQv9F4mKbyitsLf4vxd6qWhK' \
  'https://diec-core.scm.azurewebsites.net/logstream'
```

---

## 🔐 CREDENCIALES (en deploy.sh)

```
User: $diec-core
Pass: WyK9p4WzqSmZYLyYFF5tosnJm11aCHyFoqjfiQv9F4mKbyitsLf4vxd6qWhK
SCM:  https://diec-core.scm.azurewebsites.net/api/zipdeploy
```

---

## 📋 CHECKLIST PARA RESOLVER 503

- [ ] Procfile existe en raíz
- [ ] server.js escucha en `0.0.0.0:${PORT}`
- [ ] dist/ está compilado con archivos
- [ ] package.json tiene Node >= 20
- [ ] Azure Configuration → Startup command está correcto
- [ ] Procfile es el archivo más reciente desplegado
- [ ] No hay web.config conflictivo en raíz
- [ ] node_modules NO están en el ZIP (Azure los instala)
- [ ] npm install --production funciona
- [ ] Logs en Kudu muestran "Server running on 0.0.0.0:8080"

---

## 📞 COMANDOS RÁPIDOS

```bash
# Verificar localmente
npm run build
PORT=8080 node server.js

# Desplegar (desde /diec-core-complete/)
bash deploy.sh

# Verificar en Azure
curl -i https://diec-core.azurewebsites.net
curl https://diec-core.azurewebsites.net/health

# Ver logs
curl -u '$diec-core:PASS' https://diec-core.scm.azurewebsites.net/logstream
```

---

## 📌 NOTAS IMPORTANTES

1. **NO commitear** `.env` con secretos
2. **web.config** es SOLO para Windows/IIS (esta es Linux)
3. **Procfile** es OBLIGATORIO para Linux App Service
4. **dist/** debe estar compilado (no gitignored)
5. **node_modules/** debe estar gitignored (Azure los instala)
6. **PORT** debe ser `process.env.PORT` (Azure lo setea)

---

**ZIP generado**: 2026-12-05 03:26 UTC  
**Tamaño**: 56 MB (con node_modules excluidos)  
**Archivos**: 67  
**Propósito**: Review completo del código y configuración

**🎯 Objetivo**: La otra IA puede ver TODOS los archivos y proponer la solución correcta para que Azure devuelva HTTP 200.
