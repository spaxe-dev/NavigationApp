# Mobile App Setup

This folder contains the React Native app source files (JS). Initialize native scaffolding if missing and install dependencies.

## Steps

```powershell
cd mobile
npx react-native@latest init TempScaffold --directory . --skip-install
npm install
npm install react-native-geolocation-service react-native-maps socket.io-client axios @react-navigation/native @react-navigation/native-stack react-native-screens react-native-safe-area-context
```

## Android setup
- Add Google Maps API key and location permissions to `android/app/src/main/AndroidManifest.xml`:

```xml
<meta-data android:name="com.google.android.geo.API_KEY" android:value="YOUR_GOOGLE_MAPS_API_KEY" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
```

For Android 12+, add:
```xml
<uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />
```
(Optional depending on your background behavior.)

## iOS setup (macOS)
- Enable Maps SDK setup per `react-native-maps` docs and add location usage descriptions to Info.plist:
```
NSLocationWhenInUseUsageDescription
NSLocationAlwaysAndWhenInUseUsageDescription
```

## Running
```powershell
npx react-native run-android
# or (macOS)
npx react-native run-ios
```

Use `.env.example` as a reference; set `API_BASE_URL` and `SOCKET_URL` to your backend (Android emulator uses 10.0.2.2 to reach host localhost).
