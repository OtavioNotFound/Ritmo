import {test} from 'node:test';
import assert from 'node:assert/strict';
import {openDb} from '../server/db.js';
import {seedDemo} from '../server/seed.js';
import {createApp} from '../server/app.js';
import {passwordHash} from '../server/auth.js';
import {generateAnswer} from '../server/ai.js';

test('equipes, atribuição coletiva, dúvidas anônimas e busca respeitam papéis e empresa',async t=>{
 const db=await openDb({path:'memory://'});await seedDemo(db);
 await db.query("INSERT INTO companies(id,name) VALUES ('other','Outra empresa')");
 await db.query("INSERT INTO members(id,company_id,kind,name,email,password_hash) VALUES ('other-manager','other','manager','Outro','other@example.test',$1)",[passwordHash('other-test')]);
 const server=createApp(db,{demo:true}).listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));t.after(async()=>{await new Promise(r=>server.close(r));await db.close()});
 const root='http://127.0.0.1:'+server.address().port+'/api/v1';
 async function call(path,method='GET',body,token){const headers={'Content-Type':'application/json'};if(token)headers.Authorization='Bearer '+token;const r=await fetch(root+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,data:await r.json()}}
 const manager=(await call('/auth/company/login','POST',{email:'camila@exemplo.com',password:'ritmo-demo'})).data.token;
 const alex=(await call('/auth/employee/login','POST',{code:'RITMO26'})).data.token;
 const marina=(await call('/auth/employee/login','POST',{code:'RITMO-E2'})).data.token;
 const other=(await call('/auth/company/login','POST',{email:'other@example.test',password:'other-test'})).data.token;
 assert.equal((await call('/teams','POST',{name:'Estoque'},alex)).status,403);
 const team=(await call('/teams','POST',{name:'Estoquistas'},manager)).data;
 assert.equal((await call('/teams/'+team.id+'/members','PUT',{employeeIds:['e2']},other)).status,404);
 assert.equal((await call('/teams/'+team.id+'/members','PUT',{employeeIds:['other-manager']},manager)).status,400);
 assert.equal((await call('/teams/'+team.id+'/members','PUT',{employeeIds:['e2']},manager)).status,200);
 assert.equal((await call('/teams','GET',undefined,alex)).data.length,0);
 assert.equal((await call('/teams','GET',undefined,marina)).data[0].memberCount,1);
 assert.deepEqual((await call('/teams','GET',undefined,marina)).data[0].members,[]);
 assert.equal((await call('/teams/'+team.id+'/assign','POST',{procedureId:'p2'},manager)).data.count,1);
 assert.ok((await call('/me/tasks','GET',undefined,marina)).data.some(x=>x.id==='p2'));
 const q=(await call('/questions','POST',{question:'Como devolver caixas?'},alex)).data;
 assert.equal(q.question,'Como devolver caixas?');assert.equal('employee_id' in q,false);
 assert.equal((await call('/questions','POST',{question:'COMO devolver caixas!'},marina)).status,409);
 assert.equal((await call('/questions','GET',undefined,other)).data.length,0);
 assert.equal((await call('/questions/'+q.id+'/answer','PUT',{answer:'Leve ao estoque.'},alex)).status,403);
 assert.equal((await call('/questions/'+q.id+'/answer','PUT',{answer:'Leve ao estoque.'},other)).status,404);
 assert.equal((await call('/questions/'+q.id+'/answer','PUT',{answer:'Leve ao estoque.'},manager)).status,200);
 const shared=(await call('/questions','GET',undefined,marina)).data[0];assert.equal(shared.answer,'Leve ao estoque.');assert.equal('employeeId' in shared,false);
 const assistant=(await call('/assistant','POST',{question:'Como devolver caixas?'},alex)).data;
 assert.equal(assistant.mode,'search');assert.ok(assistant.results.some(x=>x.id===q.id));
 const limited=(await call('/assistant','POST',{question:'Preparar o posto de trabalho'},marina)).data;
 assert.ok(!limited.results.some(x=>x.id==='p3'));
 assert.equal((await call('/assistant','POST',{question:'devolver caixas'},other)).data.results.length,0);
});
test('adaptador NVIDIA usa endpoint fixo, fonte limitada e retorna resposta',async()=>{
 const source=[{title:'Manual',content:'Use a prateleira A.'}];
 const answer=await generateAnswer('Onde guardar?',source,{env:{RITMO_AI_PROVIDER:'nvidia',RITMO_AI_MODEL:'test-model',RITMO_AI_API_KEY:'test-key'},fetchImpl:async(url,opts)=>{
  assert.equal(url,'https://integrate.api.nvidia.com/v1/chat/completions');
  assert.equal(opts.headers.Authorization,'Bearer test-key');
  assert.match(opts.body,/prateleira A/);
  return new Response(JSON.stringify({choices:[{message:{content:'Use a prateleira A.'}}]}));
 }});
 assert.equal(answer,'Use a prateleira A.');
 assert.equal(await generateAnswer('Onde?',source,{env:{},fetchImpl:()=>{throw Error('Não deve chamar')}}),null);
});
