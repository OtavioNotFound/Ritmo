SET search_path TO ritmo, pg_catalog;
CREATE TABLE IF NOT EXISTS procedure_revisions (
 procedure_id text NOT NULL REFERENCES procedures(id) ON DELETE CASCADE,
 version integer NOT NULL CHECK(version > 0),
 steps jsonb NOT NULL CHECK(jsonb_typeof(steps)='array'),
 captured_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(procedure_id,version)
);
INSERT INTO procedure_revisions(procedure_id,version,steps)
 SELECT id,version,steps FROM procedures ON CONFLICT DO NOTHING;
ALTER TABLE ritmo.procedure_revisions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ritmo.procedure_revisions FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON ritmo.procedure_revisions TO ritmo_api;
CREATE POLICY backend_only ON ritmo.procedure_revisions FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
