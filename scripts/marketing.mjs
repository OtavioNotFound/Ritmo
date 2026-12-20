import {mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {pages} from '../marketing/content.mjs';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const route=slug=>'/conheca/'+slug;
export function seoConfig(env={}){
 if(env.RITMO_SEO_INDEX!=='1')return {index:false,origin:null};
 if(!((env.RITMO_PUBLIC_RELEASE_APPROVED==='1'&&env.RITMO_MODE==='production')||(env.RITMO_BETA_RELEASE_APPROVED==='1'&&env.RITMO_MODE==='public-beta'))||
    (env.VERCEL_ENV&&env.VERCEL_ENV!=='production'))throw Error('Indexação requer aprovação e ambiente de produção.');
 const u=new URL(env.RITMO_PUBLIC_ORIGIN);
 if(u.protocol!=='https:'||u.href!==u.origin+'/'||u.username||u.password||u.hostname==='localhost')throw Error('Origem pública HTTPS inválida.');
 return {index:true,origin:u.origin};
}
export const sitemap=origin=>'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+esc(origin+route(p.slug))+'</loc></url>').join('')+'</urlset>\n';
export function renderPage(p,config){
 const canonical=config.index?config.origin+route(p.slug):null;
 const meta=canonical?'<link rel="canonical" href="'+esc(canonical)+'"><meta property="og:url" content="'+esc(canonical)+'">':'';
 const nav=pages.map(x=>'<a href="'+route(x.slug)+'"'+(x.slug===p.slug?' aria-current="page"':'')+'>'+esc(x.nav)+'</a>').join('');
 const sections=p.sections.map((s,i)=>'<article class="feature"><div class="feature-accent" aria-hidden="true"></div><h2>'+esc(s.title)+'</h2><p>'+esc(s.body)+'</p>'+(s.link?'<a class="more" href="'+route(s.link)+'">'+esc(s.label)+'</a>':'')+'</article>').join('');
 return '<!doctype html>\n<html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(p.title)+'</title><meta name="description" content="'+esc(p.description)+'"><meta name="robots" content="'+(config.index?'index, follow':'noindex, follow')+'"><meta property="og:type" content="website"><meta property="og:site_name" content="Ritmo"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="'+esc(p.title)+'"><meta property="og:description" content="'+esc(p.description)+'"><meta name="twitter:card" content="summary">'+meta+'<meta name="theme-color" content="#f9f7f1"><link rel="icon" type="image/svg+xml" href="/ritmo.svg"><link rel="stylesheet" href="/conheca/marketing.css"></head><body><a class="skip" href="#conteudo">Pular para o conteúdo</a><header class="header"><a class="brand" href="/conheca/" aria-label="Ritmo, início"><img src="/ritmo.svg" width="44" height="44" alt=""><span>ritmo.</span></a><nav aria-label="Navegação do site">'+nav+'</nav><a class="button outline" href="/?entrar=1">Entrar no Ritmo</a></header><main id="conteudo" tabindex="-1"><section class="hero"><div class="hero-copy"><p class="eyebrow">'+esc(p.eyebrow)+'</p><h1>'+esc(p.heading)+'</h1><p class="lead">'+esc(p.lead)+'</p><a class="button primary" href="/?entrar=1">Experimentar o Ritmo</a><p class="note">'+(config.index?'Ritmo em fase beta.':'Ambiente de apresentação · utilize somente dados fictícios.')+'</p></div><div class="illustration" aria-hidden="true"><div class="ill-card ill-top"><span class="dot"></span><span>Conhecimento da equipe</span></div><div class="ill-card ill-mid"><span class="check">✓</span><div><strong>Uma etapa de cada vez</strong><span class="line"></span><span class="line short"></span></div></div><div class="ill-card ill-bottom"><span class="dot mint"></span><span>Dúvidas e apoio</span></div></div></section><section class="features" aria-label="Conheça os recursos">'+sections+'</section><section class="cta"><h2>Conhecimento acessível para toda a equipe.</h2><p>Veja como o Ritmo organiza o trabalho na prática.</p><a class="button primary" href="/?entrar=1">Acessar a plataforma</a></section></main><footer><a class="brand" href="/conheca/"><img src="/ritmo.svg" width="36" height="36" alt=""><span>ritmo.</span></a><nav aria-label="Informações legais"><a href="/privacidade.html">Privacidade</a><a href="/termos.html">Termos</a></nav><p>Ritmo · Beta empresarial</p></footer></body></html>\n';
}
export async function generateMarketing(out,env=process.env){
 const c=seoConfig(env);
 for(const p of pages){const dir=join(out,'conheca',p.slug);await mkdir(dir,{recursive:true});await writeFile(join(dir,'index.html'),renderPage(p,c))}
 await writeFile(join(out,'conheca','marketing.css'),await readFile(new URL('../marketing/marketing.css',import.meta.url)));
 const verification=env.GOOGLE_SITE_VERIFICATION;
 if(verification){if(!/^[A-Za-z0-9_-]{10,200}$/.test(verification))throw Error('Verificação Google inválida.');const root=join(out,'index.html');const html=await readFile(root,'utf8');await writeFile(root,html.replace('</head>','<meta name="google-site-verification" content="'+verification+'"></head>'));}
 await writeFile(join(out,'robots.txt'),'User-agent: *\nDisallow: /api/\n'+(c.index?'Sitemap: '+c.origin+'/sitemap.xml\n':''));
 if(c.index)await writeFile(join(out,'sitemap.xml'),sitemap(c.origin));else await rm(join(out,'sitemap.xml'),{force:true});
 return c;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){console.log('Marketing:',await generateMarketing(resolve(process.argv[2]||'dist')))}
