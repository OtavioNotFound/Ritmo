import {accessibleDocuments} from './pillars.js';
import {generateAnswer} from './ai.js';
import { randomUUID } from 'node:crypto';

const error=(status,message)=>Object.assign(new Error(message),{status});
const one=async(db,sql,args)=>(await db.query(sql,args)).rows[0];
const rows=async(db,sql,args)=>(await db.query(sql,args)).rows;
function clean(value,label,max){
 if(typeof value!=='string'||!value.trim()||value.trim().length>max)throw error(400,label+' inválido.');
 return value.trim();
}
const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const stopWords=new Set('como que qual quais pelo para por uma umas uns com dos das nao posso pode devo fazer onde quando meu minha sua seu meus minhas mais isso esse esta este tem ser nos nas sobre os as de da do em um eu o a e se no na'.split(' '));
const words=value=>[...new Set(normalize(value).split(' ').filter(w=>w.length>2&&!stopWords.has(w)))];
const match=(q,text)=>{const a=words(q), b=words(text);return a.reduce((n,w)=>n+(b.some(v=>v===w||(w.length>=5&&v.startsWith(w.slice(0,-1))))?1:0),0)};
async function teamView(db,team,member){
 const members=await rows(db,'SELECT m.id,m.name,m.role FROM team_members tm JOIN members m ON m.id=tm.employee_id WHERE tm.team_id=$1 AND m.company_id=$2 ORDER BY m.name',[team.id,member.company_id]);
 return {id:team.id,name:team.name,description:team.description,members:member.kind==='manager'?members:[],memberCount:members.length};
}
export function mountWorkspace(api,db,{manager,employee,demo=false}){
 api.get('/teams',async(req,res)=>{
  const m=req.member;
  const teams=await rows(db,'SELECT t.* FROM teams t WHERE t.company_id=$1 '+(m.kind==='employee'?'AND EXISTS(SELECT 1 FROM team_members tm WHERE tm.team_id=t.id AND tm.employee_id=$2) ':'')+'ORDER BY t.name',m.kind==='employee'?[m.company_id,m.id]:[m.company_id]);
  res.json(await Promise.all(teams.map(t=>teamView(db,t,m))));
 });
 api.post('/teams',manager,async(req,res)=>{
  const m=req.member, name=clean(req.body?.name,'Nome',80),description=String(req.body?.description||'').trim().slice(0,300);
  const team=await one(db,'INSERT INTO teams(id,company_id,name,description) VALUES($1,$2,$3,$4) ON CONFLICT(company_id,name) DO NOTHING RETURNING *',[randomUUID(),m.company_id,name,description]);
  if(!team)throw error(409,'Já existe uma equipe com esse nome.');
  res.status(201).json(await teamView(db,team,m));
 });
 api.put('/teams/:id/members',manager,async(req,res)=>{
  const m=req.member,ids=req.body?.employeeIds;
  if(!Array.isArray(ids)||ids.length>100||ids.some(id=>typeof id!=='string'))throw error(400,'Selecione colaboradores válidos.');
  const team=await db.tx(async c=>{
   const t=await one(c,'SELECT * FROM teams WHERE id=$1 AND company_id=$2 FOR UPDATE',[req.params.id,m.company_id]);
   if(!t)throw error(404,'Equipe não encontrada.');
   for(const id of new Set(ids))if(!await one(c,"SELECT id FROM members WHERE id=$1 AND company_id=$2 AND kind='employee'",[id,m.company_id]))throw error(400,'Colaborador inválido.');
   await c.query('DELETE FROM team_members WHERE team_id=$1',[t.id]);
   for(const id of new Set(ids))await c.query('INSERT INTO team_members(team_id,employee_id) VALUES($1,$2)',[t.id,id]);
   return teamView(c,t,m);
  });
  res.json(team);
 });
 api.post('/teams/:id/assign',manager,async(req,res)=>{
  const m=req.member,id=clean(req.body?.procedureId,'Procedimento',160);
  const count=await db.tx(async c=>{
   const team=await one(c,'SELECT id FROM teams WHERE id=$1 AND company_id=$2 FOR UPDATE',[req.params.id,m.company_id]);
   if(!team)throw error(404,'Equipe não encontrada.');
   if(!await one(c,"SELECT id FROM procedures WHERE id=$1 AND company_id=$2 AND status='Publicado' FOR UPDATE",[id,m.company_id]))throw error(404,'Procedimento publicado não encontrado.');
   const members=await rows(c,'SELECT employee_id FROM team_members WHERE team_id=$1',[team.id]);
   for(const member of members)await c.query('INSERT INTO assignments(procedure_id,employee_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[id,member.employee_id]);
   return members.length;
  });
  res.json({count});
 });
 // The shared question board stores no author ID; separate private help remains unchanged.
 api.get('/questions',async(req,res)=>{
  const m=req.member;
  const field=m.kind==='manager'?"(SELECT count(*)>=3 FROM question_interest i WHERE i.question_id=q.id) AS priority":"EXISTS(SELECT 1 FROM question_interest i WHERE i.question_id=q.id AND i.employee_id=$2) AS interested";
  res.json(await rows(db,"SELECT q.id,q.question,q.answer,q.created_at,"+field+" FROM knowledge_questions q WHERE q.company_id=$1 ORDER BY "+(m.kind==='manager'?"(q.answer='') DESC, priority DESC, ":"")+"q.created_at DESC LIMIT 200",m.kind==='manager'?[m.company_id]:[m.company_id,m.id]));
 });
 api.post('/questions/:id/interest',employee,async(req,res)=>{
  const m=req.member;
  const result=await db.tx(async c=>{
   const q=await one(c,'SELECT id,answer FROM knowledge_questions WHERE id=$1 AND company_id=$2 FOR UPDATE',[req.params.id,m.company_id]);
   if(!q)throw error(404,'Pergunta não encontrada.');
   if(q.answer)throw error(409,'A pergunta já foi respondida. Confira a orientação.');
   const added=await c.query('INSERT INTO question_interest(question_id,employee_id) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING question_id',[q.id,m.id]);
   return {recorded:added.rows.length===1};
  });
  res.json(result);
 });
 api.post('/questions',employee,async(req,res)=>{
  const question=clean(req.body?.question,'Pergunta',500),normalized=normalize(question);
  if(!normalized)throw error(400,'Escreva uma pergunta.');
  const row=await one(db,'INSERT INTO knowledge_questions(id,company_id,question,normalized) VALUES($1,$2,$3,$4) ON CONFLICT(company_id,normalized) DO NOTHING RETURNING id,question,answer,created_at',[randomUUID(),req.member.company_id,question,normalized]);
  if(!row)throw error(409,'Essa pergunta já existe. Confira as respostas da central.');
  res.status(201).json(row);
 });
 api.put('/questions/:id/answer',manager,async(req,res)=>{
  const answer=clean(req.body?.answer,'Resposta',2000);
  const row=await one(db,'UPDATE knowledge_questions SET answer=$1 WHERE id=$2 AND company_id=$3 RETURNING id,question,answer,created_at',[answer,req.params.id,req.member.company_id]);
  if(!row)throw error(404,'Pergunta não encontrada.');
  res.json(row);
 });
 api.post('/assistant',async(req,res)=>{
  const m=req.member,q=clean(req.body?.question,'Pergunta',500);
  // Only approved answers and procedures the signed-in user can actually access.
  const faq=await rows(db,"SELECT id,question,answer FROM knowledge_questions WHERE company_id=$1 AND answer<>'' ORDER BY created_at DESC LIMIT 200",[m.company_id]);
  const procedures=await rows(db,"SELECT p.id,p.name,p.steps FROM procedures p WHERE p.company_id=$1 AND p.status='Publicado' "+(m.kind==='employee'?'AND EXISTS(SELECT 1 FROM assignments a WHERE a.procedure_id=p.id AND a.employee_id=$2) ':'' )+'LIMIT 100',m.kind==='employee'?[m.company_id,m.id]:[m.company_id]);
  let contextSource=null;
  if(req.body?.procedureId!==undefined){const p=procedures.find(x=>x.id===req.body.procedureId);if(!p)throw error(404,'Procedimento não disponível.');const i=req.body.stepIndex;if(!Number.isInteger(i)||i<0||i>=p.steps.length)throw error(400,'Etapa inválida.');
   const s=p.steps[i];contextSource={id:p.id+'-step-'+i,title:p.name+' · Etapa '+(i+1),kind:'Etapa atual',content:[s.title,s.detail,s.plain,...(s.checklist||[])].filter(Boolean).join('\n')}}
  const docs=await accessibleDocuments(db,m);
  const sources=[...(contextSource?[contextSource]:[]),...docs.flatMap(d=>{const chunks=[];for(let i=0;i<d.content.length;i+=1900)chunks.push({id:d.id+'-'+i,title:d.title+' · v'+d.version,content:d.content.slice(i,i+2200),kind:'Documento'});return chunks}),...faq.map(f=>({id:f.id,title:f.question,content:f.answer,kind:'Dúvida respondida'})),...procedures.map(p=>({id:p.id,title:p.name,content:p.steps.map((s,i)=>(i+1)+'. '+s.title+(s.detail?' '+s.detail:'')).join('\n'),kind:'Procedimento'}))].map(s=>({...s,score:(s===contextSource?1000:0)+match(q,s.title)*3+match(q,s.content)})).filter(s=>s.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
  // External AI is opt-in and limited to fictional pilot data until privacy review.
  if(demo&&m.company_id==='demo'&&sources.length&&process.env.RITMO_AI_API_KEY&&process.env.RITMO_AI_MODEL&&process.env.RITMO_AI_PROVIDER){
   const quota=await one(db,"INSERT INTO ai_daily_usage(company_id,requests) VALUES($1,1) ON CONFLICT(company_id,usage_day) DO UPDATE SET requests=ai_daily_usage.requests+1 WHERE ai_daily_usage.requests<30 RETURNING requests",[m.company_id]);
   if(quota){
    const answer=await generateAnswer(q,sources);
    if(answer)return res.json({mode:'ai',message:answer,results:sources.map(({score,...s})=>s)});
   }
  }
  res.json({mode:'search' ,results:sources.map(({score,...s})=>s),message:sources.length?'Encontrei estas orientações da sua empresa. Confira a fonte antes de executar.':'Não encontrei uma orientação confiável. Envie a pergunta à central ou peça ajuda ao responsável.'});
 });
}
