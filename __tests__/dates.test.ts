import {
  daysUntil,
  urgencyFor,
  expiryLabel,
  parseDateInput,
  formatDate,
  DAY_MS,
} from '../src/utils/dates';

const NOW = new Date(2026, 10, 22, 15, 30).getTime(); // 22 Nov 2026, afternoon

describe('daysUntil', () => {
  it('is 0 for later the same day', () =>
    expect(daysUntil(new Date(2026, 10, 22, 23, 59).getTime(), NOW)).toBe(0));
  it('counts forward', () => expect(daysUntil(NOW + 18 * DAY_MS, NOW)).toBe(18));
  it('counts backward', () => expect(daysUntil(NOW - 10 * DAY_MS, NOW)).toBe(-10));
});

describe('urgencyFor', () => {
  it('expired before today', () => expect(urgencyFor(-1)).toBe('expired'));
  it('today is soon', () => expect(urgencyFor(0)).toBe('soon'));
  it('30 days is soon', () => expect(urgencyFor(30)).toBe('soon'));
  it('31 days is upcoming', () => expect(urgencyFor(31)).toBe('upcoming'));
  it('90 days is upcoming', () => expect(urgencyFor(90)).toBe('upcoming'));
  it('91 days is later', () => expect(urgencyFor(91)).toBe('later'));
});

describe('expiryLabel', () => {
  it('expired days', () => expect(expiryLabel(-10)).toBe('Expired 10 days ago'));
  it('yesterday', () => expect(expiryLabel(-1)).toBe('Expired yesterday'));
  it('today', () => expect(expiryLabel(0)).toBe('Expires today'));
  it('tomorrow', () => expect(expiryLabel(1)).toBe('Expires tomorrow'));
  it('days', () => expect(expiryLabel(18)).toBe('Expires in 18 days'));
  it('months', () => expect(expiryLabel(200)).toBe('Expires in 7 months'));
});

describe('parseDateInput', () => {
  it('parses DD/MM/YYYY', () =>
    expect(parseDateInput('31/12/2027')).toBe(new Date(2027, 11, 31).getTime()));
  it('parses single digits', () =>
    expect(parseDateInput('1/2/2027')).toBe(new Date(2027, 1, 1).getTime()));
  it('accepts a leap day', () =>
    expect(parseDateInput('29/02/2028')).toBe(new Date(2028, 1, 29).getTime()));
  it('rejects 31 February', () => expect(parseDateInput('31/02/2026')).toBeNull());
  it('rejects non-leap 29 February', () => expect(parseDateInput('29/02/2027')).toBeNull());
  it('rejects garbage', () => expect(parseDateInput('abc')).toBeNull());
  it('rejects ISO format', () => expect(parseDateInput('2027-12-31')).toBeNull());
});

describe('formatDate', () => {
  it('round trips', () => expect(formatDate(parseDateInput('05/03/2027') as number)).toBe('05/03/2027'));
});
