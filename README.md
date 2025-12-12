# DECODERS - Demo Site

This is a small demo site built with static frontend files and a simple Node.js backend to accept client submissions and provide an admin dashboard.

Running locally (no server required)

You can open the site directly in Chrome without running Node. This repository now supports a local-only mode where client submissions and admin data are stored in your browser's `localStorage`.

1) Open the site in Chrome:

```powershell
start 'c:\Users\yokes\OneDrive\Documents\decoders web source\public\index.html'
```

2) Pages available:
- `public/index.html` — home (open directly)
- `public/client.html` — request callback (saves to localStorage)
- `public/admin_login.html` — admin login (local check)
- `public/admin.html` — admin dashboard (reads/writes localStorage)

Admin credentials (local-only):
- Username: `dcoadmin2025`
- Password: `dco2025`

Notes:
- The server (`server.js`) and `data/clients.json` remain in the repo for full-server use, but you don't need them to run the UI in Chrome.
- Data saved via the browser's localStorage is only available on the same machine and profile (not synced across devices).
- If you later want to run the Node server (for persistent storage across users), use the commands below:

```powershell
cd 'c:\Users\yokes\OneDrive\Documents\decoders web source'
npm install
npm start

# Then open http://localhost:3000
```
