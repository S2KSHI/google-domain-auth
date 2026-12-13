import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useAuth } from '../../src/context/AuthContext';
import { listUsers } from '../../src/services/userService';
import { ErrorBanner } from '../../src/components/ErrorBanner';
import { env } from '../../src/config/env';
import { colors, radius, shadow, spacing } from '../../src/theme';
import type { AppUser } from '../../src/types';

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const { width } = useWindowDimensions();
  const columns = width >= 900 ? 3 : width >= 600 ? 2 : 1;
  if (!user) return null; // the (protected) layout guarantees a user; this keeps TypeScript happy

  const firstName = user.name.split(' ')[0] || user.email;

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.identity}>
          {user.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={styles.avatar} accessibilityLabel={`${user.name} profile photo`} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}><Text style={styles.avatarLetter}>{firstName[0]?.toUpperCase()}</Text></View>
          )}
          <View style={styles.identityText}>
            <Text style={styles.name} numberOfLines={1}>{user.name || user.email}</Text>
            <Text style={styles.email} numberOfLines={1}>{user.email}</Text>
          </View>
        </View>
        <Pressable
          onPress={handleLogout}
          disabled={loggingOut}
          accessibilityRole="button"
          style={({ pressed }) => [styles.logout, pressed && { opacity: 0.8 }]}
        >
          {loggingOut ? <ActivityIndicator color={colors.text} /> : <Text style={styles.logoutText}>Logout</Text>}
        </Pressable>
      </View>

      <Text style={styles.greeting}>Hello, {firstName} 👋</Text>
      <Text style={styles.lead}>You're signed in with a verified @{env.allowedDomain} account.</Text>

      <View style={[styles.grid, { flexDirection: columns > 1 ? 'row' : 'column' }]}>
        <StatCard label="Access" value="Granted" tone="success" detail={`Domain @${env.allowedDomain} verified`} />
        <StatCard label="Role" value={user.role === 'admin' ? 'Admin' : 'User'} tone={user.role === 'admin' ? 'admin' : 'primary'} detail={user.role === 'admin' ? 'Can view all members' : 'Standard access'} />
        <StatCard label="Session" value="Active" tone="primary" detail="Token refreshed automatically by Firebase" />
      </View>

      {user.role === 'admin' && <AdminPanel />}
    </ScrollView>
  );
}

function StatCard({ label, value, detail, tone }: { label: string; value: string; detail: string; tone: 'success' | 'primary' | 'admin' }) {
  const palette = {
    success: [colors.successSoft, colors.success],
    primary: [colors.primarySoft, colors.primary],
    admin: [colors.adminSoft, colors.admin],
  }[tone];
  return (
    <View style={styles.card}>
      <Text style={styles.cardLabel}>{label}</Text>
      <View style={[styles.pill, { backgroundColor: palette[0] }]}><Text style={[styles.pillText, { color: palette[1] }]}>{value}</Text></View>
      <Text style={styles.cardDetail}>{detail}</Text>
    </View>
  );
}

/** Bonus: role-based view. Firestore rules only let admins read other members' profiles. */
function AdminPanel() {
  const [members, setMembers] = useState<AppUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    listUsers().then(setMembers).catch(() => setError('Could not load members.'));
  }, []);

  return (
    <View style={[styles.card, styles.adminCard]}>
      <Text style={styles.sectionTitle}>Team members</Text>
      {error && <ErrorBanner message={error} />}
      {!members && !error && <ActivityIndicator color={colors.primary} />}
      {members?.map(member => (
        <View key={member.uid} style={styles.memberRow}>
          <Text style={styles.memberEmail} numberOfLines={1}>{member.email}</Text>
          <Text style={[styles.roleTag, member.role === 'admin' && styles.roleTagAdmin]}>{member.role}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { width: '100%', maxWidth: 1040, alignSelf: 'center', padding: spacing.lg, gap: spacing.md },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md,
    padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexShrink: 1 },
  identityText: { flexShrink: 1 },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  avatarFallback: { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarLetter: { color: '#fff', fontWeight: '800', fontSize: 18 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  email: { fontSize: 13, color: colors.muted },
  logout: {
    paddingHorizontal: spacing.lg, height: 40, borderRadius: radius.pill, justifyContent: 'center',
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  logoutText: { fontWeight: '600', color: colors.text },
  greeting: { marginTop: spacing.lg, fontSize: 32, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  lead: { fontSize: 16, color: colors.muted, marginBottom: spacing.sm },
  grid: { gap: spacing.md },
  card: {
    flex: 1, gap: spacing.sm, padding: spacing.lg, borderRadius: radius.lg,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, ...shadow,
  },
  cardLabel: { fontSize: 13, fontWeight: '600', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8 },
  pill: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill },
  pillText: { fontWeight: '700', fontSize: 15 },
  cardDetail: { fontSize: 14, color: colors.muted },
  adminCard: { flex: 0 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  memberRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  memberEmail: { flex: 1, color: colors.text, fontSize: 14 },
  roleTag: { fontSize: 12, fontWeight: '700', color: colors.primary, textTransform: 'uppercase' },
  roleTagAdmin: { color: colors.admin },
});
