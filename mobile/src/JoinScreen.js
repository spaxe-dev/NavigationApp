import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { joinTrip } from './api';
import { requestLocationPermission } from './location';

export default function JoinScreen({ navigation }) {
  const [tripId, setTripId] = useState('trip-123');
  const [name, setName] = useState('🚗');
  const [dest, setDest] = useState('37.7749,-122.4194');

  const handleJoin = async () => {
    const ok = await requestLocationPermission();
    if (!ok) {
      Alert.alert('Permission required', 'Location permission is needed.');
      return;
    }
    Geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      const origin = { latitude, longitude };
      const [dLat, dLng] = dest.split(',').map(Number);
      const destination = { latitude: dLat, longitude: dLng };
      const userId = `${Date.now()}`;
      await joinTrip({ tripId, userId, name, destination, origin });
      navigation.replace('Map', { tripId, userId, name, destination, origin });
    }, (err) => {
      console.warn('Geolocation error', err);
      Alert.alert('Location error', err?.message || 'Could not get current position');
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Join a Trip</Text>
      <TextInput placeholder="Trip Code" value={tripId} onChangeText={setTripId} style={styles.input} />
      <TextInput placeholder="Name or Emoji" value={name} onChangeText={setName} style={styles.input} />
      <TextInput placeholder="Destination lat,lng" value={dest} onChangeText={setDest} style={styles.input} />
      <Button title="Join" onPress={handleJoin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '600', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 12 },
});
