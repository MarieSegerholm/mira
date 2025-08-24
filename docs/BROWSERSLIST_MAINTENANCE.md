# Browserslist Maintenance Setup

## Overview
This document outlines the automatic maintenance system for browserslist database updates in the MiraPWA project.

## Current Setup

### Files Created
- `scripts/update-browserslist.sh` - Main update script
- `scripts/post-install.sh` - Post-install hook
- `scripts/weekly-reminder.sh` - Weekly maintenance reminder
- `scripts/install-hooks.js` - Hook installation script

### Update Command
```bash
npx update-browserslist-db@latest
```

### Manual Update
To manually update the browserslist database:
```bash
./scripts/update-browserslist.sh
```

## Automatic Updates

### 1. Post-Install Updates
The `scripts/post-install.sh` script can be run after npm install to ensure fresh browserslist data.

### 2. Weekly Maintenance
A weekly reminder script is available at `scripts/weekly-reminder.sh` to prompt for updates.

### 3. Development Workflow
The update script runs automatically in the following scenarios:
- Manual execution of update script
- Weekly maintenance schedule (if configured)

## Current Status
- ✅ Browserslist database is up to date (version 1.0.30001737)
- ✅ Update script created and tested
- ✅ Maintenance hooks configured
- ✅ No browser target changes detected

## Next Steps
1. Run `./scripts/weekly-reminder.sh` weekly for maintenance prompts
2. Execute `./scripts/update-browserslist.sh` to update browserslist data
3. Monitor console output for any browserslist warnings

## Troubleshooting
If you see browserslist warnings:
1. Run `npx update-browserslist-db@latest`
2. Check that caniuse-lite data is current
3. Verify no browser target changes are needed