# Blocked Page Joke Extension

A Chrome extension that makes every page look blocked when active - a harmless joke extension!

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in the top right)
3. Click "Load unpacked"
4. Select this extension folder
5. The extension will appear in your extensions list

## Usage

1. Click the extension icon in your Chrome toolbar
2. Toggle the switch to enable/disable the blocked page overlay
3. When enabled, all pages will show a fake "This site can't be reached" error page
4. Toggle off to return to normal browsing

## Icon Files

The extension references icon files (`icon16.png`, `icon48.png`, `icon128.png`) in the manifest. You can:

- Create simple 16x16, 48x48, and 128x128 pixel PNG icons
- Or remove the icon references from `manifest.json` if you don't need them
- The extension will work without icons, just won't display one in the toolbar

## Features

- Mimics Chrome's actual blocked page design
- Toggle on/off via popup
- Works on all websites
- State persists across page navigations
- Real-time toggle updates all open tabs

## Files

- `manifest.json` - Extension configuration
- `popup.html` / `popup.js` - Toggle interface
- `content.js` - Injects the blocked overlay
- `blocked-overlay.css` - Styling for the blocked page

## Privacy Policy

Blocked Page Joke does not collect, store, or transmit any personal data or browsing data. All processing happens locally in your browser and is limited to visually overlaying a fake blocked-page screen on the sites you visit when the extension is enabled. No information is sent to any external servers.

