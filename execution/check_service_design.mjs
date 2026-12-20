// Visual regression checks: local/public static pages, no forms, messages or paid API calls.
import assert from 'node:assert/strict';import{createRequire}from'node:module';import{mkdir,writeFile}from'node:fs/promises';
const require=createRequire(import.meta.url),{chromium}=require('C:/Users/leona/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base=process.env.AUDIT_BASE||'http://127.0.0.1:4175',browser=await chromium.launch({channel:'chrome',headless:true});await mkdir('.tmp/service-design',{recursive:true});const results=[];
function luminance(rgb){const v=rgb.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722;}
try{for(const width of[390,1440])for(const path of['odontologia-integrativa','tratamento-de-canal','implantes-dentarios','tratamentos']){
 const c=await browser.newContext({viewport:{width,height:1000}});await c.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'/'+path,{waitUntil:'networkidle'});
 await p.getByRole('button',{name:'Recusar',exact:true}).click();await p.evaluate(()=>document.fonts.ready);
 const design=await p.evaluate(()=>{const h=document.querySelector('h1'),hero=document.querySelector('.landing-hero'),s=getComputedStyle(h);return{color:s.color,background:hero?getComputedStyle(hero).backgroundColor:null,fontSize:s.fontSize,overflow:document.documentElement.scrollWidth>innerWidth,buttons:[...document.querySelectorAll('.service-links a')].map(a=>({decoration:getComputedStyle(a).textDecorationLine,radius:getComputedStyle(a).borderRadius}))};});
 assert(!design.overflow,path+' horizontal overflow');if(design.background){const contrast=(Math.max(luminance(design.color),luminance(design.background))+.05)/(Math.min(luminance(design.color),luminance(design.background))+.05);assert(contrast>=7,path+' heading contrast');design.contrast=Number(contrast.toFixed(1));}else{assert(design.buttons.length>=3);assert(design.buttons.every(b=>b.decoration==='none'));}
 if(path==='tratamentos'){
  const positions=await p.locator('.section__header>.service-links a').evaluateAll(links=>links.map(a=>({y:a.getBoundingClientRect().top,width:a.getBoundingClientRect().width})));
  if(width===1440)assert(positions.every(a=>Math.abs(a.y-positions[0].y)<2),'Desktop treatment links must share one row');
  else assert(positions.every(a=>a.width>=300),'Mobile treatment links must have comfortable width');
 }
 assert.deepEqual(errors,[]);await p.screenshot({path:`.tmp/service-design/${path}-${width}.png`,fullPage:true});await p.screenshot({path:`.tmp/service-design/${path}-${width}-top.png`});results.push({path,width,...design});await c.close();
}}finally{await browser.close();}await writeFile('.tmp/service-design/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results.map(r=>({path:r.path,width:r.width,contrast:r.contrast,overflow:r.overflow,buttons:r.buttons.length}))));
