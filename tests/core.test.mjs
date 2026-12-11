import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../public/core.js';
const C=globalThis.HubCore;
test('Monday and date arithmetic cross month/year and DST safely',()=>{
 assert.equal(C.monday('2027-01-03'),'2026-12-28');
 assert.equal(C.addDays('2026-03-28',2),'2026-03-30');
 assert.equal(C.addDays('2028-02-28',1),'2028-02-29');
});
test('week ingredient aggregation merges matching units and excludes other weeks',()=>{
 const s=C.seed('2026-12-09');
 const items=C.ingredientsForWeek(s,'2026-12-07');
 assert.equal(items.find(i=>i.name==='Paprika').amount,4);
 assert.equal(items.find(i=>i.name==='Pasta').amount,400);
 assert.equal(C.ingredientsForWeek(s,'2026-12-14').length,0);
 s.meals['2026-12-08']='r1';
 assert.equal(C.ingredientsForWeek(s,'2026-12-07').find(i=>i.name==='Feta').amount,400);
});
test('untrusted recipe text is HTML escaped',()=>assert.equal(C.escape('<img onerror="x"> &'), '&lt;img onerror=&quot;x&quot;&gt; &amp;'));
test('selected ingredients carry recipe provenance without mutating recipes',()=>{
 const s=C.seed('2026-12-09'),r=s.recipes[0],before=JSON.stringify(r);
 const selected=C.recipeIngredients(r,[0,2]);
 assert.deepEqual(selected.map(i=>i.name),['Kartoffeln','Feta']);
 assert.equal(selected[0].sources[0].recipeId,'r1');
 assert.equal(selected[0].sources[0].amount,600);
 assert.equal(JSON.stringify(r),before);
});
test('shopping merges quantities and sources and reuses a completed tile',()=>{
 const s=C.seed('2026-12-09');s.shopping=[];
 const a={id:'a',title:'Gemüsepfanne',ingredients:[{name:'Paprika',amount:2,unit:'Stück'}]};
 const b={id:'b',title:'Curry',ingredients:[{name:'Paprika',amount:3,unit:'Stück'}]};
 let n=C.addShopping(s,C.recipeIngredients(a));n=C.addShopping(n,C.recipeIngredients(b));
 assert.equal(s.shopping.length,0);assert.equal(n.shopping.length,1);assert.equal(n.shopping[0].amount,5);assert.deepEqual(n.shopping[0].sources.map(x=>x.title),['Gemüsepfanne','Curry']);
 n=C.addShopping(n,C.recipeIngredients(a));assert.equal(n.shopping[0].amount,7);assert.equal(n.shopping[0].sources[0].amount,4);
 n.shopping[0].checked=true;const originalId=n.shopping[0].id;n=C.addShopping(n,C.recipeIngredients(a));assert.equal(n.shopping.length,1);assert.equal(n.shopping[0].id,originalId);assert.equal(n.shopping[0].checked,false);assert.equal(n.shopping[0].amount,2);
 n=C.addShopping(n,[{name:'Paprika',amount:100,unit:'g'}]);assert.equal(n.shopping.length,2);assert.deepEqual(n.shopping.map(i=>({amount:i.amount,unit:i.unit})),[{amount:2,unit:'Stück'},{amount:100,unit:'g'}]);
});
test('repeated meals aggregate quantity while retaining dates and provenance',()=>{
 const s=C.seed('2026-12-09');s.meals={'2026-12-07':'r1','2026-12-08':'r1'};
 const potato=C.ingredientsForWeek(s,'2026-12-07').find(i=>i.name==='Kartoffeln');
 assert.equal(potato.amount,1200);assert.deepEqual(potato.sources.map(s=>s.date),['2026-12-07','2026-12-08']);
});
test('month calendar covers all days in complete Monday-first weeks',()=>{
 for(const month of ['2026-12-09','2027-01-03','2028-02-20','2026-02-01']){
  const days=C.monthDays(month);assert.ok(days.length>=28&&days.length<=42);assert.equal(days.length%7,0);assert.equal(C.parseDay(days[0]).getDay(),1);assert.equal(C.parseDay(days.at(-1)).getDay(),0);
  assert.ok(days.includes(C.monthStart(month)));for(let i=1;i<days.length;i++)assert.equal(days[i],C.addDays(days[i-1],1));
 }
 assert.equal(C.shiftMonth('2026-12-31',1),'2027-01-01');assert.ok(C.monthDays('2028-02-01').includes('2028-02-29'));
});
test('image suggestions stay local and ingredient icons tolerate German names',()=>{
 assert.equal(C.ingredientIcon('Äpfel'),'apple');assert.equal(C.ingredientIcon('Kokosmilch'),'coconut');assert.equal(C.ingredientIcon('Unbekannte Zutat'),'generic');
 assert.equal(C.suggestImage({title:'Pasta',category:''}),'pasta');
 assert.match(C.recipeImage({title:'Nudeln',image:'https://tracking.invalid/photo'}),/^\/images\/recipes\/pasta\.jpg$/);
 assert.deepEqual(C.tags({category:'Frühstück, Süßes'}),['Frühstück','Süßes']);
});
test('item identity prevents duplicates across spelling, whitespace and common plurals',()=>{
 assert.equal(C.itemKey(' ÄPFEL '),C.itemKey('Apfel'));assert.equal(C.itemKey('Aepfel'),C.itemKey('Äpfel'));
 assert.equal(C.itemKey('Tomaten'),C.itemKey('Tomate'));assert.equal(C.itemKey('Rote  Linsen'),C.itemKey('rote Linsen'));
});
test('deduplication keeps open quantities and recipe origins without re-adding purchased amounts',()=>{
 const entries=[{id:'a',name:'Tomaten',amount:3,unit:'Stück',checked:true},{id:'b',name:'Tomate',amount:2,unit:'Stück',checked:false},{id:'c',name:' tomaten ',amount:500,unit:'g',checked:false}];
 const result=C.consolidateShopping(entries);assert.equal(result.length,2);assert.equal(result[0].id,'a');assert.equal(result[0].checked,false);assert.deepEqual(result.map(i=>({amount:i.amount,unit:i.unit})),[{amount:2,unit:'Stück'},{amount:500,unit:'g'}]);assert.equal(entries.length,3);assert.equal(entries[0].checked,true);
});
test('different units always stay in separate tiles even if convertible',()=>{
 const s={shopping:[{id:'x',name:'Mehl',amount:.5,unit:'kg',checked:false}]};
 const result=C.addShopping(s,[{name:'Mehl',amount:500,unit:'g'},{name:'Mehl',amount:1,unit:'Packung'}]);assert.equal(result.shopping.length,3);assert.deepEqual(result.shopping.map(i=>({amount:i.amount,unit:i.unit})),[{amount:.5,unit:'kg'},{amount:500,unit:'g'},{amount:1,unit:'Packung'}]);
});
test('all requested shopping areas exist in order and common articles classify correctly',()=>{
 assert.equal(C.shoppingCategories.length,14);assert.equal(C.shoppingCategories[0],'Obst und Gemüse');assert.equal(C.shoppingCategories[13],'Eigene Artikel');
 const examples={'Äpfel':'Obst und Gemüse','Brot':'Brot und Gebäck','Lachs':'Fleisch und Fisch','Milch':'Milch und Käse','Mehl':'Getreideprodukte','TK Pizza':'Fertig- und Tiefkühlprodukte','Salz':'Zutaten und Gewürze','Schokolade':'Snacks und Süßwaren','Apfelsaft':'Getränke','Spülmittel':'Haushalt','Zahnpasta':'Pflege und Gesundheit','Katzenfutter':'Tierbedarf','Blumenerde':'Baumarkt und Garten','Spezialartikel':'Eigene Artikel'};
 for(const [name,category] of Object.entries(examples))assert.equal(C.shoppingCategory(name),category,name);
 assert.equal(C.shoppingCategory({name:'Äpfel',aisle:'Eigene Artikel'}),'Eigene Artikel');assert.equal(C.shoppingCategory('Kokosmilch'),'Zutaten und Gewürze');
});
test('timer reset always restores the last selected duration',()=>{
 assert.deepEqual(C.resetTimer({left:42,total:1200,running:true,end:123,alarmed:false}),{left:1200,total:1200,running:false,end:0,alarmed:false});
 assert.equal(C.resetTimer({left:0,total:90,alarmed:true}).left,90);assert.equal(C.resetTimer({left:0}).left,600);
});
test('selected weekly meals include only checked dates and their recipe sources',()=>{
 const s=C.seed('2026-12-09'),items=C.ingredientsForWeek(s,'2026-12-07',['2026-12-09']);assert.equal(items.length,3);assert.ok(items.every(i=>i.sources.every(source=>source.recipeId==='r1')));assert.equal(C.ingredientsForWeek(s,'2026-12-07',[]).length,0);
});
test('popular filters use local selection frequency and then recipe frequency',()=>{
 const recipes=C.seed('2026-12-09').recipes;
 assert.deepEqual(C.popularFilters(['Alle','Frühstück','Mittagessen','Suppe'],recipes,{'tag:suppe':5}).slice(0,3),['Alle','Suppe','Mittagessen']);
});
test('portion scaling changes quantities proportionally without altering saved recipe',()=>{
 const original=C.seed('2026-12-09').recipes[0],before=JSON.stringify(original),scaled=C.scaleRecipe(original,6);
 assert.equal(scaled.servings,6);assert.equal(scaled.ingredients[0].amount,900);assert.equal(scaled.ingredients[1].amount,3);assert.equal(JSON.stringify(original),before);
 const reduced=C.scaleRecipe(original,2);assert.equal(reduced.ingredients[0].amount,300);
 const list=C.recipeIngredients(scaled,[0]);assert.equal(list[0].amount,900);assert.equal(list[0].sources[0].amount,900);
});

