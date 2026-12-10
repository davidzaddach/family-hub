// Authenticated recipe fetching: public HTTPS only, bounded redirects/time/body, no cookies.
export function sourceURL(input){
 if(typeof input!=='string'||input.length>2000)throw new Error('Bitte eine öffentliche HTTPS-Rezeptadresse eingeben.');
 const u=new URL(input),h=u.hostname.toLowerCase();
 if(u.protocol!=='https:'||u.username||u.password||u.port||!h.includes('.')||h.length>253||/^[\d.]+$/.test(h)||h.includes(':')||/(?:^|\.)(?:localhost|local|internal|test|invalid|onion)$/.test(h))throw new Error('Nur öffentliche HTTPS-Rezeptseiten sind erlaubt.');
 return u;
}
export function publicIPv4(ip){const a=String(ip).split('.').map(Number);return a.length===4&&a.every(x=>Number.isInteger(x)&&x>=0&&x<=255)&&!(a[0]===0||a[0]===10||a[0]===127||a[0]>=224||a[0]===169&&a[1]===254||a[0]===172&&a[1]>=16&&a[1]<=31||a[0]===192&&[0,168].includes(a[1])||a[0]===100&&a[1]>=64&&a[1]<=127||a[0]===198&&[18,19,51].includes(a[1])||a[0]===203&&a[1]===0&&a[2]===113);}
async function bounded(response,max){const reader=response.body?.getReader();if(!reader)throw new Error('Leere Antwort.');const chunks=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();throw new Error('Quelle zu groß.');}chunks.push(value);}const all=new Uint8Array(size);let offset=0;for(const c of chunks){all.set(c,offset);offset+=c.length;}return all;}
export async function fetchSource(input,kind='page',fetcher=fetch){
 let url=input;
 for(let hop=0;hop<4;hop++){
  const u=sourceURL(url);
  let hasAddress=false;
  for(const type of ['A','AAAA']){
   const dns=await fetcher('https://cloudflare-dns.com/dns-query?'+new URLSearchParams({name:u.hostname,type}),{headers:{Accept:'application/dns-json'},signal:AbortSignal.timeout(6000)});
   if(!dns.ok)throw new Error('Rezeptadresse nicht erreichbar.');
   const records=JSON.parse(new TextDecoder().decode(await bounded(dns,64000))),ips=(records.Answer||[]).filter(r=>r.type===(type==='A'?1:28)).map(r=>r.data);
   if(ips.some(ip=>type==='A'?!publicIPv4(ip):!(/^[23][0-9a-f]{3}:/i.test(ip)&&!/^2001:(?:db8|0):/i.test(ip))))throw new Error('Private Netzwerkadressen sind gesperrt.');
   if(ips.length)hasAddress=true;
  }
  if(!hasAddress)throw new Error('Rezeptadresse nicht erreichbar.');
  const res=await fetcher(u.href,{redirect:'manual',headers:{Accept:kind==='image'?'image/jpeg,image/png,image/webp':'text/html,application/ld+json,application/json','User-Agent':'FamilyHub/1.0'},signal:AbortSignal.timeout(12000)});
  if([301,302,303,307,308].includes(res.status)){if(!res.headers.get('Location'))throw new Error('Ungültige Weiterleitung.');url=new URL(res.headers.get('Location'),u).href;continue;}
  if(!res.ok)throw new Error('Die Quelle ist nicht öffentlich zugänglich oder blockiert den Abruf.');
  const type=(res.headers.get('Content-Type')||'').split(';')[0].toLowerCase();
  if(!(kind==='image'?['image/jpeg','image/png','image/webp']:['text/html','application/ld+json','application/json']).includes(type))throw new Error('Quelle liefert ein nicht unterstütztes Format.');
  const bytes=await bounded(res,kind==='image'?8000000:2000000);
  if(kind!=='image')return {text:new TextDecoder().decode(bytes),source:u.href};
  let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));return {image:'data:'+type+';base64,'+btoa(binary)};
 }
 throw new Error('Zu viele Weiterleitungen.');
}
export async function webSourceRoute(request,fetcher=fetch){const url=new URL(request.url);if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||request.headers.get('X-Family-Hub')!=='1')return Response.json({error:'Ungültiger Ursprung.'},{status:403});try{const bytes=await bounded(request,4000),body=JSON.parse(new TextDecoder().decode(bytes));return Response.json(await fetchSource(body.url,url.pathname==='/api/import-image'?'image':'page',fetcher));}catch(error){return Response.json({error:error.message||'Import fehlgeschlagen.'},{status:400});}}
