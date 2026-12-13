import { Redirect, Stack } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { LoadingScreen } from '../../src/components/LoadingScreen';

/**
 * Route guard for everything in (protected). Opening /dashboard directly in the browser without a
 * verified session redirects to /login, and nothing from the protected screens renders first.
 */
export default function ProtectedLayout() {
  const { status } = useAuth();
  if (status === 'loading') return <LoadingScreen />;
  if (status !== 'signedIn') return <Redirect href="/login" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
