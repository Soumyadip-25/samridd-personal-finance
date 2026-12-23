import { env } from '@/lib/env';
import { supabase } from '@/lib/supabase';
import { translateError } from '@/lib/errors';
import type {
  AuthUser,
  CreateFinancialProfileInput,
  FinancialProfile,
  PasswordResetRequestResult,
  SignInResult,
  SignUpInput,
  SignUpResult,
} from '../types';

/**
 * Architectural boundary: All auth and financial profile persistence lives here.
 *
 * When VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are configured, every operation
 * executes against Supabase Auth and PostgreSQL (public.financial_profiles).
 *
 * When Supabase credentials are still placeholders (local development without .env),
 * an honest client-side store persists accounts (with SHA-256 hashed passwords),
 * email verification tokens, password reset tokens, sessions, and financial profiles
 * in localStorage so the full registration -> verify -> onboarding -> workspace flow
 * works end-to-end instead of using fake hardcoded redirects.
 */
export const isSupabaseConfigured =
  env.VITE_SUPABASE_URL !== 'https://placeholder.supabase.co' &&
  env.VITE_SUPABASE_ANON_KEY !== 'placeholder-anon-key';

const LOCAL_STORE_KEY = 'samridd-local-auth-v1';
const PENDING_EMAIL_KEY = 'samridd-pending-verify-email';

interface LocalAccountRecord {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  emailVerified: boolean;
  provider: 'email' | 'google';
  termsAcceptedAt: string | null;
  createdAt: string;
  verificationToken: string | null;
  resetToken: string | null;
  resetTokenExpiresAt: string | null;
}

interface LocalAuthStore {
  accounts: LocalAccountRecord[];
  sessionUserId: string | null;
  profiles: FinancialProfile[];
}

function readLocalStore(): LocalAuthStore {
  try {
    const raw = localStorage.getItem(LOCAL_STORE_KEY);
    if (!raw) {
      return { accounts: [], sessionUserId: null, profiles: [] };
    }
    const parsed = JSON.parse(raw) as Partial<LocalAuthStore>;
    return {
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
      sessionUserId: typeof parsed.sessionUserId === 'string' ? parsed.sessionUserId : null,
      profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
    };
  } catch {
    return { accounts: [], sessionUserId: null, profiles: [] };
  }
}

