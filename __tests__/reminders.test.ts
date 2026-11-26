import { VaultDoc } from '../src/types';
import { DAY_MS } from '../src/utils/dates';
import { groupReminders, attentionCount } from '../src/utils/reminders';

const NOW = new Date(2026, 10, 22, 12).getTime();
const day = (n: number) => NOW + n * DAY_MS;

const make = (id: string, expiryDate: number | null): VaultDoc => ({
  id,
  title: id,
  category: 'identity',
  kind: 'aadhaar',
  personId: null,
  notes: '',
  createdAt: 1,
  expiryDate,
});

const docs = [
  make('none', null),
  make('exp-old', day(-30)),
  make('exp-new', day(-2)),
  make('soon-b', day(20)),
  make('soon-a', day(5)),
  make('up', day(60)),
  make('later', day(400)),
];

describe('groupReminders', () => {
  const sections = groupReminders(docs, NOW);

  it('orders sections by urgency', () =>
    expect(sections.map(s => s.key)).toEqual(['expired', 'soon', 'upcoming', 'later']));
  it('skips documents without a date', () =>
    expect(sections.flatMap(s => s.data.map(d => d.id))).not.toContain('none'));
  it('expired: most recent first', () =>
    expect(sections[0].data.map(d => d.id)).toEqual(['exp-new', 'exp-old']));
  it('upcoming sections: soonest first', () =>
    expect(sections[1].data.map(d => d.id)).toEqual(['soon-a', 'soon-b']));
  it('drops empty sections', () =>
    expect(groupReminders([make('x', day(5))], NOW).map(s => s.key)).toEqual(['soon']));
  it('handles no documents', () => expect(groupReminders([], NOW)).toEqual([]));
});

describe('attentionCount', () => {
  it('counts expired and soon', () => expect(attentionCount(docs, NOW)).toEqual({ expired: 2, soon: 2 }));
  it('is zero when nothing needs attention', () =>
    expect(attentionCount([make('a', day(200)), make('b', null)], NOW)).toEqual({ expired: 0, soon: 0 }));
});
