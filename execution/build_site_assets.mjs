// Compact publishable assets. Owner edits in styles.css remain untouched and unstaged.
import{readFile,writeFile,mkdir}from'node:fs/promises';import{execFileSync}from'node:child_process';
import{transform}from'../.tmp/asset-tools/node_modules/esbuild/lib/main.js';
await mkdir('assets/site',{recursive:true});
const base=execFileSync('git',['show','HEAD:styles.css'],{encoding:'utf8'});
const css=base.replaceAll("url('Fotos/recepção.jpg')","url('/assets/images/recepcao.webp')")+'\n'+await readFile('site-performance.css','utf8');
await writeFile('assets/site/styles.css',(await transform(css,{loader:'css',minify:true})).code);
for(const file of ['script.js','analytics-consent.js','clinic-assistant.js','site-tracking.js'])await writeFile('assets/site/'+file,(await transform(await readFile(file,'utf8'),{loader:'js',minify:true,target:'es2020'})).code);
for(const file of ['index.html','tratamentos.html','.tmp/ads-index/tratamentos.html','tecnologia.html','odontologia-integrativa.html','tratamento-de-canal.html','implantes-dentarios.html']){
 let html=await readFile(file,'utf8');html=html.replace(/<link[^>]*href="\/?styles\.css"[^>]*>/,'<link rel="stylesheet" href="/assets/site/styles.css">').replace(/<link[^>]*href="\/site-performance\.css"[^>]*>/,'');
 html=html.replaceAll('src="/script.js?v=ads1"','src="/assets/site/script.js"').replaceAll('src="/site-tracking.js"','src="/assets/site/site-tracking.js"');
 html=html.replace(/<script src="https:\/\/cdn.jsdelivr.net\/npm\/@supabase\/supabase-js@2"><\/script>/,'<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.105.3" defer></script>').replace(/<script src="supabase-config.js\?v=2"><\/script>/,'<script src="/supabase-config.js?v=2" defer></script>');
 if(!html.includes('inter-latin.woff2'))html=html.replace('</head>','<link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin></head>');
 await writeFile(file,html);
}
