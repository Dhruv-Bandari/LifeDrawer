import {
  isValidEmail,
  validateCredentials,
  validateTitle,
  validatePersonName,
  validateExpiry,
  friendlyAuthError,
} from '../src/utils/validators';

describe('isValidEmail', () => {
  it('accepts a normal email', () => expect(isValidEmail('a@b.com')).toBe(true));
  it('rejects missing @', () => expect(isValidEmail('ab.com')).toBe(false));
  it('rejects spaces', () => expect(isValidEmail('a b@c.com')).toBe(false));
});

describe('validateCredentials', () => {
  it('passes for valid input', () => expect(validateCredentials('a@b.com', '123456')).toBeNull());
  it('fails for bad email', () => expect(validateCredentials('nope', '123456')).toMatch(/email/i));
  it('fails for short password', () =>
    expect(validateCredentials('a@b.com', '123')).toMatch(/6 characters/));
});

describe('validateTitle', () => {
  it('rejects empty', () => expect(validateTitle('   ')).not.toBeNull());
  it('rejects too long', () => expect(validateTitle('x'.repeat(81))).not.toBeNull());
  it('accepts normal title', () => expect(validateTitle('HbA1c report')).toBeNull());
});

describe('validatePersonName', () => {
  it('rejects empty', () => expect(validatePersonName(' ')).not.toBeNull());
  it('rejects long names', () => expect(validatePersonName('x'.repeat(25))).not.toBeNull());
  it('accepts a name', () => expect(validatePersonName('Mom')).toBeNull());
});

describe('validateExpiry', () => {
  it('allows empty', () => expect(validateExpiry('')).toBeNull());
  it('accepts a real date', () => expect(validateExpiry('31/12/2027')).toBeNull());
  it('rejects impossible dates', () => expect(validateExpiry('31/02/2027')).not.toBeNull());
  it('rejects wrong format', () => expect(validateExpiry('2027-12-31')).not.toBeNull());
});

describe('friendlyAuthError', () => {
  it('maps known codes', () =>
    expect(friendlyAuthError('auth/email-already-in-use')).toMatch(/already exists/));
  it('falls back for unknown codes', () =>
    expect(friendlyAuthError('weird')).toMatch(/Something went wrong/));
});
