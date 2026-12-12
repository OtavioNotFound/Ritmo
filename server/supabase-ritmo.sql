CREATE SCHEMA ritmo; REVOKE ALL ON SCHEMA ritmo FROM PUBLIC, anon, authenticated; SET search_path TO ritmo, pg_catalog;
CREATE TABLE IF NOT EXISTS companies(id text PRIMARY KEY, name text NOT NULL, plan text NOT NULL DEFAULT 'pilot');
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

CREATE ROLE ritmo_api NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT; ALTER ROLE ritmo_api SET search_path TO ritmo, pg_catalog; GRANT USAGE ON SCHEMA ritmo TO ritmo_api; GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA ritmo TO ritmo_api; REVOKE ALL ON ALL TABLES IN SCHEMA ritmo FROM PUBLIC, anon, authenticated;
ALTER TABLE ritmo.companies ENABLE ROW LEVEL SECURITY; CREATE POLICY backend_only ON ritmo.companies FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
ALTER TABLE ritmo.members ENABLE ROW LEVEL SECURITY; CREATE POLICY backend_only ON ritmo.members FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
ALTER TABLE ritmo.sessions ENABLE ROW LEVEL SECURITY; CREATE POLICY backend_only ON ritmo.sessions FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
ALTER TABLE ritmo.media ENABLE ROW LEVEL SECURITY; CREATE POLICY backend_only ON ritmo.media FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
ALTER TABLE ritmo.procedures ENABLE ROW LEVEL SECURITY; CREATE POLICY backend_only ON ritmo.procedures FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
ALTER TABLE ritmo.assignments ENABLE ROW LEVEL SECURITY; CREATE POLICY backend_only ON ritmo.assignments FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
ALTER TABLE ritmo.progress ENABLE ROW LEVEL SECURITY; CREATE POLICY backend_only ON ritmo.progress FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
ALTER TABLE ritmo.help_requests ENABLE ROW LEVEL SECURITY; CREATE POLICY backend_only ON ritmo.help_requests FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
