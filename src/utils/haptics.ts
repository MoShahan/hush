import * as Haptics from 'expo-haptics';

/** Fire-and-forget haptics; never throw (web / unsupported devices). */
async function run(action: () => Promise<unknown>): Promise<void> {
  try {
    await action();
  } catch {
    // Haptics are optional feedback.
  }
}

export function hapticSelection(): void {
  void run(() => Haptics.selectionAsync());
}

export function hapticLight(): void {
  void run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
}

export function hapticMedium(): void {
  void run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
}

export function hapticSuccess(): void {
  void run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
}

export function hapticWarning(): void {
  void run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
}

export function hapticError(): void {
  void run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
}
