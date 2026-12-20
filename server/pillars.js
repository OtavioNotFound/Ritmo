import {randomUUID} from 'node:crypto';
const error=(status,message)=>Object.assign(new Error(message),{status});
const one=async(db,sql,args)=>(await db.query(sql,args)).rows[0];
const rows=async(db,sql,args)=>(await db.query(sql,args)).rows;
function text(v,name,max){if(typeof v!=='string'||!v.trim()||v.trim().length>max)throw error(400,name+' inválido.');return v.trim()}
const employeeOnly=m=>m.kind==='employee';
export async function accessibleDocuments(db,m){
 return rows(db,'SELECT d.id,d.title,d.content,d.version,d.team_id,d.updated_at FROM knowledge_documents d WHERE d.company_id=$1 '+(employeeOnly(m)?'AND (d.team_id IS NULL OR EXISTS(SELECT 1 FROM team_members tm JOIN teams t ON t.id=tm.team_id WHERE tm.team_id=d.team_id AND tm.employee_id=$2 AND t.company_id=d.company_id)) ':'')+'ORDER BY d.updated_at DESC LIMIT 50',employeeOnly(m)?[m.company_id,m.id]:[m.company_id]);
}
async function validateTeam(db,m,id){
 if(id==null||id==='')return null;
 if(typeof id!=='string'||!await one(db,'SELECT id FROM teams WHERE id=$1 AND company_id=$2',[id,m.company_id]))throw error(400,'Equipe inválida.');
 return id;
}
async function readPath(db,p,m){
 const ids=p.procedure_ids;
 const procedures=await rows(db,"SELECT p.id,p.name,p.status,jsonb_array_length(p.steps) AS steps,p.version FROM procedures p WHERE p.company_id=$1 AND p.id=ANY($2::text[])",[m.company_id,ids]);
 const enrollments=await rows(db,'SELECT e.employee_id,e.quiz_passed,e.completed_at FROM learning_enrollments e JOIN members m ON m.id=e.employee_id WHERE e.path_id=$1 AND m.company_id=$2 '+(employeeOnly(m)?'AND e.employee_id=$3':''),employeeOnly(m)?[p.id,m.company_id,m.id]:[p.id,m.company_id]);
 const result=[];
 for(const enrollment of enrollments){
  const progress=await rows(db,"SELECT p.id,g.completed_steps FROM procedures p JOIN assignments a ON a.procedure_id=p.id AND a.employee_id=$1 LEFT JOIN progress g ON g.procedure_id=p.id AND g.employee_id=$1 AND g.version=p.version WHERE p.company_id=$2 AND p.status='Publicado' AND p.id=ANY($3::text[])",[enrollment.employee_id,m.company_id,ids]);
  const completed=procedures.filter(pr=>pr.status==='Publicado'&&progress.some(g=>g.id===pr.id&&g.completed_steps>=pr.steps)).map(pr=>pr.id);
  result.push({employeeId:enrollment.employee_id,completedCount:completed.length,completedIds:completed,quizPassed:enrollment.quiz_passed,done:completed.length===ids.length&&!!enrollment.completed_at&&(!p.quiz.length||enrollment.quiz_passed),completedAt:enrollment.completed_at});
 }
 const allowed=employeeOnly(m)?await rows(db,"SELECT procedure_id FROM assignments WHERE employee_id=$1 AND procedure_id=ANY($2::text[])",[m.id,ids]):ids.map(id=>({procedure_id:id}));
 return {id:p.id,title:p.title,description:p.description,procedureCount:ids.length,procedures:ids.map(id=>{const found=procedures.find(x=>x.id===id&&allowed.some(a=>a.procedure_id===id)&&(!employeeOnly(m)||x.status==='Publicado'));return found?{id,name:found.name,available:true}:{id:null,name:'Procedimento indisponível',available:false}}),quiz:p.quiz.map(q=>employeeOnly(m)?{prompt:q.prompt,options:q.options}:q),enrollments:result};
}
export function mountPillars(api,db,{manager,employee}){
 api.get('/documents',async(req,res)=>res.json(await accessibleDocuments(db,req.member)));
 api.post('/documents',manager,async(req,res)=>{
  const m=req.member,title=text(req.body?.title,'Título',150),content=text(req.body?.content,'Conteúdo',40000),team=await validateTeam(db,m,req.body?.teamId);
  const doc=await db.tx(async c=>{const d=await one(c,'INSERT INTO knowledge_documents(id,company_id,team_id,title,content) VALUES($1,$2,$3,$4,$5) RETURNING *',[randomUUID(),m.company_id,team,title,content]);await c.query('INSERT INTO knowledge_document_versions(document_id,version,title,content) VALUES($1,1,$2,$3)',[d.id,title,content]);return d});res.status(201).json(doc);
 });
 api.put('/documents/:id',manager,async(req,res)=>{
  const m=req.member,title=text(req.body?.title,'Título',150),content=text(req.body?.content,'Conteúdo',40000),team=await validateTeam(db,m,req.body?.teamId);
  const doc=await db.tx(async c=>{const prev=await one(c,'SELECT * FROM knowledge_documents WHERE id=$1 AND company_id=$2 FOR UPDATE',[req.params.id,m.company_id]);if(!prev)throw error(404,'Documento não encontrado.');if(req.body.version!==prev.version)throw error(409,'Documento atualizado. Recarregue antes de editar.');const d=await one(c,'UPDATE knowledge_documents SET title=$1,content=$2,team_id=$3,version=version+1,updated_at=now() WHERE id=$4 RETURNING *',[title,content,team,prev.id]);await c.query('INSERT INTO knowledge_document_versions(document_id,version,title,content) VALUES($1,$2,$3,$4)',[d.id,d.version,title,content]);return d});res.json(doc);
 });
 api.get('/documents/:id/versions',manager,async(req,res)=>{if(!await one(db,'SELECT id FROM knowledge_documents WHERE id=$1 AND company_id=$2',[req.params.id,req.member.company_id]))throw error(404,'Documento não encontrado.');res.json(await rows(db,'SELECT version,title,content,created_at FROM knowledge_document_versions WHERE document_id=$1 ORDER BY version DESC LIMIT 50',[req.params.id]))});
 api.get('/learning',async(req,res)=>{
  const m=req.member;const paths=await rows(db,'SELECT p.* FROM learning_paths p WHERE p.company_id=$1 '+(employeeOnly(m)?'AND EXISTS(SELECT 1 FROM learning_enrollments e WHERE e.path_id=p.id AND e.employee_id=$2) ':'')+'ORDER BY created_at DESC LIMIT 50',employeeOnly(m)?[m.company_id,m.id]:[m.company_id]);res.json(await Promise.all(paths.map(p=>readPath(db,p,m))));
 });
 api.post('/learning',manager,async(req,res)=>{
  const m=req.member,b=req.body||{},title=text(b.title,'Título',150),description=String(b.description||'').trim().slice(0,500),ids=b.procedureIds,quiz=b.quiz||[];
  if(!Array.isArray(ids)||!ids.length||ids.length>20||ids.some(id=>typeof id!=='string')||new Set(ids).size!==ids.length)throw error(400,'Selecione de 1 a 20 procedimentos.');
  if(!Array.isArray(quiz)||quiz.length>10)throw error(400,'Quiz inválido.');
  const cleanQuiz=quiz.map(q=>{if(!q||!Array.isArray(q.options)||q.options.length<2||q.options.length>4||!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length)throw error(400,'Questão inválida.');return {prompt:text(q.prompt,'Pergunta',300),options:q.options.map(o=>text(o,'Alternativa',250)),correct:q.correct}});
  for(const id of ids)if(!await one(db,"SELECT id FROM procedures WHERE company_id=$1 AND id=$2 AND status='Publicado'",[m.company_id,id]))throw error(400,'Procedimento publicado inválido.');
  const p=await one(db,'INSERT INTO learning_paths(id,company_id,title,description,procedure_ids,quiz) VALUES($1,$2,$3,$4,$5::jsonb,$6::jsonb) RETURNING *',[randomUUID(),m.company_id,title,description,JSON.stringify(ids),JSON.stringify(cleanQuiz)]);res.status(201).json(await readPath(db,p,m));
 });
 api.post('/learning/:id/enroll',manager,async(req,res)=>{
  const m=req.member,b=req.body||{};
  const count=await db.tx(async c=>{
   const path=await one(c,'SELECT * FROM learning_paths WHERE id=$1 AND company_id=$2 FOR UPDATE',[req.params.id,m.company_id]);if(!path)throw error(404,'Trilha não encontrada.');
   let ids=b.employeeIds||[];
   if(!Array.isArray(ids)||ids.length>100||ids.some(id=>typeof id!=='string'))throw error(400,'Colaboradores inválidos.');
   if(b.teamId){const team=await validateTeam(c,m,b.teamId);const members=await rows(c,"SELECT tm.employee_id FROM team_members tm JOIN members m ON m.id=tm.employee_id WHERE tm.team_id=$1 AND m.company_id=$2 AND m.kind='employee'",[team,m.company_id]);ids=[...ids,...members.map(x=>x.employee_id)]}
   ids=[...new Set(ids)];if(!ids.length||ids.length>100)throw error(400,'Selecione colaboradores.');
   for(const id of ids)if(!await one(c,"SELECT id FROM members WHERE id=$1 AND company_id=$2 AND kind='employee'",[id,m.company_id]))throw error(400,'Colaborador inválido.');
   for(const pid of path.procedure_ids)if(!await one(c,"SELECT id FROM procedures WHERE id=$1 AND company_id=$2 AND status='Publicado' FOR UPDATE",[pid,m.company_id]))throw error(409,'Um procedimento da trilha não está publicado.');
   for(const id of ids){await c.query('INSERT INTO learning_enrollments(path_id,employee_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[path.id,id]);for(const pid of path.procedure_ids)await c.query('INSERT INTO assignments(procedure_id,employee_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[pid,id])}return ids.length;
  });res.json({count});
 });
 api.post('/learning/:id/complete',employee,async(req,res)=>{
  const m=req.member;const output=await db.tx(async c=>{
   const p=await one(c,'SELECT p.* FROM learning_paths p JOIN learning_enrollments e ON e.path_id=p.id WHERE p.id=$1 AND p.company_id=$2 AND e.employee_id=$3 FOR UPDATE OF e',[req.params.id,m.company_id,m.id]);if(!p)throw error(404,'Trilha não encontrada.');
   const view=await readPath(c,p,m),enrollment=view.enrollments[0];
   if(enrollment.completedCount!==p.procedure_ids.length)throw error(409,'Conclua todos os procedimentos da trilha primeiro.');
   const answers=req.body?.answers??[];
   if(!Array.isArray(answers)||answers.length!==p.quiz.length||answers.some((a,i)=>!Number.isInteger(a)||a<0||a>=p.quiz[i].options.length))throw error(400,'Responda todas as questões.');
   const correct=p.quiz.filter((q,i)=>answers[i]===q.correct).length;
   if(correct!==p.quiz.length)return {done:false,correct,total:p.quiz.length};
   const row=await one(c,'UPDATE learning_enrollments SET quiz_passed=true,completed_at=now() WHERE path_id=$1 AND employee_id=$2 RETURNING completed_at',[p.id,m.id]);return {done:true,correct,total:p.quiz.length,completedAt:row.completed_at};
  });res.json(output);
 });
 api.get('/operations/metrics',manager,async(req,res)=>{
  const id=req.member.company_id;
  const data=await one(db,"SELECT (SELECT count(*)::int FROM teams WHERE company_id=$1) teams,(SELECT count(*)::int FROM knowledge_documents WHERE company_id=$1) documents,(SELECT count(*)::int FROM learning_paths WHERE company_id=$1) paths,(SELECT count(*)::int FROM knowledge_questions WHERE company_id=$1 AND answer='') pending,(SELECT count(*)::int FROM knowledge_questions WHERE company_id=$1 AND answer<>'') answered,(SELECT count(*)::int FROM learning_enrollments e JOIN learning_paths p ON p.id=e.path_id WHERE p.company_id=$1) enrolled,(SELECT count(*)::int FROM learning_enrollments e JOIN learning_paths p ON p.id=e.path_id WHERE p.company_id=$1 AND e.completed_at IS NOT NULL) recorded",[id]);res.json(data);
 });
}
