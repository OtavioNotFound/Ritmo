SET search_path TO ritmo, pg_catalog;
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
ALTER TABLE ritmo.procedure_reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ritmo.procedure_reviews FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON ritmo.procedure_reviews TO ritmo_api;
CREATE POLICY backend_only ON ritmo.procedure_reviews FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
ALTER TABLE ritmo.procedure_acknowledgements ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ritmo.procedure_acknowledgements FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON ritmo.procedure_acknowledgements TO ritmo_api;
CREATE POLICY backend_only ON ritmo.procedure_acknowledgements FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
