#!/bin/bash
set -e

DEPLOY_USER='$diec-core'
DEPLOY_PASS='WyK9p4WzqSmZYLyYFF5tosnJm11aCHyFoqjfiQv9F4mKbyitsLf4vxd6qWhK'
APP_NAME='diec-core'

# Compilar
echo "📦 Compilando..."
npm run build

# Crear directorio temporal
TEMP_DIR=$(mktemp -d)
trap "rm -rf $TEMP_DIR" EXIT

# Copiar archivos necesarios
echo "📁 Preparando archivos..."
cp -r dist/* "$TEMP_DIR/"
cp server.js "$TEMP_DIR/"
cp package.json "$TEMP_DIR/"
cp package-lock.json "$TEMP_DIR/" 2>/dev/null || true

# Crear web.config en la raíz
cat > "$TEMP_DIR/web.config" << 'WEBCONFIG'
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <webSocket enabled="false" />
    <handlers>
      <add name="iisnode" path="server.js" verb="*" modules="iisnode" />
    </handlers>
    <rewrite>
      <rules>
        <rule name="NodeJS" stopProcessing="true">
          <match url="^((?!node_modules).)*$" />
          <action type="Rewrite" url="server.js" />
        </rule>
      </rules>
    </rewrite>
    <security>
      <requestFiltering>
        <hiddenSegments>
          <add segment="node_modules" />
        </hiddenSegments>
      </requestFiltering>
    </security>
    <staticContent>
      <mimeMap fileExtension=".json" mimeType="application/json" />
      <mimeMap fileExtension=".woff" mimeType="font/woff" />
      <mimeMap fileExtension=".woff2" mimeType="font/woff2" />
      <mimeMap fileExtension=".mjs" mimeType="application/javascript" />
    </staticContent>
  </system.webServer>
  <iisnode nodeProcessCommandLine="&quot;%PROGRAM_FILES%\nodejs\node.exe&quot;" />
</configuration>
WEBCONFIG

# Crear zip
echo "📦 Creando zip..."
cd "$TEMP_DIR"
zip -r "/tmp/deploy.zip" . > /dev/null 2>&1

# Desplegar
echo "🚀 Desplegando a Azure..."
SCM_URL="https://${APP_NAME}.scm.azurewebsites.net/api/zipdeploy"
HTTP_CODE=$(curl -s -w "%{http_code}" -o /tmp/response.txt -X POST \
  -u "$DEPLOY_USER:$DEPLOY_PASS" \
  --data-binary @"/tmp/deploy.zip" \
  "$SCM_URL")

if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "201" ]; then
  echo "✅ ¡DESPLIEGUE EXITOSO!"
  echo "🌐 App disponible en: https://$APP_NAME.azurewebsites.net"
  echo "⏳ Puede tardar 1-2 minutos en estar completamente lista"
else
  echo "❌ Error HTTP $HTTP_CODE"
  cat /tmp/response.txt
  exit 1
fi

rm -f /tmp/deploy.zip /tmp/response.txt
