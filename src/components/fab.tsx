import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { hapticLight } from '@/utils/haptics';

type FabProps = PressableProps & {
  label?: string;
  accessibilityLabel: string;
};

/** Floating action button for primary create actions. */
export function Fab({
  label = '+',
  accessibilityLabel,
  disabled,
  style,
  onPress,
  ...rest
}: FabProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Creates a new quiet schedule"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={(event) => {
        if (disabled) {
          return;
        }
        hapticLight();
        onPress?.(event);
      }}
      style={(state) => [
        styles.base,
        {
          backgroundColor: theme.accent,
          opacity: disabled || state.pressed ? 0.75 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <ThemedText type="title" themeColor="onAccent" style={styles.label}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    position: 'absolute',
    right: Spacing.xl,
    bottom: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  label: {
    lineHeight: 34,
    marginTop: -2,
  },
});
