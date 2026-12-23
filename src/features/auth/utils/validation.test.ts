import { describe, expect, it } from 'vitest';
import { checkPasswordRules, isValidEmail, isValidFullName, stripSpaces } from './validation';

describe('auth validation helpers', () => {
  it('validates full names with trim bounds', () => {
    expect(isValidFullName('A')).toBe(false);
    expect(isValidFullName('   ')).toBe(false);
    expect(isValidFullName('Aarav Sharma')).toBe(true);
  });

  it('validates email format and rejects spaces', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
    expect(isValidEmail('user @example.com')).toBe(false);
    expect(isValidEmail('not-an-email')).toBe(false);
  });

  it('strips all whitespace characters', () => {
    expect(stripSpaces(' a b\tc\nd ')).toBe('abcd');
  });

  it('enforces password rules: min 5 chars, min 2 numbers, 1 special char, no spaces', () => {
    expect(checkPasswordRules('a12!').isValid).toBe(false); // too short
    expect(checkPasswordRules('abc1!').isValid).toBe(false); // only 1 number
    expect(checkPasswordRules('abc12').isValid).toBe(false); // no special char
    expect(checkPasswordRules('ab 12!').isValid).toBe(false); // contains space
    expect(checkPasswordRules('ab12!').isValid).toBe(true);
    expect(checkPasswordRules('Samridd@26').isValid).toBe(true);
  });
});
