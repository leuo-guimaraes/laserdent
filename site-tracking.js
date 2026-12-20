// Contact events contain only fixed labels. Never include form values, message text or destination URLs.
(() => {
 if(window.laserdentTrackingReady)return;window.laserdentTrackingReady=true;
 const allowed={contact_click:['channel','placement'],generate_lead:['method']};
 window.laserdentTrack=(event,details={})=>{
  if(!allowed[event]||window.laserdentAnalyticsConsent!=='granted'||typeof window.gtag!=='function')return;
  const safe=Object.fromEntries(allowed[event].filter(k=>typeof details[k]==='string'&&/^[a-z_]{1,40}$/.test(details[k])).map(k=>[k,details[k]]));
  window.gtag('event',event,{...safe,send_to:'G-FKD90KENST'});
 };
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');if(!link)return;
  let url;try{url=new URL(link.href);}catch{return;}
  const channel=url.protocol==='tel:'?'phone':(['wa.me','api.whatsapp.com'].includes(url.hostname)?'whatsapp':null);
  if(!channel)return;
  const placement=link.closest('#clinic-assistant')?'sol':link.closest('.mobile-sticky-cta')?'mobile_bar':link.closest('footer')?'footer':link.closest('.landing-hero')?'landing_hero':'page';
  window.laserdentTrack('contact_click',{channel,placement});
 },true);
})();
