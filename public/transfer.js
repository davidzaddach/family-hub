/* Portable data format and recipe parsing; ES5 for the kitchen iPad. */
(function(root){
'use strict';
function text(v,n){return typeof v==='string'&&v.length<=n;}
function nonempty(v,n){return text(v,n)&&!!v.trim();}
function num(v,n){return typeof v==='number'&&isFinite(v)&&v>0&&v<=n;}
function id(v){return nonempty(v,80)&&/^[a-zA-Z0-9_-]+$/.test(v);}
function date(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;var d=new Date(v+'T12:00:00Z');return !isNaN(d.getTime())&&d.toISOString().slice(0,10)===v;}
function list(v,n,check){if(!Array.isArray(v)||v.length>n)return false;var seen={};return v.every(function(x){if(!x||!check(x)||seen['$'+x.id])return false;seen['$'+x.id]=true;return true;});}
function quantity(q){return q&&(q.amount===null||!!root.HubCore.amountBounds(q.amount))&&text(q.unit,30);}
function photoCredit(c){return c===undefined||(c&&typeof c==='object'&&text(c.label,600)&&text(c.license,600)&&text(c.url,2000)&&/^https:\/\//.test(c.url));}
function validState(s){
if(!s||typeof s!=='object'||Array.isArray(s))return false;
if(!list(s.recipes,200,function(r){return photoCredit(r.photoCredit)&&id(r.id)&&nonempty(r.title,120)&&num(r.minutes,1440)&&num(r.servings,50)&&text(r.category,60)&&nonempty(r.steps,12000)&&Array.isArray(r.ingredients)&&r.ingredients.length>0&&r.ingredients.length<=100&&r.ingredients.every(function(i){return quantity(i)&&nonempty(i.name,120);})&&(r.tags===undefined||(Array.isArray(r.tags)&&r.tags.length<=20&&r.tags.every(function(t){return nonempty(t,60);})))&&(r.image===undefined||['vegetables','pasta','curry','pancakes'].indexOf(r.image)!==-1)&&(r.photoKey===undefined||id(r.photoKey));}))return false;
if(!s.meals||typeof s.meals!=='object'||Array.isArray(s.meals)||Object.keys(s.meals).length>730||!Object.keys(s.meals).every(function(d){return date(d)&&s.recipes.some(function(r){return r.id===s.meals[d];});}))return false;
var aisles=root.HubCore.shoppingCategories;
if(!list(s.shopping,500,function(i){return id(i.id)&&nonempty(i.name,120)&&quantity(i)&&typeof i.checked==='boolean'&&(i.aisle===undefined||aisles.indexOf(i.aisle)!==-1)&&(i.quantities===undefined||(Array.isArray(i.quantities)&&i.quantities.length>0&&i.quantities.length<=20&&i.quantities.every(quantity)&&i.quantities[0].amount===i.amount&&i.quantities[0].unit===i.unit))&&(i.sources===undefined||(Array.isArray(i.sources)&&i.sources.length<=730&&i.sources.every(function(p){return p&&id(p.recipeId)&&nonempty(p.title,120)&&quantity(p)&&(p.date===undefined||date(p.date));})));}))return false;
return list(s.events,500,function(e){return id(e.id)&&nonempty(e.title,120)&&date(e.date)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time)&&text(e.note,300)&&(e.endTime===undefined||(typeof e.endTime==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(e.endTime)&&e.endTime>e.time));});
}
function checkBackup(b){
if(!b||b.format!=='family-hub-backup'||b.version!==1||!validState(b.state)||!Array.isArray(b.photos)||b.photos.length>200)throw new Error('Keine gültige Family-Hub-Sicherung (Version 1).');
var keys={},total=0;b.photos.forEach(function(p){if(!p||!id(p.key)||keys['$'+p.key]||typeof p.data!=='string'||p.data.length>3000000||!/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(p.data)||p.data.split(',')[1].length%4!==0)throw new Error('Ungültiges Foto in der Sicherung.');var raw=root.atob(p.data.split(',')[1]);if(!((p.data.indexOf('image/jpeg')!==-1&&raw.charCodeAt(0)===255&&raw.charCodeAt(1)===216&&raw.charCodeAt(2)===255)||(p.data.indexOf('image/png')!==-1&&raw.slice(0,8)==='\x89PNG\r\n\x1a\n')))throw new Error('Ungültiges Bildformat.');keys['$'+p.key]=true;total+=p.data.length;});
if(total>40000000)throw new Error('Sicherung zu groß (höchstens 40 MB Bilddaten).');
b.state.recipes.forEach(function(r){if(r.photoKey&&!keys['$'+r.photoKey])throw new Error('Die Sicherung enthält nicht alle Rezeptfotos.');});return b;
}
function amount(s){var bounds=root.HubCore.amountBounds(s.trim());if(bounds){if(/^(min|max)/i.test(s.trim()))return root.HubCore.amount(s.trim()).replace(/,/g,'.');return bounds[0]===bounds[1]?bounds[0]:bounds[0]+'–'+bounds[1];}s=s.trim().replace(',','.').replace(/½/g,' 1/2').replace(/¼/g,' 1/4').replace(/¾/g,' 3/4').replace(/⅓/g,' 1/3').replace(/⅔/g,' 2/3').trim();var m=s.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/);if(m)return (+m[1]||0)+(+m[2]/+m[3]);return /^\d+(?:\.\d+)?$/.test(s)?+s:NaN;}
function ingredient(line){line=String(line).replace(/^[^a-zA-ZäöüÄÖÜß0-9½¼¾⅓⅔|]+/,'').trim();var parts=line.split('|');if(parts.length===3&&!!root.HubCore.amountBounds(amount(parts[0])))return {amount:amount(parts[0]),unit:parts[1].trim(),name:parts[2].trim()};var limit=line.match(/^(min|max)\.?\s*(\d+(?:[.,]\d+)?)\s*(.*)$/i);if(limit){var limited=ingredient('1 '+limit[3]);limited.amount=amount(limit[1]+'. '+limit[2]);return limited;}var range=line.match(/^(\d+(?:[.,]\d+)?\s*[-–]\s*\d+(?:[.,]\d+)?)\s+(.+)$/);if(range){var item=ingredient('1 '+range[2]);item.amount=amount(range[1]);return item;}var m=line.match(/^((?:\d+\s+)?\d+\/\d+|\d+(?:[.,]\d+)?[½¼¾⅓⅔]?|[½¼¾⅓⅔])\s*(.*)$/);if(!m)return {amount:null,unit:'',name:line};var rest=m[2],unit=rest.match(/^(kg|mg|g|ml|cl|dl|l|EL|TL|tbsp|tsp|cup|cups|oz|lb|Esslöffel|Teelöffel|Stück|Stk\.?|Prise[n]?|Bund|Dose[n]?|Packung|Päckchen|Zehe[n]?|Tasse[n]?)\b\.?\s*/i);return {amount:amount(m[1]),unit:unit?unit[1]:'',name:(unit?rest.slice(unit[0].length):rest).trim()};}
function editorIngredient(line){var parts=line.split('|'),value;if(parts.length===1)value=ingredient(line);else if(parts.length===2){var lead=parts[0].trim(),parsed=amount(lead);value={amount:lead&&root.HubCore.amountBounds(parsed)?parsed:null,unit:lead&&!root.HubCore.amountBounds(parsed)?lead:'',name:parts[1].trim()};}else if(parts.length===3)value={amount:parts[0].trim()?amount(parts[0]):null,unit:parts[1].trim(),name:parts[2].trim()};else throw new Error('Zutaten bitte als Menge | Einheit | Name oder nur mit Namen eingeben.');if(!nonempty(value.name,120)||!text(value.unit,30)||!(value.amount===null||!!root.HubCore.amountBounds(value.amount)))throw new Error('Bitte gültige Zutaten eingeben. Menge und Einheit dürfen leer bleiben.');return value;}
function steps(v){if(Array.isArray(v))return v.map(steps).filter(Boolean).join('\n');if(typeof v==='string')return v.replace(/<[^>]*>/g,'').trim();if(v&&typeof v==='object')return steps(v.itemListElement||v.text||v.name||'');return '';}
function duration(s){var m=String(s||'').match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/i);return m?Math.ceil((+m[1]||0)*1440+(+m[2]||0)*60+(+m[3]||0)+(+m[4]||0)/60):0;}
function schemaImage(v){if(Array.isArray(v))return schemaImage(v[0]);if(v&&typeof v==='object')return schemaImage(v.url||v.contentUrl);return typeof v==='string'?v:'';}
function categoryValues(values){var result=[];values.forEach(function(value){String(value||'').split(/[,;|]/).forEach(function(t){t=t.replace(/^\s*[-•#]\s*/,'').trim().slice(0,60);if(t&&!result.some(function(x){return root.HubCore.normalize(x)===root.HubCore.normalize(t);})&&result.length<20)result.push(t);});});return result;}
function textCategories(lines){var values=[],remaining=[],block=false;lines.forEach(function(line){var m=line.match(/^(?:kategorien?|categories|category|tags?|schlagw(?:ö|oe)rter|schlagworte|keywords|küche|kueche|cuisine)\s*(?::|[-–]\s|$)\s*(.*)$/i);if(m){block=!m[1];if(m[1])values.push(m[1]);return;}if(block){if(/^(?:zutaten|ingredients|zubereitung|anleitung|instructions|preparation|method|directions|nährwerte|naehrwerte|notizen|notes)\b/i.test(line)||/\d/.test(line)){block=false;}else{values.push(line);return;}}remaining.push(line);});return {tags:categoryValues(values),lines:remaining};}
function fromSchema(r){var yieldText=Array.isArray(r.recipeYield)?r.recipeYield[0]:r.recipeYield,servings=parseFloat(String(yieldText||'').replace(',','.')),tags=[];[r.recipeCategory,r.recipeCuisine,r.keywords].forEach(function(v){(Array.isArray(v)?v:String(v||'').split(',')).forEach(function(t){t=String(t).trim();if(t&&tags.indexOf(t)===-1)tags.push(t.slice(0,60));});});return {imageURL:schemaImage(r.image),suggested:(duration(r.totalTime)||duration(r.prepTime)+duration(r.cookTime)?[]:['minutes']).concat(servings>0&&servings<=50?[]:['servings']),title:String(r.name||'').slice(0,120),minutes:Math.min(1440,duration(r.totalTime)||duration(r.prepTime)+duration(r.cookTime)||30),servings:servings>0&&servings<=50?servings:4,tags:categoryValues(tags),ingredients:(Array.isArray(r.recipeIngredient)?r.recipeIngredient:[]).slice(0,100).map(ingredient),steps:steps(r.recipeInstructions).slice(0,12000)};}
function schemas(v,out,depth){if(depth>30||!v||typeof v!=='object')return;if(Array.isArray(v)){v.forEach(function(x){schemas(x,out,depth+1);});return;}var type=v['@type'];if(type==='Recipe'||Array.isArray(type)&&type.indexOf('Recipe')!==-1)out.push(fromSchema(v));Object.keys(v).forEach(function(k){if(k!=='@context'&&k!=='@type')schemas(v[k],out,depth+1);});}
function parse(source){if(typeof source!=='string'||source.length>2000000)throw new Error('Bitte höchstens 2 MB Rezepttext oder HTML verwenden.');var out=[],v;try{v=JSON.parse(source);schemas(v,out,0);}catch(e){}if(out.length)return out;
// Extract only JSON-LD script text. Never attach imported HTML to the document.
var re=/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi,m;while((m=re.exec(source))){try{schemas(JSON.parse(m[1]),out,0);}catch(e){}}if(out.length)return out;
if(/<html|<script|<body/i.test(source))throw new Error('Keine strukturierten Rezeptdaten gefunden. Bitte Rezepttext kopieren und einfügen.');
var categoryData=textCategories(source.split(/\r?\n/).map(function(l){return l.trim();}).filter(Boolean)),lines=categoryData.lines,r={suggested:['minutes','servings'],title:(lines.shift()||'').slice(0,120),minutes:30,servings:4,tags:categoryData.tags,ingredients:[],steps:''},section='',instructions=[];
lines.forEach(function(l){
 var heading=l.replace(/^[^a-zA-ZäöüÄÖÜß0-9]+/,'');
 var portion=heading.match(/(\d+)(?:\s+[a-zA-Z]+){0,2}\s*(?:Portionen|Personen|servings)\b/i),mins=heading.match(/(\d+)\s*(?:Minuten|Min\.?)/i);
 if(section!=='steps'&&section!=='ignored'&&portion){r.servings=Math.min(50,+portion[1])||4;r.suggested=r.suggested.filter(function(x){return x!=='servings';});}
 if(/^(?:zutaten|ingredients)\b/i.test(heading)){section='ingredients';return;}
 if(/^(?:zubereitung|anleitung|instructions|preparation|method|directions)\b/i.test(heading)){section='steps';instructions=[];return;}
 if(/^(?:nährwerte|naehrwerte|macros|nutrition|nährwertangaben)\b/i.test(heading)){section='ignored';return;}
 if(section==='ignored'||/^#/.test(l))return;
 if(section==='steps'){instructions.push(l.replace(/^\d+[.)]\s*/,''));return;}
 if(/^\s*[•*–-]\s*/.test(l)){section='ingredients';r.ingredients.push(ingredient(l));return;}
 if(section==='ingredients'){if(/:\s*$/.test(l))return;r.ingredients.push(ingredient(l));return;}
 if(portion)return;
 if(mins){r.minutes=Math.min(1440,+mins[1])||30;r.suggested=r.suggested.filter(function(x){return x!=='minutes';});return;}
 if(/^(?:[\d½¼¾⅓⅔]|(?:min|max)\.?\s*\d)/i.test(l))r.ingredients.push(ingredient(l));else if(!/:\s*$/.test(l))instructions.push(l);
});r.steps=instructions.join('\n').slice(0,12000);r.ingredients=r.ingredients.slice(0,100);if(!r.title)throw new Error('Bitte einen Rezepttext eingeben.');return [r];}
function restore(archive,photos,storage,done){
try{checkBackup(archive);}catch(e){done(e);return;}
var next=JSON.parse(JSON.stringify(archive.state)),pending=archive.photos.slice(),saved=[],mapping={},previous;
try{previous=JSON.parse(storage.getItem('fh.demo.v1')||'null');}catch(e){previous=null;}
function fail(error){saved.forEach(function(key){photos.remove(key);});done(error);}
function saveNext(){
 if(!pending.length){next.recipes.forEach(function(r){if(r.photoKey)r.photoKey=mapping['$'+r.photoKey];});try{if(!validState(next))throw new Error('Ungültiger Datenstand.');storage.setItem('fh.demo.v1',JSON.stringify(next));}catch(e){fail(new Error('Daten konnten nicht gespeichert werden.'));return;}
 if(previous&&Array.isArray(previous.recipes))previous.recipes.forEach(function(r){if(r.photoKey&&saved.indexOf(r.photoKey)===-1)photos.remove(r.photoKey);});done(null,next);return;}
 var p=pending.shift(),key=root.HubCore.id(),parts=p.data.split(','),raw=root.atob(parts[1]),bytes=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 try{photos.save(key,new Blob([bytes],{type:p.data.indexOf('image/png')!==-1?'image/png':'image/jpeg'}),function(error){if(error){fail(new Error('Fotos konnten nicht gespeichert werden.'));return;}saved.push(key);mapping['$'+p.key]=key;saveNext();});}catch(e){fail(e);}
}saveNext();
}
root.HubTransfer={editorIngredient:editorIngredient,restore:restore,validState:validState,checkBackup:checkBackup,parse:parse,ingredient:ingredient};
}(typeof window!=='undefined'?window:globalThis));
