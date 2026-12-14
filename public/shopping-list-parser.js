/* Explicit word-by-word shopping import for typed or keyboard-dictated text. ES5. */
(function(root){
 'use strict';
 function parse(text){
  var numbers={ein:1,eine:1,einen:1,eins:1,zwei:2,drei:3,vier:4,'fünf':5,fuenf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,'zwölf':12,dreizehn:13,vierzehn:14,'fünfzehn':15,sechzehn:16,siebzehn:17,achtzehn:18,neunzehn:19,zwanzig:20,hundert:100,einhundert:100,zweihundert:200,dreihundert:300,vierhundert:400,'fünfhundert':500,sechshundert:600,siebenhundert:700,achthundert:800,neunhundert:900,tausend:1000,eintausend:1000,anderthalb:1.5};
  var units={g:'g',gramm:'g',kg:'kg',kilogramm:'kg',kilo:'kg',mg:'mg',milligramm:'mg',l:'l',liter:'l',ml:'ml',milliliter:'ml',cl:'cl',zentiliter:'cl',el:'EL','esslöffel':'EL','eßlöffel':'EL',tl:'TL','teelöffel':'TL',msp:'Msp',messerspitze:'Msp','stück':'Stück',stueck:'Stück',st:'Stück',packung:'Packung',packungen:'Packung',paket:'Paket',dose:'Dose',dosen:'Dose',glas:'Glas','gläser':'Glas',flasche:'Flasche',flaschen:'Flasche',bund:'Bund',becher:'Becher',zehe:'Zehe',zehen:'Zehe',prisen:'Prise',prise:'Prise'};
  if(String(text||'').length>12000)throw new Error('Bitte höchstens 12000 Zeichen eingeben.');
  function number(word){if(Object.prototype.hasOwnProperty.call(numbers,word.toLowerCase()))return numbers[word.toLowerCase()];if(/^\d+(?:\.\d+)?$/.test(word))return root.HubCore.amountBounds(+word)?+word:null;return root.HubCore.amountBounds(word)?word:null;}
  var source=String(text||'').replace(/([a-zäöüß]+|\d+)\s+komma\s+([a-zäöüß]+|\d+)/gi,function(all,a,b){var whole=number(a),part=number(b);return whole!==null&&part!==null&&+part<=9?whole+'.'+part:all;}).replace(/(\d),\s*(\d)/g,'$1.$2').replace(/(\d)(kg|mg|ml|cl|g|l)\b/gi,'$1 $2').replace(/[,;\n!?]|\.(?=\s|$)/g,' ').replace(/\b(?:und|sowie|komma)\b/gi,' ').trim();
  if(!source)return [];
  var tokens=source.split(/\s+/),items=[];
  for(var i=0;i<tokens.length;i++){
   var amount=number(tokens[i]),unit='',name=tokens[i];
   if(amount!==null){if(i+1<tokens.length&&units[tokens[i+1].toLowerCase()])unit=units[tokens[++i].toLowerCase()];if(i+1>=tokens.length||number(tokens[i+1])!==null)throw new Error('Nach einer Menge fehlt die Zutat. Bitte den Text ergänzen.');name=tokens[++i];}
   if(name.length>120||!/[a-zäöüß]/i.test(name))throw new Error('Bitte gültige Artikelnamen eingeben.');
   items.push({name:root.HubCore.articleName(name),amount:amount,unit:unit,sources:[]});
   if(items.length>100)throw new Error('Bitte höchstens 100 Zutaten auf einmal übernehmen.');
  }
  return items;
 }
 root.HubShoppingListParser={parse:parse};
}(typeof window!=='undefined'?window:globalThis));
