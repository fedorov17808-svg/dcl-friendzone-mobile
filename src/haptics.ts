/**
 * Mobile Haptic Feedback Controller for Decentraland Mobile Browser & Web Views.
 * Safely invokes Navigator.vibrate API with fallback on unsupported devices.
 */
export class HapticManager {
  private static getNavigator(): any {
    try {
      if (typeof globalThis !== 'undefined' && (globalThis as any).navigator) {
        return (globalThis as any).navigator
      }
    } catch (_) {}
    return null
  }

  /**
   * Light tactile tap (20ms) for button presses & UI tabs
   */
  public static tap() {
    try {
      const nav = this.getNavigator()
      if (nav && typeof nav.vibrate === 'function') {
        nav.vibrate(20)
      }
    } catch (_) {}
  }

  /**
   * Rhythmic celebratory pulse for surviving rounds, photobooth, or high scores
   */
  public static success() {
    try {
      const nav = this.getNavigator()
      if (nav && typeof nav.vibrate === 'function') {
        nav.vibrate([35, 25, 60])
      }
    } catch (_) {}
  }

  /**
   * Heavy thud rumble for falling into the bounce pit or losing lives
   */
  public static drop() {
    try {
      const nav = this.getNavigator()
      if (nav && typeof nav.vibrate === 'function') {
        nav.vibrate([100, 40, 120])
      }
    } catch (_) {}
  }

  /**
   * Quick double-thump pulse for hot potato heart holder
   */
  public static heartPulse() {
    try {
      const nav = this.getNavigator()
      if (nav && typeof nav.vibrate === 'function') {
        nav.vibrate([25, 40, 35])
      }
    } catch (_) {}
  }
}

