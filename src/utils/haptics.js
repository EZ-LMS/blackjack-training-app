/**
 * Haptic Feedback Utility
 * Uses the Vibration API
 */

export const triggerHaptic = (type = 'light') => {
    if (!('vibrate' in navigator)) return;

    try {
        switch (type) {
            case 'light': // Tap / Hit
                navigator.vibrate(10);
                break;
            case 'medium': // Double
                navigator.vibrate(20);
                break;
            case 'heavy': // Split / Stand
                navigator.vibrate([30, 10, 30]); // Two quick pulses
                break;
            case 'success': // Win / Correct Move
                navigator.vibrate([10, 30, 10]);
                break;
            case 'error': // Wrong Move / Bust
                navigator.vibrate([50, 50, 50, 50, 100]);
                break;
            default:
                navigator.vibrate(10);
        }
    } catch (e) {
        // Ignore errors (e.g. user interaction required first)
        console.debug("Haptic error", e);
    }
};
