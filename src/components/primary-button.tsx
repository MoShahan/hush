import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { hapticLight, hapticMedium } from '@/utils/haptics';

type PrimaryButtonProps = PressableProps & {
  label: string;
  variant?: 'primary' | 'danger' | 'ghost';
};

export function PrimaryButton({
  label,
  variant = 'primary',
  disabled,
  style,
  onPress,
  ...rest
}: PrimaryButtonProps) {
  const theme = useTheme();

  const backgroundColor =
    variant === 'primary' ? theme.accent : variant === 'danger' ? theme.danger : 'transparent';
  const borderColor = variant === 'ghost' ? theme.border : backgroundColor;
  const textColor: ThemeColor = variant === 'ghost' ? 'accent' : 'onAccent';

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={(event) => {
        if (disabled) {
          return;
        }
        if (variant === 'danger') {
          hapticMedium();
        } else {
          hapticLight();
        }
        onPress?.(event);
      }}
      style={(state) => [
        styles.base,
        {
          backgroundColor,
          borderColor,
          opacity: disabled || state.pressed ? 0.7 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <ThemedText type="default" themeColor={textColor}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
});
