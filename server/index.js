import {openDb} from './db.js';
import {createApp} from './app.js';
import {seedDemo} from './seed.js';
const demo=process.env.RITMO_DEMO==='1';
if(process.env.NODE_ENV==='production'&&(!process.env.DATABASE_URL||demo))throw new Error('Produção exige DATABASE_URL e desativa seed demo.');
const db=await openDb();
if(demo)await seedDemo(db);
const server=createApp(db,{demo,serveWeb:process.env.RITMO_SERVE_WEB==='1'}).listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('Ritmo API pronta'));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(async()=>{await db.close();process.exit(0)}));