test('partial ingredient input suggests icons before a word is complete',()=>{const s=C.seed('2026-12-09');assert.equal(C.shoppingSuggestions('Pap',s)[0].name,'Paprika');assert.equal(C.ingredientIcon(C.shoppingSuggestions('Pap',s)[0].name),'pepper');assert.ok(C.shoppingSuggestions('Äp',s).some(i=>i.name==='Äpfel'));assert.equal(C.shoppingSuggestions('',s).length,0);});
test('quick amount modifies only last addition and keeps other units untouched',()=>{let s={shopping:[{id:'a',name:'Äpfel',amount:6,unit:'Stück',checked:false,sources:[]}]};s=C.addShopping(s,[{name:'Äpfel',amount:1,unit:'Stück'}]);const last={id:s.shopping[0].id,name:'Äpfel',amount:1,unit:'Stück'};const n=C.changeLastAddition(s,last,3,'Stück');assert.equal(n.shopping[0].amount,9);assert.equal(s.shopping[0].amount,7);const mixed=C.changeLastAddition(s,last,500,'g');assert.deepEqual(mixed.shopping.map(i=>[i.amount,i.unit]),[[6,'Stück'],[500,'g']]);assert.equal(C.changeLastAddition(s,{...last,id:'absent'},3,'Stück'),null);});
test('legacy mixed-unit tiles split without losing quantities or original records',()=>{const old=[{id:'mixed',name:'Mehl',amount:1,unit:'kg',quantities:[{amount:1,unit:'kg'},{amount:500,unit:'g'}],checked:false,sources:[]}];const split=C.consolidateShopping(old);assert.equal(split.length,2);assert.notEqual(split[0].id,split[1].id);assert.deepEqual(split.map(i=>[i.amount,i.unit]),[[1,'kg'],[500,'g']]);assert.equal(old[0].quantities.length,2);});
test('shopping names begin uppercase and equal articles sort next to each other',()=>{assert.equal(C.articleName('  äpfel '),'Äpfel');assert.equal(C.articleName('rote Linsen'),'Rote Linsen');const items=[{id:'a',name:'Zucker',unit:'g'},{id:'b',name:'Tomaten',unit:'Stück'},{id:'c',name:'Brot',unit:'Stück'},{id:'d',name:'Tomate',unit:'g'}];const sorted=C.sortShopping(items);assert.deepEqual(sorted.map(i=>i.id),['c','d','b','a']);assert.equal(items[0].id,'a');const state=C.addShopping({shopping:[]},[{name:'paprika',amount:1,unit:'Stück'}]);assert.equal(state.shopping[0].name,'Paprika');});
test('category order supports moves, keeps all known categories and drops invalid entries',()=>{const order=C.categoryOrder(['Getränke','Getränke','not-a-category']);assert.equal(order[0],'Getränke');assert.equal(order.length,14);const moved=C.moveCategory(order,'Obst und Gemüse',0);assert.equal(moved[0],'Obst und Gemüse');assert.equal(moved[1],'Getränke');assert.equal(order[0],'Getränke');assert.equal(new Set(moved).size,14);});
test('unknown ingredient amounts stay unknown when scaling and transferring to shopping',()=>{const r={id:'salad',title:'Salat',servings:2,ingredients:[{name:'Salz',amount:null,unit:''},{name:'Paprika',amount:2,unit:''}]};const scaled=C.scaleRecipe(r,4);assert.equal(scaled.ingredients[0].amount,null);assert.equal(scaled.ingredients[1].amount,4);const shopping=C.addShopping({shopping:[]},C.recipeIngredients(scaled));assert.equal(shopping.shopping[0].amount,null);assert.equal(C.amount(null),'');const mixed=C.addShopping(shopping,[{name:'Salz',amount:1,unit:''}]);assert.deepEqual(C.quantities(mixed.shopping[0]).map(q=>q.amount),[null,1]);const updated=C.changeLastAddition(mixed,{id:mixed.shopping[0].id,name:'Salz',amount:1,unit:''},3,'');assert.deepEqual(C.quantities(updated.shopping[0]).map(q=>q.amount),[null,3]);});
test('specific ingredient icons recognize descriptions and keep seeds distinct from pumpkin',()=>{
 for(const [name,icon] of [['kleiner Hokkaidokürbis (ca. 600–900 g)','pumpkin'],['Hokkaido','pumpkin'],['2–3 cm Ingwer','ginger'],['geschälte geröstete Kürbiskerne','seeds'],['Sonnenblumenkerne','seeds'],['Gemüsebrühe','broth'],['Currypulver','curry'],['Kürbiskernöl','oil']])assert.equal(C.ingredientIcon(name),icon,name);
});
test('unknown ingredient initials are stable and handle German names',()=>{assert.equal(C.ingredientInitials('Tamarindenpaste'),'TA');assert.equal(C.ingredientInitials('Rote Linsen'),'RL');assert.equal(C.ingredientInitials('Ätherisches Öl'),'ÄÖ');});
test('hour-only event end times default to zero minutes without accepting invalid times',()=>{for(const [input,output] of [['18','18:00'],['8','08:00'],['0','00:00'],['18:35','18:35'],['24',''],['18:99',''],['18abc',''],['','']])assert.equal(C.normalizeEventTime(input),output);});

