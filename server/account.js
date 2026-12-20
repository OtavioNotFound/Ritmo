import {randomUUID} from 'node:crypto';
import {randomToken,hashToken,passwordHash} from './auth.js';
const one=async(db,sql,args)=>(await db.query(sql,args)).rows[0];
const fail=(status,message)=>Object.assign(new Error(message),{status});
const text=(v,max=160)=>{if(typeof v!=='string'||!v.trim()||v.trim().length>max)throw fail(400,'Preencha os dados solicitados.');return v.trim()};
const emailValue=v=>{const s=text(v,254).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))throw fail(400,'E-mail inválido.');return s};
const passwordValue=v=>{if(typeof v!=='string'||v.length<12||v.length>128)throw fail(400,'Use uma senha de 12 a 128 caracteres.');return v};
const general='Se os dados forem elegíveis, enviaremos um link de acesso ao e-mail informado.';
async function throttle(db,kind,key,limit,seconds){
 const h=hashToken(kind+':'+key);
 const r=await one(db,"INSERT INTO auth_throttle(key_hash,count,expires_at) VALUES($1,1,now()+($2::int*interval '1 second')) ON CONFLICT(key_hash) DO UPDATE SET count=CASE WHEN auth_throttle.expires_at<=now() THEN 1 ELSE auth_throttle.count+1 END,expires_at=CASE WHEN auth_throttle.expires_at<=now() THEN EXCLUDED.expires_at ELSE auth_throttle.expires_at END RETURNING count",[h,seconds]);
 if(r.count>limit)throw fail(429,'Muitas tentativas. Tente novamente mais tarde.');
}
export async function limitLogin(db,req,key){await throttle(db,'login-ip',req.ip||'unknown',50,300);await throttle(db,'login-account',key,12,300)}
function assertReady(mail){if(!mail)throw fail(503,'O envio de e-mail ainda não está configurado.')}
async function issue(db,{purpose,email,companyId=null,memberId=null,payload={},seconds}){
 const token=randomToken();
 await db.tx(async c=>{
  await c.query('DELETE FROM auth_action_tokens WHERE expires_at<=now()');
  await c.query('DELETE FROM auth_throttle WHERE expires_at<=now()');
  await c.query('INSERT INTO auth_action_tokens(token_hash,purpose,email,company_id,member_id,payload,expires_at) VALUES($1,$2,$3,$4,$5,$6::jsonb,now()+($7::int*interval \'1 second\'))',[hashToken(token),purpose,email,companyId,memberId,JSON.stringify(payload),seconds]);
 });
 return token;
}
export function mountAccounts(api,db,{mail,production,delayMs=4200}){
 if(!production)return;
 const request=purpose=>async(req,res)=>{
  assertReady(mail);const email=emailValue(req.body?.email);const start=Date.now();
  await throttle(db,purpose+'-ip',req.ip||'unknown',20,3600);
  await throttle(db,purpose+'-email',email,4,3600);
  const registrationData=purpose==='registration'?{company:text(req.body?.company),name:text(req.body?.name)}:null;
  const member=await one(db,"SELECT id,company_id,kind,email_verified_at,disabled_at FROM members WHERE email=$1",[email]);
  let action=null;
  if(purpose==='registration'&&!member)action={purpose,email,payload:registrationData,seconds:3600};
  if(purpose==='reset'&&member?.kind==='manager'&&member.email_verified_at&&!member.disabled_at)action={purpose,email,memberId:member.id,companyId:member.company_id,seconds:1800};
  if(action)try{const token=await issue(db,action);await mail({email,purpose,token})}catch{console.error('Falha no envio de mensagem de acesso.')}
  if(delayMs>0)await new Promise(r=>setTimeout(r,Math.max(0,delayMs-(Date.now()-start))));
  res.status(202).json({message:general});
 };
 api.post('/auth/register/start',request('registration'));
 api.post('/auth/reset/start',request('reset'));
 api.post('/auth/action/complete',async(req,res)=>{
  const b=req.body||{},purpose=b.purpose,token=b.token;
  if(!['registration','invite','reset'].includes(purpose)||typeof token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(token))throw fail(400,'Link inválido ou expirado.');
  await throttle(db,'action-ip',req.ip||'unknown',25,3600);await throttle(db,'action-token',token,6,3600);
  const newHash=passwordHash(passwordValue(b.password));
  const result=await db.tx(async c=>{
   const r=await one(c,'SELECT * FROM auth_action_tokens WHERE token_hash=$1 AND purpose=$2 AND expires_at>now() FOR UPDATE',[hashToken(token),purpose]);
   if(!r)throw fail(400,'Link inválido ou expirado.');
   if(purpose==='reset'){
    const m=await one(c,"SELECT id FROM members WHERE id=$1 AND company_id=$2 AND email=$3 AND kind='manager' AND email_verified_at IS NOT NULL AND disabled_at IS NULL FOR UPDATE",[r.member_id,r.company_id,r.email]);if(!m)throw fail(400,'Link inválido ou expirado.');
    await c.query('UPDATE members SET password_hash=$1 WHERE id=$2',[newHash,m.id]);
    await c.query('DELETE FROM sessions WHERE member_id=$1',[m.id]);
    await c.query("DELETE FROM auth_action_tokens WHERE member_id=$1 AND purpose='reset'",[m.id]);
   }else{
    if(await one(c,'SELECT id FROM members WHERE email=$1',[r.email]))throw fail(409,'Não foi possível usar este link. Solicite um novo acesso.');
    let companyId=r.company_id;
    if(purpose==='registration'){companyId=randomUUID();await c.query("INSERT INTO companies(id,name,plan) VALUES($1,$2,'pilot')",[companyId,r.payload.company])}
    if(!companyId)throw fail(400,'Link inválido ou expirado.');
    await one(c,'SELECT id FROM companies WHERE id=$1 FOR UPDATE',[companyId]);
    const level=purpose==='registration'?'owner':'operator';
    const count=await one(c,"SELECT count(*)::int AS n FROM members WHERE company_id=$1 AND kind='manager'",[companyId]);if(count.n>=5)throw fail(409,'Limite de gestores atingido.');
    await c.query("INSERT INTO members(id,company_id,kind,name,email,password_hash,role,sector,email_verified_at,access_level) VALUES($1,$2,'manager',$3,$4,$5,$6,'Administração',now(),$7)",[randomUUID(),companyId,r.payload.name,r.email,newHash,level==='owner'?'Gestor':'Operador',level]);
    await c.query('DELETE FROM auth_action_tokens WHERE email=$1 AND purpose=$2',[r.email,purpose]);
   }
   return {completed:true};
  });res.json(result);
 });
}
export function mountManagerInvites(api,db,{mail,production,owner}){
 api.post('/company/invite',owner,async(req,res)=>{
  if(!production)throw fail(403,'Convites por e-mail ficam disponíveis no ambiente isolado de produção.');
  assertReady(mail);const email=emailValue(req.body?.email),name=text(req.body?.name);
  await throttle(db,'invite-company',req.member.company_id,10,86400);
  if(await one(db,'SELECT id FROM members WHERE email=$1',[email]))throw fail(409,'Não foi possível convidar esse e-mail.');
  const token=await issue(db,{purpose:'invite',email,companyId:req.member.company_id,payload:{name},seconds:86400});
  try{await mail({email,purpose:'invite',token})}catch{throw fail(503,'Não foi possível enviar o convite. Tente novamente.')}
  res.status(202).json({message:'Convite enviado. O link expira em 24 horas.'});
 });
 api.patch('/company/managers/:id/revoke',owner,async(req,res)=>{
  if(!production)throw fail(403,'Revogação disponível somente no ambiente de produção.');
  await db.tx(async c=>{const m=await one(c,"UPDATE members SET disabled_at=now() WHERE id=$1 AND company_id=$2 AND kind='manager' AND access_level='operator' AND disabled_at IS NULL RETURNING id",[req.params.id,req.member.company_id]);if(!m)throw fail(404,'Operador ativo não encontrado.');await c.query('DELETE FROM sessions WHERE member_id=$1',[m.id]);await c.query("DELETE FROM auth_action_tokens WHERE member_id=$1 AND purpose='reset'",[m.id])});
  res.json({revoked:true});
 });
 api.get('/company/managers',owner,async(req,res)=>res.json((await db.query("SELECT id,name,email,access_level,disabled_at FROM members WHERE company_id=$1 AND kind='manager' ORDER BY created_at",[req.member.company_id])).rows));
}
