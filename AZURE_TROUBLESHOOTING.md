# DIAGNÓSTICO COMPLETO - DIEC-CORE AZURE DEPLOYMENT

## STATUS ACTUAL
- **HTTP Response**: 503 Service Unavailable
- **App Service**: Azure Linux (Node 18.17.0, pero pide Node 24)
- **Build**: ✅ OK (npm run build funciona)
- **Local Server**: ✅ OK (server.js inicia correctamente en puerto 8080)
- **Despliegue**: ✅ OK (archivos llegan a Azure)
- **Ejecución en Azure**: ❌ FALLA (servidor no inicia o no escucha)

---

## PROBLEMAS IDENTIFICADOS

### 1. **server.js - CORREGIDO**
**Problema anterior**: Servía desde raíz del proyecto `__dirname`
```javascript
// ❌ MAL
app.use(express.static(__dirname));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});
```

**Ahora**: Sirve desde `dist/` (compilado por Vite)
```javascript
// ✅ BIEN
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath, { maxAge: '1h', etag: false }));
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});
```

**Escucha en**: `0.0.0.0:${process.env.PORT || 8080}`

---

### 2. **package.json - CORREGIDO**
**Cambio**: Actualizar Node engines de ^18 a >=20
```json
"engines": {
  "node": ">=20.0.0",
  "npm": ">=9.0.0"
}
```

**Script start**: Ya existe `"start": "node server.js"`

---

### 3. **web.config - REMOVIDO DEL DEPLOY**
**Problema**: web.config es SOLO para Windows/IIS
- Azure está en Linux, no puede usar iisnode
- El web.config intenta hacer rewrite a server.js pero falla en Linux
- Estaba en el ZIP, causando conflictos

**Solución**: Usar **Procfile** en su lugar

---

### 4. **Procfile - CREADO ✅**
```
web: node server.js
```
Este archivo le dice a Azure Linux App Service qué comando ejecutar.

---

### 5. **deploy.sh - MEJORADO**
- ✅ Compila con `npm run build`
- ✅ Copia archivos necesarios a ZIP temporal
- ✅ Incluye Procfile (no web.config)
- ✅ Instala deps en production mode
- ✅ Usa ZipDeploy API de Azure
- ✅ Maneja HTTP 200/201/202 como éxito

---

### 6. **deploy.cmd - CORREGIDO**
- Cambiar `npm install` por `npm install --production`
- Ejecuta `npm run build`
- Para Windows/IIS SOLAMENTE

---

### 7. **.deployment - FIJADO**
```
[config]
command = deploy.cmd
```
Este archivo le dice a Azure cuál es el script de deploy.

---

## POSIBLES CAUSAS DEL 503

### A. **Servidor no inicia**
- Falta Procfile (Azure no sabe qué ejecutar)
- Versión Node incompatible
- Rutas de archivos incorrectas

### B. **Servidor inicia pero no escucha**
- No escucha en `0.0.0.0` (solo en localhost)
- Puerto no es process.env.PORT
- Proceso crashea silenciosamente

### C. **Archivos no están en el lugar correcto**
- dist/ no copiado al ZIP
- server.js no copiado al ZIP
- Rutas relativas incorrectas

---

## VERIFICACIÓN LOCAL

```bash
# 1. Compilar
npm run build

# 2. Iniciar servidor
PORT=8080 node server.js

# 3. Probar (en otra terminal)
curl -i http://localhost:8080
curl http://localhost:8080/health
```

Esperado:
- HTTP 200
- HTML válido de la SPA
- `/health` devuelve JSON

---

## PRÓXIMOS PASOS PARA OTRA IA

1. **Revisar Azure Portal**:
   - Ir a diec-core > Configuration > Startup command
   - Verificar que esté: `node server.js` o vacío (Procfile)
   - Verificar Node version en Stack settings

2. **Ver logs en tiempo real**:
   ```bash
   curl -u '$diec-core:WyK9p4WzqSmZYLyYFF5tosnJm11aCHyFoqjfiQv9F4mKbyitsLf4vxd6qWhK' \
     'https://diec-core.scm.azurewebsites.net/logstream'
   ```

3. **Conectarse a Kudu SSH**:
   ```
   https://diec-core.scm.azurewebsites.net/webssh/host
   ```
   Chequear:
   - `ls -la /home/site/wwwroot/`
   - `cat /home/site/wwwroot/Procfile`
   - `ps aux` (¿está node corriendo?)

4. **Si sigue fallando**:
   - Crear archivo `startup.sh`:
     ```bash
     #!/bin/bash
     cd /home/site/wwwroot
     npm install --production
     node server.js
     ```
   - Setear en Azure: Startup command = `/home/site/wwwroot/startup.sh`

---

## ESTRUCTURA DEL ZIP

```
diec-core-complete.zip
├── server.js                  ✅ Servidor Express (CORREGIDO)
├── Procfile                   ✅ Comando startup (NUEVO)
├── package.json               ✅ (engines actualizado)
├── package-lock.json
├── deploy.sh                  ✅ Script deploy (MEJORADO)
├── deploy.cmd                 ✅ (--production agregado)
├── .deployment                ✅
├── dist/                      📦 App compilada
│   ├── index.html
│   ├── assets/
│   └── ...
├── src/                       📝 Código fuente
└── public/                    🖼️ Assets estáticos
```

---

## CREDENCIALES AZURE (en deploy.sh)

- **User**: `$diec-core`
- **Pass**: `WyK9p4WzqSmZYLyYFF5tosnJm11aCHyFoqjfiQv9F4mKbyitsLf4vxd6qWhK`
- **SCM URL**: `https://diec-core.scm.azurewebsites.net/api/zipdeploy`

---

## COMANDO FINAL PARA DESPLEGAR

```bash
cd diec-core-complete/
bash deploy.sh
```

Luego verificar:
```bash
curl -i https://diec-core.azurewebsites.net
curl https://diec-core.azurewebsites.net/health
```

---

## NOTAS IMPORTANTES

- **Nunca** commitear `.env` o credenciales
- El `web.config` está en dist/ (histórico, no afecta Linux)
- Procfile es el nuevo "startup file" para Linux
- Node debe estar >= 20 para soportar características modernas
- Express + Vite funciona bien para SPA + API backend

---

**Generado**: 2026-12-05 03:24 UTC
**Proyecto**: DIEC-Core
**Destino**: Azure App Service (Linux, Node 24)
**Status**: Listo para revisar/desplegar
