// Shared in-memory trip store. Optionally replace with Redis later.

export const trips = new Map();

export function getTrip(tripId) {
  if (!trips.has(tripId)) {
    trips.set(tripId, {
      id: tripId,
      participants: new Map(), // userId -> { name, socketId?, position, lastUpdate }
      leaderId: null,
      route: null, // { polyline, coords }
      destination: null,
    });
  }
  return trips.get(tripId);
}

export function serializeTrip(t) {
  return {
    id: t.id,
    destination: t.destination,
    route: t.route,
    leaderId: t.leaderId,
    positions: [...t.participants.entries()].map(([userId, p]) => ({ userId, name: p.name, position: p.position }))
  };
}
