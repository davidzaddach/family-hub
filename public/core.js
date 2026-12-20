/* ES5: shared with the legacy browser and Node tests. */
(function (root) {
  'use strict';
  function day(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function parseDay(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function addDays(s, n) { var d = parseDay(s); d.setDate(d.getDate() + n); return day(d); }
  function monday(s) { var d = parseDay(s); return addDays(s, -((d.getDay() + 6) % 7)); }
  function id() { return 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function escape(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function seed(today) {
    var week = monday(today);
    var recipes = [
      {id:'r1',title:'Ofengemüse mit Feta',minutes:35,servings:4,category:'Vegetarisch',ingredients:[{name:'Kartoffeln',amount:600,unit:'g'},{name:'Paprika',amount:2,unit:'Stück'},{name:'Feta',amount:200,unit:'g'}],steps:'Backofen auf 200 °C vorheizen.\nGemüse klein schneiden, mit Öl und Gewürzen mischen.\n25 Minuten backen, Feta dazugeben und weitere 10 Minuten backen.'},
      {id:'r2',title:'Pasta mit Tomatensauce',minutes:25,servings:4,category:'Familienliebling',ingredients:[{name:'Pasta',amount:400,unit:'g'},{name:'Tomaten',amount:800,unit:'g'},{name:'Zwiebel',amount:1,unit:'Stück'}],steps:'Zwiebel würfeln und in Olivenöl anschwitzen.\nTomaten dazugeben und 15 Minuten köcheln.\nPasta kochen und mit der Sauce servieren.'},
      {id:'r3',title:'Kokos-Curry mit Reis',minutes:30,servings:4,category:'Vegetarisch',ingredients:[{name:'Reis',amount:300,unit:'g'},{name:'Kokosmilch',amount:400,unit:'ml'},{name:'Paprika',amount:2,unit:'Stück'}],steps:'Reis nach Packungsanleitung kochen.\nGemüse mit Currypaste kurz anbraten.\nKokosmilch zugeben und 15 Minuten köcheln lassen.'},
      {id:'r4',title:'Pfannkuchen am Sonntag',minutes:20,servings:4,category:'Süßes',ingredients:[{name:'Mehl',amount:250,unit:'g'},{name:'Milch',amount:500,unit:'ml'},{name:'Eier',amount:3,unit:'Stück'}],steps:'Alle Zutaten zu einem glatten Teig verrühren.\n10 Minuten ruhen lassen.\nIn einer heißen Pfanne portionsweise goldbraun backen.'}
    ];
    recipes[0].tags=['Mittagessen','Abendessen','Vegetarisch','Kartoffeln'];recipes[1].tags=['Mittagessen','Abendessen','Pasta'];recipes[2].tags=['Mittagessen','Abendessen','Vegetarisch','Reis'];recipes[3].tags=['Frühstück','Süßes'];
    var meals = {}; meals[week]='r2'; meals[addDays(week,2)]='r1'; meals[addDays(week,4)]='r3'; meals[addDays(week,6)]='r4';
    return {recipes:recipes,meals:meals,shopping:[{id:'s1',name:'Äpfel',amount:6,unit:'Stück',checked:false},{id:'s2',name:'Brot',amount:1,unit:'Stück',checked:false}],events:[{id:'e1',title:'Gemeinsam Abendessen',date:today,time:'18:30',note:'Zeit für uns'},{id:'e2',title:'Wochenmarkt',date:addDays(today,1),time:'09:00',note:'Obst & Gemüse mitbringen'}]};
  }
  function normalize(s) { return String(s || '').toLowerCase().replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').trim(); }
  function clone(s) { return JSON.parse(JSON.stringify(s)); }
  function tags(r) {
    var result=[];
    (r.tags || String(r.category || '').split(',')).forEach(function(t){t=t.trim();if(t&&result.indexOf(t)===-1)result.push(t);});
    return result;
  }
  function recipeCategories(recipes){var result=[];recipes.forEach(function(r){tags(r).forEach(function(t){if(!result.some(function(x){return normalize(x)===normalize(t);}))result.push(t);});});return result;}
  function activeRecipeFilters(filters,recipes){var used=recipeCategories(recipes);return filters.filter(function(f){return used.some(function(t){return normalize(t)===normalize(f);});}).map(function(f){return used.filter(function(t){return normalize(t)===normalize(f);})[0];});}
  function mergeSources(a,b) {
    var result=clone(a||[]);
    (b||[]).forEach(function(source){
      var old=result.filter(function(x){return x.recipeId===source.recipeId&&String(x.date||'')===String(source.date||'')&&unitKey(x.unit)===unitKey(source.unit)&&(x.amount===null)===(source.amount===null)&&quantityKind(x.amount)===quantityKind(source.amount);})[0];
      if(old){old.amount=old.amount===null?null:addAmount(old.amount,source.amount);old.title=source.title;}
      else result.push(clone(source));
    });return result;
  }
  var shoppingCategories=['Obst und Gemüse','Brot und Gebäck','Fleisch und Fisch','Milch und Käse','Getreideprodukte','Fertig- und Tiefkühlprodukte','Zutaten und Gewürze','Snacks und Süßwaren','Getränke','Haushalt','Pflege und Gesundheit','Tierbedarf','Baumarkt und Garten','Eigene Artikel'];
  function itemKey(name){
    var n=normalize(name).replace(/\s+/g,' '),aliases={aepfel:'apfel',tomaten:'tomate',kartoffeln:'kartoffel',zwiebeln:'zwiebel',bananen:'banane',karotten:'karotte',mohren:'karotte',mohre:'karotte',eier:'ei',gurken:'gurke',zitronen:'zitrone',orangen:'orange',nudeln:'nudel',apples:'apfel',apple:'apfel',brotchen:'brotchen',broetchen:'brotchen'};
    return aliases[n]||n;
  }
  function shoppingCategory(item){
    if(typeof item==='object'&&shoppingCategories.indexOf(item.aisle)!==-1)return item.aisle;
    var n=normalize(typeof item==='string'?item:item.name),rules=[
      [11,/hunde|katzen|tierfutter|katzenstreu|vogelfutter|leckerli|aquarium/],
      [12,/schraube|nagel|hammer|blumenerde|dunger|saatgut|garten|pflanze|werkzeug|gluhbirne/],
      [10,/shampoo|zahnpasta|zahnburste|duschgel|seife|deo\b|creme|pflege|pflaster|medikament|vitamin|windel|binde|tampon/],
      [9,/spulmittel|waschmittel|reiniger|putz|mullbeutel|toilettenpapier|klopapier|kuchenrolle|schwamm|alufolie|backpapier|batterie/],
      [5,/tiefkuhl|tiefgefroren|\btk[ -]|pizza|fertig|fischstabchen|eiscreme|speiseeis|\beis\b/],
      [8,/wasser|saft|limonade|cola|bier|wein|kaffee|\btee\b|kakao|getrank|haferdrink|mandeldrink/],
      [7,/schokolade|schoko|keks|chips|snack|gummibar|bonbon|praline|sussigkeit|riegel/],
      [1,/brot|brotchen|broetchen|baguette|toast|geback|croissant|brezel|kuchen|muffin/],
      [2,/fleisch|fisch|lachs|thunfisch|hahn|huhn|hack|wurst|schinken|speck|rind|schwein|garnele/],
      [3,/milch|kase|feta|parmesan|mozzarella|sahne|joghurt|quark|butter|margarine|\bei\b|^eier$/],
      [4,/reis|nudel|pasta|spaghetti|mehl|hafer|flock|couscous|quinoa|gries|musli|bulgur/],
      [6,/\bol\b|essig|olivenol|rapsol|salz|pfeffer|gewurz|zucker|honig|senf|backpulver|hefe|curry|kurbiskern|sonnenblumenkern|pinienkern|sesam|leinsamen|kokosmilch|sauce|bruh|marmelade/],
      [0,/apfel|banane|tomat|paprika|kartoff|zwiebel|knoblauch|karott|mohre|zitrone|limette|orange|krauter|basilikum|petersilie|salat|spinat|brokkoli|blumenkohl|gurke|zucchini|pilz|champignon|birne|beere|traube|avocado|aubergine|ingwer|lauch|kohl|kurbis|bohne|erbse|mais/]
    ];
    // Coconut milk is a cooking ingredient rather than dairy.
    if(/kokosmilch/.test(n))return shoppingCategories[6];
    for(var i=0;i<rules.length;i++)if(rules[i][1].test(n))return shoppingCategories[rules[i][0]];
    return shoppingCategories[13];
  }
  function articleName(name){name=String(name||'').trim();return name.charAt(0).toUpperCase()+name.slice(1);}
  function sortShopping(items){return items.slice().sort(function(a,b){var x=itemKey(a.name),y=itemKey(b.name);return x.localeCompare(y,'de')||unitKey(a.unit).localeCompare(unitKey(b.unit),'de')||String(a.id).localeCompare(String(b.id));});}
  // Alternate newest and most-used entries so both are easy to reach.
  function prioritizeUsage(items,recent,count){
    var rows=items.map(function(item,index){return {item:item,index:index,recent:recent(item,index)||0,count:count(item)||0};}),latest=rows.slice().sort(function(a,b){return b.recent-a.recent||b.index-a.index;}),frequent=rows.filter(function(r){return r.count>0;}).sort(function(a,b){return b.count-a.count||b.recent-a.recent||b.index-a.index;}),result=[],seen={},a=0,b=0;
    function take(row){if(!row||seen['$'+row.index])return false;seen['$'+row.index]=true;result.push(row.item);return true;}
    while(result.length<rows.length){while(a<latest.length&&!take(latest[a++])){}while(b<frequent.length&&!take(frequent[b++])){}}
    return result;
  }
  function sortRecipes(recipes,meals){var uses={};Object.keys(meals||{}).forEach(function(date){mealIds(meals[date]).forEach(function(id){uses['$'+id]=(uses['$'+id]||0)+1;});});return prioritizeUsage(recipes,function(r,index){return r.createdAt||index;},function(r){return uses['$'+r.id]||0;});}
  function sortRecentShopping(items){return prioritizeUsage(items,function(i,index){return i.lastUsedAt||index;},function(i){return i.useCount||0;});}
  function stampRecipeCreation(next,previous,now){var old={};previous.recipes.forEach(function(r){old['$'+r.id]=r;});next.recipes.forEach(function(r){var before=old['$'+r.id];if(r.createdAt===undefined){if(before&&before.createdAt!==undefined)r.createdAt=before.createdAt;else if(!before)r.createdAt=now;}});return next;}
  function categoryOrder(order){var result=[];(Array.isArray(order)?order:[]).concat(shoppingCategories).forEach(function(category){if(shoppingCategories.indexOf(category)!==-1&&result.indexOf(category)===-1)result.push(category);});return result;}
  function moveCategory(order,category,index){var result=categoryOrder(order),from=result.indexOf(category);if(from<0)return result;result.splice(from,1);result.splice(Math.max(0,Math.min(result.length,index)),0,category);return result;}
  function unitInfo(unit){
    var n=normalize(unit),units={g:['g','mass',1],gramm:['g','mass',1],gr:['g','mass',1],kg:['kg','mass',1000],kilogramm:['kg','mass',1000],kilo:['kg','mass',1000],mg:['mg','mass',.001],ml:['ml','volume',1],milliliter:['ml','volume',1],l:['l','volume',1000],liter:['l','volume',1000],stuck:['Stück','pieces',1],stueck:['Stück','pieces',1],stk:['Stück','pieces',1],'stk.':['Stück','pieces',1]};
    return units[n]||[String(unit||'').trim(),'custom:'+n,1];
  }
  function quickAmounts(name,unit){var key=unitKey(unit);if(/^(g|ml|mg)$/.test(key))return [100,250,500,1000];if((!key||key==='stuck')&&/(^|\s)(?:bio[- ]?)?(?:ei|eier)(?:\s|$)/.test(itemKey(name)))return [6,10,12,24];return [1,2,3,4,6];}
  function unitKey(unit){return normalize(unitInfo(unit)[0]);}
  function sameShopping(a,b){return itemKey(a.name)===itemKey(b.name)&&unitKey(a.unit)===unitKey(b.unit);}
  function quantities(item){return clone(item.quantities&&item.quantities.length?item.quantities:[{amount:item.amount,unit:item.unit||''}]);}
  function mergeQuantities(a,b){
    var result=[];
    a.concat(b).forEach(function(q){var info=unitInfo(q.unit),old=result.filter(function(x){return unitKey(x.unit)===unitKey(q.unit)&&(x.amount===null)===(q.amount===null)&&quantityKind(x.amount)===quantityKind(q.amount);})[0];
      if(old)old.amount=old.amount===null?null:addAmount(old.amount,q.amount);
      else result.push({amount:q.amount,unit:info[0]});
    });return result;
  }
  function setQuantities(item,values){
    var merged=mergeQuantities([],values);item.amount=merged[0].amount;item.unit=merged[0].unit;
    if(merged.length>1)item.quantities=merged;else delete item.quantities;
    return item;
  }
  function consolidateShopping(items){
    var result=[];
    items.forEach(function(original){quantities(original).forEach(function(q,index){var item=clone(original);item.name=articleName(item.name);item.amount=q.amount;item.unit=q.unit;delete item.quantities;if(index)item.id=id();if(original.quantities&&original.quantities.length>1)item.sources=(original.sources||[]).filter(function(source){return unitKey(source.unit)===unitKey(q.unit)&&(source.amount===null)===(q.amount===null)&&quantityKind(source.amount)===quantityKind(q.amount);});var existing=result.filter(function(s){return sameShopping(s,item);})[0];
      if(!existing){result.push(clone(item));return;}
      if(existing.checked&&!item.checked){var keepId=existing.id,replacement=clone(item);Object.keys(existing).forEach(function(k){delete existing[k];});Object.keys(replacement).forEach(function(k){existing[k]=replacement[k];});existing.id=keepId;}
      else if(existing.checked===item.checked){setQuantities(existing,mergeQuantities(quantities(existing),quantities(item)));existing.sources=mergeSources(existing.sources,item.sources);if(item.lastUsedAt)existing.lastUsedAt=Math.max(existing.lastUsedAt||0,item.lastUsedAt);if(item.useCount)existing.useCount=Math.max(existing.useCount||0,item.useCount);}
    });});return result;
  }
  function addShopping(state,items){
    var next=clone(state),usedAt=Date.now();next.shopping=consolidateShopping(next.shopping);
    items.forEach(function(original){quantities(original).forEach(function(q){var item=clone(original);item.name=articleName(item.name);item.amount=q.amount;item.unit=q.unit;delete item.quantities;var existing=next.shopping.filter(function(s){return sameShopping(s,item);})[0];
      if(existing){existing.lastUsedAt=usedAt;existing.useCount=(existing.useCount||0)+1;
        if(existing.checked){setQuantities(existing,quantities(item));existing.sources=clone(item.sources||[]);existing.checked=false;}
        else{setQuantities(existing,mergeQuantities(quantities(existing),quantities(item)));existing.sources=mergeSources(existing.sources,item.sources);}
      }else{var entry=clone(item);entry.id=id();entry.checked=false;entry.lastUsedAt=usedAt;entry.useCount=1;entry.sources=clone(item.sources||[]);setQuantities(entry,quantities(entry));next.shopping.push(entry);}
    });});return next;
  }
  function shoppingSuggestions(query,state){
    var names=[],seen={},q=normalize(query).replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u');
    function add(name,unit){var key=itemKey(name);if(!name||seen['$'+key])return;seen['$'+key]=true;names.push({name:articleName(name),unit:unit||'Stück'});}
    sortRecentShopping(state.shopping||[]).forEach(function(i){add(i.name,i.unit);});(state.recipes||[]).forEach(function(r){r.ingredients.forEach(function(i){add(i.name,i.unit);});});
    ['Äpfel','Bananen','Brot','Brötchen','Butter','Eier','Milch','Käse','Feta','Joghurt','Sahne','Tomaten','Paprika','Kartoffeln','Zwiebeln','Knoblauch','Karotten','Gurken','Zucchini','Zitronen','Orangen','Salat','Spinat','Brokkoli','Pilze','Reis','Nudeln','Mehl','Haferflocken','Salz','Pfeffer','Zucker','Olivenöl','Honig','Lachs','Hähnchen','Wasser','Kaffee','Tee','Apfelsaft','Schokolade','Spülmittel','Toilettenpapier','Zahnpasta'].forEach(function(name){add(name,'Stück');});
    return names.filter(function(i){return q&&normalize(i.name).indexOf(q)!==-1;}).sort(function(a,b){var x=normalize(a.name),y=normalize(b.name);return (x===q?-2:x.indexOf(q)===0?-1:0)-(y===q?-2:y.indexOf(q)===0?-1:0);}).slice(0,5);
  }
  function changeLastAddition(state,last,amount,unit){
    var next=clone(state),index=-1;next.shopping.forEach(function(i,j){if(i.id===last.id)index=j;});if(index<0||next.shopping[index].checked)return null;
    var item=next.shopping[index],values=quantities(item),found=false;values.forEach(function(q){if(!found&&typeof q.amount==='number'&&unitKey(q.unit)===unitKey(last.unit)&&q.amount>=last.amount){q.amount=Math.round((q.amount-last.amount)*1000)/1000;found=true;}});if(!found)return null;values=values.filter(function(q){return q.amount===null||!!amountBounds(q.amount);});if(values.length)setQuantities(item,values);else next.shopping.splice(index,1);
    next=addShopping(next,[{name:last.name,amount:amount,unit:unit,sources:[]}]);if(unitKey(unit)===unitKey(last.unit)&&item.useCount!==undefined)next.shopping.forEach(function(entry){if(sameShopping(entry,{name:last.name,unit:unit}))entry.useCount=item.useCount;});return next;
  }
  function isOptionalIngredient(item){return item.optional===true||/\(optional\)|^optional\s*:/i.test(item.name);}
  function recipeIngredients(r,indices,date) {
    return r.ingredients.filter(function(item,i){return indices?indices.indexOf(i)!==-1:!isOptionalIngredient(item);}).map(function(item){
      var entry=clone(item);entry.sources=[{recipeId:r.id,title:r.title,amount:item.amount,unit:item.unit}];
      if(date)entry.sources[0].date=date;
      return entry;
    });
  }
  function mealIds(value){return Array.isArray(value)?value.slice():value?[value]:[];}
  function ingredientsForWeek(state,week,selectedDates){var next={shopping:[]};for(var i=0;i<7;i++){var date=addDays(week,i);mealIds(state.meals[date]).forEach(function(id){if(selectedDates&&selectedDates.indexOf(date)===-1&&selectedDates.indexOf(date+'|'+id)===-1)return;var r=state.recipes.filter(function(x){return x.id===id;})[0];if(r)next=addShopping(next,recipeIngredients(r,null,date));});}next.shopping.forEach(function(item){delete item.lastUsedAt;delete item.useCount;});return next.shopping;}
  function normalizeEventTime(value){value=String(value||'').trim();var m=value.match(/^(\d{1,2})(?::(\d{2}))?$/);if(!m||+m[1]>23||m[2]!==undefined&&+m[2]>59)return '';return pad(+m[1])+':'+(m[2]||'00');}
  function ingredientInitials(name){var words=String(name||'').replace(/[^a-zA-ZäöüÄÖÜß0-9 ]/g,' ').trim().split(/\s+/);return (words.length>1?words[0].charAt(0)+words[1].charAt(0):words[0].slice(0,2)).toUpperCase();}
  function ingredientIcon(name) {
    var n=normalize(name).replace(/[éèêë]/g,'e').replace(/[îï]/g,'i'),rules=[
      ['shallot',/schalott|charlott|eschalott/],['thyme',/thymian/],['oil',/olivenol|pflanzenol|rapsol|sonnenblumenol|erdnussol|sesamol/],['cucumber',/gurke/],['rolls',/brotchen|broetchen|semmel|schrippe/],['soy-sauce',/sojasosse|sojasose|sojasauce|shoyu|tamari/],['sprouts',/sprossen|keimling/],['chickpeas',/kichererbs/],['peas',/erbsen/],['mandarin',/mandarin|clementin|satsuma/],['ham-cubes',/schinken[- ]?wurfel|speck[- ]?wurfel/],['water',/(^|\s)(?:mineral|sprudel|trink|tafel)?wasser(?=\s|$)|sprudel/],['chocolate',/schokolade(?!nmilch)|kuvertur|chocolate/],
      ['tomato-paste',/tomatenmark|tomatenpaste/],['paprika-powder',/paprika[- ]?pulver/],['orange-juice',/orangen[- ]?saft/],['apple-juice',/apfel[- ]?saft/],['mango-juice',/mango[- ]?saft/],['cola',/\bcola\b|\bkola\b/],['oat-milk',/hafer[- ]?(milch|drink)/],['almond-milk',/mandel[- ]?(milch|drink)/],['soy-milk',/soja[- ]?(milch|drink)/],
      ['creme',/creme\s*fraiche|cremefraiche|schmand|sauerrahm|saure\s*sahne/],['yogurt',/joghurt|jogurt|yoghurt|yogurt/],['quark',/quark|skyr/],['cup',/becher/],
      ['seeds',/kurbiskern(?!ol)|sonnenblumenkern|pinienkern|sesam|leinsamen/],['pumpkin',/hokkaido|kurbis(?!kern)/],['ginger',/ingwer|ginger/],['broth',/bruh|bouillon|stock cube/],['curry',/currypulver|curry powder|\bcurry\b/],
      ['apple',/apfel|apple/],['banana',/banan/],['bread',/brot|broet|toast|baguette/],['tomato',/tomat/],['pepper',/paprika|chili/],['potato',/kartoff|potato/],['onion',/zwiebel|knoblauch|schalott/],['carrot',/karott|mohre/],['coconut',/kokos/],['cheese',/feta|kase|parmesan|mozzarella|gouda|emmentaler/],['milk',/milch|sahne|joghurt|quark/],['eggs',/^(ei|eier|egg)/],['rice',/reis|couscous|quinoa/],['pasta',/pasta|nudel|spaghetti/],['flour',/mehl|zucker|hafer|flock/],['lemon',/zitrone|limette|orange/],['herbs',/krauter|basilikum|petersilie|salat|spinat|thymian/],['oil',/\bol\b|essig|olivenol|sonnenblumenol|kurbiskernol|rapsol|pflanzenol/],['broccoli',/brokkoli|blumenkohl/],['cucumber',/gurke|zucchini/],['mushroom',/pilz|champignon/],['fish',/fisch|lachs|thunfisch/],['meat',/fleisch|hahn|huhn|hack|wurst/],['jar',/honig|marmelade|senf|gewurz|salz|pfeffer/]
    ];
    for(var i=0;i<rules.length;i++)if(rules[i][1].test(n))return rules[i][0];
    return 'generic';
  }
  function suggestImage(r) {
    var n=normalize(r.title+' '+tags(r).join(' '));
    if(/pfannkuchen|pancake|crepe|fruhstuck|susses/.test(n))return 'pancakes';
    if(/pasta|nudel|spaghetti/.test(n))return 'pasta';
    if(/curry|reis|suppe/.test(n))return 'curry';
    return 'vegetables';
  }
  function recipeImage(r) {
    var name=typeof r.image==='string'?r.image:suggestImage(r);
    if(['vegetables','pasta','curry','pancakes'].indexOf(name)===-1)name=suggestImage(r);
    return '/images/recipes/'+name+'.jpg';
  }
  // Google all-day ends are exclusive; a timed midnight end also excludes that day.
  function eventLastDay(e){var end=e.endDate||e.date;if(end>e.date&&(e.allDay||e.endTime==='00:00'))end=addDays(end,-1);return end<e.date?e.date:end;}
  function eventOnDay(e,date){return e.date<=date&&eventLastDay(e)>=date;}
  function eventDayCount(e){return Math.round((Date.parse(eventLastDay(e)+'T12:00:00Z')-Date.parse(e.date+'T12:00:00Z'))/86400000)+1;}
  function eventOngoing(e,today){return eventDayCount(e)>1&&eventOnDay(e,today);}
  function upcomingEvents(events,today){return events.filter(function(e){return eventLastDay(e)>=today;}).sort(function(a,b){var activeA=eventOngoing(a,today),activeB=eventOngoing(b,today);if(activeA!==activeB)return activeA?-1:1;return (activeA?eventLastDay(a).localeCompare(eventLastDay(b)):0)||(a.date+(a.time||'')).localeCompare(b.date+(b.time||''))||String(a.id).localeCompare(String(b.id));});}
  function monthStart(s){return s.slice(0,8)+'01';}
  function shiftMonth(s,n){var d=parseDay(monthStart(s));d.setMonth(d.getMonth()+n);return day(d);}
  function monthDays(s){var first=monthStart(s),start=monday(first),next=shiftMonth(first,1),days=[],date=start;while(date<next||days.length%7!==0){days.push(date);date=addDays(date,1);}return days;}
  function quantityKind(v){var m=typeof v==='string'&&v.match(/^(min|max)\.?\s*/i);return m?m[1].toLowerCase():'';}
  function amountBounds(v){if(typeof v==='number'&&isFinite(v)&&v>0&&v<=1000000)return [v,v];if(typeof v!=='string')return null;var limit=v.match(/^(min|max)\.?\s*(\d+(?:[.,]\d+)?)$/i);if(limit){var n=+limit[2].replace(',','.');return n>0&&n<=1000000?[n,n]:null;}var m=v.match(/^(\d+(?:[.,]\d+)?)\s*[-–]\s*(\d+(?:[.,]\d+)?)$/);if(!m)return null;var a=+m[1].replace(',','.'),b=+m[2].replace(',','.');return a>0&&b>=a&&b<=1000000?[a,b]:null;}
  function amountValue(a,b){a=Math.round(a*1000)/1000;b=Math.round(b*1000)/1000;return a===b?a:String(a)+'–'+String(b);}
  function addAmount(a,b){if(a===null||b===null)return null;var x=amountBounds(a),y=amountBounds(b);var value=amountValue(x[0]+y[0],x[1]+y[1]);return quantityKind(a)?quantityKind(a)+'. '+value:value;}
  function scaleAmount(a,f){if(a===null)return null;var x=amountBounds(a);var value=amountValue(x[0]*f,x[1]*f);return quantityKind(a)?quantityKind(a)+'. '+value:value;}
  function amount(n){if(n===null||n===undefined)return '';var x=amountBounds(n);return x?(quantityKind(n)?quantityKind(n)+'. ':'')+String(amountValue(x[0],x[1])).replace(/\./g,','):'';}
  function resetTimer(timer){var duration=typeof timer.total==='number'&&timer.total>0?timer.total:600;return {end:0,left:duration,total:duration,running:false,alarmed:false};}
  function popularFilters(categories,recipes,usage){return categories.map(function(name,index){var count=recipes.filter(function(r){return tags(r).some(function(t){return normalize(t)===normalize(name);})||r.ingredients.some(function(i){return normalize(i.name)===normalize(name);});}).length;return {name:name,index:index,count:count,uses:Number(usage['tag:'+normalize(name)])||0};}).sort(function(a,b){if(a.name==='Alle')return -1;if(b.name==='Alle')return 1;return b.uses-a.uses||b.count-a.count||a.index-b.index;}).map(function(x){return x.name;});}
  function scaleRecipe(recipe,servings){var result=clone(recipe),factor=servings/recipe.servings;result.servings=servings;result.ingredients.forEach(function(item){if(item.amount!==null)item.amount=scaleAmount(item.amount,factor);});return result;}
  function calendarDayDelta(from,to){return Math.round((Date.UTC(+to.slice(0,4),+to.slice(5,7)-1,+to.slice(8,10))-Date.UTC(+from.slice(0,4),+from.slice(5,7)-1,+from.slice(8,10)))/86400000);}
  function shiftCalendarEvent(event,from,to){var next=clone(event),delta=calendarDayDelta(from,to);next.date=addDays(next.date,delta);if(next.endDate)next.endDate=addDays(next.endDate,delta);return next;}
  function movePlannedMeal(state,id,from,to){var next=clone(state),origin=mealIds(next.meals[from]),target=mealIds(next.meals[to]);if(from===to)return next;if(origin.indexOf(id)===-1)throw new Error('Das Gericht wurde inzwischen verschoben.');if(target.indexOf(id)===-1){if(target.length>=10)throw new Error('Bis zu zehn Gerichte pro Tag.');target.push(id);}origin=origin.filter(function(value){return value!==id;});if(origin.length)next.meals[from]=origin;else delete next.meals[from];next.meals[to]=target;return next;}
  root.HubCore={sortRecipes:sortRecipes,sortRecentShopping:sortRecentShopping,stampRecipeCreation:stampRecipeCreation,shiftCalendarEvent:shiftCalendarEvent,movePlannedMeal:movePlannedMeal,mealIds:mealIds,quickAmounts:quickAmounts,normalizeEventTime:normalizeEventTime,ingredientInitials:ingredientInitials,isOptionalIngredient:isOptionalIngredient,recipeCategories:recipeCategories,activeRecipeFilters:activeRecipeFilters,amountBounds:amountBounds,scaleAmount:scaleAmount,eventLastDay:eventLastDay,eventOnDay:eventOnDay,eventDayCount:eventDayCount,eventOngoing:eventOngoing,upcomingEvents:upcomingEvents,articleName:articleName,sortShopping:sortShopping,categoryOrder:categoryOrder,moveCategory:moveCategory,unitKey:unitKey,sameShopping:sameShopping,shoppingSuggestions:shoppingSuggestions,changeLastAddition:changeLastAddition,day:day,pad:pad,parseDay:parseDay,addDays:addDays,monday:monday,id:id,escape:escape,seed:seed,scaleRecipe:scaleRecipe,resetTimer:resetTimer,popularFilters:popularFilters,ingredientsForWeek:ingredientsForWeek,normalize:normalize,tags:tags,clone:clone,addShopping:addShopping,shoppingCategories:shoppingCategories,shoppingCategory:shoppingCategory,itemKey:itemKey,quantities:quantities,setQuantities:setQuantities,consolidateShopping:consolidateShopping,recipeIngredients:recipeIngredients,ingredientIcon:ingredientIcon,suggestImage:suggestImage,recipeImage:recipeImage,monthStart:monthStart,shiftMonth:shiftMonth,monthDays:monthDays,amount:amount};
}(typeof window !== 'undefined' ? window : globalThis));
