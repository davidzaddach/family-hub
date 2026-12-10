/* Local photo storage. ES5, no uploads and no external image requests. */
(function(root){
  'use strict';
  var remote=false,database,opening=false,waiting=[],urls={};
  function open(done){
    if(database){done(null,database);return;}
    waiting.push(done);if(opening)return;opening=true;
    function finish(error,db){opening=false;if(db)database=db;var callbacks=waiting.splice(0);callbacks.forEach(function(fn){fn(error,db);});}
    try{
      var request=root.indexedDB.open('family-hub-photos',1);
      request.onupgradeneeded=function(){request.result.createObjectStore('photos');};
      request.onsuccess=function(){finish(null,request.result);};
      request.onerror=function(){finish(new Error('Fotospeicher nicht verfügbar.'));};
      request.onblocked=function(){finish(new Error('Bitte andere Family-Hub-Tabs schließen und erneut versuchen.'));};
    }catch(error){finish(error);}
  }
  var fallbackPrefix='fh.photo.v1.';
  function decode(value){if(typeof value!=='string')return value;var parts=value.split(','),raw=root.atob(parts[1]),bytes=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return new Blob([bytes],{type:parts[0].slice(5).split(';')[0]});}
  function fallbackRead(key){try{return root.localStorage.getItem(fallbackPrefix+key);}catch(e){return null;}}
  function remoteRequest(method,key,blob,done){var x=new XMLHttpRequest();x.open(method,'/api/photos/'+encodeURIComponent(key),true);x.timeout=20000;if(method==='GET')x.responseType='blob';else{x.setRequestHeader('X-Family-Hub','1');if(blob)x.setRequestHeader('Content-Type',blob.type);}x.onload=function(){if(x.status>=200&&x.status<300){var type=x.getResponseHeader('Content-Type')||'';if(method==='GET'&&!/^image\/(jpeg|png)/.test(type)||method!=='GET'&&type.indexOf('application/json')!==0){done(new Error('Anmeldung abgelaufen. Bitte Seite neu laden.'));return;}done(null,method==='GET'?x.response:null);}else if(method==='GET'&&x.status===404)done(null,undefined);else done(new Error('Foto konnte nicht synchronisiert werden. Bitte Verbindung und Anmeldung prüfen.'));};x.onerror=x.ontimeout=function(){done(new Error('Fotospeicher nicht erreichbar.'));};x.send(blob||null);}
  function setRemote(value){remote=!!value;Object.keys(urls).forEach(function(key){root.URL.revokeObjectURL(urls[key]);});urls={};}
  function save(key,blob,done){if(remote){remoteRequest('PUT',key,blob,done);return;}
    // Safari 12 can reject Blob structured cloning. Store portable image text instead.
    var reader=new root.FileReader();reader.onerror=function(){done(new Error('Foto konnte nicht gelesen werden.'));};reader.onload=function(){var value=reader.result,finished=false;
      function finish(error){if(finished)return;finished=true;done(error);}
      function fallback(){try{root.localStorage.setItem(fallbackPrefix+key,value);finish(null);}catch(e){finish(new Error('Fotospeicher nicht verfügbar oder voll. Bitte Speicher freigeben.'));}}
      open(function(error,db){if(error){fallback();return;}try{var tx=db.transaction('photos','readwrite');tx.objectStore('photos').put(value,key);tx.oncomplete=function(){try{root.localStorage.removeItem(fallbackPrefix+key);}catch(e){}finish(null);};tx.onerror=tx.onabort=function(){fallback();};}catch(e){fallback();}});
    };reader.readAsDataURL(blob);
  }
  function remove(key){
    if(!key)return;if(remote){remoteRequest('DELETE',key,null,function(){});if(urls[key])root.URL.revokeObjectURL(urls[key]);delete urls[key];return;}try{root.localStorage.removeItem(fallbackPrefix+key);}catch(e){}
    open(function(error,db){if(error)return;try{db.transaction('photos','readwrite').objectStore('photos').delete(key);}catch(e){}});
    if(urls[key]){root.URL.revokeObjectURL(urls[key]);delete urls[key];}
  }
  function clear(){try{for(var i=root.localStorage.length-1;i>=0;i--){var key=root.localStorage.key(i);if(key.indexOf(fallbackPrefix)===0)root.localStorage.removeItem(key);}}catch(e){}open(function(error,db){if(error)return;try{db.transaction('photos','readwrite').objectStore('photos').clear();Object.keys(urls).forEach(function(key){root.URL.revokeObjectURL(urls[key]);});urls={};}catch(e){}});}
  function hydrate(container){
    var images=container.querySelectorAll('img[data-photo-key]');
    for(var i=0;i<images.length;i++)(function(img){var key=img.getAttribute('data-photo-key');if(urls[key]){img.src=urls[key];return;}get(key,function(error,blob){if(error||!blob)return;if(!urls[key])urls[key]=root.URL.createObjectURL(blob);if(document.contains(img)&&img.getAttribute('data-photo-key')===key)img.src=urls[key];});}(images[i]));
  }
  function prepare(file,done){
    if(!file||!/^image\//.test(file.type)){done(new Error('Bitte eine Bilddatei auswählen.'));return;}
    if(file.size>15*1024*1024){done(new Error('Bitte ein Bild mit höchstens 15 MB auswählen.'));return;}
    var reader=new FileReader();reader.onerror=function(){done(new Error('Bild konnte nicht gelesen werden.'));};
    reader.onload=function(){var img=new Image();img.onerror=function(){done(new Error('Bildformat nicht unterstützt. Bitte JPEG oder PNG auswählen.'));};img.onload=function(){
      if(!img.width||!img.height){done(new Error('Ungültiges Bild.'));return;}
      var scale=Math.min(1,1000/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
      var context=canvas.getContext('2d');context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(img,0,0,canvas.width,canvas.height);
      canvas.toBlob(function(blob){if(!blob){done(new Error('Foto konnte nicht verarbeitet werden.'));return;}done(null,blob,canvas.toDataURL('image/jpeg',.78));},'image/jpeg',.78);
    };img.src=reader.result;};reader.readAsDataURL(file);
  }
  function get(key,done){if(remote){remoteRequest('GET',key,null,done);return;}
    function finish(value,error){var blob;try{blob=value?decode(value):undefined;}catch(e){done(error||e);return;}done(null,blob);}
    open(function(error,db){if(error){var local=fallbackRead(key);if(local)finish(local);else done(error);return;}try{var request=db.transaction('photos').objectStore('photos').get(key);request.onsuccess=function(){finish(request.result||fallbackRead(key));};request.onerror=function(){var local=fallbackRead(key);if(local)finish(local);else done(new Error('Foto konnte nicht gelesen werden.'));};}catch(e){var local=fallbackRead(key);if(local)finish(local);else done(e);}});
  }
  root.HubPhotos={setRemote:setRemote,get:get,save:save,hydrate:hydrate,prepare:prepare,remove:remove,clear:clear};
}(window));
