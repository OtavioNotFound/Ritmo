import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {JSDOM} from 'jsdom';
import {pages} from '../marketing/content.mjs';
import {generateMarketing,seoConfig,renderPage} from '../scripts/marketing.mjs';
test('marketing pages: HTML without JavaScript, accessible landmarks, links and distinct metadata',()=>{
 const titles=new Set(),desc=new Set(),routes=new Set(pages.map(p=>'/conheca/'+p.slug));
 for(const p of pages){
  const doc=new JSDOM(renderPage(p,{index:false})).window.document;
  assert.equal(doc.documentElement.lang,'pt-BR');
  assert.equal(doc.querySelectorAll('h1').length,1);
  assert.equal(doc.querySelectorAll('main').length,1);
  assert.equal(doc.querySelector('a.skip').getAttribute('href'),'#conteudo');
  assert(doc.querySelector('#conteudo').textContent.includes(p.heading));
  assert.equal(doc.querySelectorAll('script').length,0);
  assert.equal(doc.querySelectorAll('nav [aria-current="page"]').length,1);
  assert.equal(doc.querySelector('meta[name=robots]').content,'noindex, follow');
  assert.equal(doc.querySelector('link[rel=canonical]'),null);
  assert.equal(doc.querySelector('meta[property="og:title"]').content,doc.title);
  for(const a of doc.querySelectorAll('a[href^="/conheca/"]'))assert(routes.has(a.getAttribute('href')));
  for(const img of doc.querySelectorAll('img')){assert(img.hasAttribute('alt'));assert(img.hasAttribute('width'));assert(img.hasAttribute('height'))}
  titles.add(doc.title);desc.add(doc.querySelector('meta[name=description]').content);
 }
 assert.equal(titles.size,pages.length);assert.equal(desc.size,pages.length);
});
test('robots/sitemap: preview stays noindex; only explicitly approved production advertises public pages',async()=>{
 const out=await mkdtemp(join(tmpdir(),'ritmo-marketing-'));
 const env={RITMO_SEO_INDEX:'1',RITMO_PUBLIC_RELEASE_APPROVED:'1',RITMO_MODE:'production',RITMO_PUBLIC_ORIGIN:'https://ritmo.example',VERCEL_ENV:'production'};
 try{
  assert.throws(()=>seoConfig({...env,VERCEL_ENV:'preview'}));
  assert.throws(()=>seoConfig({...env,RITMO_PUBLIC_RELEASE_APPROVED:'0'}));
  assert.throws(()=>seoConfig({...env,RITMO_PUBLIC_ORIGIN:'http://ritmo.example'}));
  assert.throws(()=>seoConfig({...env,RITMO_PUBLIC_ORIGIN:'https://ritmo.example/path'}));
  await generateMarketing(out,env);
  const xml=await readFile(join(out,'sitemap.xml'),'utf8');
  assert.equal((xml.match(/<loc>/g)||[]).length,pages.length);
  for(const p of pages){let html=await readFile(join(out,'conheca',p.slug,'index.html'),'utf8');assert(html.includes('content="index, follow"'));assert(html.includes('href="https://ritmo.example/conheca/'+p.slug+'"'));assert(xml.includes('https://ritmo.example/conheca/'+p.slug))}
  assert(!xml.includes('/api/')&&!xml.includes('entrar=1')&&!xml.includes('privacidade.html'));
  assert((await readFile(join(out,'robots.txt'),'utf8')).includes('Sitemap: https://ritmo.example/sitemap.xml'));
  await generateMarketing(out,{VERCEL_ENV:'preview'});
  await assert.rejects(access(join(out,'sitemap.xml')));
  assert((await readFile(join(out,'conheca/index.html'),'utf8')).includes('noindex, follow'));
 }finally{await rm(out,{recursive:true,force:true})}
});
