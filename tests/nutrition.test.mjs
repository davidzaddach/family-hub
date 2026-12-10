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
