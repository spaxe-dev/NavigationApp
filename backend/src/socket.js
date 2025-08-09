import { Server } from 'socket.io';
// import { v4 as uuidv4 } from 'uuid';
import { decodePolylineToLatLng, distanceToRouteMeters, progressAlongRoute } from './utils.js';
import { getDirections, snapToRoads } from './google.js';
import { getTrip } from './store.js';

const socketToTrip = new Map(); // socketId -> { tripId, userId }

async function computeGroupRoute(trip, origin) {
  const dest = trip.destination;
  if (!dest) return null;
  const { data } = await getDirections(origin, dest);
  const route = data.routes?.[0];
  if (!route) return null;
  const coords = decodePolylineToLatLng(route.overview_polyline.points);
  const snapped = await snapToRoads(coords);
  return { polyline: route.overview_polyline.points, coords: snapped };
}

function determineLeader(trip) {
  if (!trip.route?.coords || trip.participants.size === 0) return null;
  let best = { userId: null, progress: -1 };
  for (const [userId, p] of trip.participants.entries()) {
    if (!p.position) continue;
    const prog = progressAlongRoute(p.position, trip.route.coords);
    if (prog > best.progress) best = { userId, progress: prog };
  }
  return best.userId;
}

async function handlePositionUpdate(io, socket, payload) {
  const { tripId, userId, coords } = payload;
  const trip = getTrip(tripId);
  const participant = trip.participants.get(userId);
  if (!participant) return;
  participant.position = coords;
  participant.lastUpdate = Date.now();

  const prevLeader = trip.leaderId;
  const newLeader = determineLeader(trip);
  if (newLeader && newLeader !== prevLeader) {
    trip.leaderId = newLeader;
    io.to(`trip:${tripId}`).emit('leader-change', { tripId, leaderId: newLeader });
  }

  if (trip.route?.coords?.length) {
    const { distance } = distanceToRouteMeters(coords, trip.route.coords);
    const threshold = 50;
    if (distance > threshold) {
      if (trip.leaderId === userId) {
        const newRoute = await computeGroupRoute(trip, coords);
        if (newRoute) {
          trip.route = newRoute;
          io.to(`trip:${tripId}`).emit('group-route-update', { route: newRoute });
        }
      } else {
        const dest = trip.destination;
        if (dest) {
          const { data } = await getDirections(coords, dest);
          const r = data.routes?.[0];
          if (r) {
            const coordsDecoded = decodePolylineToLatLng(r.overview_polyline.points);
            const snapped = await snapToRoads(coordsDecoded);
            socket.emit('personal-route-update', { route: { polyline: r.overview_polyline.points, coords: snapped } });
          }
        }
      }
    }
  }

  const positions = [...trip.participants.entries()].map(([uid, p]) => ({ userId: uid, name: p.name, position: p.position }));
  io.to(`trip:${tripId}`).emit('positions', { positions });
}

export function setupSocket(server) {
  const io = new Server(server, { cors: { origin: process.env.BASE_CLIENT_URL?.split(',') || '*', methods: ['GET', 'POST'] } });

  io.on('connection', (socket) => {
    socket.on('join-trip', async ({ tripId, userId, name, destination, origin }) => {
      const trip = getTrip(tripId);
      socket.join(`trip:${tripId}`);
      trip.participants.set(userId, { name, socketId: socket.id, position: origin, lastUpdate: Date.now() });
      socketToTrip.set(socket.id, { tripId, userId });
      if (destination) trip.destination = destination;

      if (!trip.route && trip.destination && origin) {
        const route = await computeGroupRoute(trip, origin);
        if (route) {
          trip.route = route;
        }
      }

      const leader = determineLeader(trip);
      trip.leaderId = leader;

      socket.emit('joined', { tripId, userId, leaderId: trip.leaderId, route: trip.route });
      io.to(`trip:${tripId}`).emit('positions', { positions: [...trip.participants.entries()].map(([uid, p]) => ({ userId: uid, name: p.name, position: p.position })) });
      if (trip.leaderId) io.to(`trip:${tripId}`).emit('leader-change', { tripId, leaderId: trip.leaderId });
    });

    socket.on('position-update', async (payload) => {
      try {
        await handlePositionUpdate(io, socket, payload);
      } catch (e) {
        console.error('position-update error', e);
      }
    });

    socket.on('disconnect', () => {
      const m = socketToTrip.get(socket.id);
      if (!m) return;
      const { tripId, userId } = m;
      socketToTrip.delete(socket.id);
      const trip = getTrip(tripId);
      if (trip.participants.has(userId)) {
        trip.participants.delete(userId);
        // Recompute leader
        const newLeader = determineLeader(trip);
        if (newLeader !== trip.leaderId) {
          trip.leaderId = newLeader;
          io.to(`trip:${tripId}`).emit('leader-change', { tripId, leaderId: newLeader });
        }
        // Broadcast updated positions
        io.to(`trip:${tripId}`).emit('positions', { positions: [...trip.participants.entries()].map(([uid, p]) => ({ userId: uid, name: p.name, position: p.position })) });
      }
    });
  });

  return io;
}
