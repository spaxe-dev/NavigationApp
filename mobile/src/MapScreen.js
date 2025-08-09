import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import MapView, { Marker, Polyline, AnimatedRegion } from 'react-native-maps';
import Geolocation from 'react-native-geolocation-service';
import { getSocket } from './socket';

export default function MapScreen({ route }) {
  const { tripId, userId, name, destination, origin } = route.params;
  const mapRef = useRef(null);
  const [positions, setPositions] = useState([]);
  const [groupRoute, setGroupRoute] = useState(null);
  const [personalRoute, setPersonalRoute] = useState(null);
  const [leaderId, setLeaderId] = useState(null);
  const [animatedCoords] = useState(new AnimatedRegion({
    latitude: origin?.latitude || 37.7749,
    longitude: origin?.longitude || -122.4194,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  }));

  useEffect(() => {
    const socket = getSocket();
    socket.emit('join-trip', { tripId, userId, name, destination, origin });

    socket.on('joined', (data) => {
      if (data.route) setGroupRoute(data.route);
      if (data.leaderId) setLeaderId(data.leaderId);
    });
    socket.on('positions', ({ positions }) => setPositions(positions));
    socket.on('leader-change', ({ leaderId }) => setLeaderId(leaderId));
    socket.on('group-route-update', ({ route }) => setGroupRoute(route));
    socket.on('personal-route-update', ({ route }) => setPersonalRoute(route));

    const id = setInterval(() => {
      Geolocation.getCurrentPosition((pos) => {
        const { latitude, longitude } = pos.coords;
        // smooth animate our own marker
        animatedCoords.timing({ latitude, longitude, duration: 800, useNativeDriver: false }).start();
        socket.emit('position-update', { tripId, userId, coords: { latitude, longitude } });
      }, () => {}, { enableHighAccuracy: true, timeout: 10000, maximumAge: 3000 });
    }, 3000);

    return () => {
      clearInterval(id);
      socket.off('positions');
      socket.off('leader-change');
      socket.off('group-route-update');
      socket.off('personal-route-update');
    };
  }, [tripId, userId]);

  const initialRegion = {
    latitude: origin?.latitude || 37.7749,
    longitude: origin?.longitude || -122.4194,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  const renderMarkers = () => positions.map(p => (
    <Marker key={p.userId} coordinate={p.userId === userId ? animatedCoords.__getValue?.() || initialRegion : (p.position || initialRegion)}>
      <View style={styles.marker}>
        <Text style={styles.markerText}>{p.name || '🚗'}</Text>
        {leaderId === p.userId ? <Text style={styles.badge}>LEADER</Text> : null}
      </View>
    </Marker>
  ));

  return (
    <View style={{ flex: 1 }}>
      <MapView ref={mapRef} style={{ flex: 1 }} initialRegion={initialRegion}>
        {groupRoute?.coords ? (
          <Polyline coordinates={groupRoute.coords} strokeColor="#007bff" strokeWidth={6} />
        ) : null}
        {personalRoute?.coords ? (
          <Polyline coordinates={personalRoute.coords} strokeColor="#ff8c00" strokeWidth={5} lineDashPattern={[10,5]} />
        ) : null}
        {renderMarkers()}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  marker: { alignItems: 'center' },
  markerText: { fontSize: 18 },
  badge: { backgroundColor: '#007bff', color: 'white', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, fontSize: 10, marginTop: 2 }
});
