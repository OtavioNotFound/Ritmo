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
