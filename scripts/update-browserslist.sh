#!/bin/bash
# Automatic browserslist database update script
# Keeps caniuse-lite data current for accurate browser support information

echo "🔄 Updating browserslist database..."
npx update-browserslist-db@latest

if [ $? -eq 0 ]; then
    echo "✅ Browserslist database updated successfully"
    echo "📅 Updated on: $(date)"
else
    echo "❌ Failed to update browserslist database"
    exit 1
fi