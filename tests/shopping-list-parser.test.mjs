import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../public/core.js';
import '../public/shopping-list-parser.js';
const parse=globalThis.HubShoppingListParser.parse;
test('every word becomes an item without relying on a catalog',()=>{assert.deepEqual(parse('Eier Tomate Kürbis Cola Fanta').map(i=>i.name),['Eier','Tomate','Kürbis','Cola','Fanta']);assert.deepEqual(parse('Hafermilch Joghurt, Zitrone').map(i=>i.name),['Hafermilch','Joghurt','Zitrone']);assert.deepEqual(parse('rote Paprika').map(i=>i.name),['Rote','Paprika']);});
test('amounts and units stay with the next ingredient',()=>{const items=parse('6 Eier 500 Gramm Mehl Milch');assert.deepEqual(items.map(i=>[i.name,i.amount,i.unit]),[['Eier',6,''],['Mehl',500,'g'],['Milch',null,'']]);assert.deepEqual(parse('zwei Tomaten 1,5 Liter Milch 250g Butter').map(i=>[i.name,i.amount,i.unit]),[['Tomaten',2,''],['Milch',1.5,'l'],['Butter',250,'g']]);});
test('separators, decimal dictation and numeric ranges are supported',()=>{assert.deepEqual(parse('Milch Eier und Mehl.').map(i=>i.name),['Milch','Eier','Mehl']);assert.equal(parse('eins komma fünf Liter Milch')[0].amount,1.5);assert.equal(parse('500-900 g Kürbis')[0].amount,'500-900');assert.deepEqual(parse(''),[]);});
test('incomplete quantities fail before anything can be saved',()=>{for(const text of ['Milch 500 Gramm','6 500 Gramm Mehl','500','***'])assert.throws(()=>parse(text));assert.throws(()=>parse('a'.repeat(121)));assert.throws(()=>parse(Array(102).join('Apfel ')));});
