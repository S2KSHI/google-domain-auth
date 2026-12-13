import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

interface Props {
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

/** "Login with Google" button following Google's branding (white button, multicolour G). */
export function GoogleButton({ onPress, loading = false, disabled = false }: Props) {
  const inactive = loading || disabled;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel="Login with Google"
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        styles.button,
        hovered && !inactive && styles.hovered,
        pressed && !inactive && styles.pressed,
        inactive && styles.inactive,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <View style={styles.logo}>
          <Text style={[styles.g, { color: '#4285F4' }]}>G</Text>
        </View>
      )}
      <Text style={styles.label}>{loading ? 'Signing you in…' : 'Login with Google'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
  },
  hovered: { borderColor: '#C7CEDB', backgroundColor: '#FAFBFD' },
  pressed: { transform: [{ scale: 0.98 }] },
  inactive: { opacity: 0.7 },
  logo: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1F5FE' },
  g: { fontSize: 16, fontWeight: '800' },
  label: { fontSize: 16, fontWeight: '600', color: colors.text },
});
