SET search_path TO ritmo, pg_catalog;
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
ALTER TABLE ritmo.step_feedback ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ritmo.step_feedback FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON ritmo.step_feedback TO ritmo_api;
CREATE POLICY backend_only ON ritmo.step_feedback FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
ALTER TABLE ritmo.question_interest ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ritmo.question_interest FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON ritmo.question_interest TO ritmo_api;
CREATE POLICY backend_only ON ritmo.question_interest FOR ALL TO ritmo_api USING (true) WITH CHECK (true);
