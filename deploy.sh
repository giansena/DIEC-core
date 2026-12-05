#!/bin/bash
set -e

echo "Installing npm dependencies..."
npm install

echo "Building application..."
npm run build

echo "Deployment completed successfully"
