CREATE TABLE IF NOT EXISTS companies(id text PRIMARY KEY, name text NOT NULL, plan text NOT NULL DEFAULT 'pilot');
ALTER TABLE companies ADD COLUMN IF NOT EXISTS seat_limit integer NOT NULL DEFAULT 10 CHECK(seat_limit BETWEEN 1 AND 500);
CREATE TABLE IF NOT EXISTS members(
 id text PRIMARY KEY, company_id text NOT NULL REFERENCES companies(id), kind text NOT NULL CHECK(kind IN ('manager','employee')),
 name text NOT NULL, email text UNIQUE, password_hash text, code_hash text UNIQUE, role text NOT NULL DEFAULT '', sector text NOT NULL DEFAULT '',
 preferences jsonb NOT NULL DEFAULT '{"dark":false,"large":false,"calm":false}', created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions(token_hash text PRIMARY KEY, member_id text NOT NULL REFERENCES members(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS media(id text PRIMARY KEY, company_id text NOT NULL REFERENCES companies(id), name text NOT NULL, content_type text NOT NULL, data bytea NOT NULL);
CREATE TABLE IF NOT EXISTS procedures(
 id text PRIMARY KEY, company_id text NOT NULL REFERENCES companies(id), name text NOT NULL, sector text NOT NULL, status text NOT NULL CHECK(status IN ('Publicado','Rascunho')), icon text NOT NULL DEFAULT 'clip', steps jsonb NOT NULL, version integer NOT NULL DEFAULT 1, created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS assignments(procedure_id text REFERENCES procedures(id) ON DELETE CASCADE, employee_id text REFERENCES members(id) ON DELETE CASCADE, PRIMARY KEY(procedure_id, employee_id));
CREATE TABLE IF NOT EXISTS progress(procedure_id text REFERENCES procedures(id) ON DELETE CASCADE, employee_id text REFERENCES members(id) ON DELETE CASCADE, version integer NOT NULL, completed_steps integer NOT NULL CHECK(completed_steps>=0), PRIMARY KEY(procedure_id,employee_id));
CREATE TABLE IF NOT EXISTS help_requests(id text PRIMARY KEY, company_id text NOT NULL REFERENCES companies(id), employee_id text NOT NULL REFERENCES members(id), procedure_id text REFERENCES procedures(id), procedure_name text NOT NULL, step_label text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), resolved boolean NOT NULL DEFAULT false, note text NOT NULL DEFAULT '');
CREATE INDEX IF NOT EXISTS member_company ON members(company_id);
CREATE INDEX IF NOT EXISTS procedure_company ON procedures(company_id);
CREATE INDEX IF NOT EXISTS help_company ON help_requests(company_id);
CREATE TABLE IF NOT EXISTS teams(
 id text PRIMARY KEY, company_id text NOT NULL REFERENCES companies(id), name text NOT NULL, description text NOT NULL DEFAULT '',
 UNIQUE(company_id,name)
);
CREATE TABLE IF NOT EXISTS team_members(
 team_id text NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
 employee_id text NOT NULL REFERENCES members(id) ON DELETE CASCADE,
 PRIMARY KEY(team_id,employee_id)
);
CREATE TABLE IF NOT EXISTS knowledge_questions(
 id text PRIMARY KEY, company_id text NOT NULL REFERENCES companies(id),
 question text NOT NULL, normalized text NOT NULL, answer text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(company_id,normalized)
);
CREATE INDEX IF NOT EXISTS team_company ON teams(company_id);
CREATE INDEX IF NOT EXISTS knowledge_company ON knowledge_questions(company_id,created_at DESC);
CREATE TABLE IF NOT EXISTS ai_daily_usage(company_id text NOT NULL REFERENCES companies(id), usage_day date NOT NULL DEFAULT CURRENT_DATE, requests integer NOT NULL DEFAULT 0, PRIMARY KEY(company_id,usage_day));
CREATE TABLE IF NOT EXISTS knowledge_documents (
 id text PRIMARY KEY, company_id text NOT NULL REFERENCES companies(id),
 team_id text REFERENCES teams(id), title text NOT NULL, content text NOT NULL,
 version integer NOT NULL DEFAULT 1, updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS knowledge_document_versions (
 document_id text NOT NULL REFERENCES knowledge_documents(id) ON DELETE CASCADE,
 version integer NOT NULL, title text NOT NULL, content text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(document_id,version)
);
CREATE TABLE IF NOT EXISTS learning_paths (
 id text PRIMARY KEY, company_id text NOT NULL REFERENCES companies(id),
 title text NOT NULL, description text NOT NULL DEFAULT '', procedure_ids jsonb NOT NULL,
 quiz jsonb NOT NULL DEFAULT '[]', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS learning_enrollments (
 path_id text NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
 employee_id text NOT NULL REFERENCES members(id) ON DELETE CASCADE,
 quiz_passed boolean NOT NULL DEFAULT false, completed_at timestamptz,
 PRIMARY KEY(path_id,employee_id)
);
CREATE INDEX IF NOT EXISTS knowledge_document_company_idx ON knowledge_documents(company_id);
CREATE INDEX IF NOT EXISTS learning_paths_company_idx ON learning_paths(company_id);
CREATE INDEX IF NOT EXISTS learning_enrollments_employee_idx ON learning_enrollments(employee_id);
CREATE TABLE IF NOT EXISTS step_feedback (
 procedure_id text NOT NULL REFERENCES procedures(id) ON DELETE CASCADE,
 version integer NOT NULL CHECK(version > 0),
 step_index integer NOT NULL CHECK(step_index BETWEEN 0 AND 49),
 employee_id text NOT NULL REFERENCES members(id) ON DELETE CASCADE,
 category text NOT NULL CHECK(category IN ('clear','confusing','example','image','outdated')),
 PRIMARY KEY(procedure_id,version,step_index,employee_id)
);
CREATE INDEX IF NOT EXISTS step_feedback_rollup ON step_feedback(procedure_id,version,step_index,category);
CREATE TABLE IF NOT EXISTS question_interest (
 question_id text NOT NULL REFERENCES knowledge_questions(id) ON DELETE CASCADE,
 employee_id text NOT NULL REFERENCES members(id) ON DELETE CASCADE,
 PRIMARY KEY(question_id,employee_id)
);
CREATE INDEX IF NOT EXISTS step_feedback_employee_idx ON step_feedback(employee_id);
CREATE INDEX IF NOT EXISTS question_interest_employee_idx ON question_interest(employee_id);
CREATE TABLE IF NOT EXISTS procedure_revisions (
 procedure_id text NOT NULL REFERENCES procedures(id) ON DELETE CASCADE,
 version integer NOT NULL CHECK(version > 0),
 steps jsonb NOT NULL CHECK(jsonb_typeof(steps)='array'),
 captured_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(procedure_id,version)
);
ALTER TABLE procedures ADD COLUMN IF NOT EXISTS requires_review boolean NOT NULL DEFAULT false;
ALTER TABLE procedures ADD COLUMN IF NOT EXISTS requires_ack boolean NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS procedure_reviews (
 procedure_id text NOT NULL REFERENCES procedures(id) ON DELETE CASCADE,
 version integer NOT NULL CHECK(version>0),
 reviewer_id text NOT NULL REFERENCES members(id),
 reviewed_at timestamptz NOT NULL DEFAULT now(),
 due_on date NOT NULL,
 PRIMARY KEY(procedure_id,version)
);
CREATE TABLE IF NOT EXISTS procedure_acknowledgements (
 procedure_id text NOT NULL REFERENCES procedures(id) ON DELETE CASCADE,
 version integer NOT NULL CHECK(version>0),
 employee_id text NOT NULL REFERENCES members(id) ON DELETE CASCADE,
 acknowledged_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(procedure_id,version,employee_id)
);
CREATE INDEX IF NOT EXISTS procedure_reviews_reviewer ON procedure_reviews(reviewer_id);
CREATE INDEX IF NOT EXISTS procedure_ack_employee ON procedure_acknowledgements(employee_id);
ALTER TABLE members ADD COLUMN IF NOT EXISTS email_verified_at timestamptz;
ALTER TABLE members ADD COLUMN IF NOT EXISTS disabled_at timestamptz;
ALTER TABLE members ADD COLUMN IF NOT EXISTS access_level text NOT NULL DEFAULT 'owner' CHECK(access_level IN ('owner','operator'));
CREATE TABLE IF NOT EXISTS auth_action_tokens (
 token_hash text PRIMARY KEY,
 purpose text NOT NULL CHECK(purpose IN ('registration','reset','invite')),
 email text NOT NULL,
 company_id text REFERENCES companies(id) ON DELETE CASCADE,
 member_id text REFERENCES members(id) ON DELETE CASCADE,
 payload jsonb NOT NULL DEFAULT '{}',
 expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_action_expiry ON auth_action_tokens(expires_at);
CREATE INDEX IF NOT EXISTS auth_action_member ON auth_action_tokens(member_id);
CREATE INDEX IF NOT EXISTS auth_action_company ON auth_action_tokens(company_id);
CREATE TABLE IF NOT EXISTS auth_throttle (
 key_hash text PRIMARY KEY,
 count integer NOT NULL CHECK(count>0),
 expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_throttle_expiry ON auth_throttle(expires_at);