function writeLocalStore(store: LocalAuthStore): void {
  localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(store));
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function hashPassword(password: string, salt: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`${salt}:${password}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback strictly for environments without Web Crypto
  return btoa(`${salt}:${password}`);
}

function toAuthUser(account: LocalAccountRecord): AuthUser {
  return {
    id: account.id,
    email: account.email,
    fullName: account.fullName,
    emailVerified: account.emailVerified,
    provider: account.provider,
    termsAcceptedAt: account.termsAcceptedAt,
    createdAt: account.createdAt,
  };
}

function mapSupabaseUser(user: {
  id: string;
  email?: string | undefined;
  email_confirmed_at?: string | null | undefined;
  user_metadata?: Record<string, unknown> | undefined;
  app_metadata?: Record<string, unknown> | undefined;
  created_at?: string | undefined;
}): AuthUser {
  const email = user.email ?? '';
  const metaName =
    typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name.trim()
      : email.split('@')[0] || 'User';
  const termsAcceptedAt =
    typeof user.user_metadata?.terms_accepted_at === 'string'
      ? user.user_metadata.terms_accepted_at
      : null;
  const provider = user.app_metadata?.provider === 'google' ? 'google' : 'email';

  return {
    id: user.id,
    email,
    fullName: metaName,
    emailVerified: Boolean(user.email_confirmed_at),
    provider,
    termsAcceptedAt,
    createdAt: user.created_at ?? new Date().toISOString(),
  };
}

export function setPendingVerificationEmail(email: string | null): void {
  if (email) {
    sessionStorage.setItem(PENDING_EMAIL_KEY, email.toLowerCase());
  } else {
    sessionStorage.removeItem(PENDING_EMAIL_KEY);
  }
}

export function getPendingVerificationEmail(): string | null {
  return sessionStorage.getItem(PENDING_EMAIL_KEY);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    return mapSupabaseUser(data.user);
  }

  const store = readLocalStore();
  if (!store.sessionUserId) return null;
  const account = store.accounts.find((acc) => acc.id === store.sessionUserId);
  return account ? toAuthUser(account) : null;
}

export async function signUpWithEmail(input: SignUpInput): Promise<SignUpResult> {
  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();
  const now = new Date().toISOString();

  if (!input.termsAccepted) {
    throw new Error('Please agree to the Terms of Service and Privacy Policy.');
  }

  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: input.password,
      options: {
        data: {
          full_name: fullName,
          terms_accepted_at: now,
          privacy_accepted_at: now,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      throw new Error(translateError(error));
    }

    if (!data.user) {
      throw new Error('Unable to create your account right now. Please try again.');
    }

    // Supabase returns empty identities array when email already exists with confirmations enabled
    if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('An account with this email already exists.');
    }

    const mapped = mapSupabaseUser(data.user);
    setPendingVerificationEmail(email);

    return {
      user: mapped,
      needsVerification: !mapped.emailVerified,
    };
  }

  const store = readLocalStore();
  const existing = store.accounts.find((acc) => acc.email.toLowerCase() === email);
  if (existing) {
    throw new Error('An account with this email already exists.');
  }

  const id = generateId();
  const verificationToken = generateId();
  const passwordHash = await hashPassword(input.password, email);

  const account: LocalAccountRecord = {
    id,
    email,
    fullName,
    passwordHash,
    emailVerified: false,
    provider: 'email',
    termsAcceptedAt: now,
    createdAt: now,
    verificationToken,
    resetToken: null,
    resetTokenExpiresAt: null,
  };

  store.accounts.push(account);
  store.sessionUserId = null; // Require verification before full access
  writeLocalStore(store);
  setPendingVerificationEmail(email);

  return {
    user: toAuthUser(account),
    needsVerification: true,
    localVerificationToken: verificationToken,
  };
}

export async function getLocalVerificationToken(email: string): Promise<string | null> {
  if (isSupabaseConfigured) return null;
  const store = readLocalStore();
  const account = store.accounts.find((acc) => acc.email.toLowerCase() === email.toLowerCase());
  if (!account || account.emailVerified) return null;
  return account.verificationToken;
}

export async function resendVerificationEmail(
  email: string
): Promise<{ localVerificationToken?: string }> {
  const normalized = email.trim().toLowerCase();

  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: normalized,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      throw new Error(translateError(error));
    }
    return {};
  }

  const store = readLocalStore();
  const account = store.accounts.find((acc) => acc.email.toLowerCase() === normalized);
  if (!account) {
    throw new Error('No account found for this email address.');
  }
  if (account.emailVerified) {
    throw new Error('This email address is already verified. You can sign in now.');
  }

  const newToken = generateId();
  account.verificationToken = newToken;
  writeLocalStore(store);
  setPendingVerificationEmail(normalized);

  return { localVerificationToken: newToken };
}

export async function verifyEmailToken(token: string): Promise<AuthUser> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      throw new Error('Verification link is invalid or has expired.');
    }
    return mapSupabaseUser(data.user);
  }

  const store = readLocalStore();
  const account = store.accounts.find((acc) => acc.verificationToken === token);
  if (!account) {
    throw new Error('This verification link is invalid or has already been used.');
  }

  account.emailVerified = true;
  account.verificationToken = null;
  store.sessionUserId = account.id;
  writeLocalStore(store);
  setPendingVerificationEmail(null);

  return toAuthUser(account);
}

export async function signInWithEmail(email: string, password: string): Promise<SignInResult> {
  const normalized = email.trim().toLowerCase();

  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalized,
      password,
    });

    if (error) {
      if (error.message.toLowerCase().includes('email not confirmed')) {
        setPendingVerificationEmail(normalized);
        throw new Error('EMAIL_NOT_VERIFIED');
      }
      throw new Error(translateError(error));
    }

    if (!data.user) {
      throw new Error('Invalid email or password.');
    }

    const mapped = mapSupabaseUser(data.user);
    if (!mapped.emailVerified) {
      setPendingVerificationEmail(normalized);
    } else {
      setPendingVerificationEmail(null);
    }
    return { user: mapped, emailVerified: mapped.emailVerified };
  }

  const store = readLocalStore();
  const account = store.accounts.find((acc) => acc.email.toLowerCase() === normalized);
  if (!account) {
    throw new Error('Invalid email or password.');
  }

  const expectedHash = await hashPassword(password, normalized);
  if (account.passwordHash !== expectedHash) {
    throw new Error('Invalid email or password.');
  }

  if (!account.emailVerified) {
    setPendingVerificationEmail(normalized);
    throw new Error('EMAIL_NOT_VERIFIED');
  }

  store.sessionUserId = account.id;
  writeLocalStore(store);
  setPendingVerificationEmail(null);

  return { user: toAuthUser(account), emailVerified: true };
}

export async function signInWithGoogle(): Promise<void> {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Google OAuth requires Supabase credentials in .env.local. Use email & password to test the full flow locally.'
    );
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  });

  if (error) {
    throw new Error(translateError(error));
  }
}

export async function requestPasswordReset(email: string): Promise<PasswordResetRequestResult> {
  const normalized = email.trim().toLowerCase();

  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.resetPasswordForEmail(normalized, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    if (error) {
      throw new Error(translateError(error));
    }
    return { email: normalized };
  }

  const store = readLocalStore();
  const account = store.accounts.find((acc) => acc.email.toLowerCase() === normalized);
  if (!account) {
    // Avoid user enumeration
    return { email: normalized };
  }

  const resetToken = generateId();
  account.resetToken = resetToken;
  account.resetTokenExpiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  writeLocalStore(store);

  return { email: normalized, localResetToken: resetToken };
}

export async function updateAccountPassword(
  newPassword: string,
  localResetToken?: string | null
): Promise<void> {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      throw new Error(translateError(error));
    }
    return;
  }

  const store = readLocalStore();
  let account: LocalAccountRecord | undefined;

  if (localResetToken) {
    account = store.accounts.find((acc) => acc.resetToken === localResetToken);
    if (!account) {
      throw new Error('This password reset link is invalid or has already been used.');
    }
    if (account.resetTokenExpiresAt && new Date(account.resetTokenExpiresAt) < new Date()) {
      throw new Error('This password reset link has expired. Please request a new one.');
    }
  } else if (store.sessionUserId) {
    account = store.accounts.find((acc) => acc.id === store.sessionUserId);
  }

  if (!account) {
    throw new Error('No valid password recovery session found. Please request a new reset link.');
  }

  account.passwordHash = await hashPassword(newPassword, account.email.toLowerCase());
  account.resetToken = null;
  account.resetTokenExpiresAt = null;
  account.emailVerified = true;
  store.sessionUserId = account.id;
  writeLocalStore(store);
}

export async function signOutAccount(): Promise<void> {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(translateError(error));
    }
    return;
  }

  const store = readLocalStore();
  store.sessionUserId = null;
  writeLocalStore(store);
}

/**
 * Subscribes to auth state changes across tabs (localStorage) or Supabase Auth sessions.
 */
export function subscribeToAuthChanges(onChange: () => void): () => void {
  if (isSupabaseConfigured) {
    const { data } = supabase.auth.onAuthStateChange(() => {
      onChange();
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === LOCAL_STORE_KEY) {
      onChange();
    }
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener('storage', handleStorage);
  };
}

export async function listFinancialProfiles(userId: string): Promise<FinancialProfile[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('financial_profiles')
      .select('id, user_id, name, description, profile_type, color, currency, financial_year_start, is_default, created_at')
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(translateError(error));
    }

    return (data ?? []).map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      name: String(row.name),
      description: row.description ? String(row.description) : null,
      profileType: (row.profile_type as FinancialProfile['profileType']) || 'personal',
      color: String(row.color || '#6E1D27'),
      currency: 'INR',
      financialYearStart: row.financial_year_start === 1 ? 1 : 4,
      isDefault: Boolean(row.is_default),
      createdAt: String(row.created_at),
    }));
  }

  const store = readLocalStore();
  return store.profiles.filter((profile) => profile.userId === userId);
}

export async function createFinancialProfile(
  userId: string,
  input: CreateFinancialProfileInput
): Promise<FinancialProfile> {
  const name = input.name.trim();
  if (name.length < 1 || name.length > 60) {
    throw new Error('Profile name must be between 1 and 60 characters.');
  }
  const description = input.description?.trim() ? input.description.trim() : null;

  if (isSupabaseConfigured) {
    const existing = await listFinancialProfiles(userId);
    const shouldBeDefault = input.isDefault ?? existing.length === 0;

    const { data, error } = await supabase
      .from('financial_profiles')
      .insert({
        user_id: userId,
        name,
        description,
        profile_type: input.profileType,
        color: input.color,
        currency: 'INR',
        financial_year_start: input.financialYearStart,
        is_default: shouldBeDefault,
      })
      .select('id, user_id, name, description, profile_type, color, currency, financial_year_start, is_default, created_at')
      .single();

    if (error || !data) {
      throw new Error(translateError(error));
    }

    return {
      id: String(data.id),
      userId: String(data.user_id),
      name: String(data.name),
      description: data.description ? String(data.description) : null,
      profileType: (data.profile_type as FinancialProfile['profileType']) || 'personal',
      color: String(data.color || '#6E1D27'),
      currency: 'INR',
      financialYearStart: data.financial_year_start === 1 ? 1 : 4,
      isDefault: Boolean(data.is_default),
      createdAt: String(data.created_at),
    };
  }

  const store = readLocalStore();
  const userProfiles = store.profiles.filter((p) => p.userId === userId);
  const duplicate = userProfiles.find((p) => p.name.toLowerCase() === name.toLowerCase());
  if (duplicate) {
    throw new Error('A financial profile with this name already exists.');
  }

  const profile: FinancialProfile = {
    id: generateId(),
    userId,
    name,
    description,
    profileType: input.profileType,
    color: input.color,
    currency: 'INR',
    financialYearStart: input.financialYearStart,
    isDefault: input.isDefault ?? userProfiles.length === 0,
    createdAt: new Date().toISOString(),
  };

  store.profiles.push(profile);
  writeLocalStore(store);

  return profile;
}
