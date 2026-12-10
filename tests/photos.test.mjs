import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {IDBFactory} from 'fake-indexeddb';
const source=readFileSync(new URL('../public/photos.js',import.meta.url),'utf8');
class Reader{readAsDataURL(blob){blob.arrayBuffer().then(data=>{this.result='data:'+blob.type+';base64,'+Buffer.from(data).toString('base64');this.onload();},()=>this.onerror());}}
function photos(indexedDB,localStorage){const window={indexedDB,URL,FileReader:Reader,atob,localStorage};const document={contains:()=>true};vm.runInNewContext(source,{window,document,Blob});return window.HubPhotos;}
const save=(api,key,blob)=>new Promise((resolve,reject)=>api.save(key,blob,error=>error?reject(error):resolve()));
function displayed(api,key){return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('photo was not hydrated')),1000);let path='';const img={getAttribute:()=>key,get src(){return path;},set src(value){path=value;clearTimeout(timeout);resolve(value);}};api.hydrate({querySelectorAll:()=>[img]});});}
test('photos survive a fresh module instance through IndexedDB and hydrate locally',async()=>{
 const db=new IDBFactory(),key='test-photo',original=photos(db),blob=new Blob(['synthetic image bytes'],{type:'image/jpeg'});
 await save(original,key,blob);
 const fresh=photos(db),url=await displayed(fresh,key);assert.ok(url.startsWith('blob:'));assert.equal(await (await fetch(url)).text(),'synthetic image bytes');
 fresh.remove(key);
});
test('photo storage reports unavailable IndexedDB instead of pretending success',async()=>{
 await assert.rejects(save(photos(undefined),'test',new Blob(['test'])));
});
test('photo preparation rejects non-images and oversized files before decoding',()=>{
 const api=photos(new IDBFactory());let error;api.prepare({type:'text/html',size:10},e=>error=e);assert.ok(error);
 api.prepare({type:'image/jpeg',size:16*1024*1024},e=>error=e);assert.ok(error);
});

const get=(api,key)=>new Promise((resolve,reject)=>api.get(key,(error,blob)=>error?reject(error):resolve(blob)));
test('new photos store text rather than Blob for Safari compatibility',async()=>{const db=new IDBFactory(),api=photos(db);await save(api,'portable',new Blob(['photo'],{type:'image/jpeg'}));const stored=await new Promise(resolve=>{const open=db.open('family-hub-photos',1);open.onsuccess=()=>{const request=open.result.transaction('photos').objectStore('photos').get('portable');request.onsuccess=()=>resolve(request.result);};});assert.equal(typeof stored,'string');assert.equal(await (await get(api,'portable')).text(),'photo');});
test('photo fallback remains readable across reload when IndexedDB is unavailable',async()=>{const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};const original=photos(undefined,storage);await save(original,'fallback',new Blob(['photo'],{type:'image/jpeg'}));assert.equal(await (await get(photos(undefined,storage),'fallback')).text(),'photo');original.remove('fallback');assert.equal(data.size,0);});
test('previously stored Blob photos remain readable',async()=>{const db=new IDBFactory();await new Promise(resolve=>{const open=db.open('family-hub-photos',1);open.onupgradeneeded=()=>open.result.createObjectStore('photos');open.onsuccess=()=>{const tx=open.result.transaction('photos','readwrite');tx.objectStore('photos').put(new Blob(['old photo'],{type:'image/jpeg'}),'legacy');tx.oncomplete=resolve;};});assert.equal(await (await get(photos(db),'legacy')).text(),'old photo');});
