import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../public/press.js',import.meta.url),'utf8');
function fixture(action='check'){
 let time=0,sequence=0,holds=0;const jobs=new Map(),events={};
 const document={addEventListener(name,fn){(events[name]||(events[name]=[])).push(fn);},contains:()=>true};
 const window={addEventListener(){}};vm.runInNewContext(source,{window});
 window.HubPress.bind(document,()=>holds++,{now:()=>time,set(fn,delay){const id=++sequence;jobs.set(id,{fn,at:time+delay});return id;},clear:id=>jobs.delete(id)});
 const tile={getAttribute:name=>name==='data-action'?action:null,parentNode:document};
 function fire(name,data={}){let prevented=false,stopped=false;const event={target:tile,button:0,clientX:10,clientY:20,preventDefault(){prevented=true;},stopImmediatePropagation(){stopped=true;},...data};for(const fn of events[name]||[]){fn(event);if(stopped)break;}return{prevented,stopped};}
 function advance(ms){time+=ms;for(const [id,job]of jobs){if(job.at<=time){jobs.delete(id);job.fn();}}}
 return {fire,advance,holds:()=>holds};
}
test('short click never opens editor; hold opens once and suppresses accidental toggle',()=>{
 const f=fixture();f.fire('mousedown');f.advance(150);f.fire('mouseup');assert.equal(f.holds(),0);assert.equal(f.fire('click').prevented,false);
 f.fire('mousedown');f.advance(550);assert.equal(f.holds(),1);f.fire('mouseup');assert.equal(f.fire('click').stopped,true);f.advance(601);assert.equal(f.fire('click').prevented,false);
});
test('touch movement and scrolling cancel a pending hold',()=>{
 const f=fixture();f.fire('touchstart',{touches:[{clientX:10,clientY:20}]});f.fire('touchmove',{touches:[{clientX:10,clientY:40}]});f.advance(600);assert.equal(f.holds(),0);
 f.fire('touchstart',{touches:[{clientX:10,clientY:20}]});f.fire('scroll');f.advance(600);assert.equal(f.holds(),0);
});
test('touch hold suppresses synthetic click and mouse events do not double-open',()=>{
 const f=fixture();f.fire('touchstart',{touches:[{clientX:10,clientY:20}]});f.advance(550);assert.equal(f.holds(),1);f.fire('touchend');f.fire('mousedown');f.advance(100);f.fire('mouseup');assert.equal(f.holds(),1);assert.equal(f.fire('click').stopped,true);
});
test('keyboard and context menu provide alternatives to long pressing',()=>{
 const f=fixture();assert.equal(f.fire('keydown',{key:'F2'}).prevented,true);assert.equal(f.holds(),1);assert.equal(f.fire('contextmenu').prevented,true);assert.equal(f.holds(),2);
});
test('native browser timers retain their Window receiver',()=>{
 let callback,cleared=false;const events={};const document={contains:()=>true,addEventListener(name,fn){events[name]=fn;}};
 const window={addEventListener(){},setTimeout(fn){assert.equal(this,window);callback=fn;return 7;},clearTimeout(id){assert.equal(this,window);assert.equal(id,7);cleared=true;}};
 vm.runInNewContext(source,{window,Date});window.HubPress.bind(document,()=>{});
 const tile={getAttribute:name=>name==='data-action'?'check':null,parentNode:document};events.mousedown({target:tile,button:0,clientX:0,clientY:0});assert.equal(typeof callback,'function');events.mouseup();assert.equal(cleared,true);
});

test('timer circle supports hold-to-edit without a subsequent start click',()=>{const f=fixture('timer-toggle');f.fire('mousedown');f.advance(550);assert.equal(f.holds(),1);f.fire('mouseup');assert.equal(f.fire('click').stopped,true);});
