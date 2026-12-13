import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { env, isFirebaseConfigured } from '../config/env';
import { checkAccess } from '../lib/domain';
import { upsertUserProfile } from '../services/userService';
import type { AppUser } from '../types';

type Status = 'loading' | 'signedOut' | 'signedIn';

interface AuthState {
  status: Status;
  user: AppUser | null;
  error: string | null;
  setError: (message: string | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

/**
 * Single source of truth for the session. Every Firebase sign-in, whether new or restored from storage,
 * passes through the domain check here before the app treats the user as signed in.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>(isFirebaseConfigured ? 'loading' : 'signedOut');
  const [user, setUser] = useState<AppUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) return;
    const firebaseAuth = auth;
    return onAuthStateChanged(firebaseAuth, async firebaseUser => {
      if (!firebaseUser) {
        setUser(null);
        setStatus('signedOut');
        return;
      }
      setStatus('loading');
      const decision = checkAccess(firebaseUser, env.allowedDomain);
      if (!decision.allowed) {
        // Remove the outside account right away so it never holds a session.
        // A just-created sign-in can delete itself; otherwise fall back to signing out.
        await firebaseUser.delete().catch(() => signOut(firebaseAuth));
        setUser(null);
        setError(decision.reason);
        setStatus('signedOut');
        return;
      }
      try {
        setUser(await upsertUserProfile(firebaseUser));
        setError(null);
        setStatus('signedIn');
      } catch {
        await signOut(firebaseAuth);
        setUser(null);
        setError('We could not load your profile. Please try again.');
        setStatus('signedOut');
      }
    });
  }, []);

  const logout = useCallback(async () => {
    if (auth) await signOut(auth);
    setUser(null);
    setStatus('signedOut');
  }, []);

  const value = useMemo(() => ({ status, user, error, setError, logout }), [status, user, error, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>.');
  return context;
}
