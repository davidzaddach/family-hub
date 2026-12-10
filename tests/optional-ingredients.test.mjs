import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../public/core.js';
import '../public/transfer.js';
import {validState} from '../server/validation.mjs';
const C=globalThis.HubCore,T=globalThis.HubTransfer;
test('optional ingredients import in their own section and are only added to shopping when selected',()=>{
 const r=T.parse('Suppe\n2 Portionen\nZutaten\n200 g Karotten\nOptional\n1 TL Chili\nPfeffer\nZubereitung\nKochen.')[0];r.id='test';assert.equal(r.ingredients[0].optional,undefined);assert.equal(r.ingredients[1].optional,true);assert.equal(r.ingredients[2].optional,true);assert.equal(C.recipeIngredients(r).length,1);assert.equal(C.recipeIngredients(r,[1])[0].name,'Chili');assert.equal(C.scaleRecipe(r,4).ingredients[1].amount,2);
 const s=C.seed('2026-12-10');s.recipes[0].ingredients=r.ingredients;assert.ok(validState(s));assert.ok(T.validState(s));assert.ok(T.checkBackup({format:'family-hub-backup',version:1,state:s,photos:[]}));s.recipes[0].ingredients[1].optional='yes';assert.equal(validState(s),false);assert.equal(T.validState(s),false);
});
test('existing optional labels and structured ingredients retain optional meaning',()=>{
 const i=T.editorIngredient('2 TL Chili (optional)');assert.equal(i.name,'Chili');assert.equal(i.optional,true);assert.ok(C.isOptionalIngredient({name:'Chili (optional)'}));assert.equal(C.recipeIngredients({id:'r',title:'Suppe',ingredients:[{name:'Chili (optional)',amount:1,unit:'TL'}]}).length,0);
});
test('inline optional prefix preserves quantity and rejects an empty optional name',()=>{const i=T.editorIngredient('Optional: 1 TL Chili');assert.equal(i.name,'Chili');assert.equal(i.amount,1);assert.equal(i.optional,true);assert.throws(()=>T.editorIngredient('(optional)'));});

test('centimeter ranges separate quantity, unit and ingredient in editor and imports',()=>{for(const text of ['2-3 cm Ingwer','2–3 cm Ingwer']){const i=T.editorIngredient(text);assert.equal(i.amount,'2–3');assert.equal(i.unit,'cm');assert.equal(i.name,'Ingwer');}const i=T.parse('Ingwersuppe\nZutaten\n2-3 cm Ingwer\nZubereitung\nKlein schneiden.')[0].ingredients[0];assert.equal(i.unit,'cm');assert.equal(i.name,'Ingwer');});
