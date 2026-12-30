const DEFAULT_MINUTES = 10;
const MIN_MINUTES = 1;
const MAX_MINUTES = 99;

// Unset or invalid merchant settings fall back to the required 10 minutes.
export function durationInSeconds(minutes) {
  const value =
    typeof minutes === 'number' || typeof minutes === 'string'
      ? Number(minutes)
      : NaN;
  const valid =
    Number.isInteger(value) && value >= MIN_MINUTES && value <= MAX_MINUTES;
  return (valid ? value : DEFAULT_MINUTES) * 60;
}

// Use a fixed deadline rather than decrementing a counter on each tick.
export function secondsUntil(deadline, now = Date.now()) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function formatTime(seconds) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
  const remainder = String(seconds % 60).padStart(2, '0');
  return `${minutes}:${remainder}`;
}
