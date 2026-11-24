export const GLUCOSE_MIN = 40;
export const GLUCOSE_MAX = 600;
export const MAX_READINGS_PER_DAY = 4;

// Typical target range, used only for shading the chart.
export const TARGET_RANGE = Object.freeze({ low: 70, high: 180 });

export const PASSWORD_MIN_LENGTH = 8;
// bcrypt ignores everything after 72 bytes, so longer passwords would give a false sense of security.
export const PASSWORD_MAX_LENGTH = 72;
