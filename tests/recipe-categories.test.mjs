import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../public/core.js';
import '../public/transfer.js';
import {cleanRecipeText} from '../public/file-layout.mjs';
const C=globalThis.HubCore,T=globalThis.HubTransfer;
test('PDF/plain text and OCR import explicit inline and category blocks without ingredients or steps pollution',()=>{
 for(const source of ['Kategorien: Suppe, Vegetarisch; Familienküche\nSuppe\nZutaten\n200 g Karotten\nZubereitung\nKochen.', 'Suppe\nKategorien\nSuppe\nVegetarisch\nFamilienküche\nZutaten\n200 g Karotten\nZubereitung\nKochen.']){
  const r=T.parse(source)[0];assert.equal(r.title,'Suppe');assert.deepEqual(r.tags,['Suppe','Vegetarisch','Familienküche']);assert.equal(r.ingredients.length,1);assert.equal(r.steps,'Kochen.');
 }
 const r=T.parse(cleanRecipeText('Kuchen\nZutaten\n100 g Mehl\n1. Backen.\nKategorien: Backen; Süßes'))[0];assert.deepEqual(r.tags,['Backen','Süßes']);assert.equal(r.steps,'Backen.');
});
test('URL structured recipe category, cuisine and keywords deduplicate case and preserve new names',()=>{
 const r=T.parse(JSON.stringify({'@type':'Recipe',name:'Suppe',recipeCategory:['Suppe','suppe'],recipeCuisine:'Italienisch',keywords:'Suppe, Neue Kategorie; VEGETARISCH',recipeIngredient:['200 g Reis'],recipeInstructions:'Kochen.'}))[0];assert.deepEqual(r.tags,['Suppe','Italienisch','Neue Kategorie','VEGETARISCH']);
});
test('filters only include used categories and disappear after last recipe edit or deletion',()=>{
 let recipes=[{tags:['Suppe','Vegetarisch']},{tags:['suppe','Neu']}];assert.deepEqual(C.recipeCategories(recipes),['Suppe','Vegetarisch','Neu']);
 recipes[0].tags=['Abendessen'];assert.deepEqual(C.recipeCategories(recipes),['Abendessen','suppe','Neu']);assert.deepEqual(C.activeRecipeFilters(['Vegetarisch','Suppe'],recipes),['suppe']);
 recipes.pop();assert.deepEqual(C.recipeCategories(recipes),['Abendessen']);assert.deepEqual(C.activeRecipeFilters(['Neu'],recipes),[]);assert.deepEqual(C.recipeCategories([]),[]);
});
