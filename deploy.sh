#!/bin/bash
set -e

echo "Installing npm dependencies..."
npm ci --production=false

echo "Building application..."
npm run build

echo "Deployment completed successfully"
