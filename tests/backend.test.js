import {test} from 'node:test';
import assert from 'node:assert/strict';
import {openDb} from '../server/db.js';
import {createApp} from '../server/app.js';
import {seedDemo} from '../server/seed.js';
import {passwordHash} from '../server/auth.js';

test('API PostgreSQL — dois perfis, isolamento, publicação, mídia, progresso e ajuda',async t=>{
 const db=await openDb({path:'memory://'});await seedDemo(db);
 await db.query("INSERT INTO companies(id,name) VALUES ('other','Outra empresa')");
 await db.query("INSERT INTO members(id,company_id,kind,name,email,password_hash) VALUES ('other-manager','other','manager','Outro','other@example.test',$1)",[passwordHash('another-test')]);
 const server=createApp(db,{demo:true}).listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 t.after(async()=>{await new Promise(r=>server.close(r));await db.close()});
 const root='http://127.0.0.1:'+server.address().port+'/api/v1';
 async function call(path,method='GET',body,token){
   const headers={};if(token)headers.Authorization='Bearer '+token;if(body!==undefined&&!(body instanceof FormData))headers['Content-Type']='application/json';
   const r=await fetch(root+path,{method,headers,body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body)});
   const data=r.headers.get('content-type')?.includes('json')?await r.json():await r.arrayBuffer();return {status:r.status,data};
 }
 const mgr=(await call('/auth/company/login','POST',{email:'camila@exemplo.com',password:'ritmo-demo'})).data.token;
 const employee=(await call('/auth/employee/login','POST',{code:'RITMO26'})).data.token;
 const other=(await call('/auth/company/login','POST',{email:'other@example.test',password:'another-test'})).data.token;
 assert.ok(mgr&&employee&&other);
 assert.equal((await call('/me')).status,401);assert.equal((await call('/procedures','GET',undefined,employee)).status,403);
 assert.equal((await call('/procedures','GET',undefined,other)).data.length,0);
 const e=await call('/employees','POST',{name:'Teste Colaborador',role:'Aprendiz',sector:'Operações'},mgr);assert.equal(e.status,201);assert.match(e.data.accessCode,/^[A-F0-9]{16}$/);
 const newEmployee=(await call('/auth/employee/login','POST',{code:e.data.accessCode})).data.token;assert.ok(newEmployee);
 const invalid=await call('/procedures','POST',{name:'Inválido',sector:'Operações',status:'Publicado',steps:[{title:''}]},mgr);assert.equal(invalid.status,400);
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2EQAAAAASUVORK5CYII=','base64');
 const file=new FormData();file.append('file',new Blob([png],{type:'image/png'}),'teste.png');
 const uploaded=await call('/media','POST',file,mgr);assert.equal(uploaded.status,201);const mediaId=uploaded.data.mediaId;
 assert.equal((await call('/media/'+mediaId,'GET',undefined,newEmployee)).status,404);
 assert.equal((await call('/media/'+mediaId,'GET',undefined,other)).status,404);
 const created=await call('/procedures','POST',{name:'Organização teste',sector:'Operações',status:'Publicado',steps:[{title:'Pegue a caixa',mediaId,altText:'Caixa vazia sobre a mesa'},{title:'Guarde a caixa'}]},mgr);
 assert.equal(created.status,201);assert.equal(created.data.steps[0].altText,'Caixa vazia sobre a mesa');const p=created.data;
 assert.equal((await call('/procedures/'+p.id,'PATCH',{name:'X',version:p.version},other)).status,404);
 assert.equal((await call('/me/tasks','GET',undefined,newEmployee)).data.length,0);
 assert.equal((await call('/procedures/'+p.id+'/assignments','PUT',{employeeIds:[e.data.id]},mgr)).status,200);
 const tasks=await call('/me/tasks','GET',undefined,newEmployee);assert.equal(tasks.data.length,1);assert.equal(tasks.data[0].id,p.id);
 assert.equal((await call('/media/'+mediaId,'GET',undefined,newEmployee)).status,200);
 assert.equal((await call('/media/'+mediaId,'GET',undefined,employee)).status,404);
 assert.equal((await call('/me/tasks/'+p.id+'/progress','PUT',{completedSteps:2,versionId:p.version},newEmployee)).status,400);
 assert.equal((await call('/me/tasks/'+p.id+'/progress','PUT',{completedSteps:1,versionId:p.version},newEmployee)).status,200);
 const help=await call('/help-requests','POST',{procedureId:p.id,stepIndex:0},newEmployee);assert.equal(help.status,201);
 assert.equal((await call('/help-requests','GET',undefined,employee)).data.length,0);
 assert.equal((await call('/help-requests/'+help.data.id+'/resolve','POST',{note:'Atendido'},other)).status,404);
 assert.equal((await call('/help-requests/'+help.data.id+'/resolve','POST',{note:'Atendido'},mgr)).data.resolved,true);
 assert.equal((await call('/help-requests','GET',undefined,newEmployee)).data[0].note,'Atendido');
 const renamed=await call('/procedures/'+p.id,'PATCH',{name:'Outro título',version:p.version},mgr);assert.equal(renamed.status,200);assert.equal(renamed.data.version,p.version);
 const revised=await call('/procedures/'+p.id,'PATCH',{version:p.version,steps:[{title:'Nova instrução'}]},mgr);assert.equal(revised.data.version,p.version+1);
 assert.equal((await call('/me/tasks/'+p.id+'/progress','PUT',{completedSteps:1,versionId:p.version},newEmployee)).status,409);
 assert.equal((await call('/me/tasks','GET',undefined,newEmployee)).data[0].completedSteps,0);
 assert.equal((await call('/subscription/checkout','POST',{planId:'equipe'},mgr)).status,501);
 assert.equal((await call('/auth/logout','POST',undefined,employee)).status,204);
 assert.equal((await call('/me','GET',undefined,employee)).status,401);
});

test('PostgreSQL local preserva dados após fechar e reabrir',async()=>{
 const {mkdtemp,rm}=await import('node:fs/promises');
 const {tmpdir}=await import('node:os');
 const {join}=await import('node:path');
 const dir=await mkdtemp(join(tmpdir(),'ritmo-db-'));
 try{
  const location=join(dir,'pg');
  const first=await openDb({path:location});
  await seedDemo(first);await first.query("UPDATE members SET preferences='{\"dark\":true,\"large\":false,\"calm\":true}'::jsonb WHERE id='e1'");await first.close();
  const reopened=await openDb({path:location});
  try{assert.equal((await reopened.query("SELECT preferences FROM members WHERE id='e1'")).rows[0].preferences.dark,true);assert.equal((await reopened.query('SELECT count(*)::int n FROM procedures')).rows[0].n,3)}finally{await reopened.close()}
 }finally{await rm(dir,{recursive:true,force:true})}
});
