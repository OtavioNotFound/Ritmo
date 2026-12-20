import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,readdir,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {JSDOM} from 'jsdom';
import {pages} from '../marketing/content.mjs';
import {generatePublicMarketing,publicMarketingConfig} from '../scripts/public-marketing.mjs';
test('standalone marketing contains only public static assets and all links resolve',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'ritmo-public-'));
 const env={RITMO_MARKETING_PUBLIC:'1',RITMO_MARKETING_ORIGIN:'https://ritmo.example',GOOGLE_SITE_VERIFICATION:'example-verification-public-token'};
 try{
  await generatePublicMarketing(dir,env);
  assert.deepEqual((await readdir(dir)).sort(),['404.html','acessibilidade','index.html','marketing.css','operacoes','privacidade.html','ritmo.svg','robots.txt','sitemap.xml','treinamento'].sort());
  for(const p of pages){
   const d=new JSDOM(await readFile(join(dir,p.slug,'index.html'),'utf8')).window.document;
   assert.equal(d.querySelector('link[rel=canonical]').href,'https://ritmo.example/'+p.slug);
   assert.equal(d.querySelector('meta[name=robots]').content,'index, follow');
   assert.equal(d.querySelector('meta[name=google-site-verification]').content,env.GOOGLE_SITE_VERIFICATION);
   assert.equal(d.querySelectorAll('script,form').length,0);
   for(const a of d.querySelectorAll('a[href^="/"]')){const u=a.getAttribute('href');assert(!u.includes('?'));await access(join(dir,u,u.endsWith('/')?'index.html':''))}
  }
  const xml=await readFile(join(dir,'sitemap.xml'),'utf8');
  for(const p of pages)assert(xml.includes('https://ritmo.example/'+p.slug+'</loc>'));
  assert(!xml.includes('/conheca/')&&!xml.includes('/privacidade.html'));
  assert.throws(()=>publicMarketingConfig({RITMO_MARKETING_PUBLIC:'1'}));
  assert.throws(()=>publicMarketingConfig({...env,GOOGLE_SITE_VERIFICATION:'"><script>'}));
 }finally{await rm(dir,{recursive:true,force:true})}
});
