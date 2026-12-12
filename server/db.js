import { readFile, mkdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';
import {dirname} from 'node:path';
export async function openDb({url=process.env.DATABASE_URL, path=process.env.RITMO_DB_PATH || './.ritmo-data/postgres', schemaPath}={}){
 const schema=await readFile(schemaPath||new URL('./schema.sql',import.meta.url),'utf8');
 if(url){
   const pool=new pg.Pool({connectionString:url});
   await pool.query(schema);
   return {query:(sql,args)=>pool.query(sql,args),tx:async fn=>{const c=await pool.connect();try{await c.query('BEGIN');const result=await fn(c);await c.query('COMMIT');return result}catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}},close:()=>pool.end()};
 }
 if(path!=='memory://')await mkdir(dirname(path),{recursive:true});
 const db=new PGlite(path);await db.exec(schema);
 return {query:(sql,args)=>db.query(sql,args),tx:fn=>db.transaction(fn),close:()=>db.close()};
}
