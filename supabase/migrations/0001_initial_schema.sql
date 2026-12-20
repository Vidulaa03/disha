-- Disha — Initial Relational Schema (Supabase / PostgreSQL)
-- Additive migration. No existing production tables are assumed.
-- Enforce DPDP Act 2023 guardian consent review before enabling minor student accounts in production.

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 1. User profiles & NGO roles
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'ngo_staff', 'content_editor', 'admin')),
  display_name text,
  grade smallint CHECK (grade BETWEEN 7 AND 12),
  board text,
  stream text,
  state_code text,
  preferred_lang text NOT NULL DEFAULT 'en' CHECK (preferred_lang IN ('en', 'hi', 'mr')),
  learning_mode text DEFAULT 'any',
  guardian_consent_status text NOT NULL DEFAULT 'pending' CHECK (guardian_consent_status IN ('pending', 'verified', 'withdrawn', 'not_required')),
  guardian_consent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Core taxonomies
CREATE TABLE IF NOT EXISTS domains (
  id text PRIMARY KEY,
  name_i18n jsonb NOT NULL,
  icon text NOT NULL,
  sort_order smallint NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS pathways (
  id text PRIMARY KEY,
  name_i18n jsonb NOT NULL,
  desc_i18n jsonb NOT NULL,
  icon text NOT NULL
);

CREATE TABLE IF NOT EXISTS subjects (
  id text PRIMARY KEY,
  name_i18n jsonb NOT NULL
);

CREATE TABLE IF NOT EXISTS student_subjects (
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject_id text NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  PRIMARY KEY (profile_id, subject_id)
);

-- 3. Careers & educational catalog
CREATE TABLE IF NOT EXISTS careers (
  id text PRIMARY KEY,
  domain_id text NOT NULL REFERENCES domains(id),
  name_i18n jsonb NOT NULL,
  desc_i18n jsonb NOT NULL,
  responsibilities_i18n jsonb,
  qualification_text text,
  entry_route_i18n jsonb,
  typical_years text,
  sectors text,
  salary_note_i18n jsonb,
  source_url text,
  verification_status text NOT NULL DEFAULT 'draft' CHECK (verification_status IN ('draft', 'needs_review', 'verified', 'stale')),
  last_verified_at timestamptz,
  search_vec tsvector GENERATED ALWAYS AS (
    to_tsvector('simple', coalesce(name_i18n->>'en','') || ' ' || coalesce(desc_i18n->>'en','') || ' ' || coalesce(qualification_text,'') || ' ' || coalesce(sectors,''))
  ) STORED,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_careers_search ON careers USING gin (search_vec);

CREATE TABLE IF NOT EXISTS courses (
  id text PRIMARY KEY,
  name text NOT NULL,
  level text NOT NULL,
  duration_note text,
  source_url text,
  verification_status text NOT NULL DEFAULT 'draft' CHECK (verification_status IN ('draft', 'needs_review', 'verified', 'stale')),
  last_verified_at timestamptz,
  search_vec tsvector GENERATED ALWAYS AS (
    to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(level,'') || ' ' || coalesce(duration_note,''))
  ) STORED
);
CREATE INDEX IF NOT EXISTS idx_courses_search ON courses USING gin (search_vec);

CREATE TABLE IF NOT EXISTS colleges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  state_code text NOT NULL,
  city text,
  institution_type text,
  website_url text,
  source_url text,
  verification_status text NOT NULL DEFAULT 'needs_review' CHECK (verification_status IN ('draft', 'needs_review', 'verified', 'stale')),
  last_verified_at timestamptz,
  search_vec tsvector GENERATED ALWAYS AS (
    to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(city,'') || ' ' || coalesce(state_code,''))
  ) STORED
);
CREATE INDEX IF NOT EXISTS idx_colleges_state ON colleges (state_code, institution_type);
CREATE INDEX IF NOT EXISTS idx_colleges_search ON colleges USING gin (search_vec);

CREATE TABLE IF NOT EXISTS college_courses (
  college_id uuid NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  course_id text NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  annual_fee_min integer CHECK (annual_fee_min >= 0),
  annual_fee_max integer CHECK (annual_fee_max >= 0),
  eligibility_note text,
  last_verified_at timestamptz,
  PRIMARY KEY (college_id, course_id)
);

CREATE TABLE IF NOT EXISTS exams (
  id text PRIMARY KEY,
  name text NOT NULL,
  pathway_text text,
  eligibility_note text,
  pattern_note text,
  important_dates jsonb,
  official_url text,
  is_official_info boolean NOT NULL DEFAULT false,
  verification_status text NOT NULL DEFAULT 'needs_review' CHECK (verification_status IN ('draft', 'needs_review', 'verified', 'stale')),
  last_verified_at timestamptz,
  search_vec tsvector GENERATED ALWAYS AS (
    to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(pathway_text,'') || ' ' || coalesce(eligibility_note,''))
  ) STORED
);
CREATE INDEX IF NOT EXISTS idx_exams_search ON exams USING gin (search_vec);

