# NavigationApp – Family Convoy Route Sharing

Cross-platform mobile app (React Native) + Node.js backend to help a group of family cars follow the same route in real time. Leader is dynamic; wrong turns trigger reroutes.

## Folders
- `backend/` – Node.js + Express + Socket.IO server, Google Maps Directions/Roads integration
- `mobile/` – React Native app (bare RN). Contains JS/TS code structure; initialize native project with RN CLI as shown below.

## Quick Start

### 1) Backend
1. Copy `backend/.env.example` to `backend/.env` and fill values.
2. Install and run:

```powershell
cd backend
npm install
npm run dev
```

- Server runs on `http://localhost:4000` by default.
- Without a Google API key, backend falls back to a stubbed straight-line route so you can test sockets and UI.

### 2) Mobile (React Native)
Create a bare React Native app (Android Studio/Xcode required for running on devices/simulators). This repo includes the app’s JS source files; generate native scaffolding and install deps:

```powershell
cd mobile
# If android/ ios folders don't exist yet, initialize a RN app in-place
npx react-native@latest init TempScaffold --directory . --skip-install
# Overwrite/merge is expected; our src files already exist
npm install
```

Install native module for geolocation and maps (auto-linked on RN 0.60+):

```powershell
npm install react-native-geolocation-service react-native-maps socket.io-client axios @react-navigation/native @react-navigation/native-stack @react-native-community/masked-view
# Additional peer deps
npm install react-native-screens react-native-safe-area-context
```

iOS specific (optional, on macOS):

```bash
cd ios
pod install
```

Android permissions:
- Ensure the template added `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, and Google Maps API key in `AndroidManifest.xml` as described in `mobile/README.md`.

Run the app:

```powershell
# Android
npx react-native run-android

# iOS (macOS only)
npx react-native run-ios
```

## Deploying the backend
Pick one of these options:

- Docker on a VPS (e.g., EC2, Droplet):
  1) Build: `docker build -t navigationapp-backend ./backend`
  2) Run: `docker run -d --name navapp -p 4000:4000 --env-file ./backend/.env navigationapp-backend`

- Render or Railway (free tiers):
  - Create a new Web Service from the `backend` folder.
  - Build command: `npm install && npm run build || echo skip` (build not required)
  - Start command: `node src/server.js`
  - Add env vars from `.env` (PORT may be injected by platform).

- Fly.io:
  - `fly launch` in `backend/`, set internal port 4000, deploy.

After deploy, set the mobile app’s `mobile/src/config.js` to use your public URL (HTTPS) for both API and Socket.

## Notes
- Leader detection and wrong-turn rerouting run on the backend; clients send frequent position updates (2–5s).
- Personal detours are orange; group route is blue.
- Redis is optional; set `REDIS_URL` to enable. In-memory store is used otherwise.

## License
For demo purposes only. Provide your own Google Maps API keys and ensure you comply with Google’s Terms of Service.
