/* Calendar dragging for mouse and touch, including Safari 12. */
(function(root){
 'use strict';
 function bind(doc,move){var source=null,pending=null,timer=null,x=0,y=0,blocked=0,over=null;
  function closest(node,attribute){while(node&&node!==doc){if(node.hasAttribute&&node.hasAttribute(attribute))return node;node=node.parentNode;}return null;}
  function clear(){if(timer)root.clearTimeout(timer);timer=null;if(source)source.classList.remove('calendar-dragging');if(over)over.classList.remove('calendar-drop-target');source=null;pending=null;over=null;}
  function target(px,py){var next=closest(doc.elementFromPoint(px,py),'data-calendar-date');if(over&&over!==next)over.classList.remove('calendar-drop-target');over=next;if(over)over.classList.add('calendar-drop-target');var main=doc.querySelector('.main');if(main&&py>root.innerHeight-60)main.scrollTop+=18;else if(main&&py<80)main.scrollTop-=18;}
  function finish(){if(source&&over){var data={kind:source.getAttribute('data-calendar-kind'),id:source.getAttribute('data-id'),from:source.getAttribute('data-calendar-from')},date=over.getAttribute('data-calendar-date');clear();blocked=Date.now()+700;move(data,date);}else clear();}
  doc.addEventListener('dragstart',function(e){var item=closest(e.target,'data-calendar-kind');if(!item)return;source=item;source.classList.add('calendar-dragging');if(e.dataTransfer){e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',item.getAttribute('data-id'));}});
  doc.addEventListener('dragover',function(e){if(!source)return;e.preventDefault();target(e.clientX,e.clientY);});
  doc.addEventListener('drop',function(e){if(!source)return;e.preventDefault();target(e.clientX,e.clientY);finish();});
  doc.addEventListener('dragend',clear);
  doc.addEventListener('touchstart',function(e){clear();if(e.touches.length!==1)return;pending=closest(e.target,'data-calendar-kind');if(!pending)return;x=e.touches[0].clientX;y=e.touches[0].clientY;timer=root.setTimeout(function(){timer=null;source=pending;pending=null;if(source){source.classList.add('calendar-dragging');blocked=Date.now()+1200;}},400);},{passive:true});
  doc.addEventListener('touchmove',function(e){if(e.touches.length!==1){clear();return;}var t=e.touches[0];if(source){e.preventDefault();target(t.clientX,t.clientY);}else if(Math.abs(t.clientX-x)>10||Math.abs(t.clientY-y)>10)clear();},{passive:false});
  doc.addEventListener('touchend',function(e){if(source){e.preventDefault();blocked=Date.now()+700;finish();}else clear();},{passive:false});
  doc.addEventListener('touchcancel',clear);
  doc.addEventListener('click',function(e){if(Date.now()<blocked){e.preventDefault();e.stopImmediatePropagation();}},true);
  doc.addEventListener('contextmenu',function(e){if(closest(e.target,'data-calendar-kind'))e.preventDefault();});
  doc.addEventListener('keydown',function(e){if(e.key==='Escape')clear();});
  root.addEventListener('blur',clear);
 }
 root.HubCalendarDrag={bind:bind};
}(typeof window!=='undefined'?window:globalThis));
