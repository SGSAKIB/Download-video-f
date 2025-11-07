# Backend (Node/Express)

## Local
```
npm i
node server.mjs
```

## Deploy (Render)
- Create a Web Service from this repo, use rootDir `backend`.
- Build: `npm i`
- Start: `node server.mjs`
- Health check: `/health`

## Notes
- Tighten CORS to your actual Pages origin once deployed.
- Implement OAuth flows (Threads/Meta etc.) using official APIs only.
