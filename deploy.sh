#!/bin/bash

# ============================================
# 🚀 DIEC-Core Azure Deployment Script
# ============================================
# Despliegue exacto como la otra app
# ============================================

set -e  # Exit on error

RESOURCE_GROUP="diec-rg"
APP_NAME="diec-core"
REGION="westus3-01"
DEPLOY_ZIP="../deploy.zip"

# Credenciales obtenidas del publishing profile
DEPLOY_USER='$diec-core'
DEPLOY_PASS='WyK9p4WzqSmZYLyYFF5tosnJm11aCHyFoqjfiQv9F4mKbyitsLf4vxd6qWhK'

echo "✅ Usando credenciales ZipDeploy"
echo ""

# Step 1: Build
echo "📦 Compilando aplicación..."
npm run build
echo "✅ Build completado"
echo ""

# Step 2: Create zip
echo "📁 Empaquetando archivos (excluyendo node_modules, .git, etc)..."
rm -f "$DEPLOY_ZIP"
zip -r "$DEPLOY_ZIP" . \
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
  "dev-dist/*" \
  > /dev/null 2>&1

ZIP_SIZE=$(du -h "$DEPLOY_ZIP" | cut -f1)
echo "✅ Paquete creado: $ZIP_SIZE"
echo ""

# Step 3: Deploy via zipdeploy
echo "🚀 Desplegando a Azure..."
SCM_URL="https://${APP_NAME}.scm.azurewebsites.net/api/zipdeploy"

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
  -u "$DEPLOY_USER:$DEPLOY_PASS" \
  --data-binary @"$DEPLOY_ZIP" \
  "$SCM_URL")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "201" ]; then
  echo "✅ Despliegue exitoso (HTTP $HTTP_CODE)"
  echo ""
  echo "🌐 Tu app está disponible en:"
  echo "   https://$APP_NAME.azurewebsites.net"
  echo ""
  echo "⏳ La aplicación puede tardar 1-2 minutos en estar completamente disponible"
  echo ""
  echo "📊 Para ver los logs en tiempo real:"
  echo "   az webapp log stream --name $APP_NAME --resource-group $RESOURCE_GROUP"
else
  echo "❌ Error en despliegue (HTTP $HTTP_CODE)"
  echo "Respuesta:"
  echo "$BODY"
  exit 1
fi

# Cleanup
rm -f "$DEPLOY_ZIP"
echo "✅ Archivo temporal eliminado"

