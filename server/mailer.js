// Resend transport; keys and sender remain server-side. No provider is called in pilot mode.
export function createMailer(env=process.env,fetchImpl=fetch){
 if(!env.RITMO_RESEND_API_KEY||!env.RITMO_MAIL_FROM||!env.RITMO_PUBLIC_ORIGIN)return null;
 const base=new URL(env.RITMO_PUBLIC_ORIGIN);
 if(base.protocol!=='https:'||base.username||base.password||base.pathname!=='/'||base.search||base.hash)throw Error('RITMO_PUBLIC_ORIGIN deve ser a origem HTTPS do site.');
 return async({email,purpose,token})=>{
  const labels={registration:'Confirme seu cadastro',reset:'Redefina sua senha',invite:'Aceite seu convite'};
  const link=new URL('/',base);link.hash=new URLSearchParams({auth:purpose,token}).toString();
  const response=await fetchImpl('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RITMO_RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:env.RITMO_MAIL_FROM,to:[email],subject:labels[purpose]+' no Ritmo',text:labels[purpose]+'. Abra o link para continuar: '+link.href+'\nSe você não solicitou este e-mail, ignore-o.'}),signal:AbortSignal.timeout(4000),redirect:'error'});
  if(!response.ok)throw Error('Falha no envio de e-mail.');
 };
}
