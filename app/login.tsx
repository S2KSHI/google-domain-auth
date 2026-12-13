import { useState } from 'react';
import { Redirect } from 'expo-router';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useAuth } from '../src/context/AuthContext';
import { useGoogleSignIn } from '../src/hooks/useGoogleSignIn';
import { GoogleButton } from '../src/components/GoogleButton';
import { ErrorBanner } from '../src/components/ErrorBanner';
import { LoadingScreen } from '../src/components/LoadingScreen';
import { env, isFirebaseConfigured } from '../src/config/env';
import { colors, radius, shadow, spacing } from '../src/theme';

/** Firebase error codes that mean "the user closed the window", which is not worth an error message. */
const CANCELLED = new Set(['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled']);

function friendlyError(error: unknown): string | null {
  const code = (error as { code?: string })?.code ?? '';
  if (CANCELLED.has(code)) return null;
  if (code === 'auth/network-request-failed') return 'Network error. Check your connection and try again.';
  if (code === 'auth/unauthorized-domain') return 'This website is not authorised for Google sign-in yet. Add it under Firebase → Authentication → Settings → Authorized domains.';
  if (code === 'auth/too-many-requests') return 'Too many attempts. Please wait a moment and try again.';
  return 'Sign-in failed. Please try again.';
}

export default function LoginScreen() {
  const { status, error, setError } = useAuth();
  const { ready, signIn } = useGoogleSignIn();
  const [busy, setBusy] = useState(false);
  const { width } = useWindowDimensions();
  const wide = width >= 900;

  if (status === 'signedIn') return <Redirect href="/dashboard" />;
  if (status === 'loading' && !busy) return <LoadingScreen />;

  async function handleLogin() {
    setError(null);
    setBusy(true);
    try {
      await signIn();
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={[styles.shell, wide && styles.shellWide]}>
        {wide && (
          <View style={styles.hero}>
            <Text style={styles.heroBadge}>Secure workspace</Text>
            <Text style={styles.heroTitle}>One sign-in.{'\n'}Only your team.</Text>
            <Text style={styles.heroText}>
              Access is limited to verified Google accounts on @{env.allowedDomain}. Everyone else is turned away before they reach the app.
            </Text>
          </View>
        )}

        <View style={[styles.card, wide && styles.cardWide]}>
          <View style={styles.brandMark}><Text style={styles.brandLetter}>H</Text></View>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in with your official @{env.allowedDomain} Google account.</Text>

          {!isFirebaseConfigured && (
            <ErrorBanner message="Firebase is not configured. Copy .env.example to .env, add your Firebase project values and restart the app." />
          )}
          {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

          <GoogleButton onPress={handleLogin} loading={busy || status === 'loading'} disabled={!ready || !isFirebaseConfigured} />

          <Text style={styles.footnote}>Only @{env.allowedDomain} accounts can access this app.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, backgroundColor: colors.background },
  shell: { width: '100%', maxWidth: 440 },
  shellWide: { maxWidth: 980, flexDirection: 'row', alignItems: 'center', gap: spacing.xxl },
  hero: { flex: 1, gap: spacing.md },
  heroBadge: {
    alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill,
    backgroundColor: colors.primarySoft, color: colors.primary, fontWeight: '600', fontSize: 13,
  },
  heroTitle: { fontSize: 44, lineHeight: 52, fontWeight: '800', color: colors.text, letterSpacing: -1 },
  heroText: { fontSize: 17, lineHeight: 26, color: colors.muted, maxWidth: 420 },
  card: {
    width: '100%', gap: spacing.md, padding: spacing.xl, borderRadius: radius.lg,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, ...shadow,
  },
  cardWide: { flex: 1, maxWidth: 440 },
  brandMark: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  brandLetter: { color: '#fff', fontSize: 22, fontWeight: '800' },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 15, lineHeight: 22, color: colors.muted, marginBottom: spacing.sm },
  footnote: { fontSize: 13, color: colors.muted, textAlign: 'center' },
});
