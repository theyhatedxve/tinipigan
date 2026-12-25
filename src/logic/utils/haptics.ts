import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export type HapticKind = 'light' | 'medium' | 'selection' | 'success' | 'warning';

let hapticsActive = true;

export function syncHapticsPreference(enabled: boolean): void {
  hapticsActive = enabled;
}

export function triggerHaptic(kind: HapticKind = 'light'): void {
  if (!hapticsActive || Platform.OS === 'web') return;
  try {
    if (kind === 'selection') {
      void Haptics.selectionAsync();
      return;
    }
    if (kind === 'success') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return;
    }
    if (kind === 'warning') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    const style =
      kind === 'medium'
        ? Haptics.ImpactFeedbackStyle.Medium
        : Haptics.ImpactFeedbackStyle.Light;
    void Haptics.impactAsync(style);
  } catch {
    // Ignore on devices without haptic motor.
  }
}
