import { initializeApp, getApp, getApps } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDatabase } from 'firebase/database';

// Public Firebase Web configuration. Never put Service Account private keys in the app.
export const firebaseConfig = {
  apiKey: 'AIzaSyA7sh_sJumry7HAHNI_fewJz4IsOL8C9zA',
  authDomain: 'finanse-f06f3.firebaseapp.com',
  databaseURL: 'https://finanse-f06f3-default-rtdb.firebaseio.com',
  projectId: 'finanse-f06f3',
  storageBucket: 'finanse-f06f3.firebasestorage.app',
  messagingSenderId: '547523086938',
  appId: '1:547523086938:web:8c992f114bed3d9ecce663',
  measurementId: 'G-BM2BJ80STJ'
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
let auth;
try {
  auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch {
  auth = getAuth(app);
}
export { auth };
export const db = getDatabase(app);
