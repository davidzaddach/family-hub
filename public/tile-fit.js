/* Measure tile contents after wrapping; ES5 for the kitchen iPad. */
(function(root){
 'use strict';var pending=false;
 function fit(){pending=false;var tiles=document.querySelectorAll('.shopping-tile,.ingredient-tile');for(var i=0;i<tiles.length;i++){
  var tile=tiles[i],content=tile.querySelector('.tile-content');if(!content||!tile.clientWidth||!tile.clientHeight)continue;
  tile.style.setProperty('--tile-scale','1');var style=root.getComputedStyle(tile),available=tile.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom),width=tile.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),scale=1,name=content.querySelector('.tile-name');
  function fits(){return content.scrollHeight<=available+1&&content.scrollWidth<=width+1;}
  if(!fits()){var low=.05,high=1;for(var pass=0;pass<12;pass++){scale=(low+high)/2;tile.style.setProperty('--tile-scale',String(scale));if(fits())low=scale;else high=scale;}tile.style.setProperty('--tile-scale',String(low));}

 }}
 function schedule(){if(pending)return;pending=true;(root.requestAnimationFrame||root.setTimeout)(fit);}
 root.HubTileFit={schedule:schedule};root.addEventListener('resize',schedule);document.addEventListener('load',function(e){if(e.target&&String(e.target.className).indexOf('ingredient-icon')!==-1)schedule();},true);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(schedule);
}(window));
