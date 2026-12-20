import {createApp} from '../server/app.js';
import {cloudDb} from '../server/cloud-db.js';
import {deploymentConfig,assertProductionDb,assertBetaDb} from '../server/deployment.js';
import {createMailer} from '../server/mailer.js';
let appPromise;
export default async function handler(req,res){
 res.setHeader("X-Robots-Tag","noindex, nofollow");
 let app;
 try{
  appPromise ||= (async()=>{const cfg=deploymentConfig();const db=await cloudDb(cfg.url);try{if(cfg.production)await assertProductionDb(db);if(cfg.publicBeta)await assertBetaDb(db);const mail=cfg.production?createMailer():null;return createApp(db,{demo:cfg.demo,production:cfg.production,publicBeta:cfg.publicBeta,mail,serverless:true,fileLimitMB:4})}catch(e){await db.close();throw e}})();
  app=await appPromise;
 }catch(error){appPromise=undefined;console.error('Ritmo API initialization:',error.message);return res.status(503).json({message:'API temporariamente indisponível.'})}
 const url=new URL(req.url||'/', 'https://ritmo.invalid');
 if(!url.pathname.startsWith('/api/v1/')){
   const raw=url.searchParams.get('__ritmo_path') ?? req.query?.__ritmo_path;
   const path=Array.isArray(raw)?raw.join('/'):raw;
   if(typeof path!=='string'||!/^[a-zA-Z0-9_\-/]+$/.test(path))return res.status(404).json({message:'Rota não encontrada.'});
   url.searchParams.delete('__ritmo_path');
   req.url='/api/v1/'+path+(url.searchParams.size?'?'+url.searchParams.toString():'');
 }
 return app(req,res);
}
