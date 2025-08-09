import http from 'http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { setupSocket } from './socket.js';
import { getDirections } from './google.js';
import { decodePolylineToLatLng } from './utils.js';
import { getTrip, serializeTrip } from './store.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Health check for Render
app.get('/health', (_req, res) => res.status(200).json({ ok: true }));

app.post('/join-trip', async (req, res) => {
  const { tripId, userId, name, destination, origin } = req.body || {};
  if (!tripId || !userId) return res.status(400).json({ error: 'tripId and userId required' });
  const t = getTrip(tripId);
  if (destination) t.destination = destination;
  t.participants.set(userId, { name, position: origin });

  if (!t.route && t.destination && origin) {
    const { data } = await getDirections(origin, t.destination);
    const r = data.routes?.[0];
    if (r) t.route = { polyline: r.overview_polyline.points, coords: decodePolylineToLatLng(r.overview_polyline.points) };
  }

  res.json({ ok: true, tripId });
});

app.get('/trip/:id', (req, res) => {
  const t = getTrip(req.params.id);
  res.json(serializeTrip(t));
});

const server = http.createServer(app);
setupSocket(server);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Backend listening on :${PORT}`));
