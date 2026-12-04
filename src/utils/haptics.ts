/**
 * Safe haptic wrappers for toggles, saves, and errors.
 * Never throws on web or unsupported devices.
 */

import * as Haptics from 'expo-haptics';

/** Fire-and-forget haptics; never throw (web / unsupported devices). */
async function run(action: () => Promise<unknown>): Promise<void> {
  try {
    await action();
  } catch {
    // Haptics are optional feedback.
  }
}

/** Switch / segmented control selection. */
export function hapticSelection(): void {
  void run(() => Haptics.selectionAsync());
}

/** Light tap feedback. */
export function hapticLight(): void {
  void run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
}

/** Stronger press feedback. */
export function hapticMedium(): void {
  void run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
}

/** Successful save / enable. */
export function hapticSuccess(): void {
  void run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
}

/** Soft warning (e.g. blocked enable). */
export function hapticWarning(): void {
  void run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
}

/** Error / destructive feedback. */
export function hapticError(): void {
  void run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
}
