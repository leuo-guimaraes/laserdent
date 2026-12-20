// Public, read-only Places proxy. Credentials never reach the browser.
const googleUrl=value=>{try{const u=new URL(value);return u.protocol==='https:'&&(u.hostname==='google.com'||u.hostname.endsWith('.google.com')||u.hostname==='g.page')?u.href:null;}catch{return null;}};
const avatarUrl=value=>{try{const u=new URL(value);return u.protocol==='https:'&&u.hostname.endsWith('.googleusercontent.com')?u.href:null;}catch{return null;}};
export function normalizePlace(place,placeId){
 const mapsUrl=googleUrl(place.googleMapsUri)||'https://www.google.com/maps/search/?api=1&query=Laserdent&query_place_id='+encodeURIComponent(placeId);
 const reviews=(Array.isArray(place.reviews)?place.reviews:[]).slice(0,5).map(r=>({
  id:typeof r.name==='string'?r.name:'',source:'google',name:r.authorAttribution?.displayName||'Autor no Google Maps',
  text:r.originalText?.text??r.text?.text??'',stars:Number(r.rating),date:r.relativePublishTimeDescription||'',
  authorUrl:googleUrl(r.authorAttribution?.uri),avatarUrl:avatarUrl(r.authorAttribution?.photoUri),reviewUrl:googleUrl(r.googleMapsUri)
 })).filter(r=>r.stars>=1&&r.stars<=5&&r.reviewUrl);
 return {configured:true,status:'ready',rating:Number.isFinite(place.rating)?place.rating:null,count:Number.isInteger(place.userRatingCount)?place.userRatingCount:0,mapsUrl,writeUrl:'https://search.google.com/local/writereview?placeid='+encodeURIComponent(placeId),reviews,attributions:(place.attributions||[]).map(a=>({name:a.provider||'',url:googleUrl(a.providerUri)}))};
}
// Best-effort per-instance protection; configure hard Places quotas in Google Cloud.
let windowUntil=0,windowCount=0;
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('CDN-Cache-Control','no-store');res.setHeader('Vercel-CDN-Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'method_not_allowed'});}
 const key=process.env.GOOGLE_PLACES_API_KEY?.trim(),placeId=process.env.GOOGLE_PLACE_ID?.trim();
 if(!key||!placeId)return res.status(200).json({configured:false,status:'not_configured',reviews:[]});
 if(!/^[A-Za-z0-9_-]{10,256}$/.test(placeId))return res.status(200).json({configured:false,status:'not_configured',reviews:[]});
 if(req.headers['sec-fetch-site']==='cross-site')return res.status(403).json({error:'forbidden'});
 if(req.url?.includes('?'))return res.status(400).json({error:'invalid_request'});
 const now=Date.now();if(now>windowUntil){windowUntil=now+60000;windowCount=0;}if(++windowCount>60){res.setHeader('Retry-After','60');return res.status(429).json({configured:true,status:'temporarily_unavailable',reviews:[]});}
 try{
  const url=new URL('https://places.googleapis.com/v1/places/'+encodeURIComponent(placeId));url.searchParams.set('languageCode','pt-BR');
  const response=await fetch(url,{headers:{'X-Goog-Api-Key':key,'X-Goog-FieldMask':'rating,userRatingCount,reviews,googleMapsUri,attributions'},signal:AbortSignal.timeout(6000),cache:'no-store',redirect:'error'});
  if(!response.ok)return res.status(200).json({configured:true,status:'temporarily_unavailable',reviews:[]});
  return res.status(200).json(normalizePlace(await response.json(),placeId));
 }catch{return res.status(200).json({configured:true,status:'temporarily_unavailable',reviews:[]});}
}
