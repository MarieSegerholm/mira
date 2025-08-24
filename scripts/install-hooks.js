#!/usr/bin/env node
/**
 * Install maintenance hooks for browserslist updates
 * This script sets up automatic browserslist database updates
 */

import fs from 'fs';
import path from 'path';

console.log('🔧 Setting up browserslist maintenance hooks...');

// Create package.json postinstall hook alternative
const hookScript = `#!/bin/bash
# Auto-run browserslist update after npm install
echo "🔄 Running post-install browserslist update..."
npx update-browserslist-db@latest
`;

// Write the hook script
fs.writeFileSync('./scripts/post-install.sh', hookScript);
fs.chmodSync('./scripts/post-install.sh', '755');

console.log('✅ Post-install hook created');

// Check if we can create a weekly maintenance reminder
const maintenanceReminder = `#!/bin/bash
# Weekly browserslist maintenance reminder
echo "📅 Weekly Maintenance: Run 'npx update-browserslist-db@latest' to keep browser data current"
echo "   This ensures accurate browser support information for your PWA"
echo "   Last update check: $(date)"
`;

fs.writeFileSync('./scripts/weekly-reminder.sh', maintenanceReminder);
fs.chmodSync('./scripts/weekly-reminder.sh', '755');

console.log('✅ Maintenance scripts configured successfully');
console.log('📝 To run browserslist update: npx update-browserslist-db@latest');
console.log('📅 Weekly reminder script: ./scripts/weekly-reminder.sh');