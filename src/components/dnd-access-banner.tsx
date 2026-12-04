import { StyleSheet, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type DndAccessBannerProps = {
  /** When true, native module is missing (Expo Go / non-Android). */
  unavailable?: boolean;
  onRequestAccess: () => void;
  busy?: boolean;
};

export function DndAccessBanner({
  unavailable = false,
  onRequestAccess,
  busy = false,
}: DndAccessBannerProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: theme.surface,
          borderColor: theme.danger,
        },
      ]}
    >
      <ThemedText type="headline">
        {unavailable ? 'Mute needs a dev build' : 'Do Not Disturb access needed'}
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.copy}>
        {unavailable
          ? 'Expo Go cannot change ringer mode. Use an Android development build, then grant DND access.'
          : 'Quiet schedules stay off until Hush can set Silent or Vibrate. Open system settings to allow access.'}
      </ThemedText>
      {unavailable ? null : (
        <PrimaryButton
          label={busy ? 'Opening…' : 'Grant DND access'}
          variant="ghost"
          disabled={busy}
          accessibilityLabel="Grant Do Not Disturb access"
          accessibilityHint="Opens system settings for notification policy access"
          onPress={onRequestAccess}
          style={styles.action}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.lg,
  },
  copy: {
    fontSize: 14,
    lineHeight: 20,
  },
  action: {
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
  },
});
