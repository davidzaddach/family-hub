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
