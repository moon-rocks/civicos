-- ============================================================================
-- PUBLIC FUND TRANSPARENCY & OFFICIAL DOCUMENTS SCHEMA
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.official_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL CHECK (
    category IN (
      'budget_finance',
      'expenditure_reports',
      'project_approvals',
      'tenders_contracts',
      'audit_reports',
      'completion_certificates',
      'government_orders'
    )
  ),
  reference_number text,
  department text NOT NULL,
  source_authority text NOT NULL DEFAULT 'Muzaffarpur Municipal Corporation',
  ward_number text,
  fiscal_year text,
  file_url text,
  file_size_bytes bigint,
  verification_status text NOT NULL DEFAULT 'verified' CHECK (
    verification_status IN ('verified', 'pending_review', 'archived')
  ),
  published_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  published_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.public_fund_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code text NOT NULL UNIQUE,
  title text NOT NULL,
  department text NOT NULL,
  category text NOT NULL,
  ward_number text,
  status text NOT NULL DEFAULT 'active' CHECK (
    status IN ('planned', 'approved', 'in_progress', 'completed', 'audited')
  ),
  sanctioned_amount numeric(14, 2),
  utilized_amount numeric(14, 2),
  fiscal_year text,
  source_authority text NOT NULL DEFAULT 'Muzaffarpur Municipal Corporation',
  linked_report_id text REFERENCES public.reports(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.official_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_fund_projects ENABLE ROW LEVEL SECURITY;

-- Citizens and public users can read published official documents and fund projects
DROP POLICY IF EXISTS "Public read official documents" ON public.official_documents;
CREATE POLICY "Public read official documents"
  ON public.official_documents
  FOR SELECT
  USING (true);

-- Only authorized municipal admins can insert, update, or delete official documents
DROP POLICY IF EXISTS "Admins manage official documents" ON public.official_documents;
CREATE POLICY "Admins manage official documents"
  ON public.official_documents
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read fund projects" ON public.public_fund_projects;
CREATE POLICY "Public read fund projects"
  ON public.public_fund_projects
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins manage fund projects" ON public.public_fund_projects;
CREATE POLICY "Admins manage fund projects"
  ON public.public_fund_projects
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
