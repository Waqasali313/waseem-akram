-- Waseem Akram Portfolio & LMS — Supabase Schema (Prefixed for Shared Project)
-- Run in Supabase SQL Editor if setting up a new project.

-- 1. Admin allowlist (only database owner / Dashboard can modify)
CREATE TABLE IF NOT EXISTS public.waseem_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.waseem_admins ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.waseem_admins FROM anon, authenticated;
GRANT SELECT ON public.waseem_admins TO authenticated;

DROP POLICY IF EXISTS waseem_admins_select_own ON public.waseem_admins;
CREATE POLICY waseem_admins_select_own
  ON public.waseem_admins
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- 2. Single-document portfolio & LMS state (public read, admin write)
CREATE TABLE IF NOT EXISTS public.waseem_portfolio_state (
  id text PRIMARY KEY CHECK (id = 'main'),
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS waseem_portfolio_state_updated_by_idx
  ON public.waseem_portfolio_state (updated_by);

ALTER TABLE public.waseem_portfolio_state ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.waseem_portfolio_state FROM anon, authenticated;
GRANT SELECT ON public.waseem_portfolio_state TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.waseem_portfolio_state TO authenticated;

DROP POLICY IF EXISTS waseem_portfolio_public_read ON public.waseem_portfolio_state;
CREATE POLICY waseem_portfolio_public_read
  ON public.waseem_portfolio_state
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS waseem_portfolio_admin_insert ON public.waseem_portfolio_state;
CREATE POLICY waseem_portfolio_admin_insert
  ON public.waseem_portfolio_state
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.waseem_admins a
      WHERE a.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS waseem_portfolio_admin_update ON public.waseem_portfolio_state;
CREATE POLICY waseem_portfolio_admin_update
  ON public.waseem_portfolio_state
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.waseem_admins a
      WHERE a.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.waseem_admins a
      WHERE a.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS waseem_portfolio_admin_delete ON public.waseem_portfolio_state;
CREATE POLICY waseem_portfolio_admin_delete
  ON public.waseem_portfolio_state
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.waseem_admins a
      WHERE a.user_id = (select auth.uid())
    )
  );

-- 3. Dedicated public storage bucket for CV PDF, portraits, syllabi, and course materials
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'waseem-portfolio-files',
  'waseem-portfolio-files',
  true,
  52428800,
  ARRAY[
    'application/pdf',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
    'text/csv',
    'application/zip',
    'application/x-zip-compressed',
    'application/json',
    'application/x-ipynb+json',
    'text/plain',
    'application/x-bibtex',
    'image/png',
    'image/jpeg',
    'image/webp',
    'video/mp4',
    'video/webm',
    'application/octet-stream'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS waseem_files_public_read ON storage.objects;
CREATE POLICY waseem_files_public_read
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'waseem-portfolio-files');

DROP POLICY IF EXISTS waseem_files_admin_insert ON storage.objects;
CREATE POLICY waseem_files_admin_insert
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'waseem-portfolio-files'
    AND EXISTS (
      SELECT 1 FROM public.waseem_admins a
      WHERE a.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS waseem_files_admin_update ON storage.objects;
CREATE POLICY waseem_files_admin_update
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'waseem-portfolio-files'
    AND EXISTS (
      SELECT 1 FROM public.waseem_admins a
      WHERE a.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    bucket_id = 'waseem-portfolio-files'
    AND EXISTS (
      SELECT 1 FROM public.waseem_admins a
      WHERE a.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS waseem_files_admin_delete ON storage.objects;
CREATE POLICY waseem_files_admin_delete
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'waseem-portfolio-files'
    AND EXISTS (
      SELECT 1 FROM public.waseem_admins a
      WHERE a.user_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- GRANT ADMIN ACCESS (run after creating the user in Supabase Auth > Users):
-- ---------------------------------------------------------------------------
-- INSERT INTO public.waseem_admins (user_id, email)
-- SELECT id, email FROM auth.users WHERE email = 'your-admin-email@example.com'
-- ON CONFLICT (user_id) DO NOTHING;
