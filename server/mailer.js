import nodemailer from 'nodemailer';

// Credentials and destination host are server-only. Production requires a complete transport.
export function mailConfig(env=process.env){
 const provider=env.RITMO_MAIL_PROVIDER||(env.RITMO_SMTP_HOST?'smtp':'resend');
 if(!['smtp','resend'].includes(provider))throw new Error('Provedor de e-mail inválido.');
 if(!env.RITMO_MAIL_FROM||!env.RITMO_PUBLIC_ORIGIN)return null;
 const base=new URL(env.RITMO_PUBLIC_ORIGIN);
 if(base.protocol!=='https:'||base.username||base.password||base.pathname!=='/'||base.search||base.hash)throw Error('RITMO_PUBLIC_ORIGIN deve ser a origem HTTPS do site.');
 if(provider==='resend')return env.RITMO_RESEND_API_KEY?{provider,base,from:env.RITMO_MAIL_FROM,key:env.RITMO_RESEND_API_KEY}:null;
 const port=Number(env.RITMO_SMTP_PORT||587);
 if(![465,587].includes(port))throw Error('SMTP requer porta 465 (TLS) ou 587 (STARTTLS).');
 if(!env.RITMO_SMTP_HOST||!env.RITMO_SMTP_USER||!env.RITMO_SMTP_PASS)return null;
 if(!/^[a-z0-9.-]+$/i.test(env.RITMO_SMTP_HOST))throw Error('Host SMTP inválido.');
 return {provider,base,from:env.RITMO_MAIL_FROM,smtp:{host:env.RITMO_SMTP_HOST,port,secure:port===465,requireTLS:port===587,auth:{user:env.RITMO_SMTP_USER,pass:env.RITMO_SMTP_PASS},tls:{rejectUnauthorized:true,minVersion:'TLSv1.2'},connectionTimeout:4000,greetingTimeout:4000,socketTimeout:6000,disableFileAccess:true,disableUrlAccess:true,logger:false,debug:false}};
}
export function createMailer(env=process.env,fetchImpl=fetch,transportFactory=options=>nodemailer.createTransport(options)){
 const cfg=mailConfig(env);if(!cfg)return null;
 const transport=cfg.provider==='smtp'?transportFactory(cfg.smtp):null;
 return async({email,purpose,token})=>{
  const labels={registration:'Confirme seu cadastro',reset:'Redefina sua senha',invite:'Aceite seu convite'};
  if(!Object.hasOwn(labels,purpose))throw Error('Tipo de e-mail inválido.');
  const link=new URL('/',cfg.base);link.hash=new URLSearchParams({auth:purpose,token}).toString();
  const message={from:cfg.from,to:[email],subject:labels[purpose]+' no Ritmo',text:labels[purpose]+'. Abra o link para continuar: '+link.href+'\nSe você não solicitou este e-mail, ignore-o.'};
  if(transport){try{const result=await transport.sendMail(message);if(!result.accepted?.length)throw Error('Não aceito.');return}catch{throw Error('Falha no envio de e-mail.');}}
  const response=await fetchImpl('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+cfg.key,'Content-Type':'application/json'},body:JSON.stringify(message),signal:AbortSignal.timeout(4000),redirect:'error'});
  if(!response.ok)throw Error('Falha no envio de e-mail.');
 };
}
