import {test} from 'node:test';
import assert from 'node:assert/strict';
import {openDb} from '../server/db.js';
import {createApp} from '../server/app.js';
import {hashToken,passwordHash} from '../server/auth.js';
import {BILLING,seatQuote} from '../shared/billing.js';
import {createMailer,mailConfig} from '../server/mailer.js';
import {deploymentConfig} from '../server/deployment.js';

test('cotação usa centavos, inclui todos os perfis e rejeita quantidades inválidas',()=>{
 assert.equal(seatQuote(25,3).totalCents,25*BILLING.unitPriceCents);
 for(const n of [0,2,3.5,'25',501,NaN])assert.throws(()=>seatQuote(n,3),RangeError);
 assert.equal(seatQuote(3,3).paymentEnabled,false);
});

test('assentos em produção: proprietário, colaborador e operador; cotação sem acesso, revogação e concorrência',async t=>{
 const db=await openDb({path:'memory://'});const mail=[];
 await db.query("INSERT INTO companies(id,name,seat_limit) VALUES ('a','A',3),('b','B',2)");
 for(const [id,company,email] of [['owner','a','a@example.test'],['other','b','b@example.test']]){
  await db.query("INSERT INTO members(id,company_id,kind,name,email,password_hash,email_verified_at,access_level) VALUES($1,$2,'manager','Owner',$3,$4,now(),'owner')",[id,company,email,passwordHash('test-password-123')]);
  await db.query("INSERT INTO sessions VALUES($1,$2,now()+interval '1 hour')",[hashToken(id),id]);
 }
 const server=createApp(db,{production:true,mail:async msg=>mail.push(msg),authDelayMs:0}).listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));t.after(async()=>{await new Promise(r=>server.close(r));await db.close()});
 const root='http://127.0.0.1:'+server.address().port+'/api/v1';
 async function call(path,method='GET',body,token='owner'){const r=await fetch(root+path,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,data:await r.json()}}
 const create=()=>call('/employees','POST',{name:'Colaborador',role:'Operador',sector:'Operações'});
 const e=await create();assert.equal(e.status,201);
 assert.equal((await call('/company/invite','POST',{name:'Gestor',email:'op@example.test'})).status,202);
 assert.equal((await call('/auth/action/complete','POST',{purpose:'invite',token:mail.at(-1).token,password:'secure-pass-123'})).status,200);
 const sub=(await call('/subscription')).data;assert.equal(sub.occupied,3);assert.equal(sub.usage.managers,2);assert.equal(sub.usage.employees,1);assert.equal(sub.seatLimit,3);
 assert.equal((await create()).status,409);
 assert.equal((await call('/subscription/quote','POST',{seats:2})).status,400);
 const q=await call('/subscription/quote','POST',{seats:25,totalCents:1,companyId:'b'});assert.equal(q.status,200);assert.equal(q.data.totalCents,25*BILLING.unitPriceCents);assert.equal(q.data.occupied,3);
 assert.equal((await call('/subscription')).data.seatLimit,3);
 assert.equal((await call('/subscription/checkout','POST',{seats:25})).status,501);
 assert.equal((await call('/subscription','GET',undefined,'other')).data.occupied,1);
 const employee=(await call('/auth/employee/login','POST',{code:e.data.accessCode})).data.token;
 assert.equal((await call('/subscription/quote','POST',{seats:25},employee)).status,403);
 assert.equal((await call('/employees/'+e.data.id+'/revoke','PATCH',undefined,'other')).status,404);
 assert.equal((await call('/employees/'+e.data.id+'/revoke','PATCH')).status,200);
 assert.equal((await call('/me','GET',undefined,employee)).status,401);
 assert.equal((await call('/auth/employee/login','POST',{code:e.data.accessCode})).status,401);
 assert.equal((await call('/employees/'+e.data.id+'/access-code','POST')).status,404);
 assert.equal((await call('/subscription')).data.occupied,2);
 const results=await Promise.all([create(),create()]);assert.deepEqual(results.map(x=>x.status).sort(),[201,409]);
 assert.equal((await call('/subscription')).data.occupied,3);
 assert.equal((await db.query('SELECT count(*)::int n FROM members WHERE id=$1',[e.data.id])).rows[0].n,1);
});

test('SMTP exige TLS, valida configuração e gera e-mail sem usar destino fornecido pelo navegador',async()=>{
 const env={RITMO_MAIL_PROVIDER:'smtp',RITMO_MAIL_FROM:'Ritmo <acesso@example.test>',RITMO_PUBLIC_ORIGIN:'https://ritmo.example.test',RITMO_SMTP_HOST:'smtp.example.test',RITMO_SMTP_PORT:'587',RITMO_SMTP_USER:'user',RITMO_SMTP_PASS:'test-only'};
 const cfg=mailConfig(env);assert.equal(cfg.smtp.secure,false);assert.equal(cfg.smtp.requireTLS,true);assert.equal(cfg.smtp.tls.rejectUnauthorized,true);
 assert.equal(mailConfig({...env,RITMO_SMTP_PORT:'465'}).smtp.secure,true);
 assert.throws(()=>mailConfig({...env,RITMO_SMTP_PORT:'25'}));assert.equal(mailConfig({...env,RITMO_SMTP_PASS:''}),null);
 let sent;const send=createMailer(env,()=>{throw Error('Wrong provider')},opts=>({sendMail:async msg=>{assert.equal(opts.requireTLS,true);sent=msg;return {accepted:msg.to}}}));
 await send({email:'person@example.test',purpose:'invite',token:'fake-token',origin:'https://evil.test'});assert.deepEqual(sent.to,['person@example.test']);assert.match(sent.text,/https:\/\/ritmo.example.test\/#auth=invite&token=fake-token/);assert.doesNotMatch(sent.text,/evil/);
 assert.equal(deploymentConfig({...env,RITMO_MODE:'production',RITMO_PUBLIC_RELEASE_APPROVED:'1',RITMO_PRODUCTION_DATABASE_URL:'postgresql://ritmo_prod_api@prod.example.test/db'}).production,true);
});
