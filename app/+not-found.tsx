import { Redirect } from 'expo-router';

/** Unknown URLs go back to the entry route, which decides between login and dashboard. */
export default function NotFound() {
  return <Redirect href="/" />;
}
