SET search_path TO ritmo, pg_catalog;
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
ALTER TABLE ritmo.teams ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ritmo.teams FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ritmo.teams TO ritmo_api;
CREATE POLICY backend_only ON ritmo.teams FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
ALTER TABLE ritmo.team_members ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ritmo.team_members FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ritmo.team_members TO ritmo_api;
CREATE POLICY backend_only ON ritmo.team_members FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
ALTER TABLE ritmo.knowledge_questions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ritmo.knowledge_questions FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ritmo.knowledge_questions TO ritmo_api;
CREATE POLICY backend_only ON ritmo.knowledge_questions FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
ALTER TABLE ritmo.ai_daily_usage ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ritmo.ai_daily_usage FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ritmo.ai_daily_usage TO ritmo_api;
CREATE POLICY backend_only ON ritmo.ai_daily_usage FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
