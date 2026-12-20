import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import '../public/sync-state.js';
const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const controller=source.slice(source.indexOf('  function sync(force)'),source.indexOf('  render();bootstrapCloud();'));
const empty=()=>({recipes:[],meals:{},shopping:[],events:[]});
function harness(cached=true){
 let saved=null;const store=globalThis.HubSyncState.create({getItem:()=>saved,setItem:(k,v)=>{saved=v;}},()=>true);if(cached)store.initialize({version:1,state:empty()});
 const queue=[],delays=[];
 const c={cloud:true,loading:!cached,busy:false,syncFetching:false,syncConflict:null,syncGeneration:0,syncAuthExpired:false,syncNeedsRender:false,version:1,state:empty(),syncStore:store,document:{hidden:false,activeElement:{id:''}},modal:{firstChild:null},navigator:{onLine:true},window:{HubSyncState:globalThis.HubSyncState},C:{clone:v=>JSON.parse(JSON.stringify(v))},T:{validState:s=>!!s&&Array.isArray(s.recipes)},P:{setRemote:()=>{}},location:{hostname:'example.org',search:''},setTimeout:f=>delays.push(f),request:(method,url,body,cb)=>queue.push({method,url,body,cb}),updateSyncStatus:(message,error)=>{c.message=message;c.error=error;},cachedStatus:()=> 'Synchronisiert',applyCloudCache:()=>{const r=store.get();c.state=r.state;c.version=r.version;},render:()=>{c.renders++;c.syncNeedsRender=false;},renders:0,googleRefresh:()=>{},loadJSON:()=>empty(),today:'2026-12-14'};
 vm.createContext(c);vm.runInContext(controller,c);return {c,queue,delays,store,reply:(status,body)=>{const request=queue.shift();assert.ok(request,'expected network request');request.cb(status,body);return request;}};
}
test('offline commit survives request failure and is retried and acknowledged later',()=>{
 const h=harness(),next=empty();next.recipes.push({id:'waffles',title:'Waffeln'});h.store.change(next);h.c.state=next;h.c.sync();h.reply(0,{});assert.equal(h.store.pending(),true);assert.match(h.c.message,/Nicht übertragen/);
 h.c.sync();h.reply(200,{version:1,state:empty()});assert.equal(h.queue[0].method,'PUT');h.reply(200,{version:2});assert.equal(h.store.pending(),false);assert.equal(h.c.message,'Synchronisiert');
});
test('409 reload merges independent changes instead of discarding the local action',()=>{
 const h=harness(),next=empty(),remote=empty();next.shopping.push({id:'milk',name:'Milch'});remote.recipes.push({id:'waffles',title:'Waffeln'});h.store.change(next);h.c.state=next;
 h.c.sync();h.reply(200,{version:1,state:empty()});h.reply(409,{});assert.equal(h.store.pending(),true);h.delays.shift()();h.reply(200,{version:2,state:remote});assert.equal(h.queue[0].body.state.shopping.length,1);assert.equal(h.queue[0].body.state.recipes.length,1);h.reply(200,{version:3});assert.equal(h.store.pending(),false);
});
test('concurrent local action during GET triggers another read without replacing local state',()=>{
 const h=harness();h.c.sync();const next=empty();next.shopping.push({id:'milk'});h.store.change(next);h.c.state=next;h.c.syncGeneration++;h.reply(200,{version:2,state:empty()});assert.equal(h.c.state.shopping.length,1);assert.equal(h.queue[0].method,'GET');
});
test('first startup failure can retry; cached startup failure keeps data available',()=>{
 for(const cached of [false,true]){const h=harness(cached);h.c.loading=true;h.c.bootstrapCloud();h.reply(200,{mode:'cloud'});h.reply(0,{});assert.equal(h.c.loading,!cached);h.c.bootstrapCloud();h.reply(200,{mode:'cloud'});h.reply(200,{version:2,state:empty()});assert.equal(h.c.loading,false);assert.equal(h.c.syncMessage,'Synchronisiert');}
});
test('startup remains single-flight and expired authentication stays visible',()=>{
 const h=harness();h.c.bootstrapCloud();h.reply(200,{mode:'cloud'});h.c.bootstrapCloud();assert.equal(h.queue.length,1);h.reply(401,{});assert.equal(h.c.syncAuthExpired,true);assert.match(h.c.message,/Anmeldung abgelaufen/);
});
test('open editor does not receive a new base and deferred shopping refresh eventually renders',()=>{
 const h=harness();h.c.modal.firstChild={};h.c.sync();assert.equal(h.queue.length,0);h.c.modal.firstChild=null;h.c.sync();h.c.modal.firstChild={};const remote=empty();remote.recipes.push({id:'waffles'});h.reply(200,{version:2,state:remote});assert.equal(h.store.get().version,1);
 h.c.modal.firstChild=null;h.c.document.activeElement.id='shopping-name';h.c.sync();h.reply(200,{version:2,state:remote});assert.equal(h.c.renders,0);assert.equal(h.c.syncNeedsRender,true);h.c.document.activeElement.id='';h.c.sync();h.reply(200,{version:2,state:remote});assert.equal(h.c.renders,1);
});
test('a server older than the device cache is reported instead of falsely confirmed as synchronized',()=>{
 const h=harness();h.store.receive({version:3,state:empty()});h.c.sync();h.reply(200,{version:2,state:empty()});assert.equal(h.c.error,true);assert.match(h.c.message,/älter/);assert.equal(h.store.get().version,3);assert.equal(h.queue.length,0);
});
