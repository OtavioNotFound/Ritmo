// Production must never fall back to the existing pilot database.
export function deploymentConfig(env=process.env){
 const production=env.RITMO_MODE==='production';
 if(env.RITMO_MODE==='public-beta'){
  const url=env.RITMO_BETA_DATABASE_URL;
  if(env.RITMO_BETA_RELEASE_APPROVED!=='1'||!url||url===env.DATABASE_URL||url===env.RITMO_PRODUCTION_DATABASE_URL)throw Error('Beta público exige autorização e credencial isolada.');
  const role=decodeURIComponent(new URL(url).username);
  if(role!=='ritmo_beta_api'&&!role.startsWith('ritmo_beta_api.'))throw Error('Papel de beta inválido.');
  return {production:false,publicBeta:true,demo:true,url};
 }
 if(env.VERCEL_ENV==='production'&&!production)throw Error('O deploy de produção exige RITMO_MODE=production.');
 if(!production)return {production:false,demo:env.RITMO_HOSTED_PILOT==='1'||env.RITMO_DEMO==='1',url:env.DATABASE_URL};
 if(env.RITMO_HOSTED_PILOT==='1'||env.RITMO_DEMO==='1')throw Error('Produção não permite dados de demonstração.');
 if(env.RITMO_PUBLIC_RELEASE_APPROVED!=='1')throw Error('A produção aguarda aprovação de lançamento.');
 if(!env.RITMO_RESEND_API_KEY||!env.RITMO_MAIL_FROM||!env.RITMO_PUBLIC_ORIGIN)throw Error('Produção exige configuração de e-mail transacional.');
 const url=env.RITMO_PRODUCTION_DATABASE_URL;
 if(!url||url===env.DATABASE_URL)throw Error('Configure um banco de produção separado.');
 const username=decodeURIComponent(new URL(url).username);
 if(username!=='ritmo_prod_api'&&!username.startsWith('ritmo_prod_api.'))throw Error('Produção exige o papel restrito ritmo_prod_api.');
 return {production:true,demo:false,url};
}
export async function assertProductionDb(db){
 const r=(await db.query("SELECT current_user AS role,environment FROM ritmo.deployment_environment WHERE id=1")).rows[0];
 if(r?.role!=='ritmo_prod_api'||r.environment!=='production')throw Error('Banco não identificado como produção.');
 const demo=(await db.query("SELECT id FROM companies WHERE id='demo'")).rows[0];
 if(demo)throw Error('Banco de produção contém seed de demonstração.');
}

export async function assertBetaDb(db){const r=(await db.query("SELECT current_user AS role,environment FROM ritmo_beta.deployment_environment WHERE id=1")).rows[0];if(r?.role!=='ritmo_beta_api'||r.environment!=='public-beta')throw Error('Banco de beta inválido.');}
