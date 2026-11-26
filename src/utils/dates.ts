export const DAY_MS = 24 * 60 * 60 * 1000;

export const startOfDay = (ts: number): number => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

// Whole days from `now` to `target` (negative when in the past).
export const daysUntil = (target: number, now: number = Date.now()): number =>
  Math.round((startOfDay(target) - startOfDay(now)) / DAY_MS);

export type Urgency = 'expired' | 'soon' | 'upcoming' | 'later';

export const urgencyFor = (days: number): Urgency => {
  if (days < 0) return 'expired';
  if (days <= 30) return 'soon';
  if (days <= 90) return 'upcoming';
  return 'later';
};

export function expiryLabel(days: number): string {
  if (days < -1) return `Expired ${-days} days ago`;
  if (days === -1) return 'Expired yesterday';
  if (days === 0) return 'Expires today';
  if (days === 1) return 'Expires tomorrow';
  if (days < 60) return `Expires in ${days} days`;
  return `Expires in ${Math.round(days / 30)} months`;
}

const pad = (n: number): string => (n < 10 ? `0${n}` : String(n));

export const formatDate = (ts: number): string => {
  const d = new Date(ts);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

// Accepts DD/MM/YYYY (also - or . as separators). Returns local midnight, or null.
export function parseDateInput(input: string): number | null {
  const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(input.trim());
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (year < 1900 || year > 2100) return null;
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null; // e.g. 31/02/2026
  }
  return d.getTime();
}