test('egg piece suggestions use common carton sizes and retain other quantity units',()=>{for(const name of ['Ei','Eier','Bio Eier','Eier Größe M'])assert.deepEqual(C.quickAmounts(name,'Stück'),[6,10,12,24]);assert.deepEqual(C.quickAmounts('Eier','g'),[100,250,500,1000]);assert.deepEqual(C.quickAmounts('Eiernudeln','Stück'),[1,2,3,4,6]);});

test('dairy tubs receive specific icons without treating cream or coconut milk as yoghurt',()=>{for(const name of ['Joghurt','Naturjoghurt','griechischer Joghurt','Yogurt'])assert.equal(C.ingredientIcon(name),'yogurt');for(const name of ['Crème fraîche','Creme fraiche','Schmand','Saure Sahne'])assert.equal(C.ingredientIcon(name),'creme');assert.equal(C.ingredientIcon('Magerquark'),'quark');assert.equal(C.ingredientIcon('Plastikbecher'),'cup');assert.equal(C.ingredientIcon('Schlagsahne'),'milk');assert.equal(C.ingredientIcon('Kokosmilch'),'coconut');});

test('specific pantry and drink icons precede generic fruit and milk matches',()=>{for(const [name,key] of [['Tomatenmark','tomato-paste'],['Paprikapulver edelsüß','paprika-powder'],['Orangensaft','orange-juice'],['Apfelsaft','apple-juice'],['Mango Saft','mango-juice'],['Cola','cola'],['Hafermilch','oat-milk'],['Mandelmilch','almond-milk'],['Sojadrink','soy-milk']])assert.equal(C.ingredientIcon(name),key);assert.equal(C.ingredientIcon('Paprika'),'pepper');assert.equal(C.ingredientIcon('Apfel'),'apple');});

