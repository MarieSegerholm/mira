#!/bin/bash
# Auto-run browserslist update after npm install
echo "🔄 Running post-install browserslist update..."
npx update-browserslist-db@latest
