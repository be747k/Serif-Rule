let hasPlayedPreloader = false;

export function shouldRunInitialPreloader(): boolean {
  return !hasPlayedPreloader;
}

export function markPreloaderPlayed(): void {
  hasPlayedPreloader = true;
}

// Preloader circular ring angles (degrees, 0° = 3 o'clock, -90° = 12 o'clock).
// Balanced 360° circle mapping smoothly into the left-to-right U-arc during handoff.
export const PRELOADER_RING_DEG: readonly number[] = [
  -146, 152, 102, 44, -24, -88,
];

// Stagger order sweeps clockwise from 12 o'clock (slot index 5 at -88° first).
export const PRELOADER_STAGGER_ORDER: readonly number[] = [5, 4, 3, 2, 1, 0];
