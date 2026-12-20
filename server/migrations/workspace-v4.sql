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
