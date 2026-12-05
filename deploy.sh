#!/bin/bash
set -e

echo "🚀 Iniciando despliegue a Azure App Service: diec-core (Linux, Node 24)"
echo ""

# Configuración
DEPLOY_USER='$diec-core'
DEPLOY_PASS='WyK9p4WzqSmZYLyYFF5tosnJm11aCHyFoqjfiQv9F4mKbyitsLf4vxd6qWhK'
APP_NAME='diec-core'
SCM_URL="https://${APP_NAME}.scm.azurewebsites.net/api/zipdeploy"

# 1. Compilar
echo "📦 Compilando aplicación..."
npm install
npm run build

# 2. Crear directorio temporal para el paquete
echo "📁 Preparando archivos para despliegue..."
TEMP_DIR=$(mktemp -d)
trap "rm -rf $TEMP_DIR" EXIT

# 3. Copiar archivos necesarios (sin web.config - es solo para Windows)
mkdir -p "$TEMP_DIR/dist"
cp -r dist/* "$TEMP_DIR/dist/"
cp server.js "$TEMP_DIR/"
cp Procfile "$TEMP_DIR/"
cp package.json "$TEMP_DIR/"
cp package-lock.json "$TEMP_DIR/" 2>/dev/null || true

# 4. Crear .npmrc para instalar solo dependencias de producción
cat > "$TEMP_DIR/.npmrc" << 'NPMRC'
production=true
NPMRC

# 5. Crear .gitignore para evitar subir node_modules
cat > "$TEMP_DIR/.gitignore" << 'GITIGNORE'
node_modules/
*.log
GITIGNORE

# 6. Crear zip
echo "📦 Comprimiendo paquete de despliegue..."
cd "$TEMP_DIR"
zip -r "/tmp/diec-core-deploy.zip" . > /dev/null 2>&1
FILE_SIZE=$(ls -lh /tmp/diec-core-deploy.zip | awk '{print $5}')
echo "   Tamaño: $FILE_SIZE"

# 7. Desplegar a Azure
echo ""
echo "🌐 Desplegando a Azure App Service..."
HTTP_CODE=$(curl -s -w "\n%{http_code}" -X POST \
  -u "$DEPLOY_USER:$DEPLOY_PASS" \
  --data-binary @"/tmp/diec-core-deploy.zip" \
  --header "Content-Type: application/zip" \
  "$SCM_URL" | tail -1)

if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "201" ] || [ "$HTTP_CODE" = "202" ]; then
  echo "✅ ¡DESPLIEGUE EXITOSO! (HTTP $HTTP_CODE)"
  echo ""
  echo "🌍 App disponible en: https://$APP_NAME.azurewebsites.net"
  echo "⏳ Puede tardar 1-2 minutos en estar completamente lista"
  echo ""
  echo "🔍 Verificar estado:"
  echo "   curl -i https://$APP_NAME.azurewebsites.net"
  echo "   curl -s https://$APP_NAME.azurewebsites.net/health"
else
  echo "❌ Error en despliegue HTTP $HTTP_CODE"
  curl -s -X POST \
    -u "$DEPLOY_USER:$DEPLOY_PASS" \
    --data-binary @"/tmp/diec-core-deploy.zip" \
    --header "Content-Type: application/zip" \
    "$SCM_URL" 2>&1 | head -50
  exit 1
fi

# Limpiar
rm -f /tmp/diec-core-deploy.zip

echo ""
echo "✨ Despliegue completado"


