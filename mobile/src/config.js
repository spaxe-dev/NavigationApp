import { Platform } from 'react-native';

// Edit these when you deploy the backend
const LOCAL_ANDROID = 'http://10.0.2.2:4000';
const LOCAL_IOS = 'http://localhost:4000';

export const API_BASE_URL = __DEV__
  ? (Platform.OS === 'android' ? LOCAL_ANDROID : LOCAL_IOS)
  : 'https://YOUR-PUBLIC-BACKEND-URL';

export const SOCKET_URL = API_BASE_URL;
