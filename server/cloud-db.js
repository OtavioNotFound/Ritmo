import pg from 'pg';
import {X509Certificate} from 'node:crypto';

// Official CA distributed over HTTPS by Supabase for every hosted project/pooler.
const CA_URL='https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt';
async function supabaseCA(){
 const response=await fetch(CA_URL,{signal:AbortSignal.timeout(6000),redirect:'error'});
 if(!response.ok)throw Error('Não foi possível obter a CA oficial.');
 const pem=await response.text();
 if(pem.length>20000)throw Error('Certificado inválido.');
 const cert=new X509Certificate(pem);
 if(!cert.ca||!cert.verify(cert.publicKey)||new Date(cert.validTo)<new Date())throw Error('CA inválida.');
 return pem;
}
export async function cloudDb(url=process.env.DATABASE_URL){
 if(!url)throw Error('DATABASE_URL ausente.');
 const parsed=new URL(url);
 // pg-connection-string otherwise replaces the explicit TLS options.
 for(const key of ['sslmode','sslrootcert','sslcert','sslkey','ssl','uselibpqcompat'])parsed.searchParams.delete(key);
 const ca=await supabaseCA();
 const pool=new pg.Pool({connectionString:parsed.toString(),ssl:{ca,rejectUnauthorized:true},max:2,connectionTimeoutMillis:8000,idleTimeoutMillis:10000});
 pool.on('error',e=>console.error('Pool PostgreSQL:',e.code||'connection_error'));
 return {query:(sql,args)=>pool.query(sql,args),tx:async fn=>{
  const c=await pool.connect();
  try{await c.query('BEGIN');const value=await fn(c);await c.query('COMMIT');return value}
  catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
 },close:()=>pool.end()};
}
