/* Delegated hold-to-edit, including touch-only Safari 12. */
(function(root){
  'use strict';
  function bind(document,callback,clock){
    clock=clock||{now:function(){return Date.now();},set:function(fn,delay){return root.setTimeout(fn,delay);},clear:function(id){root.clearTimeout(id);}};
    var timer=null,target=null,startX=0,startY=0,lastTouch=-10000,blockUntil=0,held=false;
    function find(node){while(node&&node!==document){if(node.getAttribute&&(node.getAttribute('data-action')==='check'||node.getAttribute('data-action')==='timer-toggle'||node.getAttribute('data-action')==='category-order'))return node;node=node.parentNode;}return null;}
    function cancel(){if(timer!==null)clock.clear(timer);timer=null;target=null;}
    function begin(node,x,y){cancel();held=false;target=find(node);if(!target)return;startX=x;startY=y;timer=clock.set(function(){timer=null;if(target&&document.contains(target)){held=true;blockUntil=clock.now()+800;callback(target);}target=null;},550);}
    function move(x,y){if(Math.abs(x-startX)>10||Math.abs(y-startY)>10)cancel();}
    function end(){if(held){blockUntil=clock.now()+600;held=false;}cancel();}
    document.addEventListener('touchstart',function(e){lastTouch=clock.now();if(e.touches.length!==1){cancel();return;}begin(e.target,e.touches[0].clientX,e.touches[0].clientY);},{passive:true});
    document.addEventListener('touchmove',function(e){if(e.touches.length!==1)cancel();else move(e.touches[0].clientX,e.touches[0].clientY);},{passive:true});
    document.addEventListener('touchend',end);document.addEventListener('touchcancel',cancel);
    document.addEventListener('mousedown',function(e){if(e.button===0&&clock.now()-lastTouch>800)begin(e.target,e.clientX,e.clientY);});
    document.addEventListener('mousemove',function(e){if(target)move(e.clientX,e.clientY);});document.addEventListener('mouseup',end);
    document.addEventListener('scroll',cancel,true);document.addEventListener('visibilitychange',cancel);
    document.addEventListener('click',function(e){if(clock.now()<blockUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
    document.addEventListener('contextmenu',function(e){var tile=find(e.target);if(!tile)return;e.preventDefault();cancel();if(clock.now()>=blockUntil){blockUntil=clock.now()+600;callback(tile);}});
    document.addEventListener('keydown',function(e){var tile=find(e.target);if(tile&&(e.key==='F2'||e.key==='e'||e.key==='E')){e.preventDefault();cancel();callback(tile);}});
    if(root.addEventListener)root.addEventListener('blur',cancel);
  }
  root.HubPress={bind:bind};
}(typeof window!=='undefined'?window:globalThis));
