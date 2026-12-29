export const BRAND_TRIGGER_CLICK_COUNT = 5;
export const BRAND_TRIGGER_WINDOW_MS = 2000;
export const BRAND_TRIGGER_HOLD_MS = 2000;

export interface RapidClickResult {
  nextTimestamps: number[];
  triggered: boolean;
}

/**
 * Records a click timestamp and checks whether `requiredCount` clicks occurred
 * within the sliding `windowMs` interval. Resets the buffer once triggered so
 * subsequent clicks start a fresh gesture.
 */
export function recordRapidClick(
  timestamps: readonly number[],
  now: number,
  requiredCount: number = BRAND_TRIGGER_CLICK_COUNT,
  windowMs: number = BRAND_TRIGGER_WINDOW_MS
): RapidClickResult {
  const recent = timestamps.filter(
    (ts) => now >= ts && now - ts <= windowMs
  );
  recent.push(now);

  if (recent.length >= requiredCount) {
    return { nextTimestamps: [], triggered: true };
  }

  return { nextTimestamps: recent, triggered: false };
}
