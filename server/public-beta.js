import {randomUUID} from 'node:crypto';
import {hashToken,randomToken} from './auth.js';
const fail=(status,message)=>Object.assign(Error(message),{status});
const one=async(db,sql,args)=>(await db.query(sql,args)).rows[0];
const maxActive=12,maxDaily=30;
export async function betaLogin(db,body){
 const kind=body?.kind;if(!['manager','employee'].includes(kind))throw fail(400,'Escolha um perfil fictício.');
 const supplied=body?.workspaceToken;if(supplied!==undefined&&(typeof supplied!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(supplied)))throw fail(400,'Sessão de teste inválida.');
 return db.tx(async c=>{
  // Serialize workspace creation/cleanup, with a fixed global quota.
  await c.query('SELECT id FROM beta_limits WHERE id=1 FOR UPDATE');
  let w=supplied?await one(c,'SELECT * FROM beta_workspaces WHERE token_hash=$1 AND expires_at>now()',[hashToken(supplied)]):null;
  let workspaceToken=supplied;
  if(!w){
   await c.query("DELETE FROM companies WHERE id IN (SELECT company_id FROM beta_workspaces WHERE expires_at<=now())");
   const count=await one(c,'SELECT count(*)::int AS n FROM beta_workspaces');
   const lim=await one(c,"UPDATE beta_limits SET day=CASE WHEN day=CURRENT_DATE THEN day ELSE CURRENT_DATE END,created=CASE WHEN day=CURRENT_DATE THEN created ELSE 0 END WHERE id=1 RETURNING created");
   if(count.n>=maxActive||lim.created>=maxDaily)throw fail(429,'Limite gratuito de demonstrações atingido. Tente mais tarde.');
   workspaceToken=randomToken();const company=randomUUID(),manager=randomUUID(),employee=randomUUID(),employee2=randomUUID(),team=randomUUID(),procedure=randomUUID(),procedure2=randomUUID(),document=randomUUID();
   await c.query("INSERT INTO companies(id,name) VALUES($1,'Equipe Horizonte · Beta')",[company]);
   await c.query("INSERT INTO members(id,company_id,kind,name,role,sector) VALUES($1,$2,'manager','Camila Rocha','Gestora','Administração'),($3,$2,'employee','Alex Martins','Colaborador','Operações'),($4,$2,'employee','Marina Silva','Colaboradora','Operações')",[manager,company,employee,employee2]);
   const steps=[{title:'Pegue uma caixa vazia.',detail:'Escolha uma caixa limpa.',checklist:['Verifique se a caixa está limpa.']},{title:'Coloque os materiais na caixa.',detail:'Junte os materiais da mesma categoria.'},{title:'Guarde a caixa na prateleira.',detail:'Use a prateleira indicada.'}];
   await c.query("INSERT INTO procedures(id,company_id,name,sector,status,icon,steps) VALUES($1,$2,'Organizar os materiais','Operações','Publicado','box',$3::jsonb),($4,$2,'Preparar o posto de trabalho','Operações','Publicado','clip',$5::jsonb)",[procedure,company,JSON.stringify(steps),procedure2,JSON.stringify([{title:'Organize sua área.',detail:'Deixe os materiais ao alcance.'}])]);
   await c.query('INSERT INTO assignments VALUES($1,$2),($1,$3),($4,$2)',[procedure,employee,employee2,procedure2]);
   await c.query('INSERT INTO procedure_revisions(procedure_id,version,steps) SELECT id,version,steps FROM procedures WHERE company_id=$1',[company]);
   await c.query("INSERT INTO teams(id,company_id,name,description) VALUES($1,$2,'Equipe de Operações','Equipe fictícia')",[team,company]);
   await c.query('INSERT INTO team_members VALUES($1,$2),($1,$3)',[team,employee,employee2]);
   await c.query("INSERT INTO knowledge_questions(id,company_id,question,normalized,answer) VALUES($1,$2,'Onde guardo as caixas?','onde guardo as caixas','Na prateleira indicada no procedimento.')",[randomUUID(),company]);
   await c.query("INSERT INTO knowledge_documents(id,company_id,title,content) VALUES($1,$2,'Manual de organização','Confira a identificação da prateleira antes de guardar materiais.')",[document,company]);
   await c.query('INSERT INTO knowledge_document_versions(document_id,version,title,content) SELECT id,version,title,content FROM knowledge_documents WHERE id=$1',[document]);
   w=await one(c,"INSERT INTO beta_workspaces(company_id,token_hash,manager_id,employee_id,expires_at) VALUES($1,$2,$3,$4,now()+interval '2 hours') RETURNING *",[company,hashToken(workspaceToken),manager,employee]);
   await c.query('UPDATE beta_limits SET created=created+1 WHERE id=1');
  }
  if(w.logins>=30)throw fail(429,'Limite de trocas de perfil atingido.');
  await c.query('UPDATE beta_workspaces SET logins=logins+1 WHERE company_id=$1',[w.company_id]);
  const m=await one(c,'SELECT * FROM members WHERE id=$1 AND company_id=$2',[kind==='manager'?w.manager_id:w.employee_id,w.company_id]);
  if(!m)throw fail(401,'Sessão de demonstração encerrada.');
  const token=randomToken();await c.query('INSERT INTO sessions(token_hash,member_id,expires_at) VALUES($1,$2,$3)',[hashToken(token),m.id,w.expires_at]);
  return {workspaceToken,token,kind,preferences:m.preferences,profile:{id:m.id,name:m.name,role:m.role,sector:m.sector,initials:m.name.split(' ').map(x=>x[0]).slice(0,2).join(''),accessLevel:kind==='manager'?'owner':null}};
 });
}
export async function limitBetaWrite(db,company){
 const w=await one(db,"UPDATE beta_workspaces SET writes=writes+1 WHERE company_id=$1 AND expires_at>now() AND writes<100 RETURNING writes",[company]);
 if(!w)throw fail(429,'Limite de alterações do beta atingido ou sessão expirada.');
}
