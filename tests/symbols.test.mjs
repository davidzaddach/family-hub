import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import '../public/symbols.js';
import '../public/core.js';
import '../public/transfer.js';
import {validState} from '../server/validation.mjs';
const S=globalThis.HubSymbols,C=globalThis.HubCore,T=globalThis.HubTransfer;
test('catalog search supports German names, aliases, accents and category filters',()=>{
 assert.equal(S.entries.length,358);assert.equal(new Set(S.entries.map(x=>x.id)).size,S.entries.length);
 for(const term of ['Ingwer','Käse','Kaese','Baumkuchen','Gemüsebrühe','Seife','Öl','Balsamicocreme','Flasche','Schaufel','Batterie','Pflaster','Joghurt','Becher','Crème fraîche','Creme fraiche']){
  assert.ok(S.search(term).length,term);
 }
 assert.ok(S.search('baumkuchen').some(x=>x.label==='Kuchenstück'));
 assert.ok(S.search('KASE').some(x=>x.label==='Käse'));
 assert.equal(S.search('Seife','Obst und Gemüse').length,0);assert.equal(S.source('../../evil'), '');
});
test('catalog assets are bundled passive SVGs with a pinned source and license',()=>{
 for(const row of S.entries){const file=new URL('../public'+S.source(row.id),import.meta.url);assert.ok(existsSync(file));const svg=readFileSync(file,'utf8');assert.match(svg,/<svg\b/);assert.doesNotMatch(svg,/<(?:script|foreignObject|image|use)\b|\bon\w+\s*=|(?:href|src)\s*=\s*["'](?:https?:|data:|\/\/)|url\(/i);}
 assert.ok(existsSync(new URL('../public/images/catalog/openmoji/LICENSE.txt',import.meta.url)));
 const source=JSON.parse(readFileSync(new URL('../public/images/catalog/openmoji/SOURCE.json',import.meta.url)));assert.match(source.revision,/^[a-f0-9]{40}$/);
});
test('ingredient-wide choices survive backups, edits and same-name use without replacing default icons',()=>{
 const s=C.seed('2026-12-10'),old=JSON.stringify(s);assert.equal(S.get(s.ingredientSymbols,C.itemKey('Ingwer')),'');assert.equal(JSON.stringify(s),old);
 S.assign(s,C.itemKey('Baumkuchen'),'1F370');S.assign(s,C.itemKey('Äpfel'),'1F34E');assert.equal(S.get(s.ingredientSymbols,C.itemKey('Aepfel')),'1F34E');
 assert.ok(validState(s));assert.ok(T.validState(s));const b=T.checkBackup({format:'family-hub-backup',version:1,state:JSON.parse(JSON.stringify(s)),photos:[]});assert.equal(S.get(b.state.ingredientSymbols,C.itemKey('Baumkuchen')),'1F370');
 const edited=C.clone(b.state);edited.shopping[0].checked=true;assert.equal(S.get(edited.ingredientSymbols,'baumkuchen'),'1F370');S.assign(edited,'baumkuchen','');assert.equal(S.get(edited.ingredientSymbols,'baumkuchen'),'');assert.equal(S.get(s.ingredientSymbols,'baumkuchen'),'1F370');
});
test('both validators reject invalid, duplicate, excessive or unsafe symbol assignments',()=>{
 for(const value of [null,{},[{key:'x',symbol:'../bad'}],[{key:'',symbol:'1F370'}],[{key:'x',symbol:'1F370'},{key:'x',symbol:'1F34E'}],Array.from({length:501},(_,n)=>({key:'x'+n,symbol:'1F370'}))]){const s=C.seed('2026-12-10');s.ingredientSymbols=value;assert.equal(validState(s),false);assert.equal(T.validState(s),false);}
 const s=C.seed('2026-12-10');assert.throws(()=>S.assign(s,'x','https://bad.invalid/x.svg'));assert.equal(s.ingredientSymbols,undefined);
});

test('automatic catalog lookup handles exact German names and common plurals without guessing unknown ingredients',()=>{assert.equal(S.automatic('Erdbeeren'),'1F353');assert.equal(S.automatic('Heidelbeeren'),'1FAD0');assert.equal(S.automatic('Frische Birnen'),'1F350');assert.equal(S.automatic('Zahnbürsten'),'1FAA5');assert.equal(S.automatic('Unbekannte Zutat'),'');assert.equal(S.automatic(''),'');});
test('imported ingredient labels resolve specific icons rather than fallback',()=>{
 for(const [name,expected] of [['Olivenöl, für Süßkartoffel-Topping','oil'],['Salatgurke','cucumber'],['Sojasoße','soy-sauce'],['Sojasauce','soy-sauce'],['Pflanzenöl','oil'],['Tiefkühlerbsen','peas'],['Sojasprossen','sprouts'],['Kichererbsen','chickpeas'],['Gouda, gerieben','cheese'],['Reis, vom Vortag','rice'],['Brötchen','rolls']])assert.equal(C.ingredientIcon(name),expected,name);
});

test('same illustration does not merge cucumber article identities',()=>{assert.notEqual(C.itemKey('Salatgurke'),C.itemKey('Gurke'));assert.equal(C.ingredientIcon('Salatgurke'),C.ingredientIcon('Gurke'));});
test('shallots and thyme have specific artwork and branch quantity parses independently',()=>{
 assert.equal(C.ingredientIcon('Schalotten'),'shallot');assert.equal(C.ingredientIcon('Thymian'),'thyme');assert.deepEqual(T.editorIngredient('1 Zweig Thymian'),{amount:1,unit:'Zweig',name:'Thymian'});
});
test('optional ingredient group headings survive backup and scaling with bounded validation',()=>{
 const s=C.seed('2026-12-10'),r=s.recipes[0];r.optionalTitle='Für das Topping';r.ingredients.push({name:'Thymian',amount:1,unit:'Zweig',optional:true,optionalGroup:'Zum Garnieren'});
 assert.ok(validState(s));assert.ok(T.validState(s));const b=T.checkBackup({format:'family-hub-backup',version:1,state:JSON.parse(JSON.stringify(s)),photos:[]});const scaled=C.scaleRecipe(b.state.recipes[0],r.servings*2);assert.equal(scaled.optionalTitle,'Für das Topping');assert.equal(scaled.ingredients.at(-1).optionalGroup,'Zum Garnieren');assert.equal(scaled.ingredients.at(-1).amount,2);
 r.optionalTitle='x'.repeat(121);assert.equal(validState(s),false);assert.equal(T.validState(s),false);r.optionalTitle='Topping';r.ingredients.at(-1).optionalGroup=123;assert.equal(validState(s),false);assert.equal(T.validState(s),false);
});
