import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {PGlite} from '@electric-sql/pglite';
import {createApp} from '../server/app.js';
import {deploymentConfig} from '../server/deployment.js';
test('public beta isolates visitors, switches roles, blocks real accounts, and cleans expired workspaces',async()=>{
 const raw=new PGlite('memory://');await raw.exec('CREATE ROLE anon; CREATE ROLE authenticated;');
 await raw.exec(execFileSync(process.execPath,['scripts/public-beta-schema.mjs'],{encoding:'utf8'}));
 const db={query:(sql,args)=>raw.query(sql,args),tx:fn=>raw.transaction(fn)};
 const server=createApp(db,{demo:true,publicBeta:true}).listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 const base='http://127.0.0.1:'+server.address().port+'/api/v1';
 const call=async(path,method='GET',body,token)=>{const r=await fetch(base+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,data:r.status===204?null:await r.json()}};
 try{
  const h=await call('/health');assert.equal(h.data.publicBeta,true);assert.equal(h.data.signupEnabled,false);
  assert.equal((await call('/auth/company/register','POST',{email:'someone@example.com'})).status,403);
  assert.equal((await call('/auth/company/login','POST',{email:'camila@exemplo.com',password:'ritmo-demo'})).status,403);
  const a=(await call('/auth/beta/login','POST',{kind:'manager'})).data;assert(a.token);
  const b=(await call('/auth/beta/login','POST',{kind:'manager'})).data;assert.notEqual(a.profile.id,b.profile.id);
  const pa=(await call('/procedures','GET',undefined,a.token)).data;const pb=(await call('/procedures','GET',undefined,b.token)).data;assert.notEqual(pa[0].id,pb[0].id);
  assert.equal((await call('/procedures/'+pa[0].id+'/governance','GET',undefined,b.token)).status,404);
  const employee=(await call('/auth/beta/login','POST',{kind:'employee',workspaceToken:a.workspaceToken})).data;
  const tasks=(await call('/me/tasks','GET',undefined,employee.token)).data;assert(tasks.some(p=>p.id===pa[0].id));
  assert.equal((await call('/media','POST',{},a.token)).status,403);
  await db.query("UPDATE beta_workspaces SET expires_at=now()-interval '1 second' WHERE manager_id=$1",[a.profile.id]);
  const fresh=await call('/auth/beta/login','POST',{kind:'manager'});assert.equal(fresh.status,200);
  assert.equal((await call('/me','GET',undefined,a.token)).status,401);
  assert.equal((await call('/me','GET',undefined,b.token)).status,200);
 }finally{await new Promise(r=>server.close(r));await raw.close()}
});
test('public beta requires separate restricted database and approval',()=>{
 const env={RITMO_MODE:'public-beta',RITMO_BETA_RELEASE_APPROVED:'1',RITMO_BETA_DATABASE_URL:'postgresql://ritmo_beta_api:secret@example.com/db',VERCEL_ENV:'production'};
 assert.equal(deploymentConfig(env).publicBeta,true);
 assert.throws(()=>deploymentConfig({...env,RITMO_BETA_RELEASE_APPROVED:'0'}));assert.throws(()=>deploymentConfig({...env,DATABASE_URL:env.RITMO_BETA_DATABASE_URL}));assert.throws(()=>deploymentConfig({...env,RITMO_BETA_DATABASE_URL:'postgresql://postgres:secret@example.com/db'}));
});