test('mandarins, diced ham, drinking water and chocolate receive automatic icons',()=>{for(const [name,key] of [['Mandarinen','mandarin'],['Clementinen','mandarin'],['Schinkenwürfel','ham-cubes'],['Mineralwasser still','water'],['Wasser','water'],['Sprudelwasser','water'],['Schokolade','chocolate'],['Vollmilchschokolade','chocolate']])assert.equal(C.ingredientIcon(name),key);assert.equal(C.ingredientIcon('Schokoladenmilch'),'milk');assert.notEqual(C.ingredientIcon('Wasserstoffperoxid'),'water');});

test('multiple dishes on a day aggregate independently and support per-dish selection',()=>{
 const s=C.seed('2026-12-09');s.meals={'2026-12-07':['r1','r2']};
 assert.deepEqual(C.mealIds('r1'),['r1']);
 const ids=['r1','r2'];C.mealIds(ids).pop();assert.equal(ids.length,2);
 const all=C.ingredientsForWeek(s,'2026-12-07');assert.equal(all.find(i=>i.name==='Feta').amount,200);assert.equal(all.find(i=>i.name==='Pasta').amount,400);
 const selected=C.ingredientsForWeek(s,'2026-12-07',['2026-12-07|r2']);assert.ok(selected.some(i=>i.name==='Pasta'));assert.ok(!selected.some(i=>i.name==='Feta'));
 assert.equal(C.ingredientsForWeek(s,'2026-12-07',['2026-12-07']).length,all.length);
});

