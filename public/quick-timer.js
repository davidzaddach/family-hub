/* Hold and scrub timer; touch/mouse fallback for Safari 12. */
(function(root){
 'use strict';
 function minutesFor(initial,delta){return Math.max(1,Math.min(240,Math.round(initial+delta/12)));}
 function bind(doc,options,clock){
  clock=clock||{now:function(){return Date.now();},set:function(fn,delay){return root.setTimeout(fn,delay);},clear:function(id){root.clearTimeout(id);}};
  var active=null,lastTouch=-10000,blockedUntil=0,edgeJob=null;
  function target(node){while(node&&node!==doc){if(node.getAttribute&&node.getAttribute('data-action')==='quick-timer')return node;node=node.parentNode;}return null;}
  function stopEdge(){if(edgeJob!==null)clock.clear(edgeJob);edgeJob=null;}
  function draw(){if(active)options.show(active.button,active.minutes);}
  function finish(start){if(!active)return;var minutes=active.minutes,tap=start&&!active.moved&&clock.now()-active.at<300;active=null;stopEdge();blockedUntil=clock.now()+800;options.hide(!start);if(tap&&options.tap)options.tap();else if(start)options.start(minutes);}
  function begin(button,y,kind){if(active)finish(false);active={button:button,startY:y,y:y,startMinutes:minutesFor(options.initial(),0),minutes:minutesFor(options.initial(),0),kind:kind,moved:false,at:clock.now()};if(options.begin)options.begin();draw();}
  function edge(){edgeJob=null;if(!active||!active.moved)return;var direction=active.y<=18?1:active.y>=(root.innerHeight||800)-18?-1:0;if(!direction)return;active.minutes=minutesFor(active.minutes,direction*12);active.startMinutes=active.minutes;active.startY=active.y;draw();edgeJob=clock.set(edge,180);}
  function move(y){if(!active)return;if(Math.abs(active.y-y)>2)active.moved=true;active.y=y;active.minutes=minutesFor(active.startMinutes,active.startY-y);draw();stopEdge();if(active.moved&&(y<=18||y>=(root.innerHeight||800)-18))edgeJob=clock.set(edge,300);}
  doc.addEventListener('touchstart',function(e){var button=target(e.target);lastTouch=clock.now();if(active&&e.touches.length!==1){finish(false);return;}if(!button||e.touches.length!==1)return;e.preventDefault();begin(button,e.touches[0].clientY,'touch');},{passive:false});
  doc.addEventListener('touchmove',function(e){if(!active||active.kind!=='touch')return;e.preventDefault();if(e.touches.length!==1)finish(false);else move(e.touches[0].clientY);},{passive:false});
  doc.addEventListener('touchend',function(e){if(active&&active.kind==='touch'){e.preventDefault();finish(!e.touches.length);}},{passive:false});
  doc.addEventListener('touchcancel',function(){finish(false);});
  doc.addEventListener('mousedown',function(e){var button=target(e.target);if(!button||e.button!==0||clock.now()-lastTouch<900)return;e.preventDefault();begin(button,e.clientY,'mouse');});
  doc.addEventListener('mousemove',function(e){if(active&&active.kind==='mouse'){e.preventDefault();move(e.clientY);}});
  doc.addEventListener('mouseup',function(e){if(active&&active.kind==='mouse'){e.preventDefault();finish(true);}});
  doc.addEventListener('keydown',function(e){var button=target(e.target);if(active&&e.key==='Escape'){e.preventDefault();finish(false);return;}if(!button)return;if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!active)begin(button,0,'keyboard');}else if(active&&active.kind==='keyboard'&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();active.moved=true;active.minutes=minutesFor(active.minutes,e.key==='ArrowUp'?12:-12);draw();}});
  doc.addEventListener('keyup',function(e){if(active&&active.kind==='keyboard'&&(e.key===' '||e.key==='Enter')){e.preventDefault();finish(true);}});
  doc.addEventListener('click',function(e){if(!target(e.target))return;e.preventDefault();e.stopImmediatePropagation();if(clock.now()>blockedUntil&&options.tap)options.tap();},true);
  doc.addEventListener('contextmenu',function(e){if(target(e.target))e.preventDefault();});
  doc.addEventListener('visibilitychange',function(){if(doc.hidden)finish(false);});root.addEventListener('blur',function(){finish(false);});
  return {cancel:function(){finish(false);}};
 }
 root.HubQuickTimer={bind:bind,minutesFor:minutesFor};
}(window));
