/* Mixed-source testimonials; Google content lives only in this page's memory. */
(() => {
 const track=document.getElementById('testimonialsTrack'),dots=document.getElementById('testimonialDots');
 const carousel=document.querySelector('.testimonials__carousel'),prev=document.getElementById('testimonialPrev'),next=document.getElementById('testimonialNext');
 if(!track||!dots||!carousel||!prev||!next)return;
 const controls=carousel.querySelector('.testimonials__controls'),empty=document.getElementById('testimonialsEmpty');
 let site=[],google=[],current=0,total=0,started=false,visible=false,hovered=false,focused=false;
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 function safeUrl(value,avatar=false){try{const u=new URL(value);return u.protocol==='https:'&&(avatar?u.hostname.endsWith('.googleusercontent.com'):u.hostname==='google.com'||u.hostname.endsWith('.google.com')||u.hostname==='g.page')?u.href:null;}catch{return null;}}
 function link(text,url,cls){const n=el('a',cls,text);n.href=url;n.target='_blank';n.rel='noopener noreferrer';return n;}
 function attribution(){const n=el('span','google-maps-attribution','Google Maps');n.translate=false;return n;}
 function badge(source){const n=el('div','testimonial-card__source');if(source==='google')n.append(attribution());else n.textContent='Depoimento enviado pelo site';return n;}
 function goTo(index){
  if(!total)return;current=(index+total)%total;track.style.transform=`translateX(-${current*100}%)`;
  [...dots.children].forEach((d,i)=>{d.classList.toggle('active',i===current);d.setAttribute('aria-current',String(i===current));});
  [...track.children].forEach((card,i)=>{card.inert=i!==current;card.setAttribute('aria-hidden',String(i!==current));});
 }
 function render(){
  // Interleave sources without changing either source's internal ordering or average.
  const merged=[];for(let i=0;i<Math.max(site.length,google.length);i++){if(site[i])merged.push(site[i]);if(google[i])merged.push(google[i]);}
  total=merged.length;track.replaceChildren();dots.replaceChildren();controls.hidden=total<2;empty.hidden=total>0;
  if(!total){current=0;track.style.transform='';return;}
  merged.forEach((review,i)=>{
   const card=el('article','testimonial-card'+(review.source==='google'?' testimonial-card--google':''));card.dataset.source=review.source;
   card.setAttribute('role','group');card.setAttribute('aria-label',`Depoimento ${i+1} de ${total}`);
   card.append(badge(review.source));
   const rating=Number(review.stars);if(rating>=1&&rating<=5){const stars=el('div','testimonial-card__stars','★'.repeat(Math.round(rating)));stars.setAttribute('aria-label',`${rating} de 5 estrelas`);card.append(stars);}
   card.append(el('p','testimonial-card__text',review.text||'O autor deixou uma avaliação em estrelas, sem comentário.'));
   const author=el('div','testimonial-card__author'),initials=String(review.name||'').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
   const avatar=el('div','testimonial-card__avatar',initials),photo=review.source==='google'?safeUrl(review.avatarUrl,true):null;
   if(photo){const image=el('img');image.src=photo;image.alt='Foto de '+review.name;image.width=48;image.height=48;image.loading='lazy';image.referrerPolicy='no-referrer';image.addEventListener('error',()=>avatar.replaceChildren(document.createTextNode(initials)),{once:true});avatar.replaceChildren(image);}
   const identity=el('div','testimonial-card__identity'),authorUrl=review.source==='google'?safeUrl(review.authorUrl):null;
   identity.append(authorUrl?link(review.name,authorUrl,'testimonial-card__name'):el('strong',null,review.name));
   if(review.date)identity.append(el('span','testimonial-card__date',review.date));author.append(avatar,identity);card.append(author);
   const reviewUrl=review.source==='google'?safeUrl(review.reviewUrl):null;if(reviewUrl)card.append(link('Ver avaliação no Google Maps',reviewUrl,'testimonial-card__original'));
   track.append(card);const dot=el('button','testimonials__dot');dot.type='button';dot.setAttribute('aria-label','Ver depoimento '+(i+1));dot.addEventListener('click',()=>goTo(i));dots.append(dot);
  });goTo(Math.min(current,total-1));
 }
 async function loadSite(){
  try{if(typeof supabaseClient==='undefined'||!supabaseClient)return;
   const {data,error}=await supabaseClient.from('testimonials').select('id,name,text,stars,date,status').eq('status','approved').order('date',{ascending:false});if(error)return;
   site=(data||[]).filter(r=>r.status==='approved').map(r=>({id:r.id,source:'site',name:r.name||'Paciente',text:r.text||'',stars:r.stars,date:r.date&&!Number.isNaN(Date.parse(r.date))?new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'}).format(new Date(r.date)):''}));render();
  }catch{/* Keep the other source available without exposing internal errors. */}
 }
 function showGoogleSummary(data){
  const summary=document.getElementById('googleReviewsSummary');summary.replaceChildren();
  if(Number.isFinite(data.rating)&&data.rating>=1&&data.rating<=5){
   const info=el('div','google-reviews-summary__rating');info.append(attribution(),el('strong',null,data.rating.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+' / 5'));
   info.append(el('span',null,Number(data.count).toLocaleString('pt-BR')+' avaliações no Google'));summary.append(info);
  }
  const mapsUrl=safeUrl(data.mapsUrl);if(mapsUrl)summary.append(link('Ver todas no Google',mapsUrl,'google-reviews-summary__link'));
  for(const provider of data.attributions||[]){const url=safeUrl(provider.url);if(provider.name)summary.append(url?link(provider.name,url,'google-maps-attribution'):el('span','google-maps-attribution',provider.name));}
  summary.hidden=!summary.childElementCount;document.getElementById('googleReviewsPolicy').hidden=false;
  const writeUrl=safeUrl(data.writeUrl);if(writeUrl)document.getElementById('googleReviewWrite').href=writeUrl;
 }
 async function loadGoogle(){
  if(started)return;started=true;
  try{const response=await fetch('/api/google-reviews',{signal:AbortSignal.timeout(7500),cache:'no-store',credentials:'same-origin'});if(!response.ok)return;const data=await response.json();if(!data.configured||data.status!=='ready')return;
   google=(data.reviews||[]).filter(r=>r.source==='google'&&safeUrl(r.reviewUrl)&&Number(r.stars)>=1&&Number(r.stars)<=5).slice(0,5);showGoogleSummary(data);render();
  }catch{/* Missing configuration or a temporary Google error never removes site reviews. */}
 }
 prev.addEventListener('click',()=>goTo(current-1));next.addEventListener('click',()=>goTo(current+1));
 carousel.addEventListener('mouseenter',()=>hovered=true);carousel.addEventListener('mouseleave',()=>hovered=false);
 carousel.addEventListener('focusin',()=>focused=true);carousel.addEventListener('focusout',()=>focused=carousel.contains(document.activeElement));
 carousel.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();goTo(current-1);}if(e.key==='ArrowRight'){e.preventDefault();goTo(current+1);}});
 setInterval(()=>{if(total>1&&visible&&!hovered&&!focused&&!document.hidden&&!reduceMotion.matches)goTo(current+1);},6000);
 const section=document.getElementById('depoimentos');if('IntersectionObserver'in window){new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)loadGoogle();},{threshold:0.05}).observe(section);}else{visible=true;loadGoogle();}
 render();loadSite();
})();
