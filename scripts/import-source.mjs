// Local preview only. Public HTTPS fetch with pinned IPv4 DNS and bounded redirects/body.
import https from 'node:https';
import {resolve4} from 'node:dns/promises';
import {isIP} from 'node:net';
import {Worker} from 'node:worker_threads';
export function publicIPv4(ip){if(isIP(ip)!==4)return false;const a=ip.split('.').map(Number);return !(a[0]===0||a[0]===10||a[0]===127||a[0]>=224||a[0]===169&&a[1]===254||a[0]===172&&a[1]>=16&&a[1]<=31||a[0]===192&&[0,168].includes(a[1])||a[0]===100&&a[1]>=64&&a[1]<=127||a[0]===198&&[18,19,51].includes(a[1])||a[0]===203&&a[1]===0&&a[2]===113);}
export function sourceURL(input){const u=new URL(input);if(u.protocol!=='https:'||u.username||u.password||u.port&&u.port!=='443'||!u.hostname.includes('.')||u.hostname.length>253)throw new Error('Nur öffentliche HTTPS-Rezeptseiten sind erlaubt.');if(isIP(u.hostname)&&!publicIPv4(u.hostname))throw new Error('Private Netzwerkadressen sind gesperrt.');return u;}
export async function fetchPublic(input,kind='page',hops=0){
 if(hops>3)throw new Error('Zu viele Weiterleitungen.');
 const u=sourceURL(input);let addresses;
 try{addresses=await resolve4(u.hostname);}catch{throw new Error('Adresse konnte nicht aufgelöst werden.');}
 if(!addresses.length||addresses.some(ip=>!publicIPv4(ip)))throw new Error('Private Netzwerkadressen sind gesperrt.');
 const result=await new Promise((resolve,reject)=>{
  let settled=false;const finish=(error,value)=>{if(settled)return;settled=true;clearTimeout(timer);error?reject(error):resolve(value);};
  const req=https.get(u,{lookup:(_host,options,cb)=>options?.all?cb(null,[{address:addresses[0],family:4}]):cb(null,addresses[0],4),headers:{'User-Agent':'FamilyHub/1.0 (private recipe organizer)','Accept':kind==='image'?'image/jpeg,image/png,image/webp':'text/html,application/ld+json,application/json','Accept-Encoding':'identity'}},res=>{
   if([301,302,303,307,308].includes(res.statusCode)){res.resume();if(!res.headers.location){finish(new Error('Ungültige Weiterleitung.'));return;}finish(null,{redirect:new URL(res.headers.location,u).href});return;}
   if(res.statusCode!==200){res.resume();finish(new Error('Quelle nicht zugänglich.'));return;}
   const type=(res.headers['content-type']||'').split(';')[0].toLowerCase();
   if(!(kind==='image'?['image/jpeg','image/png','image/webp'].includes(type):['text/html','application/ld+json','application/json'].includes(type))){res.resume();finish(new Error('Quelle liefert ein nicht unterstütztes Format.'));return;}
   const max=kind==='image'?8*1024*1024:2000000;let size=0;const chunks=[];
   res.on('data',chunk=>{size+=chunk.length;if(size>max){req.destroy();finish(new Error('Quelle zu groß.'));}else chunks.push(chunk);});
   res.on('end',()=>finish(null,{data:Buffer.concat(chunks),type}));res.on('error',()=>finish(new Error('Abruf unterbrochen.')));
  });
  const timer=setTimeout(()=>{req.destroy();finish(new Error('Zeitüberschreitung beim Abrufen.'));},12000);req.on('error',()=>finish(new Error('Abruf fehlgeschlagen.')));
 });
 return result.redirect?fetchPublic(result.redirect,kind,hops+1):result;
}
export async function fetchRecipe(input){return (await fetchPublic(input)).data.toString('utf8');}
export async function imageData(input){const result=await fetchPublic(input,'image');const {loadImage,createCanvas}=await import('@napi-rs/canvas');const image=await loadImage(result.data);if(!image.width||!image.height||image.width*image.height>20000000)throw new Error('Bildabmessungen zu groß.');const scale=Math.min(1,1000/Math.max(image.width,image.height)),canvas=createCanvas(Math.max(1,Math.round(image.width*scale)),Math.max(1,Math.round(image.height*scale))),ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',.78);}
const plain=v=>String(v||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').slice(0,600);
export async function searchImages(query){
 if(typeof query!=='string'||!query.trim()||query.length>120)throw new Error('Bitte einen Suchbegriff eingeben.');
 const api=new URL('https://commons.wikimedia.org/w/api.php');api.search=new URLSearchParams({action:'query',generator:'search',gsrsearch:query+' filetype:bitmap',gsrnamespace:'6',gsrlimit:'6',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'600',format:'json'});
 const data=JSON.parse(await fetchRecipe(api.href));if(data.error)throw new Error('Bildsuche derzeit nicht verfügbar.');
 const pages=Object.values(data.query?.pages||{}).sort((a,b)=>(a.index||0)-(b.index||0));
 const results=await Promise.all(pages.map(async p=>{try{const info=p.imageinfo?.[0],meta=info?.extmetadata||{};if(!info)return null;return {data:await imageData(info.thumburl||info.url),credit:{label:plain(meta.Artist?.value||p.title),url:info.descriptionurl,license:plain(meta.LicenseShortName?.value||'Wikimedia Commons')},title:plain(p.title.replace(/^File:/,''))};}catch{return null;}}));
 return results.filter(Boolean);
}
export async function body(req,max){const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>max)throw new Error('Datei oder Anfrage zu groß.');chunks.push(chunk);}return Buffer.concat(chunks);}
export function pdfText(data){return new Promise((resolve,reject)=>{const worker=new Worker(new URL('./pdf-text.mjs',import.meta.url),{workerData:new Uint8Array(data),execArgv:[],resourceLimits:{maxOldGenerationSizeMb:256}});let settled=false;const timer=setTimeout(()=>finish(new Error('PDF-Auswertung dauerte zu lange.')),20000);function finish(error,text){if(settled)return;settled=true;clearTimeout(timer);worker.terminate();error?reject(error):resolve(text);}worker.on('message',m=>finish(m.error?new Error(m.error):null,{text:m.text,image:m.image||''}));worker.on('error',()=>finish(new Error('PDF konnte nicht gelesen werden.')));worker.on('exit',()=>{if(!settled)finish(new Error('PDF-Verarbeitung abgebrochen.'));});});}
