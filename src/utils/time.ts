const MINUTES_PER_DAY = 24 * 60;

/** Format minutes-from-midnight as `HH:MM` (24h). */
export function formatMinutes(total: number): string {
  const clamped = ((Math.round(total) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hours = Math.floor(clamped / 60);
  const minutes = clamped % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

/** Convert minutes-from-midnight to a Date (today’s calendar date). */
export function minutesToDate(total: number, base = new Date()): Date {
  const clamped = ((Math.round(total) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const next = new Date(base);
  next.setHours(Math.floor(clamped / 60), clamped % 60, 0, 0);
  return next;
}

/** Convert a Date to minutes-from-midnight. */
export function dateToMinutes(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

export { MINUTES_PER_DAY };
