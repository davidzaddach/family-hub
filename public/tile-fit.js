/* Measure tile contents after wrapping; ES5 for the kitchen iPad. */
(function(root){
 'use strict';var pending=false;
 function fitTitles(){var titles=document.querySelectorAll('.recipe-title,.recipe-dialog #modal-title,.meal-option strong,.plan-title');for(var i=0;i<titles.length;i++){var title=titles[i];if(!title.clientWidth)continue;title.style.fontSize='';var style=root.getComputedStyle(title),size=parseFloat(style.fontSize),minimum=Math.min(14,size),lines=title.id==='modal-title'?2:3;while(size>minimum){style=root.getComputedStyle(title);var line=parseFloat(style.lineHeight)||size*1.25;if(title.scrollHeight<=line*lines+1&&title.scrollWidth<=title.clientWidth+1)break;size=Math.max(minimum,size-.5);title.style.fontSize=size+'px';}}}
 function fit(){pending=false;fitTitles();var tiles=document.querySelectorAll('.shopping-tile,.ingredient-tile');for(var i=0;i<tiles.length;i++){
  var tile=tiles[i],content=tile.querySelector('.tile-content');if(!content||!tile.clientWidth||!tile.clientHeight)continue;
  tile.style.setProperty('--tile-scale','1');var style=root.getComputedStyle(tile),available=tile.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom),width=tile.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),scale=1,name=content.querySelector('.tile-name');
  function fits(){return content.scrollHeight<=available+1&&content.scrollWidth<=width+1;}
  if(!fits()){var low=.05,high=1;for(var pass=0;pass<12;pass++){scale=(low+high)/2;tile.style.setProperty('--tile-scale',String(scale));if(fits())low=scale;else high=scale;}tile.style.setProperty('--tile-scale',String(low));}

 }}
 function schedule(){if(pending)return;pending=true;(root.requestAnimationFrame||root.setTimeout)(fit);}
 root.HubTileFit={schedule:schedule};root.addEventListener('resize',schedule);document.addEventListener('load',function(e){if(e.target&&String(e.target.className).indexOf('ingredient-icon')!==-1)schedule();},true);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(schedule);
}(window));
