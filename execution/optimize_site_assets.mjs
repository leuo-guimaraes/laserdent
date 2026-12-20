// Reproducible asset optimization. Install sharp in .tmp/asset-tools; originals are preserved.
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import sharp from '../.tmp/asset-tools/node_modules/sharp/lib/index.js';
await mkdir('assets/images',{recursive:true});await mkdir('assets/fonts',{recursive:true});
const names=new Set();
try{for(const name of Object.keys(JSON.parse(await readFile('assets/images/manifest.json','utf8'))))names.add(name);}catch{/* First optimization reads original HTML. */}
for(const file of ['index.html','tratamentos.html','tecnologia.html']){
 const html=await readFile(file,'utf8');for(const m of html.matchAll(/(?:src|data-lightbox)="Fotos\/([^"]+)"|url\('Fotos\/([^']+)'\)/g))names.add(m[1]||m[2]);
}
const map={};
for(const name of names){
 if(!/\.(?:jpe?g|png)$/i.test(name))continue;
 const slug=name.replace(/\.[^.]+$/,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const out=`assets/images/${slug}.webp`,source=`Fotos/${name}`;
 const size=await sharp(source).metadata();
 await sharp(source).rotate().resize({width:name==='logosemfundo.png'?160:1280,withoutEnlargement:true}).webp({quality:79,effort:5}).toFile(out);
 let small=null;if(name!=='logosemfundo.png'){small=`assets/images/${slug}-640.webp`;await sharp(source).rotate().resize({width:640,withoutEnlargement:true}).webp({quality:77,effort:5}).toFile(small);}
 map[name]={src:out,small,width:Math.min(name==='logosemfundo.png'?160:1280,size.width),height:Math.round(size.height*Math.min(1,(name==='logosemfundo.png'?160:1280)/size.width))};
 console.log(`${name}: ${(await stat(source)).size} -> ${(await stat(out)).size}`);
}
await sharp('Fotos/sol-ola.png').resize({width:192}).webp({quality:84,effort:5}).toFile('assets/images/sol.webp');
await sharp('Fotos/sol-acenando.gif',{animated:true}).resize({width:192}).webp({quality:78,effort:5,loop:0}).toFile('assets/images/sol-acenando.webp');
await writeFile('.tmp/asset-map.json',JSON.stringify(map,null,2));
await writeFile('assets/images/manifest.json',JSON.stringify(map,null,2));
console.log('Sol static/animated:',(await stat('assets/images/sol.webp')).size,(await stat('assets/images/sol-acenando.webp')).size);
