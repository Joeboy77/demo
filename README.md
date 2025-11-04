# Real-time GPS Tracking MVP

Monorepo with three apps: `backend` (Node+TS+Express+Socket.IO), `frontend` (Vite+React+TS), and `mobile` (Expo + Expo Router).

## Prereqs
- Node 18+
- Yarn 1.x (frontend uses yarn), npm is fine for Expo (created by CEA)

## Backend
```
cd backend
yarn dev
```
Server: http://localhost:4000, health: `/health`.

## Frontend (web viewer)
```
cd frontend
yarn
yarn dev
```
Open Vite URL (default http://localhost:5173). It connects to `http://localhost:4000` via Socket.IO and displays last location update.

## Mobile (tracker)
```
cd mobile
npm run ios | npm run android | npm run web
```
Home screen requests location permission. Press "Start Sending" to emit location every 5s to the backend via Socket.IO.

## Notes
- If running the mobile app on a device/simulator, ensure it can reach your dev machine at `http://localhost:4000`. On a real device, replace `localhost` with your machine IP.


