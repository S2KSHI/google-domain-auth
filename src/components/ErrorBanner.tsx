import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

/** Dismissible, screen-reader friendly error message. */
export function ErrorBanner({ message, onDismiss }: { message: string; onDismiss?: () => void }) {
  return (
    <View style={styles.banner} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Text style={styles.icon}>!</Text>
      <Text style={styles.text}>{message}</Text>
      {onDismiss && (
        <Pressable onPress={onDismiss} accessibilityRole="button" accessibilityLabel="Dismiss error" hitSlop={8}>
          <Text style={styles.close}>×</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  icon: {
    width: 20, height: 20, borderRadius: 10, textAlign: 'center', lineHeight: 20,
    backgroundColor: colors.danger, color: '#fff', fontWeight: '800', fontSize: 13,
  },
  text: { flex: 1, color: colors.danger, fontSize: 14, lineHeight: 20, fontWeight: '500' },
  close: { color: colors.danger, fontSize: 20, lineHeight: 20 },
});
