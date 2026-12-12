import {passwordHash,hashToken} from './auth.js';
export async function seedDemo(db){
 if((await db.query("SELECT id FROM companies WHERE id='demo'")).rows.length)return;
 await db.tx(async c=>{
 await c.query("INSERT INTO companies(id,name) VALUES ('demo','Equipe Horizonte')");
 await c.query("INSERT INTO members(id,company_id,kind,name,email,password_hash) VALUES ('manager','demo','manager','Camila','camila@exemplo.com',$1)",[passwordHash('ritmo-demo')]);
 for(const [id,name,code,role,sector] of [['e1','Alex Martins','RITMO26','Jovem aprendiz','Operações'],['e2','Marina Silva','RITMO-E2','Jovem aprendiz','Operações'],['e3','Gabriel Costa','RITMO-E3','Assistente','Estoque']]){
  await c.query("INSERT INTO members(id,company_id,kind,name,code_hash,role,sector) VALUES ($1,'demo','employee',$2,$3,$4,$5)",[id,name,hashToken(code),role,sector]);
 }
 const tasks=[
 ['p1','Organizar os materiais','Operações','box',[['Pegue uma caixa vazia.','Escolha uma caixa limpa e sem danos.'],['Coloque os materiais na caixa.','Junte os materiais da mesma categoria.'],['Guarde a caixa na prateleira.','Use a prateleira marcada para esses materiais.']],['e1','e2']],
 ['p2','Conferir o estoque','Estoque','layers',[['Localize a prateleira.','Confira a etiqueta.'],['Conte os itens.','Conte com calma.'],['Informe a quantidade.','Confirme com o responsável.']],['e1','e3']],
 ['p3','Preparar o posto de trabalho','Operações','clip',[['Limpe sua área.','Retire o que não vai usar.'],['Separe seus materiais.','Deixe os materiais ao alcance.']],['e1']]
 ];
 for(const [id,name,sector,icon,steps,employees] of tasks){
 await c.query("INSERT INTO procedures(id,company_id,name,sector,status,icon,steps) VALUES($1,'demo',$2,$3,'Publicado',$4,$5::jsonb)",[id,name,sector,icon,JSON.stringify(steps.map(([title,detail])=>({title,detail,media:''})))]);
 for(const e of employees)await c.query('INSERT INTO assignments(procedure_id,employee_id) VALUES($1,$2)',[id,e]);
 }
 await c.query("INSERT INTO progress VALUES('p1','e1',1,1),('p3','e1',1,2)");
 });
}
