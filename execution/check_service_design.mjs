import{servicePages}from'./service-pages-data.mjs';
// Visual regression checks: local/public static pages, no forms, messages or paid API calls.
import assert from 'node:assert/strict';import{createRequire}from'node:module';import{mkdir,writeFile}from'node:fs/promises';
const require=createRequire(import.meta.url),{chromium}=require('C:/Users/leona/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base=process.env.AUDIT_BASE||'http://127.0.0.1:4175',browser=await chromium.launch({channel:'chrome',headless:true});await mkdir('.tmp/service-design',{recursive:true});const results=[];
function luminance(rgb){const v=rgb.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722;}
try{for(const width of[390,1440])for(const path of[...servicePages.map(p=>p.slug),'tratamentos']){
 const c=await browser.newContext({viewport:{width,height:1000}});await c.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'/'+path,{waitUntil:'networkidle'});
 await p.getByRole('button',{name:'Recusar',exact:true}).click();await p.evaluate(()=>document.fonts.ready);
 const design=await p.evaluate(()=>{const h=document.querySelector('h1'),hero=document.querySelector('.landing-hero'),s=getComputedStyle(h);return{color:s.color,background:hero?getComputedStyle(hero).backgroundColor:null,fontSize:s.fontSize,overflow:document.documentElement.scrollWidth>innerWidth,buttons:[...document.querySelectorAll('.service-links a')].map(a=>({decoration:getComputedStyle(a).textDecorationLine,radius:getComputedStyle(a).borderRadius}))};});
 assert(!design.overflow,path+' horizontal overflow');if(design.background){const contrast=(Math.max(luminance(design.color),luminance(design.background))+.05)/(Math.min(luminance(design.color),luminance(design.background))+.05);assert(contrast>=7,path+' heading contrast');design.contrast=Number(contrast.toFixed(1));}
 if(path==='tratamentos'){assert.equal(await p.locator('a.treatment-card').count(),10);assert.equal(await p.locator('.section__header>.service-links').count(),0);const links=await p.locator('a.treatment-card').evaluateAll(es=>es.map(e=>e.getAttribute('href')));assert.deepEqual(links.sort(),servicePages.map(p=>'/'+p.slug).sort());}
 if(path!=='tratamentos'){
  assert.equal(await p.locator('.service-story').count(),2,path+' editorial sections');
  assert.equal(await p.locator('.service-process__list>li').count(),3,path+' care stages');
  const photos=await p.locator('.landing-hero img,.service-photo img').evaluateAll(images=>images.map(i=>({src:i.getAttribute('src'),alt:i.alt,lazy:i.loading,width:i.getAttribute('width'),height:i.getAttribute('height')})));
  assert.equal(photos.length,3);assert.equal(new Set(photos.map(i=>i.src)).size,3,path+' distinct photos');assert(photos.every(i=>i.alt&&i.width&&i.height));assert(photos.slice(1).every(i=>i.lazy==='lazy'));
  for(const photo of await p.locator('.service-photo img').all()){await photo.scrollIntoViewIfNeeded();await photo.evaluate(i=>i.decode());assert(await photo.evaluate(i=>i.naturalWidth>0));}
  await p.locator('#duvidas details').first().locator('summary').click();assert(await p.locator('#duvidas details').first().evaluate(e=>e.open));
  for(const target of ['#sobre','#etapas','#duvidas']){await p.locator('.service-jump a[href="'+target+'"]').click();await p.waitForFunction(selector=>{const top=document.querySelector(selector).getBoundingClientRect().top;return top>=0&&top<260;},target);}
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForFunction(()=>scrollY===0);
 }
 assert.deepEqual(errors,[]);await p.screenshot({path:`.tmp/service-design/${path}-${width}.png`,fullPage:true});await p.screenshot({path:`.tmp/service-design/${path}-${width}-top.png`});results.push({path,width,...design});await c.close();
}}finally{await browser.close();}await writeFile('.tmp/service-design/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results.map(r=>({path:r.path,width:r.width,contrast:r.contrast,overflow:r.overflow,buttons:r.buttons.length}))));
