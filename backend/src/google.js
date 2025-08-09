import axios from 'axios';
import { fallbackRoute } from './utils.js';

const baseDirections = 'https://maps.googleapis.com/maps/api/directions/json';
const baseRoadsSnap = 'https://roads.googleapis.com/v1/snapToRoads';

export async function getDirections(origin, destination, waypoints = []) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) {
    return { data: { routes: [fallbackRoute(origin, destination)] }, fallback: true };
  }
  const params = new URLSearchParams({
    origin: `${origin.latitude},${origin.longitude}`,
    destination: `${destination.latitude},${destination.longitude}`,
    key,
  });
  if (waypoints.length) {
    params.set('waypoints', waypoints.map(w => `${w.latitude},${w.longitude}`).join('|'));
  }
  const res = await axios.get(`${baseDirections}?${params.toString()}`);
  return { data: res.data, fallback: false };
}

export async function snapToRoads(path) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key || !path?.length) return path; // no-op
  const params = new URLSearchParams({ key, interpolate: 'true', path: path.map(p => `${p.latitude},${p.longitude}`).join('|') });
  const res = await axios.get(`${baseRoadsSnap}?${params.toString()}`);
  const snapped = res.data.snappedPoints?.map(s => ({ latitude: s.location.latitude, longitude: s.location.longitude })) ?? path;
  return snapped;
}
