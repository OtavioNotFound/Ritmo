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
