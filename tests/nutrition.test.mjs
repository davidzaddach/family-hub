import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../public/core.js';
import '../public/transfer.js';
import {validState} from '../server/validation.mjs';
import {cleanRecipeText} from '../public/file-layout.mjs';
const C=globalThis.HubCore,T=globalThis.HubTransfer;
test('structured recipe nutrition retains source basis, zero values and units',()=>{
 const r=T.parse(JSON.stringify({'@type':'Recipe',name:'Suppe',recipeIngredient:['200 g Reis'],recipeInstructions:'Kochen.',nutrition:{'@type':'NutritionInformation',servingSize:'pro Portion',calories:'250 kcal',carbohydrateContent:'35 g',fatContent:'0 g',proteinContent:'10 g'}}))[0];assert.deepEqual(r.nutrition,{basis:'pro Portion',energy:'250 kcal',carbohydrates:'35 g',fat:'0 g',protein:'10 g'});
 assert.equal(T.parse('Suppe\nZutaten\n200 g Reis\nZubereitung\nKochen.')[0].nutrition,undefined);
});
test('PDF/OCR nutrition stays out of ingredients and steps and survives backups',()=>{
 const text='Suppe\nZutaten\n200 g Reis\nZubereitung\n1. Kochen.\nNährwerte pro 100 g\nBrennwert (Kalorien): 840 kJ / 200 kcal\nKohlenhydrate: 24,5 g\nFett: 0 g\nEiweiß\n6 g';
 const r=T.parse(cleanRecipeText(text))[0];assert.equal(r.nutrition.basis,'pro 100 g');assert.equal(r.nutrition.energy,'840 kJ / 200 kcal');assert.equal(r.nutrition.carbohydrates,'24,5 g');assert.equal(r.nutrition.fat,'0 g');assert.equal(r.nutrition.protein,'6 g');assert.equal(r.ingredients.length,1);assert.equal(r.steps,'Kochen.');
 const state=C.seed('2026-12-10');state.recipes[0].nutrition=r.nutrition;assert.ok(validState(state));assert.ok(T.validState(state));const scaled=C.scaleRecipe(state.recipes[0],8);assert.deepEqual(scaled.nutrition,r.nutrition);assert.ok(T.checkBackup({format:'family-hub-backup',version:1,state,photos:[]}));state.recipes[0].nutrition.energy='x'.repeat(121);assert.equal(validState(state),false);assert.equal(T.validState(state),false);
});
test('import validates nutrition basis against visible source headings and flags missing or conflicting evidence',()=>{
 const schema={"@type":"Recipe",name:'Gratin',recipeYield:'4 Portionen',recipeIngredient:['800 g Kartoffeln'],recipeInstructions:'Backen.',nutrition:{calories:'528 kcal',carbohydrateContent:'44 g',fatContent:'29 g',proteinContent:'20 g'}};
 function html(label){return '<html><script type="application/ld+json">'+JSON.stringify(schema)+'</script><h3>'+label+'</h3></html>';}
 let r=T.parse(html('NÄHRWERTE PRO PORTION'))[0];assert.equal(r.nutrition.basis,'pro Portion');assert.equal(r.nutritionCheck.status,'confirmed');
 r=T.parse(html('Nährwerte für das gesamte Rezept'))[0];assert.equal(r.nutrition.basis,'gesamtes Rezept');
 r=T.parse(JSON.stringify(schema))[0];assert.equal(r.nutrition.basis,'Unbekannt');assert.equal(r.nutritionCheck.status,'unknown');assert.notEqual(r.nutritionCheck.kind,'total');
 schema.nutrition.servingSize='pro Portion';r=T.parse(html('Nährwerte gesamtes Rezept'))[0];assert.equal(r.nutritionCheck.status,'conflict');assert.match(r.nutrition.basis,/widersprüchliche/);
 assert.equal(T.nutritionBasisKind('pro 100 ml'),'100ml');assert.equal(T.nutritionBasisKind('insgesamt'),'total');
});
test('calendar locations survive backups and reject invalid values',()=>{const s=C.seed('2026-12-10');s.events[0].location='Familienzentrum, Musterstraße 1';assert.ok(validState(s));assert.ok(T.validState(s));assert.equal(T.checkBackup({format:'family-hub-backup',version:1,state:s,photos:[]}).state.events[0].location,s.events[0].location);s.events[0].location=42;assert.equal(validState(s),false);assert.equal(T.validState(s),false);});
