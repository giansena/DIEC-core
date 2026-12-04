# 🚀 Comandos de Despliegue DIEC-Core en Azure

## Opción 1: Script Automático (RECOMENDADO) ⭐

Solo necesitas ejecutar **UN comando**:

```bash
./deploy.sh
```

Este script automáticamente:
- Compila la app
- Empaqueta los archivos
- Despliega a Azure
- Te muestra si fue exitoso

---

## Opción 2: Comandos Manuales

Si prefieres hacerlo paso a paso:

### 1. Compilar
```bash
npm run build
```

### 2. Empaquetar (en la carpeta padre)
```bash
rm -f ../deploy.zip
zip -r ../deploy.zip . \
  -x "node_modules/*" \
  "*/node_modules/*" \
  ".git/*" \
  ".gitignore" \
  ".env*" \
  "*.env" \
  "data/*" \
  ".vscode/*" \
  ".oxlintrc.json" \
  "README.md" \
  "AZURE_*.md" \
  "DEPLOYMENT.md" \
  "PROYECTO_*.md" \
  "QUICK_START.md" \
  "deploy.sh" \
  "*.zip" \
  "*.PublishSettings" \
  "diec-core-icon.jpeg" \
  "dev-dist/*"
```

### 3. Desplegar a Azure
```bash
curl -X POST -u '$diec-core:WyK9p4WzqSmZYLyYFF5tosnJm11aCHyFoqjfiQv9F4mKbyitsLf4vxd6qWhK' \
  --data-binary @../deploy.zip \
  "https://diec-core.scm.azurewebsites.net/api/zipdeploy"
```

---

## Verificar Despliegue

### Ver app en vivo
```
https://diec-core.azurewebsites.net
```

### Ver logs en tiempo real
```bash
az webapp log stream --name diec-core --resource-group diec-rg
```

### Ver estado del app service
```bash
az webapp show --name diec-core --resource-group diec-rg --query "state"
```

---

## Troubleshooting

### ¿Se atascó el despliegue?

Reiniciar la app:
```bash
az webapp restart --name diec-core --resource-group diec-rg
```

### Ver últimos 100 logs
```bash
az webapp log download --name diec-core --resource-group diec-rg
# Se descarga en log.zip
unzip log.zip
```

### Ver configuración actual
```bash
az webapp config show --name diec-core --resource-group diec-rg
```

---

## 🔐 Credenciales de Despliegue

**Usuario**: `$diec-core`  
**Contraseña**: `WyK9p4WzqSmZYLyYFF5tosnJm11aCHyFoqjfiQv9F4mKbyitsLf4vxd6qWhK`  
**URL**: `diec-core.scm.azurewebsites.net`

(Guardadas en [deploy.sh](./deploy.sh) - no las pierdas)

---

## ⏱️ Tiempos Típicos

- **Build**: 20-30 segundos
- **Zip**: 5-10 segundos
- **Deploy**: 30-60 segundos
- **App iniciar**: 30-120 segundos

**Total**: ~2-3 minutos desde que ejecutas el comando hasta que está live

---

## 📝 Notas Importantes

1. **Solo ejecuta**: `./deploy.sh` (lo más simple)
2. **Si falla el zip**: Asegúrate de estar en `/workspaces/DIEC-core`
3. **Si falla curl**: Verifica que `../deploy.zip` existe
4. **Si falla Azure**: Verifica que tienes `az login` activo

---

## 🎯 Workflow Rápido

```bash
# 1. Haz tus cambios en el código
# 2. Verifica localmente: npm run dev
# 3. Cuando estés listo:
./deploy.sh
# 4. ¡Listo! Espera 1-2 minutos y visita https://diec-core.azurewebsites.net
```

---

**¡Fácil, verdad? 🚀**
