import { VaultDoc } from '../types';
import { daysUntil, Urgency, urgencyFor } from './dates';

export interface ReminderSection {
  key: Urgency;
  title: string;
  data: VaultDoc[];
}

const ORDER: { key: Urgency; title: string }[] = [
  { key: 'expired', title: 'Expired' },
  { key: 'soon', title: 'Next 30 days' },
  { key: 'upcoming', title: '31 to 90 days' },
  { key: 'later', title: 'Later' },
];

// Only documents with an expiry date appear. Empty sections are dropped.
export function groupReminders(docs: VaultDoc[], now: number = Date.now()): ReminderSection[] {
  const withDate = docs.filter(d => d.expiryDate != null);
  return ORDER.map(({ key, title }) => {
    const data = withDate.filter(
      d => urgencyFor(daysUntil(d.expiryDate as number, now)) === key,
    );
    // Expired: most recently expired first. Others: soonest first.
    data.sort((a, b) =>
      key === 'expired'
        ? (b.expiryDate as number) - (a.expiryDate as number)
        : (a.expiryDate as number) - (b.expiryDate as number),
    );
    return { key, title, data };
  }).filter(s => s.data.length > 0);
}

export function attentionCount(
  docs: VaultDoc[],
  now: number = Date.now(),
): { expired: number; soon: number } {
  let expired = 0;
  let soon = 0;
  docs.forEach(d => {
    if (d.expiryDate == null) return;
    const u = urgencyFor(daysUntil(d.expiryDate, now));
    if (u === 'expired') expired += 1;
    if (u === 'soon') soon += 1;
  });
  return { expired, soon };
}
