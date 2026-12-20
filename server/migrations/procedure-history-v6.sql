CREATE TABLE IF NOT EXISTS procedure_revisions (
 procedure_id text NOT NULL REFERENCES procedures(id) ON DELETE CASCADE,
 version integer NOT NULL CHECK(version > 0),
 steps jsonb NOT NULL CHECK(jsonb_typeof(steps)='array'),
 captured_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(procedure_id,version)
);
