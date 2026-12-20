import {readFile} from 'node:fs/promises';
const schema=await readFile(new URL('../server/schema.sql',import.meta.url),'utf8');
const tables=[...schema.matchAll(/CREATE TABLE IF NOT EXISTS\s+([a-z_]+)/g)].map(x=>x[1]);
if(!tables.length||new Set(tables).size!==tables.length)throw Error('Revise a lista de tabelas.');
// Execute ONLY in a new, empty production project. Existing schema/role cause rollback.
let sql="BEGIN;\nCREATE SCHEMA ritmo;\nREVOKE ALL ON SCHEMA ritmo FROM PUBLIC, anon, authenticated;\nSET search_path TO ritmo, pg_catalog;\nCREATE ROLE ritmo_prod_api LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;\nALTER ROLE ritmo_prod_api SET search_path TO ritmo, pg_catalog;\nGRANT USAGE ON SCHEMA ritmo TO ritmo_prod_api;\n"+schema+"\n";
for(const t of tables)sql+="ALTER TABLE ritmo."+t+" ENABLE ROW LEVEL SECURITY;\nREVOKE ALL ON ritmo."+t+" FROM PUBLIC, anon, authenticated;\nGRANT SELECT, INSERT, UPDATE, DELETE ON ritmo."+t+" TO ritmo_prod_api;\nCREATE POLICY backend_only ON ritmo."+t+" FOR ALL TO ritmo_prod_api USING (true) WITH CHECK (true);\n";
sql+="CREATE TABLE deployment_environment(id integer PRIMARY KEY CHECK(id=1), environment text NOT NULL CHECK(environment='production'));\nINSERT INTO deployment_environment VALUES(1,'production');\nALTER TABLE deployment_environment ENABLE ROW LEVEL SECURITY;\nREVOKE ALL ON deployment_environment FROM PUBLIC, anon, authenticated;\nGRANT SELECT ON deployment_environment TO ritmo_prod_api;\nCREATE POLICY backend_read ON deployment_environment FOR SELECT TO ritmo_prod_api USING (true);\nCOMMIT;\n";
process.stdout.write(sql);
