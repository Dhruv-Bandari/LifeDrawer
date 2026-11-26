import { parseDateInput } from './dates';

export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export function validateCredentials(email: string, password: string): string | null {
  if (!isValidEmail(email)) return 'Enter a valid email address.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return null;
}

export function validateTitle(title: string): string | null {
  const t = title.trim();
  if (!t) return 'Give the document a title.';
  if (t.length > 80) return 'Title must be 80 characters or fewer.';
  return null;
}

export function validatePersonName(name: string): string | null {
  const t = name.trim();
  if (!t) return 'Enter a name.';
  if (t.length > 24) return 'Name must be 24 characters or fewer.';
  return null;
}

// Empty is allowed (expiry is optional).
export function validateExpiry(input: string): string | null {
  if (!input.trim()) return null;
  return parseDateInput(input) === null ? 'Use the format DD/MM/YYYY, e.g. 31/12/2027.' : null;
}

export function friendlyAuthError(code?: string): string {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/invalid-email':
      return 'That email address is not valid.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 6 characters.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Try again later.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
