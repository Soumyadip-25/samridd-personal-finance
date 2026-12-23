export type FinancialProfileType = 'personal' | 'family' | 'freelance' | 'business' | 'other';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  emailVerified: boolean;
  provider: 'email' | 'google';
  termsAcceptedAt: string | null;
  createdAt: string;
}

export interface FinancialProfile {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  profileType: FinancialProfileType;
  color: string;
  currency: 'INR';
  financialYearStart: 1 | 4;
  isDefault: boolean;
  createdAt: string;
}

export interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
  termsAccepted: boolean;
}

export interface SignUpResult {
  user: AuthUser;
  needsVerification: boolean;
  localVerificationToken?: string;
}

export interface SignInResult {
  user: AuthUser;
  emailVerified: boolean;
}

export interface PasswordResetRequestResult {
  email: string;
  localResetToken?: string;
}

export interface CreateFinancialProfileInput {
  name: string;
  description?: string;
  profileType: FinancialProfileType;
  color: string;
  financialYearStart: 1 | 4;
  isDefault?: boolean;
}
