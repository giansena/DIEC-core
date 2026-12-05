#!/usr/bin/env bash
set -e
cd /workspaces/DIEC-core
npx vite build
find . -maxdepth 3 -name "*.PublishSettings" -delete
rm -f deploy_clean.zip
zip -r deploy_clean.zip package.json server.js dist
az webapp deployment source config-zip \
  --resource-group diec-rg \
  --name diec-core \
  --src ./deploy_clean.zip
az webapp restart --resource-group diec-rg --name diec-core
sleep 5
curl -s https://diec-core.azurewebsites.net/health
echo ""
rm -f deploy_clean.zip
