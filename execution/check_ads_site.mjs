import{servicePages}from'./service-pages-data.mjs';
// Public-site checks with synthetic leads; all external services and sends are intercepted.
import assert from 'node:assert/strict';import{createRequire}from'node:module';import{writeFile}from'node:fs/promises';
const require=createRequire(import.meta.url),{chromium}=require('C:/Users/leona/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({channel:'chrome',headless:true});const base=process.env.AUDIT_BASE||'http://127.0.0.1:4175';
try{for(const width of[390,1440]){const c=await browser.newContext({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500});
 await c.addInitScript(()=>{window.fakeLeads=[];window.opened=[];window.open=url=>{window.opened.push(url);return null;};window.supabase={createClient:()=>({from:()=>({select(){return this;},eq(){return this;},order:async()=>({data:[],error:null}),insert:async()=>({error:null})}),functions:{invoke:async(name,{body})=>{window.fakeLeads.push(body);return{data:{ok:true},error:null};}}})};});
 await c.route('**/*',r=>{const u=new URL(r.request().url());if(u.pathname==='/api/google-reviews')return r.fulfill({json:{configured:false,status:'not_configured',reviews:[]}});if(u.origin===new URL(base).origin){if(u.pathname==='/api/clinic-assistant')return r.fulfill({json:{reply:'A recepção ajuda você a agendar pelo WhatsApp.',topic:'agendamento',mode:'local'}});return r.continue();}if(u.hostname==='cdn.jsdelivr.net'||u.hostname==='www.googletagmanager.com')return r.fulfill({contentType:'application/javascript',body:''});return r.abort();});
 for(const path of['/','/tratamentos','/tecnologia',...servicePages.map(p=>'/'+p.slug)]){
  const page=await c.newPage(),errors=[],missing=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url());});await page.goto(base+path+(path==='/'?'?utm_source=google&utm_medium=cpc&utm_campaign=teste':''),{waitUntil:'networkidle'});
  assert.equal(await page.locator('h1').count(),1,path+' H1');assert.equal(await page.locator('link[rel=canonical]').count(),1);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,path+' overflow');
  const broken=await page.evaluate(()=>[...document.querySelectorAll('a[href]')].filter(e=>{const u=new URL(e.href);return u.origin===location.origin&&u.pathname===location.pathname&&u.hash&&!document.getElementById(u.hash.slice(1));}).map(e=>e.href));assert.deepEqual(broken,[]);
  await page.locator('.analytics-consent').waitFor({state:'attached'});
  if(await page.getByRole('button',{name:'Aceitar',exact:true}).isVisible())await page.getByRole('button',{name:'Aceitar',exact:true}).click();
  if(width===390){await page.locator('#menuToggle').click();assert(await page.locator('#mobileNavOverlay').evaluate(e=>e.classList.contains('active')));await page.locator('#menuToggle').click();}
  if(path==='/tratamentos'){assert.equal(await page.locator('a.treatment-card').count(),10);const card=page.locator('a.treatment-card').first();await card.focus();assert(await card.evaluate(e=>e===document.activeElement));}
  if(path==='/'){
   await page.locator('#formName').fill('Pessoa Fictícia');await page.locator('#formEmail').fill('teste@example.test');await page.locator('#formPhone').fill('41923456789');await page.locator('#formTreatment').selectOption({index:1});await page.locator('#formMessage').fill('Mensagem fictícia privada');await page.locator('#formConsent').check();await page.locator('#formSubmitBtn').click();await page.waitForFunction(()=>window.fakeLeads.length===1);
   assert((await page.evaluate(()=>window.opened[0])).startsWith('https://wa.me/'));assert.equal(await page.locator('#formWhatsApp').evaluate(e=>e.tagName),'BUTTON');
   const events=await page.evaluate(()=>window.dataLayer.filter(e=>e[0]==='event').map(e=>[e[1],e[2]]));assert.equal(events.filter(e=>e[0]==='generate_lead').length,1);assert(!JSON.stringify(events).includes('Fictícia'));assert(!JSON.stringify(events).includes('privada'));assert(!JSON.stringify(events).includes('923456789'));
   await page.locator('.clinic-assistant-launcher').click();await page.getByRole('button',{name:'Concordo e iniciar',exact:true}).click();await page.locator('#clinic-assistant-question').fill('Como agendar?');await page.locator('#clinic-assistant button[type=submit]').click();await page.getByText('A recepção ajuda você a agendar pelo WhatsApp.',{exact:true}).waitFor();await page.getByRole('button',{name:'Fechar atendimento',exact:true}).click();
   await page.locator('.analytics-preferences').click();await page.getByRole('button',{name:'Recusar',exact:true}).click();const before=await page.evaluate(()=>window.dataLayer.length);await page.evaluate(()=>window.laserdentTrack('contact_click',{channel:'whatsapp',placement:'page'}));assert.equal(await page.evaluate(()=>window.dataLayer.length),before);
   await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:`.tmp/ads-audit/improved-home-${width}.png`});
  }
  if(path==='/tratamento-de-canal'){
   await page.locator('.analytics-preferences').click();await page.getByRole('button',{name:'Aceitar',exact:true}).click();
   assert.equal(await page.locator('#contato .contact__wrapper').count(),1);assert.equal(await page.locator('.footer__grid').count(),1);
   await page.locator('#formName').fill('Contato Fictício');await page.locator('#formEmail').fill('contato@example.test');await page.locator('#formPhone').fill('41923456789');await page.locator('#formTreatment').selectOption('endodontia');await page.locator('#formMessage').fill('Teste privado do formulário compartilhado');await page.locator('#formConsent').check();await page.locator('#formSubmitBtn').click();await page.waitForFunction(()=>window.fakeLeads.length===1);assert((await page.evaluate(()=>window.opened[0])).startsWith('https://wa.me/'));
   const events=await page.evaluate(()=>window.dataLayer.filter(e=>e[0]==='event'));assert.equal(events.filter(e=>e[1]==='generate_lead').length,1);assert(!JSON.stringify(events).includes('Fictício'));assert(!JSON.stringify(events).includes('compartilhado'));
  }
  assert.deepEqual(errors,[],path+' browser errors');assert.deepEqual(missing,[],path+' missing assets');await page.close();
 }
 await c.close();console.log(`PASS ${width}: 13 pages, clean anchors/H1/canonical, no JS errors/overflow/missing assets, mobile menu, cards/keyboard, synthetic lead persistence, consent-only events without personal data, WhatsApp handoff and Sol chat.`);
}}finally{await browser.close();}
