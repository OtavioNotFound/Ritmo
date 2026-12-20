import {readFile} from 'node:fs/promises';
const schema=(await readFile(new URL('../server/schema.sql',import.meta.url),'utf8')).replace(/REFERENCES companies\(id\)(?! ON DELETE CASCADE)/g,'REFERENCES companies(id) ON DELETE CASCADE').replaceAll('REFERENCES members(id),','REFERENCES members(id) ON DELETE CASCADE,').replaceAll('REFERENCES procedures(id),','REFERENCES procedures(id) ON DELETE CASCADE,').replaceAll('REFERENCES teams(id),','REFERENCES teams(id) ON DELETE CASCADE,');
// Cleanup help requests before procedures and reviews before members through cascading FK.
const additional=`
CREATE TABLE beta_workspaces(company_id text PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,token_hash text UNIQUE NOT NULL,manager_id text NOT NULL,employee_id text NOT NULL,expires_at timestamptz NOT NULL,logins int NOT NULL DEFAULT 0,writes int NOT NULL DEFAULT 0);
CREATE TABLE beta_limits(id integer PRIMARY KEY CHECK(id=1),day date NOT NULL DEFAULT CURRENT_DATE,created int NOT NULL DEFAULT 0);
INSERT INTO beta_limits(id) VALUES(1);
CREATE TABLE deployment_environment(id integer PRIMARY KEY CHECK(id=1),environment text NOT NULL CHECK(environment='public-beta'));
INSERT INTO deployment_environment VALUES(1,'public-beta');
`;
const tables=[...schema.matchAll(/CREATE TABLE IF NOT EXISTS\s+([a-z_]+)/g)].map(x=>x[1]).concat(['beta_workspaces','beta_limits','deployment_environment']);
let sql="CREATE SCHEMA ritmo_beta;\nREVOKE ALL ON SCHEMA ritmo_beta FROM PUBLIC, anon, authenticated;\nSET search_path TO ritmo_beta, pg_catalog;\nCREATE ROLE ritmo_beta_api LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;\nALTER ROLE ritmo_beta_api SET search_path TO ritmo_beta, pg_catalog;\nGRANT USAGE ON SCHEMA ritmo_beta TO ritmo_beta_api;\n"+schema+additional;
for(const t of tables){sql+="ALTER TABLE ritmo_beta."+t+" ENABLE ROW LEVEL SECURITY;\nREVOKE ALL ON ritmo_beta."+t+" FROM PUBLIC, anon, authenticated;\nGRANT "+(t==='deployment_environment'?'SELECT':'SELECT, INSERT, UPDATE, DELETE')+" ON ritmo_beta."+t+" TO ritmo_beta_api;\nCREATE POLICY beta_backend ON ritmo_beta."+t+(t==='deployment_environment'?" FOR SELECT TO ritmo_beta_api USING (true);\n":" FOR ALL TO ritmo_beta_api USING (true) WITH CHECK (true);\n")}
process.stdout.write(sql);
