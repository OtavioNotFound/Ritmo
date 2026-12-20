import {BILLING,seatQuote} from '../shared/billing.js';
const one=async(db,sql,args)=>(await db.query(sql,args)).rows[0];
const fail=(status,message)=>Object.assign(new Error(message),{status});
export async function occupiedSeats(db,companyId){
 return (await one(db,"SELECT count(*)::int AS n FROM members WHERE company_id=$1 AND disabled_at IS NULL",[companyId])).n;
}
// Must be called inside the same transaction as member creation.
export async function requireSeat(db,companyId){
 const company=await one(db,'SELECT seat_limit FROM companies WHERE id=$1 FOR UPDATE',[companyId]);
 if(!company)throw fail(404,'Empresa não encontrada.');
 if(await occupiedSeats(db,companyId)>=company.seat_limit)throw fail(409,'Todas as contas disponíveis estão em uso. Gerencie as contas antes de adicionar outra.');
}
export function mountBilling(api,db,{owner,production}){
 async function subscription(companyId){
  const co=await one(db,production?'SELECT plan,seat_limit FROM companies WHERE id=$1':'SELECT plan FROM companies WHERE id=$1',[companyId]);
  const use=await one(db,"SELECT (SELECT count(*)::int FROM members WHERE company_id=$1 AND kind='employee' AND disabled_at IS NULL) AS employees,(SELECT count(*)::int FROM members WHERE company_id=$1 AND kind='manager' AND disabled_at IS NULL) AS managers,(SELECT count(*)::int FROM procedures WHERE company_id=$1 AND status='Publicado') AS procedures,(SELECT count(*)::int FROM teams WHERE company_id=$1) AS teams,(SELECT count(*)::int FROM procedure_acknowledgements a JOIN procedures p ON p.id=a.procedure_id AND p.version=a.version WHERE p.company_id=$1) AS acknowledgements",[companyId]);
  const occupied=use.employees+use.managers;
  const employeeLimit={pilot:10,essencial:10,equipe:30}[co.plan]||10;
  return {planId:co.plan,mode:production?'trial':'pilot',paymentEnabled:false,employeeLimit,seatLimit:production?co.seat_limit:null,occupied,usage:use,pricing:BILLING};
 }
 api.get('/subscription',owner,async(req,res)=>res.json(await subscription(req.member.company_id)));
 api.post('/subscription/quote',owner,async(req,res)=>{
  const occupied=await occupiedSeats(db,req.member.company_id);
  try{res.json(seatQuote(req.body?.seats,occupied))}catch(e){throw fail(400,e.message)}
 });
 api.post('/subscription/checkout',owner,(req,res)=>res.status(501).json({message:'Pagamento ainda não habilitado. Nenhuma cobrança realizada.'}));
}
