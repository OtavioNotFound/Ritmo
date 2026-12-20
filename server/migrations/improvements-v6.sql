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
