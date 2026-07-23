# Backloggd Local

A self-hosted game tracker inspired by [Backloggd](https://backloggd.com).
Your entire library lives in a single SQLite file on your machine — no account, no sync, no ads.

## Quick Start

1. **Install Node.js** (if you don't have it) — https://nodejs.org (LTS version recommended)
2. **Unzip** this folder somewhere permanent (e.g., `Desktop`, `Documents`, or `Games`).
3. **Double-click the launcher** for your platform:
   - **Windows**: `START-Windows.bat`
   - **Mac**: `START-Mac.command`
   - **Linux**: `START-Linux.sh`
4. The first launch takes a few minutes (installs dependencies). Subsequent launches are fast (~3 seconds).
5. Your browser will open to `http://localhost:3000` automatically.
6. **Keep the terminal window open** while using the app. Close it (or press Ctrl+C) to stop.

## 📱 Mobile Access (Same WiFi)

The launcher automatically binds the server to `0.0.0.0`, so **any phone or tablet on the same WiFi network** can access the app:

1. Start the launcher on your computer as usual
2. Look at the terminal output — it will print something like:
   ```
   ============================================
     MOBILE ACCESS on same WiFi:
     http://192.168.1.5:3000
   ============================================
   ```
3. On your phone (connected to the **same WiFi**), open the browser and type that URL
4. The full app works on mobile — add games, rate, edit lists, everything

**Can't connect from phone?** Try these fixes:
- Make sure your phone is on the **same WiFi network** as your computer (not mobile data)
- On Windows, click "Allow access" if a Windows Firewall prompt appears
- If you have a VPN running on your computer, disconnect it (it can break LAN access)
- Some routers isolate WiFi clients — try connecting to a different WiFi network or disable "AP Isolation" in your router settings
- To find your IP manually: Windows → `ipconfig` in Command Prompt (look for "IPv4 Address") | Mac → System Settings → Network | Linux → `hostname -I`

## Adding Your RAWG API Key

To search the full RAWG database (800,000+ games) when adding new games:

1. Get a free API key at https://rawg.io/apidocs (takes 30 seconds)
2. Open the app → **Settings** tab → paste the key → Save

Without a key, you can still add games manually via the "Manual" tab in the Add Game dialog.

## Where Your Data Lives

All your games, lists, ratings, reviews, and settings are stored in:

```
db/custom.db
```

This is a single SQLite file. **Back it up** by copying it somewhere safe.
You can move it to another computer any time — just drop it into a new install's `db/` folder.

## Pre-seeded Library

The app comes with 20 popular games already in your library (Hollow Knight, Elden Ring,
Hades, BG3, Stardew Valley, Tears of the Kingdom, etc.) with realistic statuses, ratings,
and hours played. Feel free to delete any of them from the game detail view.

## Features

- **Library** — grid of game cards with cover, status badge, rating, hours. Filter by status, search by title.
- **Game Detail** — click any game to edit status, star rating, hours played, review, favorite, and list membership.
- **Lists** — create curated collections (e.g., "Best of All Time", "Cozy Games").
- **Stats** — dashboard with summary cards and charts (status, genres, release years, platforms).

## Troubleshooting

### "Node.js is not installed"
Install it from https://nodejs.org (LTS version). On Mac you can also use `brew install node`.
On Linux: `sudo apt install nodejs npm` (Ubuntu/Debian) or your distro's equivalent.

### Double-click doesn't work on Mac / Linux
On Mac, if you see "permission denied" or "unidentified developer", open Terminal and run:
```bash
cd /path/to/backloggd-local
chmod +x START-Mac.command
```
Then try double-clicking again. You may also need to right-click → Open the first time, to bypass Gatekeeper.

On Linux, similarly:
```bash
chmod +x START-Linux.sh
./START-Linux.sh
```

### Port 3000 is already in use
Close any other app using port 3000, OR edit the launcher file with a text editor and change `-p 3000` to another port (e.g., `-p 3001`). Then open your browser to that port manually.

### First launch is slow
That's normal — `npm install` for a Next.js project takes a few minutes on first run. Subsequent launches skip this step.

### "Database is locked"
Make sure no other instance of the app is running. Close all terminal windows and try again.

### Want to reset everything
Delete `db/custom.db`. The next launch will create a fresh empty database (you can re-seed it by running `npx tsx scripts/seed.ts` from the project folder, but you'll need `tsx` installed: `npm i -g tsx`).

## Stopping the App

Close the terminal window, or press `Ctrl+C` in it.

## Tech Stack

Next.js 16, TypeScript, Tailwind CSS, shadcn/ui, Prisma ORM, SQLite, Recharts.

## Uninstall

Just delete the whole folder. There's nothing outside this folder.
