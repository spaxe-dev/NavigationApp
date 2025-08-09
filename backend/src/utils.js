import polyline from 'polyline';
import { getDistance } from 'geolib';

export function decodePolylineToLatLng(encoded) {
  if (!encoded) return [];
  return polyline.decode(encoded).map(([lat, lng]) => ({ latitude: lat, longitude: lng }));
}

export function latLngToTuple({ latitude, longitude }) {
  return [latitude, longitude];
}

export function distanceMeters(a, b) {
  return getDistance(
    { latitude: a.latitude, longitude: a.longitude },
    { latitude: b.latitude, longitude: b.longitude }
  );
}

// Find closest distance from a point to a polyline (meters), and the index along the route
export function distanceToRouteMeters(point, routeCoords) {
  if (!routeCoords || routeCoords.length === 0) return { distance: Infinity, index: 0 };
  let minDist = Infinity;
  let minIdx = 0;
  for (let i = 0; i < routeCoords.length; i++) {
    const d = distanceMeters(point, routeCoords[i]);
    if (d < minDist) {
      minDist = d;
      minIdx = i;
    }
  }
  return { distance: minDist, index: minIdx };
}

// Compute progress along route: cumulative distance up to closest index
export function progressAlongRoute(point, routeCoords) {
  if (!routeCoords || routeCoords.length < 2) return 0;
  const { index } = distanceToRouteMeters(point, routeCoords);
  let dist = 0;
  for (let i = 1; i <= index; i++) {
    dist += distanceMeters(routeCoords[i - 1], routeCoords[i]);
  }
  // add partial from index to point
  dist += distanceMeters(point, routeCoords[index]);
  return dist;
}

// Straight-line fallback route when Google Directions is not configured
export function fallbackRoute(origin, destination) {
  return {
    overview_polyline: {
      points: polyline.encode([
        [origin.latitude, origin.longitude],
        [destination.latitude, destination.longitude]
      ])
    }
  };
}
