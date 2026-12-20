const categories=new Set(['clear','confusing','example','image','outdated']);
const problem=(status,message)=>Object.assign(new Error(message),{status});
export function mountImprovements(api,db,{manager,employee,scopedProcedure}){
 api.post('/me/tasks/:id/feedback',employee,async(req,res)=>{
  const {version,stepIndex,category}=req.body||{};
  if(!Number.isInteger(version)||!Number.isInteger(stepIndex)||!categories.has(category))throw problem(400,'Escolha uma avaliação válida.');
  const result=await db.tx(async c=>{
   const p=await scopedProcedure(c,req.member,req.params.id,{employee:true,lock:true});
   if(version!==p.version)throw problem(409,'O procedimento mudou. Atualize os dados antes de avaliar.');
   if(stepIndex<0||stepIndex>=p.steps.length)throw problem(400,'Etapa inválida.');
   const inserted=await c.query('INSERT INTO step_feedback(procedure_id,version,step_index,employee_id,category) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING category',[p.id,version,stepIndex,req.member.id,category]);
   return {recorded:inserted.rows.length===1};
  });
  res.json(result);
 });
 api.get('/operations/improvements',manager,async(req,res)=>{
  const result=await db.query(`SELECT p.id,p.name,p.version,f.step_index,p.steps->f.step_index->>'title' AS title,f.category
   FROM step_feedback f JOIN procedures p ON p.id=f.procedure_id AND p.version=f.version
   WHERE p.company_id=$1 AND p.status='Publicado' AND f.step_index<jsonb_array_length(p.steps)
   GROUP BY p.id,p.name,p.version,f.step_index,p.steps,f.category
   HAVING count(DISTINCT f.employee_id)>=3
   ORDER BY p.name,f.step_index,f.category LIMIT 300`,[req.member.company_id]);
  // Only categorical signals from the current published version; never exact counts or identities.
  res.json({minimumParticipants:3,signals:result.rows.map(r=>({procedureId:r.id,name:r.name,version:r.version,stepIndex:r.step_index,title:r.title,category:r.category}))});
 });
}
