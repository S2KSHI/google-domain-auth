import { Platform } from 'react-native';
import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth, initializeAuth, type Auth } from 'firebase/auth';
// Exported by Firebase's React Native build of firebase/auth; missing from the web type definitions.
// @ts-expect-error -- see comment above
import { getReactNativePersistence } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { env, isFirebaseConfigured } from './env';

/**
 * Web: Firebase keeps the session in IndexedDB and refreshes the short-lived ID token itself.
 * Native: the session is persisted with AsyncStorage. The app never stores tokens by hand.
 */
function createAuth(): Auth {
  const app = getApps().length ? getApp() : initializeApp(env.firebase);
  if (Platform.OS === 'web') return getAuth(app);
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    return getAuth(app); // already initialised (fast refresh)
  }
}

/** Null until the EXPO_PUBLIC_FIREBASE_* variables are set, so the UI can explain what is missing. */
export const auth: Auth | null = isFirebaseConfigured ? createAuth() : null;
export const db: Firestore | null = isFirebaseConfigured ? getFirestore(getApp()) : null;

export function requireAuth(): Auth {
  if (!auth) throw new Error('Firebase is not configured. Copy .env.example to .env and fill in your project values.');
  return auth;
}

export function requireDb(): Firestore {
  if (!db) throw new Error('Firebase is not configured. Copy .env.example to .env and fill in your project values.');
  return db;
}
