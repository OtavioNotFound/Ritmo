import {mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {pages} from '../marketing/content.mjs';
import {renderPage,sitemap} from './marketing.mjs';

export function publicMarketingConfig(env={}){
 const index=env.RITMO_MARKETING_PUBLIC==='1';
 const raw=env.RITMO_MARKETING_ORIGIN||env.RENDER_EXTERNAL_URL;
 if(index&&!raw)throw Error('Informe a origem estável do site de divulgação.');
 const origin=raw?new URL(raw):null;
 if(origin&&(origin.protocol!=='https:'||origin.href!==origin.origin+'/'||origin.username||origin.password||origin.hostname==='localhost'))throw Error('Origem pública HTTPS inválida.');
 const verification=env.GOOGLE_SITE_VERIFICATION||'';
 if(verification&&!/^[A-Za-z0-9_-]{10,200}$/.test(verification))throw Error('Código de verificação do Google inválido.');
 return {index,origin:origin?.origin??null,standalone:true,verification};
}
export function renderStandalone(p,c){
 const next=p.slug==='operacoes/'?'/acessibilidade/':'/operacoes/';
 let html=renderPage(p,c)
  .replaceAll('/conheca/','/')
  .replace('<a class="button outline" href="/?entrar=1">Entrar no Ritmo</a>','')
  .replace('<a class="button primary" href="/?entrar=1">Experimentar o Ritmo</a>', '<a class="button primary" href="'+next+'">Conhecer os recursos</a>')
  .replace('<a class="button primary" href="/?entrar=1">Acessar a plataforma</a>', '<a class="button primary" href="'+next+'">Conhecer os recursos</a>')
  .replace('Veja como o Ritmo organiza o trabalho na prática.','Conheça os dois pilares do produto em desenvolvimento.')
  .replace('Ritmo em fase beta.','Produto em beta fechado. Acesso empresarial por convite; cadastros públicos ainda indisponíveis.')
  .replace('Ambiente de apresentação · utilize somente dados fictícios.','Produto em beta fechado. Acesso empresarial por convite; cadastros públicos ainda indisponíveis.')
  .replace('<a href="/termos.html">Termos</a>','');
 if(c.verification)html=html.replace('</head>','<meta name="google-site-verification" content="'+c.verification+'"></head>');
 return html;
}
export async function generatePublicMarketing(out,env=process.env){
 const c=publicMarketingConfig(env);
 // Dedicated output only: never copy API, app bundle, database, demo credentials, or repo config.
 await mkdir(out,{recursive:true});
 for(const p of pages){const dir=join(out,p.slug);await mkdir(dir,{recursive:true});await writeFile(join(dir,'index.html'),renderStandalone(p,c))}
 await writeFile(join(out,'marketing.css'),await readFile(new URL('../marketing/marketing.css',import.meta.url)));
 await writeFile(join(out,'ritmo.svg'),await readFile(new URL('../public/ritmo.svg',import.meta.url)));
 await writeFile(join(out,'robots.txt'),'User-agent: *\nDisallow: /api/\n'+(c.index?'Sitemap: '+c.origin+'/sitemap.xml\n':''));
 if(c.index)await writeFile(join(out,'sitemap.xml'),sitemap(c.origin).replaceAll('/conheca/','/'));else await rm(join(out,'sitemap.xml'),{force:true});
 const simple=(title,body)=>'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, follow"><title>'+title+' | Ritmo</title><link rel="stylesheet" href="/marketing.css"></head><body><main class="hero"><div><h1>'+title+'</h1>'+body+'<p><a href="/">Voltar à apresentação</a></p></div></main></body></html>';
 await writeFile(join(out,'privacidade.html'),simple('Privacidade da apresentação','<p>Este site apresenta o Ritmo, produto em beta. Não oferece cadastro, recebe formulários ou usa rastreadores próprios. O provedor de hospedagem pode tratar registros técnicos de acesso para entregar e proteger o site. A plataforma empresarial funciona em ambiente separado.</p>'));
 await writeFile(join(out,'404.html'),simple('Página não encontrada','<p>O conteúdo solicitado não está disponível.</p>'));
 return c;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const out=resolve(process.argv[2]||'dist-marketing');
 if(out!==resolve('dist-marketing'))throw Error('Use somente o diretório dedicado dist-marketing.');
 await rm(out,{recursive:true,force:true});console.log('Apresentação pública:',await generatePublicMarketing(out));
}
