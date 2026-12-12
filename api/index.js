import {createApp} from '../server/app.js';
import {cloudDb} from '../server/cloud-db.js';
let appPromise;
export default async function handler(req,res){
 let app;
 try{
  appPromise ||= cloudDb().then(db=>createApp(db,{demo:process.env.RITMO_HOSTED_PILOT==='1',serverless:true,fileLimitMB:4}));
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
