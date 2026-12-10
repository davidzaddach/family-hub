import {authenticate,configured} from './auth.mjs';
import {webSourceRoute} from './web-source.mjs';
import {imageRoute} from './images.mjs';
import {importInstagram} from './instagram.mjs';
import {googleRoute} from './google.mjs';
import {photoRoute} from './photos.mjs';
import {validState} from './validation.mjs';
const empty={recipes:[],meals:{},shopping:[],events:[]};
function response(data,status=200,extra={}){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...extra}});}
function secure(res){const r=new Response(res.body,res);r.headers.set('Cache-Control','no-store');r.headers.set('X-Content-Type-Options','nosniff');r.headers.set('Referrer-Policy','no-referrer');r.headers.set('X-Frame-Options','DENY');r.headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https://family-hub-icons.crate-0b58701e.workers.dev; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");return r;}
export async function handle(request,env){
  const url=new URL(request.url);
  if(!configured(env))return response({error:'Access and database configuration required'},503);
  const identity=await authenticate(request,env);
  if(!identity)return response({error:'Authentication required'},401);
  if(url.pathname==='/api/import-url'||url.pathname==='/api/import-image')return webSourceRoute(request);
  if(url.pathname==='/api/image'||url.pathname==='/api/image-search')return imageRoute(request);
  if(url.pathname==='/api/import-instagram'){if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||request.headers.get('X-Family-Hub')!=='1')return response({error:'Ungültiger Ursprung.'},403);const text=await request.text();if(text.length>4000)return response({error:'Link zu lang.'},400);try{return response(await importInstagram(JSON.parse(text).url));}catch{return response({error:'Instagram liefert für diesen Link keinen öffentlich lesbaren Rezepttext. Bitte Beschreibung einfügen.'},400);}}
  if(url.pathname.startsWith('/api/google/')){try{return await googleRoute(request,env,identity);}catch(error){return response({error:error.message?.startsWith('Der Termin wurde')?error.message:'Kalenderverbindung fehlgeschlagen. Bitte neu laden oder erneut verbinden.'},error.message?.startsWith('Der Termin wurde')?409:502);}}
  if(url.pathname.startsWith('/api/photos/'))return photoRoute(request,env);
  if(url.pathname==='/api/config')return response({mode:'cloud'});
  if(url.pathname==='/api/state'){
    if(request.method==='GET'){
      const row=await env.DB.prepare('SELECT version, data FROM hub_state WHERE id = 1').first();
      return response({version:row?row.version:0,state:row?JSON.parse(row.data):empty});
    }
    if(request.method==='PUT'){
      if(request.headers.get('Origin')!==url.origin||request.headers.get('X-Family-Hub')!=='1')return response({error:'Invalid origin'},403);
      if(!(request.headers.get('Content-Type')||'').startsWith('application/json'))return response({error:'JSON required'},415);
      // Enforce actual streamed bytes even when Content-Length is absent or forged.
      const reader=request.body?.getReader();if(!reader)return response({error:'Body required'},400);
      const chunks=[];let size=0;
      while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>262144){await reader.cancel();return response({error:'Payload too large'},413);}chunks.push(value);}
      const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
      let body;try{body=JSON.parse(new TextDecoder().decode(bytes));}catch{return response({error:'Invalid JSON'},400);}
      if(!Number.isSafeInteger(body?.version)||body.version<0||!validState(body.state))return response({error:'Invalid state'},400);
      // Single SQL compare-and-swap prevents silent overwrites between devices.
      const data=JSON.stringify(body.state);
      const result=body.version===0?
        await env.DB.prepare('INSERT OR IGNORE INTO hub_state (id, version, data) VALUES (1, 1, ?)').bind(data).run():
        await env.DB.prepare('UPDATE hub_state SET version = version + 1, data = ? WHERE id = 1 AND version = ?').bind(data,body.version).run();
      if(result.meta.changes!==1)return response({error:'Conflict; reload before editing'},409);
      return response({version:body.version+1});
    }
    return response({error:'Method not allowed'},405,{Allow:'GET, PUT'});
  }
  if(url.pathname.startsWith('/api/'))return response({error:'Not found'},404);
  if(!['GET','HEAD'].includes(request.method))return response({error:'Method not allowed'},405);
  return env.ASSETS.fetch(request);
}
export default {async fetch(request,env){try{return secure(await handle(request,env));}catch{return secure(response({error:'Service temporarily unavailable'},503));}}};
