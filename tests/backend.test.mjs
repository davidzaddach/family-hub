import {test,before} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {authenticate} from '../server/auth.mjs';
import worker from '../server/worker.mjs';
import {validState,date} from '../server/validation.mjs';
import '../public/core.js';
let pair,jwk;
const issuer='https://family-hub-test.cloudflareaccess.com';
const envBase={ACCESS_ISSUER:issuer,ACCESS_AUD:'family-aud',ALLOWED_EMAILS:'test@example.invalid'};
before(async()=>{pair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);jwk={...await crypto.subtle.exportKey('jwk',pair.publicKey),kid:'test-key',alg:'RS256'};});
const b64=data=>Buffer.from(typeof data==='string'?data:JSON.stringify(data)).toString('base64url');
async function token(overrides={},badSignature=false){const now=Math.floor(Date.now()/1000),head=b64({alg:'RS256',kid:'test-key'}),payload=b64({iss:issuer,aud:['family-aud'],iat:now,exp:now+3600,email:'test@example.invalid',...overrides}),sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',pair.privateKey,new TextEncoder().encode(head+'.'+payload));return head+'.'+payload+'.'+(badSignature?Buffer.alloc(256).toString('base64url'):Buffer.from(sig).toString('base64url'));}
const certs=async()=>Response.json({keys:[jwk]});
const authRequest=t=>new Request('https://hub.example.invalid/',{headers:{'Cf-Access-Jwt-Assertion':t}});
test('Access requires valid signature, issuer, audience, lifetime and allowed email',async()=>{
 assert.ok(await authenticate(authRequest(await token()),envBase,certs));
 for(const c of [{iss:'https://evil.invalid'},{aud:['other']},{exp:1},{email:'stranger@example.invalid'},{iat:Date.now()/1000+1000},{nbf:Date.now()/1000+1000}])assert.equal(await authenticate(authRequest(await token(c)),envBase,certs),null);
 assert.equal(await authenticate(authRequest(await token({},true)),envBase,certs),null);
 assert.equal(await authenticate(authRequest('bad.token'),envBase,certs),null);
 assert.equal(await authenticate(new Request('https://hub.example.invalid'),envBase,certs),null);
});
test('state validation rejects dangling recipes, malformed dates and invalid quantities',()=>{
 const s=globalThis.HubCore.seed('2026-12-09');assert.ok(validState(s));
 assert.equal(date('2026-02-30'),false);
 assert.equal(validState({...s,meals:{'2026-12-09':'missing'}}),false);
 assert.equal(validState({...s,shopping:[{id:'a',name:'Rice',unit:'g',amount:-1,checked:false}]}),false);
 assert.equal(validState({...s,recipes:[...s.recipes,s.recipes[0]]}),false);
});
test('Worker denies unconfigured and unauthenticated access, including assets',async()=>{
 assert.equal((await worker.fetch(new Request('https://hub.example.invalid/'),{})).status,503);
 assert.equal((await worker.fetch(new Request('https://hub.example.invalid/'),{...envBase,DB:{},ASSETS:{}})).status,401);
});
test('authenticated D1 roundtrip, conflict, origin, validation and payload limits',async()=>{
 const sql=new DatabaseSync(':memory:');sql.exec(readFileSync(new URL('../migrations/0001_init.sql',import.meta.url),'utf8'));
 const DB={prepare(query){let args=[];return{bind(...values){args=values;return this;},async first(){return sql.prepare(query).get(...args);},async run(){return {meta:{changes:Number(sql.prepare(query).run(...args).changes)}};}};}};
 const env={...envBase,DB,ASSETS:{fetch:async()=>new Response('private app')}};
 const t=await token(),original=globalThis.fetch;globalThis.fetch=certs;
 try {
  const req=(method='GET',body,headers={},path='/api/state')=>new Request('https://hub.example.invalid'+path,{method,headers:{'Cf-Access-Jwt-Assertion':t,'Origin':'https://hub.example.invalid','X-Family-Hub':'1','Content-Type':'application/json',...headers},...(body!==undefined?{body:JSON.stringify(body)}:{})});
  let res=await worker.fetch(req(),env);assert.equal(res.status,200);assert.equal((await res.json()).version,0);
  const state=globalThis.HubCore.seed('2026-12-09');globalThis.HubSymbols.assign(state,'baumkuchen','1F370');
  res=await worker.fetch(req('PUT',{version:0,state}),env);assert.equal(res.status,200);assert.equal((await res.json()).version,1);
  assert.equal((await worker.fetch(req('PUT',{version:0,state}),env)).status,409);
  assert.equal((await worker.fetch(req('PUT',{version:1,state}),env)).status,200);
  assert.equal((await worker.fetch(req('PUT',{version:1,state}),env)).status,409);
  res=await worker.fetch(req(),env);assert.deepEqual((await res.json()),{version:2,state});
  assert.equal((await worker.fetch(req('PUT',{version:2,state},{Origin:'https://evil.invalid'}),env)).status,403);
  assert.equal((await worker.fetch(req('PUT',{version:2,state:{}}),env)).status,400);
  assert.equal((await worker.fetch(req('PUT',{padding:'x'.repeat(270000)}),env)).status,413);
  res=await worker.fetch(req('GET',undefined,{},'/'),env);assert.equal(await res.text(),'private app');assert.equal(res.headers.get('Cache-Control'),'no-store');assert.match(res.headers.get('Content-Security-Policy'),/frame-ancestors 'none'/);
 } finally{globalThis.fetch=original;sql.close();}
});
test('optional visual fields and provenance validate while old data stays compatible',()=>{
 const s=globalThis.HubCore.seed('2026-12-09');s.recipes[0].image='vegetables';s.recipes[0].photoKey='i-test-photo';s.shopping=globalThis.HubCore.recipeIngredients(s.recipes[0]).map((i,n)=>({...i,id:'s'+n,checked:false}));assert.ok(validState(s));
 const bad=structuredClone(s);bad.recipes[0].image='https://external.invalid/pixel';assert.equal(validState(bad),false);
 const badTag=structuredClone(s);badTag.recipes[0].tags=['x'.repeat(61)];assert.equal(validState(badTag),false);
 const badSource=structuredClone(s);badSource.shopping[0].sources[0].amount=-1;assert.equal(validState(badSource),false);
 const old=globalThis.HubCore.seed('2026-12-09');old.recipes.forEach(r=>delete r.tags);assert.ok(validState(old));
});
test('shopping areas and mixed units accept valid data and reject inconsistent quantities',()=>{
 const s=globalThis.HubCore.seed('2026-12-09');s.shopping[0].aisle='Obst und Gemüse';s.shopping[0].quantities=[{amount:6,unit:'Stück'},{amount:500,unit:'g'}];assert.ok(validState(s));
 const inconsistent=structuredClone(s);inconsistent.shopping[0].quantities[0].amount=2;assert.equal(validState(inconsistent),false);
 const invalid=structuredClone(s);invalid.shopping[0].aisle='unknown';assert.equal(validState(invalid),false);
});
test('calendar end time is optional and must follow the start on the same day',()=>{
 const s=globalThis.HubCore.seed('2026-12-09');assert.ok(validState(s));s.events[0].endTime='19:30';assert.ok(validState(s));s.events[0].endTime='17:00';assert.equal(validState(s),false);s.events[0].endTime='25:00';assert.equal(validState(s),false);
});
