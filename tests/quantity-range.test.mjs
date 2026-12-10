import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../public/core.js';
import '../public/transfer.js';
import {validState} from '../server/validation.mjs';
const C=globalThis.HubCore,T=globalThis.HubTransfer;
test('range ingredient survives editing, scaling, shopping aggregation and backup validation',()=>{
 const ingredient=T.editorIngredient('600-900 | g | Hokkaidokürbis');
 assert.equal(ingredient.amount,'600–900');
 assert.equal(T.ingredient('600–900 g Hokkaidokürbis').amount,'600–900');
 const s=C.seed('2026-12-10');s.recipes[0].ingredients=[ingredient];
 const scaled=C.scaleRecipe(s.recipes[0],8);assert.equal(scaled.ingredients[0].amount,'1200–1800');
 let n=C.addShopping(s,C.recipeIngredients(s.recipes[0]));n=C.addShopping(n,[{name:'Hokkaidokürbis',amount:100,unit:'g'}]);
 assert.equal(n.shopping.find(x=>x.name==='Hokkaidokürbis').amount,'700–1000');
 assert.equal(C.amount('0.5–1.5'),'0,5–1,5');assert.ok(T.validState(n));assert.ok(validState(n));
 assert.equal(T.checkBackup({format:'family-hub-backup',version:1,state:n,photos:[]}).state.shopping.length,n.shopping.length);
 for(const a of ['900-600','0-2','1-1000001','a-b'])assert.throws(()=>T.editorIngredient(a+' | g | Test'));
});
test('min/max quantities parse all spellings, scale and survive shopping and backups',()=>{
 for(const prefix of ['min','min.','max','max.']){
  const kind=prefix.startsWith('min')?'min.':'max.';
  const ingredient=T.editorIngredient(prefix+' 200 g Mehl');assert.equal(ingredient.amount,kind+' 200');assert.equal(ingredient.unit,'g');assert.equal(ingredient.name,'Mehl');
  assert.equal(T.editorIngredient(prefix+' 200 | g | Mehl').amount,kind+' 200');assert.equal(C.scaleAmount(ingredient.amount,1.5),kind+' 300');assert.equal(C.amount(kind+' 0.5'),kind+' 0,5');
  const s=C.seed('2026-12-10');s.recipes[0].ingredients=[ingredient];let n=C.addShopping(s,C.recipeIngredients(s.recipes[0]));n=C.addShopping(n,[ingredient]);assert.equal(n.shopping.find(x=>x.name==='Mehl').amount,kind+' 400');assert.ok(T.validState(n));assert.ok(validState(n));assert.ok(T.checkBackup({format:'family-hub-backup',version:1,state:n,photos:[]}));
 }
 const s=C.addShopping({shopping:[]},[{name:'Mehl',amount:'min. 200',unit:'g'},{name:'Mehl',amount:'max. 300',unit:'g'}]);assert.equal(s.shopping.length,1);assert.equal(C.quantities(s.shopping[0]).length,2);
 for(const bad of ['min. 0','max -3','min. 1000001','min. nope'])assert.throws(()=>T.editorIngredient(bad+' | g | Mehl'));
});