CREATE TABLE IF NOT EXISTS scholarships (
  id text PRIMARY KEY,
  name text NOT NULL,
  scope text NOT NULL CHECK (scope IN ('maharashtra', 'national', 'technical', 'state', 'private')),
  state_code text,
  grade_min smallint,
  grade_max smallint,
  income_limit_inr integer,
  deadline_date date,
  required_docs jsonb,
  official_url text NOT NULL,
  verification_status text NOT NULL DEFAULT 'needs_review' CHECK (verification_status IN ('draft', 'needs_review', 'verified', 'stale')),
  last_verified_at timestamptz,
  search_vec tsvector GENERATED ALWAYS AS (
    to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(scope,''))
  ) STORED
);
CREATE INDEX IF NOT EXISTS idx_scholarships_scope ON scholarships (scope, state_code, deadline_date);
CREATE INDEX IF NOT EXISTS idx_scholarships_search ON scholarships USING gin (search_vec);

CREATE TABLE IF NOT EXISTS skills (
  id text PRIMARY KEY,
  category text NOT NULL,
  title_i18n jsonb NOT NULL,
  desc_i18n jsonb NOT NULL,
  sequence_steps jsonb
);

CREATE TABLE IF NOT EXISTS learning_resources (
  id text PRIMARY KEY,
  skill_id text REFERENCES skills(id) ON DELETE SET NULL,
  title text NOT NULL,
  provider text NOT NULL,
  cost_type text NOT NULL CHECK (cost_type IN ('free', 'freemium', 'paid')),
  url text NOT NULL,
  last_verified_at timestamptz
);

-- 4. Student assessments, shortlists, journey & feedback
CREATE TABLE IF NOT EXISTS assessment_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  version text NOT NULL DEFAULT 'v2',
  interest_scores jsonb,
  practice_scores jsonb,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE TABLE IF NOT EXISTS assessment_responses (
  attempt_id uuid NOT NULL REFERENCES assessment_attempts(id) ON DELETE CASCADE,
  question_key text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('interest', 'practice')),
  answer_value smallint NOT NULL,
  PRIMARY KEY (attempt_id, question_key)
);

CREATE TABLE IF NOT EXISTS shortlists (
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  entity_type text NOT NULL CHECK (entity_type IN ('career', 'course', 'college', 'scholarship', 'exam', 'skill', 'resource')),
  entity_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (profile_id, entity_type, entity_id)
);

CREATE TABLE IF NOT EXISTS journey_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  goal_type text NOT NULL DEFAULT 'custom',
  entity_id text,
  is_done boolean NOT NULL DEFAULT false,
  due_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS recommendation_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('impression', 'click', 'save', 'interested', 'not_interested', 'explored')),
  reasons jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_rec_events_type ON recommendation_events (entity_type, event_type, created_at DESC);

-- 5. Career Pulse articles
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL,
  title text NOT NULL,
  summary text,
  publisher text NOT NULL,
  source_url text NOT NULL,
  canonical_hash text UNIQUE NOT NULL,
  published_at timestamptz,
  retrieved_at timestamptz NOT NULL DEFAULT now(),
  verification_status text NOT NULL DEFAULT 'needs_review' CHECK (verification_status IN ('needs_review', 'verified', 'stale', 'rejected')),
  career_ids text[] NOT NULL DEFAULT '{}'
);
CREATE INDEX IF NOT EXISTS idx_articles_cat_pub ON articles (category, published_at DESC);

-- 6. Privacy-safe aggregated search metrics (no identifiable queries for minors)
CREATE TABLE IF NOT EXISTS search_metrics_daily (
  day date NOT NULL,
  entity_type text NOT NULL DEFAULT 'all',
  term_norm text NOT NULL,
  search_count integer NOT NULL DEFAULT 0,
  zero_result_count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (day, entity_type, term_norm)
);

-- 7. NGO Cohorts & Audit Log
CREATE TABLE IF NOT EXISTS ngo_cohorts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  staff_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cohort_members (
  cohort_id uuid NOT NULL REFERENCES ngo_cohorts(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  PRIMARY KEY (cohort_id, student_id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  diff jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Row-Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE shortlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE journey_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendation_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read for reference catalogs
CREATE POLICY "Public read careers" ON careers FOR SELECT USING (true);
CREATE POLICY "Public read courses" ON courses FOR SELECT USING (true);
CREATE POLICY "Public read colleges" ON colleges FOR SELECT USING (true);
CREATE POLICY "Public read exams" ON exams FOR SELECT USING (true);
CREATE POLICY "Public read scholarships" ON scholarships FOR SELECT USING (true);
CREATE POLICY "Public read articles" ON articles FOR SELECT USING (verification_status IN ('verified', 'needs_review'));

-- Student self-access only
CREATE POLICY "Own profile read" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Own profile update" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Own shortlists" ON shortlists FOR ALL USING (auth.uid() = profile_id);
CREATE POLICY "Own goals" ON journey_goals FOR ALL USING (auth.uid() = profile_id);
CREATE POLICY "Own attempts" ON assessment_attempts FOR ALL USING (auth.uid() = profile_id);

-- Scoped NGO staff read (ONLY students assigned to their cohort)
CREATE POLICY "Cohort staff read profiles" ON profiles FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM cohort_members cm
    JOIN ngo_cohorts nc ON nc.id = cm.cohort_id
    WHERE cm.student_id = profiles.id AND nc.staff_id = auth.uid()
  )
);

-- Audit log restricted to admins
CREATE POLICY "Admin read audit logs" ON audit_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);
