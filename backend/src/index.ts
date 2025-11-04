import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const app = express();

app.use(cors({ origin: '*'}));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

type LocationPayload = { lat: number; lng: number; ts?: number }

let lastLocation: LocationPayload | null = null

app.get('/current', (_req, res) => {
  res.json({ location: lastLocation })
})

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' }
});

io.on('connection', (socket) => {
  // Tracker will emit 'tracker:location' with { lat, lng, ts }
  socket.on('tracker:location', (payload: LocationPayload) => {
    lastLocation = payload
    io.emit('viewer:update', payload)
  })
});

httpServer.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${PORT}`);
});


