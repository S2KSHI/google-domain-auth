/**
 * Public, build-time configuration read from EXPO_PUBLIC_* variables (see .env.example).
 * Firebase web config values identify the project; they are not secrets. Access is protected by
 * Firebase Auth, the domain check in the app, and Firestore security rules on the server.
 */
export const env = {
  allowedDomain: process.env.EXPO_PUBLIC_ALLOWED_DOMAIN || 'hbplus.fit',
  firebase: {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
  },
  google: {
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '',
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
  },
};

export const isFirebaseConfigured = Boolean(env.firebase.apiKey && env.firebase.projectId && env.firebase.appId);
