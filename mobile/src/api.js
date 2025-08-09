import axios from 'axios';
import { API_BASE_URL } from './config';

export const api = axios.create({ baseURL: API_BASE_URL });

export async function joinTrip({ tripId, userId, name, destination, origin }) {
  const res = await api.post('/join-trip', { tripId, userId, name, destination, origin });
  return res.data;
}

export async function getTrip(tripId) {
  const res = await api.get(`/trip/${tripId}`);
  return res.data;
}
