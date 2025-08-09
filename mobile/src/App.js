import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import JoinScreen from './JoinScreen';
import MapScreen from './MapScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Join" component={JoinScreen} options={{ title: 'Join Trip' }} />
        <Stack.Screen name="Map" component={MapScreen} options={{ title: 'Convoy' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
