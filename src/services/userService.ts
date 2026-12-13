import { collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { requireDb } from '../config/firebase';
import type { AppUser, Role } from '../types';

/**
 * Creates the user's profile on first login (always with role "user") and refreshes it afterwards.
 * Roles are promoted to "admin" only from the Firebase console; Firestore rules stop clients from changing them.
 */
export async function upsertUserProfile(user: User): Promise<AppUser> {
  const ref = doc(requireDb(), 'users', user.uid);
  const snapshot = await getDoc(ref);
  const profile = { name: user.displayName ?? '', photoURL: user.photoURL ?? '', lastLoginAt: serverTimestamp() };
  if (!snapshot.exists()) {
    await setDoc(ref, { ...profile, email: user.email, role: 'user', createdAt: serverTimestamp() });
    return { uid: user.uid, email: user.email ?? '', name: profile.name, photoURL: profile.photoURL, role: 'user' };
  }
  await updateDoc(ref, profile);
  const role = (snapshot.data().role as Role) === 'admin' ? 'admin' : 'user';
  return { uid: user.uid, email: user.email ?? '', name: profile.name, photoURL: profile.photoURL, role };
}

/** Admin only: Firestore rules reject this query for regular users. */
export async function listUsers(): Promise<AppUser[]> {
  const snapshot = await getDocs(query(collection(requireDb(), 'users'), orderBy('email')));
  return snapshot.docs.map(d => {
    const data = d.data();
    return { uid: d.id, email: data.email, name: data.name, photoURL: data.photoURL, role: data.role === 'admin' ? 'admin' : 'user' };
  });
}
