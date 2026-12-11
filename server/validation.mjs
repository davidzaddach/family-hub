import '../public/symbols.js';
const text=(v,max=120)=>typeof v==='string'&&v.length<=max;
const nonempty=(v,max=120)=>text(v,max)&&v.trim().length>0;
const number=(v,max)=>typeof v==='number'&&Number.isFinite(v)&&v>0&&v<=max;
const quantity=v=>{if(v===null||number(v,1000000))return true;if(typeof v!=='string')return false;const limit=v.match(/^(min|max)\.?\s*(\d+(?:[.,]\d+)?)$/i);if(limit)return number(+limit[2].replace(',','.'),1000000);const m=v.match(/^(\d+(?:[.,]\d+)?)\s*[-–]\s*(\d+(?:[.,]\d+)?)$/);return !!m&&number(+m[1].replace(',','.'),1000000)&&number(+m[2].replace(',','.'),1000000)&&+m[2].replace(',','.')>=+m[1].replace(',','.');};
const id=v=>nonempty(v,80)&&/^[a-zA-Z0-9_-]+$/.test(v);
export function date(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+'T12:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===v;}
const collection=(v,max,check)=>Array.isArray(v)&&v.length<=max&&v.every(check)&&new Set(v.map(x=>x.id)).size===v.length;
const photoCredit=c=>c===undefined||(c&&typeof c==='object'&&text(c.label,600)&&text(c.license,600)&&text(c.url,2000)&&/^https:\/\//.test(c.url));
const recipeVisuals=r=>photoCredit(r.photoCredit)&&(r.tags===undefined||(Array.isArray(r.tags)&&r.tags.length<=20&&r.tags.every(t=>nonempty(t,60))))&&(r.image===undefined||['vegetables','pasta','curry','pancakes'].includes(r.image))&&(r.photoKey===undefined||id(r.photoKey));
const provenance=i=>i.sources===undefined||(Array.isArray(i.sources)&&i.sources.length<=730&&i.sources.every(s=>s&&id(s.recipeId)&&nonempty(s.title)&&quantity(s.amount)&&text(s.unit,30)&&(s.date===undefined||date(s.date))));
const aisles=['Obst und Gemüse','Brot und Gebäck','Fleisch und Fisch','Milch und Käse','Getreideprodukte','Fertig- und Tiefkühlprodukte','Zutaten und Gewürze','Snacks und Süßwaren','Getränke','Haushalt','Pflege und Gesundheit','Tierbedarf','Baumarkt und Garten','Eigene Artikel'];
const shoppingDetails=i=>(i.aisle===undefined||aisles.includes(i.aisle))&&(i.quantities===undefined||(Array.isArray(i.quantities)&&i.quantities.length>0&&i.quantities.length<=20&&i.quantities.every(q=>q&&quantity(q.amount)&&text(q.unit,30))&&i.quantities[0].amount===i.amount&&i.quantities[0].unit===i.unit));
const validNutrition=n=>n===undefined||n&&typeof n==='object'&&!Array.isArray(n)&&Object.keys(n).every(k=>['basis','energy','carbohydrates','fat','protein'].includes(k)&&text(n[k],120));
function validEventEnd(e){if(e.allDay!==undefined&&typeof e.allDay!=='boolean'||e.endDate!==undefined&&(!date(e.endDate)||e.endDate<e.date))return false;if(e.allDay)return !!e.endDate&&e.endDate>e.date&&e.endTime===undefined;var clock=e.endTime===undefined||typeof e.endTime==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(e.endTime);if(!clock)return false;if(e.endDate&&e.endDate>e.date)return !!e.endTime;return e.endTime===undefined||e.endTime>e.time;}
export function validState(s){
  if(!s||typeof s!=='object'||Array.isArray(s)||!globalThis.HubSymbols.valid(s.ingredientSymbols))return false;
  if(!collection(s.recipes,200,r=>r&&(r.titleOnly===undefined||typeof r.titleOnly==='boolean')&&(r.planOnly===undefined||r.planOnly===true&&r.titleOnly===true)&&(r.optionalTitle===undefined||text(r.optionalTitle,120))&&(r.sourceUrl===undefined||typeof r.sourceUrl==='string'&&r.sourceUrl.length<=2000&&/^https:\/\//.test(r.sourceUrl))&&validNutrition(r.nutrition)&&recipeVisuals(r)&&id(r.id)&&nonempty(r.title)&&number(r.minutes,1440)&&number(r.servings,50)&&text(r.category,60)&&(r.titleOnly===true?text(r.steps,12000):nonempty(r.steps,12000))&&Array.isArray(r.ingredients)&&(r.titleOnly===true||r.ingredients.length>0)&&r.ingredients.length<=100&&r.ingredients.every(i=>i&&nonempty(i.name)&&text(i.unit,30)&&quantity(i.amount)&&(i.optional===undefined||typeof i.optional==='boolean')&&(i.optionalGroup===undefined||text(i.optionalGroup,120)))))return false;
  if(!s.meals||typeof s.meals!=='object'||Array.isArray(s.meals)||Object.keys(s.meals).length>730)return false;
  if(!Object.entries(s.meals).every(([d,r])=>date(d)&&(typeof r==='string'?[r]:Array.isArray(r)?r:[]).length>0&&(typeof r==='string'?[r]:r).length<=10&&new Set(typeof r==='string'?[r]:r).size===(typeof r==='string'?[r]:r).length&&(typeof r==='string'?[r]:r).every(id=>s.recipes.some(x=>x.id===id))))return false;
  if(!collection(s.shopping,500,i=>i&&shoppingDetails(i)&&provenance(i)&&id(i.id)&&nonempty(i.name)&&text(i.unit,30)&&quantity(i.amount)&&typeof i.checked==='boolean'))return false;
  if(!collection(s.events,500,e=>e&&id(e.id)&&nonempty(e.title)&&date(e.date)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time)&&text(e.note,300)&&(e.location===undefined||text(e.location,500))&&validEventEnd(e)))return false;
  return true;
}
