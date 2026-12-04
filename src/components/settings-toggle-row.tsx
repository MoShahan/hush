import { StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { hapticSelection } from '@/utils/haptics';

type SettingsToggleRowProps = {
  title: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
  accessibilityLabel?: string;
};

export function SettingsToggleRow({
  title,
  description,
  value,
  onChange,
  accessibilityLabel,
}: SettingsToggleRowProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.copy}>
        <ThemedText type="headline">{title}</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.caption}>
          {description}
        </ThemedText>
      </View>
      <Switch
        accessibilityLabel={accessibilityLabel ?? title}
        value={value}
        onValueChange={(next) => {
          hapticSelection();
          onChange(next);
        }}
        trackColor={{ false: theme.border, true: theme.accentMuted }}
        thumbColor={value ? theme.accent : theme.surfaceMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.lg,
  },
  copy: {
    flex: 1,
    gap: Spacing.xs,
  },
  caption: {
    fontSize: 14,
    lineHeight: 20,
  },
});
