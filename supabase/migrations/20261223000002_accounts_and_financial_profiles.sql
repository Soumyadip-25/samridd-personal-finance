-- ==============================================================================
-- SAMRIDD — Migration: User Accounts & Financial Profiles
-- Version: 20261223000002
-- ==============================================================================

-- 1. User account metadata table (separate from financial data)
CREATE TABLE IF NOT EXISTS public.user_accounts (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 100),
  role public.app_role NOT NULL DEFAULT 'user',
  status public.account_status NOT NULL DEFAULT 'active',
  theme public.theme_pref NOT NULL DEFAULT 'system',
  terms_accepted_at timestamptz,
  privacy_accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

ALTER TABLE public.user_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_accounts FORCE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own account metadata"
  ON public.user_accounts
  FOR SELECT
  TO authenticated
  USING (id = (SELECT auth.uid()));

CREATE POLICY "Users can update their own non-privileged account metadata"
  ON public.user_accounts
  FOR UPDATE
  TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

CREATE TRIGGER trg_user_accounts_updated_at
  BEFORE UPDATE ON public.user_accounts
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Auto-create user_accounts row on signup (role strictly forced to 'user')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_accounts (id, full_name, role, terms_accepted_at, privacy_accepted_at)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''), split_part(COALESCE(NEW.email, 'User'), '@', 1)),
    'user',
    CASE
      WHEN NEW.raw_user_meta_data ->> 'terms_accepted_at' IS NOT NULL
        THEN (NEW.raw_user_meta_data ->> 'terms_accepted_at')::timestamptz
      ELSE NULL
    END,
    CASE
      WHEN NEW.raw_user_meta_data ->> 'privacy_accepted_at' IS NOT NULL
        THEN (NEW.raw_user_meta_data ->> 'privacy_accepted_at')::timestamptz
      ELSE NULL
    END
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 2. Independent financial profiles (user can have multiple isolated workspaces)
CREATE TABLE IF NOT EXISTS public.financial_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 60),
  description text CHECK (description IS NULL OR char_length(description) <= 200),
  profile_type text NOT NULL DEFAULT 'personal' CHECK (profile_type IN ('personal', 'family', 'freelance', 'business', 'other')),
  color text NOT NULL DEFAULT '#6E1D27',
  currency text NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  financial_year_start smallint NOT NULL DEFAULT 4 CHECK (financial_year_start IN (1, 4)),
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  UNIQUE (user_id, name)
);

CREATE INDEX IF NOT EXISTS idx_financial_profiles_user_id
  ON public.financial_profiles (user_id);

ALTER TABLE public.financial_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_profiles FORCE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own financial profiles"
  ON public.financial_profiles
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can create their own financial profiles"
  ON public.financial_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update their own financial profiles"
  ON public.financial_profiles
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can delete their own financial profiles"
  ON public.financial_profiles
  FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE TRIGGER trg_financial_profiles_updated_at
  BEFORE UPDATE ON public.financial_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
