-- Disha — Automated Data Pipeline, Version History, Salaries & Opportunities Schema
-- Additive migration (non-destructive). Builds on 0001_initial_schema.sql.

CREATE TABLE IF NOT EXISTS data_providers (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL,
  country text NOT NULL DEFAULT 'IN',
  official_website text,
  endpoint_url text,
  access_mode text NOT NULL CHECK (access_mode IN ('live_api', 'live_rss', 'scheduled_dataset', 'api_key_required')),
  reliability_tier text NOT NULL,
  license_note text,
  schedule_cron text,
  enabled boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'idle_ready',
  last_attempted_at timestamptz,
  last_succeeded_at timestamptz,
  records_retrieved integer NOT NULL DEFAULT 0,
  records_processed integer NOT NULL DEFAULT 0,
  last_error text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sync_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id text NOT NULL REFERENCES data_providers(id) ON DELETE CASCADE,
  started_at timestamptz NOT NULL,
  finished_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL CHECK (status IN ('healthy', 'partial', 'failed', 'skipped')),
  records_retrieved integer NOT NULL DEFAULT 0,
  records_processed integer NOT NULL DEFAULT 0,
  records_rejected integer NOT NULL DEFAULT 0,
  duplicates_skipped integer NOT NULL DEFAULT 0,
  error_message text
);
CREATE INDEX IF NOT EXISTS idx_sync_runs_provider ON sync_runs (provider_id, started_at DESC);

CREATE TABLE IF NOT EXISTS record_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  source_provider_id text REFERENCES data_providers(id) ON DELETE SET NULL,
  previous_value jsonb,
  new_value jsonb NOT NULL,
  validation_passed boolean NOT NULL DEFAULT true,
  changed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_record_versions_entity ON record_versions (entity_type, entity_id, changed_at DESC);

-- Salary records stored INDEPENDENTLY from core careers so wages refresh without rewriting profiles
CREATE TABLE IF NOT EXISTS salary_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  career_id text NOT NULL,
  country_code char(2) NOT NULL,
  region text NOT NULL DEFAULT 'National',
  experience_band text NOT NULL CHECK (experience_band IN ('entry', 'mid_3_5', 'mid_6_10', 'senior_10_plus', 'all_levels')),
  min_salary numeric,
  max_salary numeric,
  median_salary numeric,
  mean_salary numeric,
  currency char(3) NOT NULL,
  salary_period text NOT NULL DEFAULT 'annual' CHECK (salary_period IN ('annual', 'monthly', 'hourly')),
  gross_or_net text NOT NULL DEFAULT 'gross' CHECK (gross_or_net IN ('gross', 'net', 'unknown')),
  comp_type text NOT NULL DEFAULT 'base_wage' CHECK (comp_type IN ('base_wage', 'total_comp', 'freelance_range', 'business_income')),
  variable_comp_note text,
  is_proxy_estimate boolean NOT NULL DEFAULT false,
  source_provider_id text NOT NULL REFERENCES data_providers(id),
  source_url text NOT NULL,
  publication_date timestamptz,
  retrieved_at timestamptz NOT NULL DEFAULT now(),
  last_verified_at timestamptz,
  quality_status text NOT NULL DEFAULT 'needs_review' CHECK (quality_status IN ('verified', 'recently_updated', 'needs_review', 'outdated', 'discrepancy_flagged')),
  UNIQUE (career_id, country_code, region, experience_band, source_provider_id)
);
CREATE INDEX IF NOT EXISTS idx_salary_career_country ON salary_records (career_id, country_code);

-- Time-sensitive internships, fellowships, apprenticeships, competitions & olympiads
CREATE TABLE IF NOT EXISTS opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_type text NOT NULL CHECK (opportunity_type IN ('internship', 'apprenticeship', 'fellowship', 'competition', 'olympiad', 'research', 'event')),
  organization text NOT NULL,
  title text NOT NULL,
  location_text text,
  work_mode text CHECK (work_mode IN ('onsite', 'remote', 'hybrid', 'unknown')),
  eligibility_note text,
  duration_text text,
  compensation_note text,
  opens_at timestamptz,
  deadline_at timestamptz,
  status text NOT NULL DEFAULT 'awaiting_confirmation' CHECK (status IN ('open', 'upcoming', 'closed', 'paused', 'awaiting_confirmation')),
  official_url text NOT NULL,
  source_provider_id text REFERENCES data_providers(id),
  retrieved_at timestamptz NOT NULL DEFAULT now(),
  last_verified_at timestamptz
);
CREATE INDEX IF NOT EXISTS idx_opportunities_status_deadline ON opportunities (status, deadline_at);

-- Historical exam dates so reschedules never erase prior official notifications
CREATE TABLE IF NOT EXISTS exam_date_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id text NOT NULL,
  cycle_label text NOT NULL,
  previous_date date,
  updated_date date,
  source_url text,
  recorded_at timestamptz NOT NULL DEFAULT now()
);

-- RLS Policies
ALTER TABLE data_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE record_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_date_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read salary records" ON salary_records FOR SELECT USING (true);
CREATE POLICY "Public read open opportunities" ON opportunities FOR SELECT USING (status IN ('open', 'upcoming', 'awaiting_confirmation'));
CREATE POLICY "Public read exam date history" ON exam_date_history FOR SELECT USING (true);

CREATE POLICY "Admin read providers" ON data_providers FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('admin', 'content_editor', 'ngo_staff'))
);
CREATE POLICY "Admin read sync runs" ON sync_runs FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('admin', 'content_editor', 'ngo_staff'))
);
