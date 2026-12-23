export interface PasswordChecks {
  hasMinLength: boolean;
  hasTwoNumbers: boolean;
  hasSpecialChar: boolean;
  hasNoSpaces: boolean;
  isValid: boolean;
}

export function checkPasswordRules(password: string): PasswordChecks {
  const hasMinLength = password.length >= 5;
  const hasTwoNumbers = (password.match(/\d/g) ?? []).length >= 2;
  const hasSpecialChar = /[^A-Za-z0-9\s]/.test(password);
  const hasNoSpaces = !/\s/.test(password);

  return {
    hasMinLength,
    hasTwoNumbers,
    hasSpecialChar,
    hasNoSpaces,
    isValid: hasMinLength && hasTwoNumbers && hasSpecialChar && hasNoSpaces,
  };
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidFullName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 2 && trimmed.length <= 100;
}

export function stripSpaces(value: string): string {
  return value.replace(/\s+/g, '');
}
