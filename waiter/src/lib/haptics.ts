/** Short haptic tick on tap. Silently no-ops where the Vibration API isn't available (iOS Safari). */
export function tapHaptic(ms = 10): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(ms);
  }
}
