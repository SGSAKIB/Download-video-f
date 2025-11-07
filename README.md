# ExportHub (Frontend + Backend, legal-first)

This repo contains a React frontend (Vite + Tailwind + Framer Motion) and a Node/Express backend.
**Purpose:** manage *lawful* exports of data you own via official APIs (OAuth). No scraping. No piracy.

## Structure
```
/frontend   React app (deploy on GitHub Pages)
/backend    Node/Express server (deploy on Render/Railway/Fly/Replit)
```

## Quick Start (Local)
### Frontend
```
cd frontend
npm i
npm run dev
```
### Backend
```
cd backend
npm i
node server.mjs
```

## Deploy
### Frontend: GitHub Pages
- Commit/push to GitHub.
- Enable Pages: Settings → Pages → “GitHub Actions”.
- The included workflow builds and deploys automatically.

### Backend: Render (example)
- Create new Web Service from GitHub repo, pick `/backend` directory.
- Environment: Node 18+
- Build: `npm i`
- Start: `node server.mjs`

Update CORS in backend when you know your Pages URL.

## Legal
- Use *only* official platform APIs and user-granted scopes.
- Export only your own data or public-domain content.
- Respect copyright and platform Terms of Service.