test('moving planned recipes preserves side dishes and merges duplicate destination',()=>{
 const s=C.seed('2026-12-09');s.meals={'2026-12-07':['r1','r2'],'2026-12-08':['r3']};const before=JSON.stringify(s);
 const moved=C.movePlannedMeal(s,'r1','2026-12-07','2026-12-08');assert.deepEqual(moved.meals['2026-12-07'],['r2']);assert.deepEqual(moved.meals['2026-12-08'],['r3','r1']);assert.equal(JSON.stringify(s),before);
 const duplicate=C.movePlannedMeal({...s,meals:{'2026-12-07':['r1'],'2026-12-08':['r1']}},'r1','2026-12-07','2026-12-08');assert.equal(duplicate.meals['2026-12-07'],undefined);assert.deepEqual(duplicate.meals['2026-12-08'],['r1']);
 assert.throws(()=>C.movePlannedMeal(s,'absent','2026-12-07','2026-12-08'));
 assert.throws(()=>C.movePlannedMeal({...s,meals:{...s.meals,'2026-12-08':Array.from({length:10},(_,i)=>'other'+i)}},'r1','2026-12-07','2026-12-08'));
});
test('calendar drag shifts civil days across DST and retains time, duration and Google etag',()=>{
 const event={id:'e',title:'Reise',date:'2026-03-28',time:'18:30',endDate:'2026-03-30',endTime:'09:15',google:true,etag:'v1'};
 const moved=C.shiftCalendarEvent(event,'2026-03-29','2026-04-02');assert.equal(moved.date,'2026-04-01');assert.equal(moved.endDate,'2026-04-03');assert.equal(moved.time,'18:30');assert.equal(moved.endTime,'09:15');assert.equal(moved.etag,'v1');assert.equal(event.date,'2026-03-28');
 const allDay=C.shiftCalendarEvent({date:'2026-12-31',endDate:'2027-01-03',allDay:true,time:'00:00'},'2026-12-31','2027-01-02');assert.equal(allDay.endDate,'2027-01-05');assert.equal(allDay.allDay,true);
});
