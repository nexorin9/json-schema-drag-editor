#!/bin/bash
set -e
cd "$(dirname "$0")"
echo "Building renderer..."
npm run build
echo "Building Electron main process..."
npm run build:electron
echo "Build complete!"