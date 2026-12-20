import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../public/sync-state.js';
const S=globalThis.HubSyncState,clone=v=>JSON.parse(JSON.stringify(v));
const empty=()=>({recipes:[],shopping:[],meals:{},events:[]});
function memory(){const data=new Map();return {getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};}
const valid=s=>!!s&&Array.isArray(s.recipes)&&s.recipes.length<=200&&Array.isArray(s.shopping)&&!!s.meals&&Array.isArray(s.events);
function client(state=empty(),storage=memory()){const store=S.create(storage,valid);store.receive({version:1,state});return store;}
test('pending shopping and recipes survive restart and merge independent device edits',()=>{
 const storage=memory(),a=client(empty(),storage),b=client(),local=empty(),remote=empty();
 local.shopping.push({id:'milk',name:'Milch',amount:1});local.recipes.push({id:'waffles',title:'Waffeln'});a.change(local);
 remote.shopping.push({id:'eggs',name:'Eier',amount:6});remote.recipes.push({id:'soup',title:'Suppe'});b.change(remote);b.acknowledge(2,remote);
 const resumed=S.create(storage,valid);assert.equal(resumed.pending(),true);assert.equal(resumed.get().state.recipes[0].title,'Waffeln');
 assert.deepEqual(resumed.receive({version:2,state:b.get().state}).conflicts,[]);
 assert.equal(resumed.get().state.shopping.length,2);assert.equal(resumed.get().state.recipes.length,2);
 resumed.acknowledge(3,resumed.get().state);b.receive({version:3,state:resumed.get().state});assert.deepEqual(b.get().state,resumed.get().state);assert.equal(resumed.pending(),false);
});
test('same-field conflicts do not replace durable local changes; explicit preference keeps unrelated edits',()=>{
 const base=empty();base.shopping.push({id:'milk',amount:1});const local=clone(base),remote=clone(base),store=client(base);
 local.shopping[0].amount=2;remote.shopping[0].amount=3;remote.recipes.push({id:'soup',title:'Suppe'});store.change(local);const before=store.get();
 assert.equal(store.receive({version:2,state:remote}).conflicts.length,1);assert.deepEqual(store.get(),before);
 store.receive({version:2,state:remote},'local');assert.equal(store.get().state.shopping[0].amount,2);assert.equal(store.get().state.recipes.length,1);assert.equal(store.pending(),true);
 const second=client(base);second.change(local);second.receive({version:2,state:remote},'remote');assert.equal(second.get().state.shopping[0].amount,3);assert.equal(second.pending(),false);
});
test('lost acknowledgement does not double-add quantities and older reads cannot roll state back',()=>{
 const base=empty();base.shopping.push({id:'milk',amount:1});const store=client(base),local=clone(base);local.shopping[0].amount=2;store.change(local);
 store.receive({version:2,state:local});assert.equal(store.pending(),false);assert.equal(store.get().state.shopping[0].amount,2);
 assert.equal(store.receive({version:1,state:base}).stale,true);assert.equal(store.get().state.shopping[0].amount,2);
});
test('a later local edit made while PUT is in flight remains pending after acknowledgement',()=>{
 const store=client(),first=empty();first.shopping.push({id:'milk',amount:1});store.change(first);const second=clone(first);second.recipes.push({id:'waffles',title:'Waffeln'});store.change(second);store.acknowledge(2,first);
 assert.equal(store.pending(),true);assert.deepEqual(store.get().state,second);assert.deepEqual(store.get().base,first);
 store.receive({version:2,state:first});assert.deepEqual(store.get().state,second);
});
test('storage failure preserves previous durable state and rejects the new action',()=>{
 const storage=memory(),store=client(empty(),storage),old=store.get();storage.setItem=()=>{throw new Error('QuotaExceeded');};const next=empty();next.recipes.push({id:'waffles'});
 assert.throws(()=>store.change(next),/QuotaExceeded/);assert.deepEqual(store.get(),old);
});
test('delete versus edit conflicts, while independent deletions and meal additions merge',()=>{
 const base=empty();base.recipes=[{id:'one',title:'One'},{id:'two',title:'Two'}];base.meals={'2026-12-14':['one']};const local=clone(base),remote=clone(base);
 local.recipes.shift();remote.recipes[0].title='Changed';assert.equal(S.reconcile(base,local,remote).conflicts.length,1);
 remote.recipes[0].title='One';remote.meals['2026-12-14'].push('two');const merged=S.reconcile(base,local,remote);assert.equal(merged.conflicts.length,0);assert.equal(merged.state.recipes.length,1);
 assert.deepEqual(merged.state.meals['2026-12-14'],['one','two']);
});
test('merged state beyond validation limits stays pending without overwriting either side',()=>{
 const store=client(),local=empty(),remote=empty();local.recipes=Array.from({length:101},(_,i)=>({id:'a'+i}));remote.recipes=Array.from({length:101},(_,i)=>({id:'b'+i}));store.change(local);const old=store.get();assert.equal(store.receive({version:2,state:remote}).conflicts.length,1);assert.deepEqual(store.get(),old);
});
test('unchanged polling does not rewrite device storage or clear pending changes',()=>{
 let writes=0;const storage=memory(),set=storage.setItem;storage.setItem=(k,v)=>{writes++;set(k,v);};const store=client(empty(),storage);const count=writes;
 store.receive({version:1,state:empty()});assert.equal(writes,count);const next=empty();next.shopping.push({id:'milk'});store.change(next);const pendingWrites=writes;store.receive({version:1,state:empty()});assert.equal(writes,pendingWrites);assert.equal(store.pending(),true);
});
test('usage-only differences from two devices merge without a user conflict',()=>{
 const base=empty();base.shopping.push({id:'milk',useCount:2,lastUsedAt:10});const a=clone(base),b=clone(base);a.shopping[0].useCount=3;a.shopping[0].lastUsedAt=20;b.shopping[0].useCount=3;b.shopping[0].lastUsedAt=30;const merged=S.reconcile(base,a,b);assert.equal(merged.conflicts.length,0);assert.equal(merged.state.shopping[0].lastUsedAt,30);assert.equal(merged.state.shopping[0].useCount,3);
});
