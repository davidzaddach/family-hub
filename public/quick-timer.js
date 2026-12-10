/* Hold and scrub timer in seconds; touch/mouse fallback for Safari 12. */
(function(root){
 'use strict';
 function level(seconds){seconds=Math.max(0,Math.min(14400,+seconds||0));return seconds<10?seconds:seconds<60?9+seconds/10:14+seconds/60;}
 function secondsFor(initial,delta){var n=Math.max(0,Math.min(254,Math.round(level(initial)+delta/12)));return n<=9?n:n<=14?(n-9)*10:(n-14)*60;}
 function bind(doc,options,clock){
  clock=clock||{now:function(){return Date.now();},set:function(fn,delay){return root.setTimeout(fn,delay);},clear:function(id){root.clearTimeout(id);}};
  var active=null,lastTouch=-10000,blockedUntil=0,edgeJob=null,holdJob=null;
  function target(node){while(node&&node!==doc){if(node.getAttribute&&node.getAttribute('data-action')==='quick-timer')return node;node=node.parentNode;}return null;}
  function stopEdge(){if(edgeJob!==null)clock.clear(edgeJob);edgeJob=null;}
  function draw(){if(active&&active.opened)options.show(active.button,active.seconds);}
  function finish(start){if(!active)return;var seconds=active.seconds,opened=active.opened;active=null;stopEdge();if(holdJob!==null)clock.clear(holdJob);holdJob=null;blockedUntil=clock.now()+800;options.hide(!start);if(!start)return;if(!opened){if(options.tap)options.tap();}else options.start(seconds);}
  function begin(button,y,kind){if(active)finish(false);active={button:button,startY:y,y:y,startSeconds:secondsFor(options.initial(),0),seconds:secondsFor(options.initial(),0),kind:kind,moved:false,opened:false};if(options.begin)options.begin();holdJob=clock.set(function(){holdJob=null;if(!active)return;active.opened=true;move(active.y);draw();},350);}
  function edge(){edgeJob=null;if(!active||!active.opened||!active.moved)return;var direction=active.y<=18?1:active.y>=(root.innerHeight||800)-18?-1:0;if(!direction)return;active.seconds=secondsFor(active.seconds,direction*12);active.startSeconds=active.seconds;active.startY=active.y;draw();edgeJob=clock.set(edge,180);}
  function move(y){if(!active)return;if(Math.abs(active.y-y)>2)active.moved=true;active.y=y;if(!active.opened)return;active.seconds=secondsFor(active.startSeconds,active.startY-y);draw();stopEdge();if(active.moved&&(y<=18||y>=(root.innerHeight||800)-18))edgeJob=clock.set(edge,300);}
  doc.addEventListener('touchstart',function(e){var button=target(e.target);lastTouch=clock.now();if(active&&e.touches.length!==1){finish(false);return;}if(!button||e.touches.length!==1)return;e.preventDefault();begin(button,e.touches[0].clientY,'touch');},{passive:false});
  doc.addEventListener('touchmove',function(e){if(!active||active.kind!=='touch')return;e.preventDefault();if(e.touches.length!==1)finish(false);else move(e.touches[0].clientY);},{passive:false});
  doc.addEventListener('touchend',function(e){if(active&&active.kind==='touch'){e.preventDefault();finish(!e.touches.length);}},{passive:false});
  doc.addEventListener('touchcancel',function(){finish(false);});
  doc.addEventListener('mousedown',function(e){var button=target(e.target);if(!button||e.button!==0||clock.now()-lastTouch<900)return;e.preventDefault();begin(button,e.clientY,'mouse');});
  doc.addEventListener('mousemove',function(e){if(active&&active.kind==='mouse'){e.preventDefault();move(e.clientY);}});
  doc.addEventListener('mouseup',function(e){if(active&&active.kind==='mouse'){e.preventDefault();finish(true);}});
  doc.addEventListener('keydown',function(e){var button=target(e.target);if(active&&e.key==='Escape'){e.preventDefault();finish(false);return;}if(!button)return;if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!active)begin(button,0,'keyboard');}else if(active&&active.kind==='keyboard'&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();if(holdJob!==null)clock.clear(holdJob);holdJob=null;active.opened=true;active.seconds=secondsFor(active.seconds,e.key==='ArrowUp'?12:-12);draw();}});
  doc.addEventListener('keyup',function(e){if(active&&active.kind==='keyboard'&&(e.key===' '||e.key==='Enter')){e.preventDefault();finish(true);}});
  doc.addEventListener('click',function(e){if(!target(e.target))return;e.preventDefault();e.stopImmediatePropagation();if(clock.now()>blockedUntil&&options.tap)options.tap();},true);
  doc.addEventListener('contextmenu',function(e){if(target(e.target))e.preventDefault();});
  doc.addEventListener('visibilitychange',function(){if(doc.hidden)finish(false);});root.addEventListener('blur',function(){finish(false);});
  return {cancel:function(){finish(false);}};
 }
 root.HubQuickTimer={bind:bind,secondsFor:secondsFor};
}(window));
