import { GoogleAuthProvider, signInWithPopup, signInWithRedirect } from 'firebase/auth';
import { requireAuth } from '../config/firebase';
import { env } from '../config/env';

/** Web: Firebase's Google popup (falls back to a full-page redirect if the popup is blocked). */
export function useGoogleSignIn() {
  async function signIn(): Promise<void> {
    const provider = new GoogleAuthProvider();
    // `hd` only pre-filters Google's account chooser; the real check happens after sign-in (see AuthContext).
    provider.setCustomParameters({ hd: env.allowedDomain, prompt: 'select_account' });
    try {
      await signInWithPopup(requireAuth(), provider);
    } catch (error) {
      if ((error as { code?: string }).code === 'auth/popup-blocked') return signInWithRedirect(requireAuth(), provider);
      throw error;
    }
  }
  return { ready: true, signIn };
}
