import {betaLogin,limitBetaWrite} from './public-beta.js';
import {mountAccounts,mountManagerInvites,limitLogin} from './account.js';
import {mountImprovements} from './improvements.js';
import {mountPillars} from './pillars.js';
import {mountWorkspace} from './workspace.js';
import express from 'express';
import {rateLimit} from 'express-rate-limit';
import multer from 'multer';
import {fileTypeFromBuffer} from 'file-type';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {hashToken,verifyPassword,randomToken,accessCode,passwordHash} from './auth.js';
const err=(status,message)=>Object.assign(new Error(message),{status});
const required=(value,label,max=160)=>{if(typeof value!=='string'||!value.trim()||value.trim().length>max)throw err(400,label+' inválido.');return value.trim()};
const initials=name=>name.split(/\s+/).slice(0,2).map(n=>n[0].toUpperCase()).join('');
const memberView=m=>({id:m.id,name:m.name,role:m.role,sector:m.sector,initials:initials(m.name),accessLevel:m.kind==='manager'?(m.access_level||'owner'):null});
const one=async(db,sql,args)=> (await db.query(sql,args)).rows[0];
const list=async(db,sql,args)=> (await db.query(sql,args)).rows;
const statusValue=v=>{if(!['Publicado','Rascunho','published','draft'].includes(v))throw err(400,'Status inválido.');return ['Publicado','published'].includes(v)?'Publicado':'Rascunho'};
async function viewProcedure(db,p){
 return {id:p.id,name:p.name,sector:p.sector,status:p.status,icon:p.icon,version:p.version,requiresReview:p.requires_review,requiresAck:p.requires_ack,steps:p.steps,assigned:(await list(db,'SELECT employee_id FROM assignments WHERE procedure_id=$1 ORDER BY employee_id',[p.id])).map(r=>r.employee_id)};
}
async function captureRevision(db,p){
 await db.query('INSERT INTO procedure_revisions(procedure_id,version,steps) VALUES($1,$2,$3::jsonb) ON CONFLICT DO NOTHING',[p.id,p.version,JSON.stringify(p.steps)]);
}
async function scopedProcedure(db,member,id,{employee=false,lock=false}={}){
 const p=await one(db,'SELECT p.* FROM procedures p WHERE p.id=$1 AND p.company_id=$2 '+(employee?"AND p.status='Publicado' AND EXISTS(SELECT 1 FROM assignments a WHERE a.procedure_id=p.id AND a.employee_id=$3) ":'')+(lock?'FOR UPDATE':''),employee?[id,member.company_id,member.id]:[id,member.company_id]);
 if(!p)throw err(404,'Procedimento não encontrado.');return p;
}
async function cleanSteps(db,company,steps,status){
 if(!Array.isArray(steps)||!steps.length||steps.length>50)throw err(400,'Use entre 1 e 50 etapas.');
 const output=[];
 for(const s of steps){
  if(!s||typeof s!=='object')throw err(400,'Etapa inválida.');
  const title=status==='Publicado'?required(s.title,'Instrução',300):String(s.title||'').slice(0,300).trim();
  const detail=String(s.detail||'').slice(0,2000);
  const step={title,detail,media:''};
  if(s.checklist!==undefined){if(!Array.isArray(s.checklist)||s.checklist.length>12||s.checklist.some(x=>typeof x!=='string'||!x.trim()||x.trim().length>180))throw err(400,'Checklist inválido. Use até 12 itens de 180 caracteres.');if(s.checklist.length)step.checklist=s.checklist.map(x=>x.trim())}
  if(s.plain!==undefined){if(typeof s.plain!=='string'||s.plain.trim().length>1200)throw err(400,'Explicação complementar inválida.');if(s.plain.trim())step.plain=s.plain.trim()}
  if(s.mediaId){const m=await one(db,'SELECT id,name,content_type FROM media WHERE id=$1 AND company_id=$2',[s.mediaId,company]);if(!m)throw err(400,'Mídia não encontrada.');Object.assign(step,{mediaId:m.id,media:m.name,mediaType:m.content_type});
   const optionalText=(value,label,max)=>{if(value===undefined)return '';if(typeof value!=='string'||value.trim().length>max)throw err(400,label+' inválida.');return value.trim()};
   if(m.content_type.startsWith('image/')){const alt=optionalText(s.altText,'Descrição da imagem',600);if(alt)step.altText=alt}
   if(m.content_type.startsWith('audio/')){const transcript=optionalText(s.transcript,'Transcrição',3000);if(transcript)step.transcript=transcript}}
  output.push(step);
 }
 return output;
}
export function createApp(db,{origin=process.env.RITMO_ORIGIN||'http://localhost:5173',demo=false,serveWeb=false,serverless=false,fileLimitMB=8,production=false,publicBeta=false,mail=null,authDelayMs=4200}={}){
 if(production&&demo)throw Error('Produção não permite modo piloto.');
 const app=express();app.disable('x-powered-by');if(serverless)app.set('trust proxy',1);
 app.use((req,res,next)=>{if(req.headers.origin===origin){res.header('Access-Control-Allow-Origin',origin);res.header('Vary','Origin');res.header('Access-Control-Allow-Headers','Content-Type, Authorization');res.header('Access-Control-Allow-Methods','GET, POST, PATCH, PUT, OPTIONS')}if(req.method==='OPTIONS')return res.sendStatus(204);res.header('Cache-Control','no-store');res.header('X-Content-Type-Options','nosniff');res.header('Referrer-Policy','no-referrer');res.header('X-Frame-Options','DENY');next()});
 app.use(express.json({limit:publicBeta?'12kb':'400kb'}));
 const api=express.Router();app.use('/api/v1',(req,res,next)=>{res.set('X-Robots-Tag','noindex, nofollow');next()},api);
 api.get('/health',async(req,res)=>{await db.query(serverless ? 'SELECT id FROM companies LIMIT 1' : 'SELECT 1');res.json({ok:true,demo,fileLimitMB,environment:publicBeta?'public-beta':production?'production':'pilot',publicBeta,signupEnabled:!publicBeta&&(demo||(production&&!!mail)),verifiedSignup:production&&!!mail})});
 const limiter=rateLimit({windowMs:60_000,limit:15,standardHeaders:true,legacyHeaders:false,message:{message:'Muitas tentativas. Aguarde um minuto.'}});
 if(publicBeta){api.post('/auth/beta/login',limiter,async(req,res)=>res.json(await betaLogin(db,req.body)));api.use('/auth/company',(req,res)=>res.status(403).json({message:'Use apenas os perfis fictícios do beta.'}));api.use('/auth/employee',(req,res)=>res.status(403).json({message:'Use apenas os perfis fictícios do beta.'}));}
 async function login(res,m){const token=randomToken();await db.query("INSERT INTO sessions(token_hash,member_id,expires_at) VALUES($1,$2,now()+interval '12 hours')",[hashToken(token),m.id]);res.json({token,kind:m.kind,profile:memberView(m),preferences:m.preferences})}
 mountAccounts(api,db,{mail,production,delayMs:authDelayMs});
 const dummyPassword=production?passwordHash(randomToken()):null;
 api.post('/auth/company/login',limiter,async(req,res)=>{const email=required(req.body?.email,'E-mail',254).toLowerCase();if(production)await limitLogin(db,req,email);const m=await one(db,"SELECT * FROM members WHERE email=$1 AND kind='manager'",[email]);const valid=verifyPassword(req.body.password,m?.password_hash||dummyPassword);if(!m||!valid||(production&&(!m.email_verified_at||m.disabled_at)))throw err(401,'Credenciais inválidas ou e-mail não verificado.');await login(res,m)});
 api.post('/auth/company/register',limiter,async(req,res)=>{
  if(!demo)throw err(403,'Cadastro independente indisponível neste ambiente.');
  const b=req.body||{},company=required(b.company,'Empresa'),name=required(b.name,'Nome'),email=required(b.email,'E-mail',254).toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||typeof b.password!=='string'||b.password.length<12||b.password.length>128)throw err(400,'Informe um e-mail válido e senha com 12 a 128 caracteres.');
  const id=randomUUID(),hash=passwordHash(b.password);
  await db.tx(async c=>{if(await one(c,'SELECT id FROM members WHERE email=$1',[email]))throw err(409,'Não foi possível criar a conta com esse e-mail.');
   await c.query("INSERT INTO companies(id,name,plan) VALUES($1,$2,'pilot')",[id,company]);
   await c.query("INSERT INTO members(id,company_id,kind,name,email,password_hash,role,sector) VALUES($1,$2,'manager',$3,$4,$5,'Gestor','Administração')",[randomUUID(),id,name,email,hash]);
  });res.status(201).json({created:true});
 });
 api.post('/auth/employee/login',limiter,async(req,res)=>{const code=required(req.body?.code,'Código',64).toUpperCase();if(production)await limitLogin(db,req,code);const m=await one(db,"SELECT * FROM members WHERE code_hash=$1 AND kind='employee'",[hashToken(code)]);if(!m)throw err(401,'Código inválido.');await login(res,m)});
 api.use(async(req,res,next)=>{const token=req.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1];if(!token)throw err(401,'Entre para continuar.');req.tokenHash=hashToken(token);req.member=await one(db,'SELECT m.* FROM sessions s JOIN members m ON m.id=s.member_id WHERE s.token_hash=$1 AND s.expires_at>now()',[req.tokenHash]);if(!req.member||(production&&req.member.kind==='manager'&&(!req.member.email_verified_at||req.member.disabled_at)))throw err(401,'Sessão expirada. Entre novamente.');next()});
 api.use(async(req,res,next)=>{if(publicBeta&&req.method!=='GET'&&req.path!=='/auth/logout')await limitBetaWrite(db,req.member.company_id);next()});
 const manager=(req,res,next)=>{if(req.member.kind!=='manager')throw err(403,'Acesso reservado à empresa.');next()};
 const owner=(req,res,next)=>{if(req.member.kind!=='manager'||req.member.access_level==='operator')throw err(403,'Acesso reservado ao administrador da empresa.');next()};
 mountManagerInvites(api,db,{mail,production,owner});
 const employee=(req,res,next)=>{if(req.member.kind!=='employee')throw err(403,'Acesso reservado ao colaborador.');next()};
 api.post('/auth/logout',async(req,res)=>{await db.query('DELETE FROM sessions WHERE token_hash=$1',[req.tokenHash]);res.sendStatus(204)});
 api.get('/me',async(req,res)=>res.json({kind:req.member.kind,profile:memberView(req.member),preferences:req.member.preferences,company:await one(db,'SELECT id,name,plan FROM companies WHERE id=$1',[req.member.company_id])}));
 api.patch('/me/preferences',async(req,res)=>{const p={};for(const k of ['dark','large','calm','contrast','spacing','plain'])if(typeof req.body?.[k]==='boolean')p[k]=req.body[k];const updated=await one(db,'UPDATE members SET preferences=preferences||$1::jsonb WHERE id=$2 RETURNING preferences',[JSON.stringify(p),req.member.id]);res.json(updated.preferences)});
 api.get('/employees',manager,async(req,res)=>res.json((await list(db,"SELECT * FROM members WHERE company_id=$1 AND kind='employee' ORDER BY created_at,id",[req.member.company_id])).map(memberView)));
 api.post('/employees',owner,async(req,res)=>{const b=req.body||{},id=randomUUID(),code=accessCode();const m=await db.tx(async c=>{const co=await one(c,'SELECT plan FROM companies WHERE id=$1 FOR UPDATE',[req.member.company_id]);const limit={pilot:10,essencial:10,equipe:30}[co.plan]||10;const count=await one(c,"SELECT count(*)::int AS n FROM members WHERE company_id=$1 AND kind='employee'",[req.member.company_id]);if(count.n>=limit)throw err(409,'Limite de colaboradores atingido.');return one(c,"INSERT INTO members(id,company_id,kind,name,role,sector,code_hash) VALUES($1,$2,'employee',$3,$4,$5,$6) RETURNING *",[id,req.member.company_id,required(b.name,'Nome'),required(b.role,'Função'),required(b.sector,'Setor'),hashToken(code)])});res.status(201).json({...memberView(m),accessCode:code})});
 api.post('/employees/:id/access-code',owner,async(req,res)=>{const code=accessCode();const m=await db.tx(async c=>{const row=await one(c,"UPDATE members SET code_hash=$1 WHERE id=$2 AND company_id=$3 AND kind='employee' RETURNING id",[hashToken(code),req.params.id,req.member.company_id]);if(!row)throw err(404,'Colaborador não encontrado.');await c.query('DELETE FROM sessions WHERE member_id=$1',[row.id]);return row});res.json({id:m.id,accessCode:code})});
 api.get('/procedures',manager,async(req,res)=>res.json(await Promise.all((await list(db,'SELECT * FROM procedures WHERE company_id=$1 ORDER BY created_at DESC,id',[req.member.company_id])).map(p=>viewProcedure(db,p)))));
 api.post('/procedures',manager,async(req,res)=>{const b=req.body||{},status=statusValue(b.status||'Rascunho');const steps=await cleanSteps(db,req.member.company_id,b.steps,status);const requiresReview=b.requiresReview===true,requiresAck=b.requiresAck===true;if(requiresReview&&status==='Publicado')throw err(409,'Salve o rascunho e registre a revisão antes de publicar.');const p=await db.tx(async c=>{const created=await one(c,'INSERT INTO procedures(id,company_id,name,sector,status,icon,steps,requires_review,requires_ack) VALUES($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9) RETURNING *',[randomUUID(),req.member.company_id,required(b.name,'Nome'),required(b.sector,'Setor'),status,['box','clip','layers'].includes(b.icon)?b.icon:'clip',JSON.stringify(steps),requiresReview,requiresAck]);await captureRevision(c,created);return viewProcedure(c,created)});res.status(201).json(p)});
 api.patch('/procedures/:id',manager,async(req,res)=>{const p=await db.tx(async c=>{const old=await scopedProcedure(c,req.member,req.params.id,{lock:true});const b=req.body||{};if(b.version!==old.version)throw err(409,'O procedimento mudou. Reabra o editor.');const status=statusValue(b.status??old.status);const steps=await cleanSteps(c,req.member.company_id,b.steps??old.steps,status);const signature=ss=>JSON.stringify(ss.map(s=>[s.title,s.detail,s.mediaId||null,s.plain||null,s.altText||null,s.transcript||null,s.checklist||[]]));const requiresReview=typeof b.requiresReview==='boolean'?b.requiresReview:old.requires_review,requiresAck=typeof b.requiresAck==='boolean'?b.requiresAck:old.requires_ack;const changed=signature(old.steps)!==signature(steps)||requiresAck!==old.requires_ack||requiresReview!==old.requires_review;if(requiresReview&&status==='Publicado'&&(changed||!await one(c,'SELECT procedure_id FROM procedure_reviews WHERE procedure_id=$1 AND version=$2 AND due_on>=CURRENT_DATE',[old.id,old.version])))throw err(409,'Salve o rascunho e registre uma revisão válida antes de publicar.');await captureRevision(c,old);const updated=await one(c,'UPDATE procedures SET name=$1,sector=$2,status=$3,steps=$4::jsonb,version=version+$5,requires_review=$7,requires_ack=$8 WHERE id=$6 RETURNING *',[required(b.name??old.name,'Nome'),required(b.sector??old.sector,'Setor'),status,JSON.stringify(steps),changed?1:0,old.id,requiresReview,requiresAck]);if(changed){await captureRevision(c,updated);await c.query('DELETE FROM progress WHERE procedure_id=$1',[old.id])}return viewProcedure(c,updated)});res.json(p)});
 api.get('/procedures/:id/revisions',manager,async(req,res)=>{
  const p=await scopedProcedure(db,req.member,req.params.id);
  const revisions=await list(db,'SELECT version,steps,captured_at FROM procedure_revisions WHERE procedure_id=$1 ORDER BY version DESC LIMIT 30',[p.id]);
  // A pre-feature procedure may not have a stored snapshot yet in local/demo DB.
  const available=revisions.some(r=>r.version===p.version)?revisions:[{version:p.version,steps:p.steps,captured_at:null},...revisions].slice(0,30);
  res.json(available.map(r=>({version:r.version,capturedAt:r.captured_at,steps:r.steps.map(s=>({title:s.title,detail:s.detail,plain:s.plain||'',altText:s.altText||'',transcript:s.transcript||'',checklist:s.checklist||[],media:s.media||''}))})));
 });
 api.get('/operations/review-queue',manager,async(req,res)=>{
  const items=await list(db,"SELECT p.id,p.name,p.version,p.status,p.requires_review,r.due_on,CASE WHEN r.due_on<CURRENT_DATE THEN 'overdue' WHEN r.due_on<=CURRENT_DATE+14 THEN 'soon' WHEN r.due_on IS NULL THEN 'pending' ELSE 'current' END AS review_status FROM procedures p LEFT JOIN procedure_reviews r ON r.procedure_id=p.id AND r.version=p.version WHERE p.company_id=$1 AND (p.requires_review OR r.due_on IS NOT NULL) ORDER BY r.due_on NULLS FIRST,p.name",[req.member.company_id]);
  res.json(items);
 });
 api.get('/procedures/:id/governance',manager,async(req,res)=>{
  const p=await scopedProcedure(db,req.member,req.params.id);
  const review=await one(db,'SELECT r.reviewed_at,r.due_on,m.name AS reviewer,(r.due_on<CURRENT_DATE) AS overdue FROM procedure_reviews r JOIN members m ON m.id=r.reviewer_id WHERE r.procedure_id=$1 AND r.version=$2',[p.id,p.version]);
  const receipts=await list(db,'SELECT m.name,a.acknowledged_at FROM procedure_acknowledgements a JOIN members m ON m.id=a.employee_id WHERE a.procedure_id=$1 AND a.version=$2 AND m.company_id=$3 ORDER BY a.acknowledged_at',[p.id,p.version,req.member.company_id]);
  res.json({version:p.version,review:review||null,receipts});
 });
 api.post('/procedures/:id/review',manager,async(req,res)=>{
  const days=req.body?.days;if(!Number.isInteger(days)||days<7||days>365)throw err(400,'Escolha prazo de 7 a 365 dias.');
  await db.tx(async c=>{const p=await scopedProcedure(c,req.member,req.params.id,{lock:true});if(req.body.version!==p.version)throw err(409,'A versão mudou. Atualize os dados.');
   if(p.steps.some(s=>!s.title?.trim()))throw err(400,'Preencha todas as instruções antes de revisar.');
   await c.query("INSERT INTO procedure_reviews(procedure_id,version,reviewer_id,due_on) VALUES($1,$2,$3,CURRENT_DATE+$4::int) ON CONFLICT(procedure_id,version) DO UPDATE SET reviewer_id=EXCLUDED.reviewer_id,reviewed_at=now(),due_on=EXCLUDED.due_on",[p.id,p.version,req.member.id,days]);
  });res.json({reviewed:true});
 });
 api.put('/procedures/:id/assignments',manager,async(req,res)=>{const ids=req.body?.employeeIds;if(!Array.isArray(ids)||ids.length>100||ids.some(i=>typeof i!=='string'))throw err(400,'Selecione colaboradores válidos.');const result=await db.tx(async c=>{const p=await scopedProcedure(c,req.member,req.params.id,{lock:true});for(const id of new Set(ids)){if(!await one(c,"SELECT id FROM members WHERE id=$1 AND company_id=$2 AND kind='employee'",[id,req.member.company_id]))throw err(400,'Colaborador inválido.')}await c.query('DELETE FROM assignments WHERE procedure_id=$1',[p.id]);for(const id of new Set(ids))await c.query('INSERT INTO assignments VALUES($1,$2)',[p.id,id]);return viewProcedure(c,p)});res.json(result)});
 api.get('/me/tasks',employee,async(req,res)=>{const rows=await list(db,"SELECT p.*, COALESCE(g.completed_steps,0) AS completed_steps FROM assignments a JOIN procedures p ON p.id=a.procedure_id LEFT JOIN progress g ON g.procedure_id=p.id AND g.employee_id=a.employee_id AND g.version=p.version WHERE a.employee_id=$1 AND p.company_id=$2 AND p.status='Publicado' ORDER BY p.created_at,p.id",[req.member.id,req.member.company_id]);res.json(rows.map(p=>({id:p.id,name:p.name,sector:p.sector,status:p.status,icon:p.icon,steps:p.steps,version:p.version,requiresAck:p.requires_ack,assigned:[req.member.id],completedSteps:p.completed_steps})))});
 api.put('/me/tasks/:id/progress',employee,async(req,res)=>{const result=await db.tx(async c=>{const p=await scopedProcedure(c,req.member,req.params.id,{employee:true,lock:true});const n=req.body?.completedSteps;if(!Number.isInteger(n)||n<0||n>p.steps.length)throw err(400,'Progresso inválido.');if(req.body?.versionId!==p.version)throw err(409,'A tarefa foi atualizada. Abra novamente.');const previous=await one(c,'SELECT completed_steps FROM progress WHERE procedure_id=$1 AND employee_id=$2',[p.id,req.member.id]);if(n>(previous?.completed_steps||0)+1)throw err(400,'Conclua uma etapa de cada vez.');
  if(n>(previous?.completed_steps||0)){const checks=p.steps[n-1].checklist||[];const indexes=req.body?.checkedItems||[];if(!Array.isArray(indexes)||checks.some((_,i)=>!indexes.includes(i)))throw err(400,'Confirme todos os itens do checklist.');
   if(n===p.steps.length&&p.requires_ack){if(req.body?.acknowledged!==true)throw err(400,'Confirme a ciência das instruções.');await c.query('INSERT INTO procedure_acknowledgements(procedure_id,version,employee_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',[p.id,p.version,req.member.id]);}}
  return one(c,'INSERT INTO progress VALUES($1,$2,$3,$4) ON CONFLICT(procedure_id,employee_id) DO UPDATE SET completed_steps=GREATEST(progress.completed_steps,EXCLUDED.completed_steps),version=EXCLUDED.version RETURNING completed_steps',[p.id,req.member.id,p.version,n])});res.json({completedSteps:result.completed_steps})});
 const requestView=r=>({id:r.id,employeeId:r.employee_id,person:r.name,initials:initials(r.name),procedure:r.procedure_name,step:r.step_label,time:new Date(r.created_at).toLocaleString('pt-BR',{timeZone:'America/Fortaleza'}),resolved:r.resolved,note:r.note});
 api.get('/help-requests',async(req,res)=>res.json((await list(db,'SELECT h.*,m.name FROM help_requests h JOIN members m ON m.id=h.employee_id WHERE h.company_id=$1 '+(req.member.kind==='employee'?'AND h.employee_id=$2 ':'')+'ORDER BY h.created_at DESC',req.member.kind==='employee'?[req.member.company_id,req.member.id]:[req.member.company_id])).map(requestView)));
 api.post('/help-requests',employee,async(req,res)=>{let p=null,step='Pedido de apoio geral';if(req.body?.procedureId){p=await scopedProcedure(db,req.member,req.body.procedureId,{employee:true});const n=req.body.stepIndex;if(!Number.isInteger(n)||n<0||n>=p.steps.length)throw err(400,'Etapa inválida.');step='Etapa '+(n+1)+' · '+p.steps[n].title}const row=await one(db,'INSERT INTO help_requests(id,company_id,employee_id,procedure_id,procedure_name,step_label) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',[randomUUID(),req.member.company_id,req.member.id,p?.id||null,p?.name||'Ajuda no turno',step]);res.status(201).json(requestView({...row,name:req.member.name}))});
 api.post('/help-requests/:id/resolve',manager,async(req,res)=>{const r=await one(db,'UPDATE help_requests SET resolved=true,note=$1 WHERE id=$2 AND company_id=$3 RETURNING *',[String(req.body?.note||'').slice(0,1000),req.params.id,req.member.company_id]);if(!r)throw err(404,'Solicitação não encontrada.');res.json(requestView({...r,name:(await one(db,'SELECT name FROM members WHERE id=$1',[r.employee_id])).name}))});
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:fileLimitMB*1024*1024,files:1}});
 api.post('/media',manager,(req,res,next)=>{if(publicBeta)return res.status(403).json({message:'Anexos reais estão desativados no beta.'});next()},upload.single('file'),async(req,res)=>{if(!req.file)throw err(400,'Selecione um arquivo.');const type=await fileTypeFromBuffer(req.file.buffer);if(!type||!['image/jpeg','image/png','image/webp','image/gif','audio/mpeg','audio/wav','audio/ogg','audio/mp4','audio/aac','audio/x-wav'].includes(type.mime))throw err(400,'Formato de imagem ou áudio não permitido.');const id=randomUUID();const name=req.file.originalname.slice(0,160);await db.query('INSERT INTO media VALUES($1,$2,$3,$4,$5)',[id,req.member.company_id,name,type.mime,req.file.buffer]);res.status(201).json({mediaId:id,media:name,mediaType:type.mime})});
 api.get('/media/:id',async(req,res)=>{if(req.member.kind==='employee'&&!await one(db,"SELECT p.id FROM procedures p JOIN assignments a ON a.procedure_id=p.id WHERE p.company_id=$1 AND a.employee_id=$2 AND p.status='Publicado' AND p.steps @> $3::jsonb",[req.member.company_id,req.member.id,JSON.stringify([{mediaId:req.params.id}])]))throw err(404,'Mídia não encontrada.');const m=await one(db,'SELECT * FROM media WHERE id=$1 AND company_id=$2',[req.params.id,req.member.company_id]);if(!m)throw err(404,'Mídia não encontrada.');res.type(m.content_type).send(Buffer.from(m.data))});
 mountWorkspace(api,db,{manager,employee,demo});
 mountPillars(api,db,{manager,employee});
 mountImprovements(api,db,{manager,employee,scopedProcedure});
 api.get('/subscription',owner,async(req,res)=>{const co=await one(db,'SELECT plan FROM companies WHERE id=$1',[req.member.company_id]);const usage=await one(db,"SELECT (SELECT count(*)::int FROM members WHERE company_id=$1 AND kind='employee') AS employees,(SELECT count(*)::int FROM procedures WHERE company_id=$1 AND status='Publicado') AS procedures,(SELECT count(*)::int FROM teams WHERE company_id=$1) AS teams,(SELECT count(*)::int FROM procedure_acknowledgements a JOIN procedures p ON p.id=a.procedure_id AND p.version=a.version WHERE p.company_id=$1) AS acknowledgements",[req.member.company_id]);res.json({planId:co.plan,mode:'pilot',paymentEnabled:false,employeeLimit:{pilot:10,essencial:10,equipe:30}[co.plan]||10,usage})});
 api.post('/subscription/checkout',owner,(req,res)=>res.status(501).json({message:'Pagamento ainda não habilitado. Nenhuma cobrança realizada.'}));
 if(serveWeb)app.use(express.static(fileURLToPath(new URL('../dist',import.meta.url))));
 app.use((req,res)=>res.status(404).json({message:'Recurso não encontrado.'}));
 app.use((error,req,res,next)=>{const status=error.code==='LIMIT_FILE_SIZE'?413:error.status||500;if(status===500)console.error('Erro interno:',error.message);res.status(status).json({message:status===500?'Não foi possível concluir a operação.':error.code==='LIMIT_FILE_SIZE'?'Arquivo excede '+fileLimitMB+' MB.':error.message})});
 return app;
}
