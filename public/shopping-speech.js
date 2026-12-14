/* Continuous browser speech input; no audio is stored by Family Hub. ES5. */
(function(root){
 'use strict';
 function parse(text,names){
  var numbers={ein:1,eine:1,einen:1,einem:1,eins:1,zwei:2,drei:3,vier:4,fuenf:5,'fünf':5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,'zwölf':12,dreizehn:13,vierzehn:14,'fünfzehn':15,sechzehn:16,siebzehn:17,achtzehn:18,neunzehn:19,zwanzig:20,hundert:100,einhundert:100,zweihundert:200,dreihundert:300,vierhundert:400,'fünfhundert':500,sechshundert:600,siebenhundert:700,achthundert:800,neunhundert:900,tausend:1000,eintausend:1000};
  if(String(text||'').length>12000)throw new Error('Bitte kürzere Zutatenlisten eingeben.');
  var known={},baseKnown={},base='Milch|Eier|Ei|Mehl|Butter|Sahne|Joghurt|Quark|Skyr|Käse|Gouda|Feta|Mozzarella|Parmesan|Frischkäse|Brot|Brötchen|Toast|Reis|Nudeln|Pasta|Spaghetti|Zucker|Salz|Pfeffer|Olivenöl|Öl|Essig|Honig|Senf|Tomaten|Tomate|Kartoffeln|Zwiebeln|Knoblauch|Paprika|rote Paprika|gelbe Paprika|Karotten|Möhren|Gurken|Gurke|Zucchini|Brokkoli|Blumenkohl|Spinat|Salat|Pilze|Champignons|Äpfel|Apfel|Bananen|Banane|Zitronen|Orangen|Mandarinen|Erdbeeren|Himbeeren|Blaubeeren|Birnen|Avocado|Lachs|Fisch|Hähnchen|Hackfleisch|Tofu|Kichererbsen|Linsen|Bohnen|Mais|Kokosmilch|Hafermilch|Mandelmilch|Haferflocken|Wasser|Kaffee|Tee|Saft|Apfelsaft|Orangensaft|Schokolade|Backpulver|Vanillezucker|Tomatenmark|Petersilie|Basilikum|Thymian|Rosmarin|Ingwer|Crème fraîche|Creme fraiche|saure Sahne|passierte Tomaten|gehackte Tomaten'.split('|');
  base=base.concat('Kürbis|Kürbisse|Hokkaido|Butternut|Aubergine|Auberginen|Süßkartoffel|Süßkartoffeln|Lauch|Porree|Sellerie|Knollensellerie|Staudensellerie|Pastinake|Pastinaken|Radieschen|Rettich|Rote Bete|Rosenkohl|Grünkohl|Rotkohl|Weißkohl|Wirsing|Kohlrabi|Fenchel|Rucola|Feldsalat|Eisbergsalat|Chicorée|Spargel|Erbsen|Zuckerschoten|Schalotten|Salatgurke|Salatgurken|Peperoni|Chili|Kresse|Dill|Minze|Schnittlauch|Koriander|Walnüsse|Mandeln|Haselnüsse|Cashewkerne|Erdnüsse|Pistazien|Pinienkerne|Kürbiskerne|Sonnenblumenkerne|Sesam|Leinsamen|Bulgur|Couscous|Quinoa|Grieß|Semmelbrösel|Paniermehl|Panko|Mascarpone|Ricotta|Schmand|Buttermilch|Margarine|Hefe'.split('|'));
  if(root.HubSymbols)root.HubSymbols.entries.forEach(function(row){base.push(row.label);if(/e$/.test(row.label))base.push(row.label+'n');else{base.push(row.label+'n');base.push(row.label+'en');base.push(row.label+'s');base.push(row.label+'e');}});
  base.forEach(function(name){baseKnown[root.HubCore.normalize(name)]=true;});
  base.concat(names||[]).forEach(function(name){known[root.HubCore.normalize(name)]=true;});
  function read(line){
   line=line.trim().replace(/^(?:ich brauche|wir brauchen|bitte|außerdem|dazu noch)\s+/i,'');if(!line)return null;
   line=line.replace(/^(\S+)\s+/,function(all,word){var number=numbers[word.toLowerCase()];return number===undefined?all:number+' ';});
   line=line.replace(/^(\d+)\s+komma\s+(\d+)\s+/i,'$1.$2 ')
    .replace(/^(\d+(?:\.\d+)?)\s+(?:kilogramm|kilo)\s+/i,'$1 kg ').replace(/^(\d+(?:\.\d+)?)\s+gramm\s+/i,'$1 g ')
    .replace(/^(\d+(?:\.\d+)?)\s+milliliter\s+/i,'$1 ml ').replace(/^(\d+(?:\.\d+)?)\s+liter\s+/i,'$1 l ');
   var item=root.HubTransfer.editorIngredient(line);item.name=root.HubCore.articleName(item.name);item.sources=[];return item;
  }
  function separate(line){var whole=read(line);if(!whole)return [];if(baseKnown[root.HubCore.normalize(whole.name)])return [whole];var words=line.trim().split(/\s+/),memo={};if(words.length>40)return [whole];
   function visit(start){if(start===words.length)return [];if(Object.prototype.hasOwnProperty.call(memo,start))return memo[start];for(var priority=0;priority<2;priority++)for(var end=Math.min(words.length,start+10);end>start;end--){if(start===0&&end===words.length)continue;var item;try{item=read(words.slice(start,end).join(' '));}catch(error){continue;}if(item&&known[root.HubCore.normalize(item.name)]&&(priority===0?baseKnown[root.HubCore.normalize(item.name)]:!baseKnown[root.HubCore.normalize(item.name)])){var rest=visit(end);if(rest){memo[start]=[item].concat(rest);return memo[start];}}}memo[start]=null;return null;}
   return visit(0)||[whole];
  }
  var result=[];
  String(text||'').replace(/([a-zäöüß]+|\d+)\s+komma\s+([a-zäöüß]+|\d+)/gi,function(all,a,b){var whole=numbers[a.toLowerCase()]===undefined?+a:numbers[a.toLowerCase()],part=numbers[b.toLowerCase()]===undefined?+b:numbers[b.toLowerCase()];return isFinite(whole)&&isFinite(part)&&part>=0&&part<=9?whole+'.'+part:all;}).replace(/(\d),\s*(\d)/g,'$1.$2').split(/\s+(?:und|sowie|komma|neue zutat|nächste zutat)\s+|[,;\n]+|[.!?]+(?=\s|$)/i).forEach(function(line){result=result.concat(separate(line));});
  return result;
 }
 function create(options){options=options||{};var Recognition=root.SpeechRecognition||root.webkitSpeechRecognition,recognition=null,active=false,timer=null,run=0;
  function status(message){if(options.onStatus)options.onStatus(message,active);}
  function stop(discard){active=false;if(discard)run++;if(timer)root.clearTimeout(timer);timer=null;if(recognition){try{if(discard&&recognition.abort)recognition.abort();else recognition.stop();}catch(e){}}status('Spracheingabe beendet.');}
  function startRun(){if(!active)return;var instance=new Recognition(),seen={},current=++run;recognition=instance;instance.lang='de-DE';instance.continuous=true;instance.interimResults=true;
   instance.onstart=function(){if(active)status('Ich höre zu … Zutaten nacheinander nennen.');};
   instance.onresult=function(event){if(current!==run)return;var interim=[];for(var i=event.resultIndex||0;i<event.results.length;i++){var result=event.results[i];if(result.isFinal&&!seen[i]){seen[i]=true;if(options.onText)options.onText(result[0].transcript);}else if(!result.isFinal)interim.push(result[0].transcript);}if(active&&interim.length)status('Erkannt: '+interim.join(' '));};
   instance.onerror=function(event){if(!active)return;if(event.error==='no-speech')return;active=false;var messages={'not-allowed':'Mikrofon oder Spracherkennung nicht erlaubt. Bitte die Browserfreigabe prüfen.','service-not-allowed':'Spracherkennung ist in diesem Browser nicht freigegeben.','audio-capture':'Kein verfügbares Mikrofon gefunden.',network:'Spracherkennung nicht erreichbar. Bitte Verbindung prüfen.'};status(messages[event.error]||'Spracherkennung unterbrochen. Bitte erneut starten.');};
   instance.onend=function(){if(current!==run)return;recognition=null;if(active){status('Ich höre weiter zu …');timer=root.setTimeout(startRun,300);}};
   try{instance.start();}catch(error){active=false;status('Spracherkennung konnte nicht starten. Bitte erneut versuchen.');}
  }
  return {supported:!!Recognition,isActive:function(){return active;},start:function(){if(active)return;if(!Recognition){status('Bitte die Diktierfunktion deiner Tastatur im Textfeld verwenden.');return;}active=true;status('Mikrofon wird gestartet …');startRun();},stop:stop};
 }
 root.HubShoppingSpeech={parse:parse,create:create};
}(typeof window!=='undefined'?window:globalThis));
