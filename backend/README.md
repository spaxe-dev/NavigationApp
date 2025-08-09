# Backend

Node.js + Express + Socket.IO server for convoy routing.

## Setup

```powershell
cd backend
copy .env.example .env
npm install
npm run dev
```

Set `GOOGLE_MAPS_API_KEY` in `.env` for real routing; otherwise a straight-line fallback route is used for demos.

### REST
- POST `/join-trip` { tripId, userId, name, destination{lat,lng}, origin{lat,lng} }
- GET `/trip/:id`

### Sockets
- `join-trip` { tripId, userId, name, destination, origin }
- `position-update` { tripId, userId, coords }
- server → `joined`, `positions`, `leader-change`, `group-route-update`, `personal-route-update`

### Logic
- Leader = highest progress along current route
- Wrong turn threshold: 50 m from route
- Leader wrong turn → recompute group route and broadcast
- Non-leader wrong turn → personal route only

## Deploying on Render
You can deploy two ways:

### A) Render Node Web Service (no Docker)
- Commit the repo with `backend/` as a subfolder.
- In Render dashboard → New → Web Service → Connect repo.
- Root Directory: `backend`
- Runtime: Node
- Build Command: `npm install`
- Start Command: `node src/server.js`
- Health Check Path: `/health`
- Environment: add variables:
  - `PORT` (Render sets automatically; our server respects it)
  - `GOOGLE_MAPS_API_KEY`
  - `BASE_CLIENT_URL` (e.g., `*` or your app origin)

Or use the blueprint in `backend/render.yaml`.

### B) Render Web Service with Docker
- Ensure `backend/Dockerfile` exists (it does).
- New → Web Service → Connect repo.
- Root Directory: `backend`
- Runtime: Docker
- Health Check Path: `/health`
- Environment variables same as above.

Or use the blueprint in `backend/render-docker.yaml`.

After deployment, set the mobile app `mobile/src/config.js` production URL to your Render service URL.
