import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { requireAuth } from '../config/firebase';
import { env } from '../config/env';

WebBrowser.maybeCompleteAuthSession();

/**
 * Android / iOS: Google's OAuth 2.0 flow (authorization code + PKCE via expo-auth-session) returns an ID token,
 * which is exchanged for a Firebase session. Web uses useGoogleSignIn.web.ts instead.
 */
export function useGoogleSignIn() {
  const [request, , promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: env.google.webClientId,
    androidClientId: env.google.androidClientId,
    iosClientId: env.google.iosClientId,
    extraParams: { hd: env.allowedDomain, prompt: 'select_account' },
  });

  async function signIn(): Promise<void> {
    const result = await promptAsync();
    if (result.type !== 'success') {
      throw Object.assign(new Error('Sign-in was cancelled.'), { code: 'auth/popup-closed-by-user' });
    }
    const idToken = result.params.id_token;
    if (!idToken) throw new Error('Google did not return an ID token.');
    await signInWithCredential(requireAuth(), GoogleAuthProvider.credential(idToken));
  }

  return { ready: Boolean(request), signIn };
}
