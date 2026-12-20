import {servicePageContent} from './service-page-content.mjs';
import {servicePages} from './service-pages-data.mjs';
import {readFile,writeFile} from 'node:fs/promises';
const template=await readFile('tratamentos.html','utf8');
// Include the existing mobile navigation, without copying the treatment content.
const navEnd=template.indexOf('</nav>',template.indexOf('mobile-nav-overlay'));
const nav=template.slice(template.indexOf('<header'),navEnd+6)+'</div>';
const home=await readFile('index.html','utf8');
const homeContact=home.match(/<section class="section section--light" id="contato">[\s\S]*?<\/section>/)[0].replace('Odontologia Integrativa / Neural','Odontologia Integrativa');
const homeFooter=home.match(/<footer class="footer">[\s\S]*?<\/footer>/)[0].replaceAll('href="#hero"','href="/#hero"').replaceAll('href="#sobre"','href="/#sobre"').replaceAll('href="#depoimentos"','href="/#depoimentos"');
const schema=JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const pages=servicePages;
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const manifest=Object.values(JSON.parse(await readFile('assets/images/manifest.json','utf8')));
function brandedTitle(title){const words=title.split(' ');return escape(words.slice(0,-1).join(' '))+' <span class="text-gradient">'+escape(words.at(-1))+'</span>';}
function feature(block,index){
 const asset=manifest.find(a=>a.src==='assets/images/'+block.image+'.webp');
 if(!asset)throw new Error('Missing photo '+block.image);
 return `<section class="section section--light service-story ${index%2?'service-story--tint':''}"${index===0?' id="sobre"':''}><div class="container service-story__grid ${index%2?'service-story__grid--reverse':''}"><div class="service-story__copy"><span class="section__tag">${index===0?'Conheça o atendimento':'Cuidado em cada etapa'}</span><h2 class="section__title">${brandedTitle(block.title)}</h2>${block.paragraphs.map(t=>'<p>'+escape(t)+'</p>').join('')}</div><figure class="service-photo"><img src="/${asset.src}" srcset="/${asset.small} 640w, /${asset.src} ${asset.width}w" sizes="(max-width:760px) calc(100vw - 40px), 520px" width="${asset.width}" height="${asset.height}" alt="${escape(block.alt)}" loading="lazy" decoding="async"><figcaption>${escape(block.caption)}</figcaption></figure></div></section>`;
}
const wa='https://wa.me/5541992513035?text='+encodeURIComponent('Olá! Gostaria de solicitar uma avaliação na Laserdent.');
for(const original of pages){
 const content=servicePageContent[original.slug];
 if(!content)throw new Error('Missing content '+original.slug);
 const p={...original,faq:[...content.faq,...original.faq.filter(([q])=>!content.faq.some(([cq])=>cq===q))]};
 if(content.informational){p.heading='Terapia Neural: informações e limites';p.title='Terapia Neural: informações e limites | LASERdent';p.description='Entenda o termo Terapia Neural e consulte o posicionamento do CFO. Informações para conversar sobre saúde bucal com clareza.';p.intro='Informação para entender o termo, conhecer o posicionamento do Conselho Federal de Odontologia e conversar sobre saúde bucal com a equipe.';p.faq=content.faq;}
 const heroAsset=manifest.find(a=>a.src==='assets/images/'+p.image+'.webp');
 const heroClass=heroAsset.height>heroAsset.width?' class="landing-hero__portrait"':'';
 const contactLabel=content.informational?'Tirar dúvidas com a recepção':'Solicitar avaliação pelo WhatsApp';
 const breadcrumb={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Início',item:'https://www.laserdent.com.br/'},{'@type':'ListItem',position:2,name:p.heading,item:`https://www.laserdent.com.br/${p.slug}`} ]};
 const html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(p.title)}</title><meta name="description" content="${escape(p.description)}"><link rel="canonical" href="https://www.laserdent.com.br/${p.slug}"><meta property="og:title" content="${escape(p.title)}"><meta property="og:description" content="${escape(p.description)}"><meta property="og:type" content="website"><meta property="og:url" content="https://www.laserdent.com.br/${p.slug}"><meta property="og:image" content="https://www.laserdent.com.br/assets/images/${p.image}.webp"><link rel="icon" href="/assets/images/favicon.png"><link rel="preload" href="/assets/fonts/outfit-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/site-performance.css"><link rel="stylesheet" href="/service-pages.css"><script type="application/ld+json">${JSON.stringify(schema)}</script><script type="application/ld+json">${JSON.stringify(breadcrumb)}</script><script src="/site-tracking.js" defer></script><script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.105.3" defer></script><script src="/supabase-config.js?v=2" defer></script><script src="/script.js?v=ads1" defer></script></head><body>${nav}
 <main><section class="landing-hero"><div class="container landing-grid"><div><a class="landing-breadcrumb" href="/tratamentos">Tratamentos da Laserdent</a><h1>${escape(p.heading)}</h1><p>${escape(p.intro)}</p><a class="btn btn--primary btn--lg" href="${wa}" target="_blank" rel="noopener noreferrer">${contactLabel}</a><p class="landing-note">Centro de São José dos Pinhais · Curitiba e Região Metropolitana</p><nav class="service-jump" aria-label="Nesta página"><a href="#sobre">Saiba mais</a><a href="#etapas">Etapas</a><a href="#duvidas">Dúvidas frequentes</a></nav></div><img${heroClass} src="/assets/images/${p.image}.webp" srcset="/assets/images/${p.image}-640.webp 640w, /assets/images/${p.image}.webp 1280w" sizes="(max-width:760px) 100vw, 520px" width="640" height="600" alt="${p.alt}" fetchpriority="high"></div></section>
 ${feature(content.overview,0)}
 <section class="section section--dark service-process" id="etapas"><div class="container"><div class="section__header"><span class="section__tag section__tag--light">Passo a passo</span><h2 class="section__title section__title--light">${content.informational?'Como esclarecer suas <span class="text-gradient">dúvidas</span>':'Como é o <span class="text-gradient">atendimento</span>'}</h2><p class="section__desc section__desc--light">${content.informational?'Uma decisão começa com informação confiável.':'Da primeira conversa aos retornos, entenda o caminho do cuidado.'}</p></div><ol class="service-process__list">${content.steps.map(([h,t],i)=>`<li><span class="service-process__number" aria-hidden="true">0${i+1}</span><h3>${escape(h)}</h3><p>${escape(t)}</p></li>`).join('')}</ol></div></section>
 ${feature(content.detail,1)}
 <section class="section section--light landing-faq" id="duvidas"><div class="container"><div class="section__header"><span class="section__tag">Saiba mais</span><h2 class="section__title">Dúvidas <span class="text-gradient">frequentes</span></h2></div><div class="service-faq-list">${p.faq.map(([q,a])=>`<details><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join('')}</div>
 <aside class="service-reference"><p class="landing-scope">Informações gerais para ajudar na conversa com o profissional. Diagnóstico, indicação, riscos e resultados dependem de avaliação individual.</p>${content.sources.length?`<details><summary>Fontes deste conteúdo</summary><ul>${content.sources.map(source=>`<li><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.label)}</a></li>`).join('')}</ul></details>`:''}</aside></div></section>
 ${homeContact}</main>
 ${homeFooter}<div class="mobile-sticky-cta"><a href="${wa}" target="_blank" rel="noopener noreferrer">${contactLabel}</a></div></body></html>`;
 await writeFile(p.slug+'.html',html);
}
let sitemap=await readFile('sitemap.xml','utf8');for(const p of pages)if(!sitemap.includes('/'+p.slug+'<'))sitemap=sitemap.replace('</urlset>',`  <url><loc>https://www.laserdent.com.br/${p.slug}</loc></url>\n</urlset>`);await writeFile('sitemap.xml',sitemap);
