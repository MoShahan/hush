import { SegmentedControl } from '@expo/ui/community/segmented-control';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { QuietMode } from '@/types/schedule';
import { hapticSelection } from '@/utils/haptics';

const MODE_VALUES = ['Silent', 'Vibrate'] as const;

type ModeSegmentProps = {
  mode: QuietMode;
  onChange: (mode: QuietMode) => void;
};

export function ModeSegment({ mode, onChange }: ModeSegmentProps) {
  const theme = useTheme();
  const selectedIndex = mode === 'silent' ? 0 : 1;

  return (
    <View style={styles.wrap}>
      <ThemedText type="smallBold" themeColor="textSecondary">
        Mode
      </ThemedText>
      <SegmentedControl
        values={[...MODE_VALUES]}
        selectedIndex={selectedIndex}
        tintColor={theme.accent}
        accessibilityLabel="Quiet mode, Silent or Vibrate"
        onChange={(event) => {
          hapticSelection();
          const index = event.nativeEvent.selectedSegmentIndex;
          onChange(index === 0 ? 'silent' : 'vibrate');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.sm,
  },
});
