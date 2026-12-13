import { Redirect } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { LoadingScreen } from '../src/components/LoadingScreen';

/** Entry route: sends the visitor to the dashboard or the login page. */
export default function Index() {
  const { status } = useAuth();
  if (status === 'loading') return <LoadingScreen />;
  return <Redirect href={status === 'signedIn' ? '/dashboard' : '/login'} />;
}
