import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../public/core.js';
import '../public/symbols.js';
import '../public/transfer.js';
import {validState} from '../server/validation.mjs';
const C=globalThis.HubCore,T=globalThis.HubTransfer;
test('new recipes and frequently planned recipes share the front of the list without duplicates',()=>{
 const recipes=[{id:'a',createdAt:100},{id:'b',createdAt:200},{id:'c',createdAt:300},{id:'d',createdAt:400}],meals={'2026-12-01':['a','b'],'2026-12-02':'a','2026-12-03':['a']};
 assert.deepEqual(C.sortRecipes(recipes,meals).map(r=>r.id),['d','a','c','b']);assert.equal(recipes[0].id,'a');
 assert.deepEqual(C.sortRecipes(recipes,{}).map(r=>r.id),['d','c','b','a']);
});
test('older recipes without creation dates retain a newest-first fallback',()=>{
 assert.deepEqual(C.sortRecipes([{id:'first'},{id:'second'},{id:'third'}],{}).map(r=>r.id),['third','second','first']);
});
test('creation date survives editing and existing undated recipes are not marked as new',()=>{
 const previous={recipes:[{id:'a',createdAt:100},{id:'b'}]},next={recipes:[{id:'a',title:'Edited'},{id:'b'},{id:'c'}]};C.stampRecipeCreation(next,previous,500);
 assert.equal(next.recipes[0].createdAt,100);assert.equal(next.recipes[1].createdAt,undefined);assert.equal(next.recipes[2].createdAt,500);assert.equal(previous.recipes.length,2);
});
test('recent ingredients and frequently reused ingredients precede older choices',()=>{
 const items=[{id:'a',lastUsedAt:100,useCount:9},{id:'b',lastUsedAt:200,useCount:1},{id:'c',lastUsedAt:300,useCount:1}];
 assert.deepEqual(C.sortRecentShopping(items).map(i=>i.id),['c','a','b']);assert.equal(items[0].id,'a');
});
test('reusing a purchased ingredient records usage and influences matching suggestions',()=>{
 const base={shopping:[{id:'old',name:'Paprika rot',amount:1,unit:'Stück',checked:true,useCount:2,lastUsedAt:10},{id:'other',name:'Paprika gelb',amount:1,unit:'Stück',checked:true,lastUsedAt:20}],recipes:[]};
 const next=C.addShopping(base,[{name:'Paprika rot',amount:2,unit:'Stück'}]);assert.equal(next.shopping[0].useCount,3);assert.ok(next.shopping[0].lastUsedAt>20);assert.equal(next.shopping[0].checked,false);assert.equal(base.shopping[0].useCount,2);
 assert.equal(C.shoppingSuggestions('Pap',next)[0].name,'Paprika rot');
});
test('usage metadata survives backups and both validators reject malformed metadata',()=>{
 const state=C.seed('2026-12-14');state.recipes[0].createdAt=Date.now();state.shopping[0].lastUsedAt=Date.now();state.shopping[0].useCount=4;
 assert.equal(T.validState(state),true);assert.equal(validState(state),true);const backup={format:'family-hub-backup',version:1,createdAt:new Date().toISOString(),state,photos:[]};assert.equal(T.checkBackup(backup).state.shopping[0].useCount,4);
 for(const [target,key,value] of [[state.recipes[0],'createdAt',-1],[state.shopping[0],'useCount',1.5],[state.shopping[0],'lastUsedAt','yesterday']]){const old=target[key];target[key]=value;assert.equal(T.validState(state),false);assert.equal(validState(state),false);target[key]=old;}
});
test('quantity correction does not count as another ingredient use',()=>{
 const state=C.addShopping({shopping:[]},[{name:'Milch',amount:1,unit:'l'}]),item=state.shopping[0];const changed=C.changeLastAddition(state,{id:item.id,name:item.name,amount:1,unit:'l'},2,'l');assert.equal(changed.shopping[0].useCount,1);assert.equal(changed.shopping[0].amount,2);
});
