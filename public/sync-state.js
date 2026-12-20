/* Durable cloud cache and three-way conflict protection, ES5 / Safari 12. */
(function(root){
 'use strict';
 function copy(value){return value===undefined?undefined:JSON.parse(JSON.stringify(value));}
 function equal(a,b){if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;if(Array.isArray(a)!==Array.isArray(b))return false;var x=Object.keys(a),y=Object.keys(b);return x.length===y.length&&x.every(function(k){return Object.prototype.hasOwnProperty.call(b,k)&&equal(a[k],b[k]);});}
 function reconcile(base,local,remote,preference){var conflicts=[];
  function conflict(path,a,b){conflicts.push(path.join(' / '));return copy(preference==='remote'?b:a);}
  function merge(a,b,c,path){if(equal(b,a))return copy(c);if(equal(c,a)||equal(b,c))return copy(b);var field=path[path.length-1];if(typeof b==='number'&&typeof c==='number'&&(field==='lastUsedAt'||field==='useCount'||field==='createdAt'))return field==='createdAt'?Math.min(b,c):Math.max(b,c);
   if(b===undefined||c===undefined)return conflict(path,b,c);
   if(b&&c&&typeof b==='object'&&typeof c==='object'){
    if(Array.isArray(b)&&Array.isArray(c)){
     var all=(Array.isArray(a)?a:[]).concat(b,c),entities=all.every(function(v){return v&&typeof v==='object'&&typeof v.id==='string';});
     if(entities){var ids=[],maps=[{}, {}, {}];[a||[],b,c].forEach(function(list,index){list.forEach(function(v){maps[index]['$'+v.id]=v;if(ids.indexOf(v.id)===-1)ids.push(v.id);});});var result=[];ids.forEach(function(id){var v=merge(maps[0]['$'+id],maps[1]['$'+id],maps[2]['$'+id],path.concat(id));if(v!==undefined)result.push(v);});return result;}
     if(all.every(function(v){return typeof v==='string';})){var original=a||[],values=[];c.concat(b).forEach(function(v){if(values.indexOf(v)!==-1)return;if(original.indexOf(v)!==-1&&(b.indexOf(v)===-1||c.indexOf(v)===-1))return;values.push(v);});return values;}
     return conflict(path,b,c);
    }
    if(!Array.isArray(b)&&!Array.isArray(c)){var keys=[],result={};[a||{},b,c].forEach(function(v){Object.keys(v).forEach(function(k){if(keys.indexOf(k)===-1)keys.push(k);});});keys.forEach(function(k){var value=merge(a&&a[k],b[k],c[k],path.concat(k));if(value!==undefined)result[k]=value;});return result;}
   }
   return conflict(path,b,c);
  }
  return {state:merge(base,local,remote,[]),conflicts:conflicts};
 }
 function create(storage,validate){var key='fh.cloud.v2',record=null;
  try{var saved=JSON.parse(storage.getItem(key));if(saved&&saved.schema===1&&typeof saved.version==='number'&&validate(saved.state)&&validate(saved.base))record=saved;}catch(e){}
  function save(next){storage.setItem(key,JSON.stringify(next));record=next;}
  return {get:function(){return copy(record);},pending:function(){return !!(record&&record.pending);},initialize:function(body){save({schema:1,version:body.version,base:copy(body.state),state:copy(body.state),pending:false,syncedAt:Date.now()});},change:function(state){if(!record)throw new Error('Zuerst den gemeinsamen Datenstand laden.');if(!validate(state))throw new Error('Diese Änderung enthält ungültige Daten.');var next=copy(record);next.state=copy(state);next.pending=true;next.changedAt=Date.now();save(next);},receive:function(body,preference){if(!record){this.initialize(body);return {conflicts:[]};}if(body.version<record.version)return {stale:true,conflicts:[]};if(body.version===record.version&&equal(body.state,record.base))return {conflicts:[]};var next=copy(record),merged=record.pending?reconcile(record.base,record.state,body.state,preference):{state:copy(body.state),conflicts:[]};if(merged.conflicts.length&&!preference)return merged;if(!validate(merged.state))return {conflicts:['Die zusammengeführten Daten müssen geprüft werden.']};next.version=body.version;next.base=copy(body.state);next.state=merged.state;next.pending=!equal(next.state,body.state);if(!next.pending)next.syncedAt=Date.now();save(next);return merged;},acknowledge:function(version,sent){var next=copy(record);next.version=version;next.base=copy(sent);next.pending=!equal(next.state,sent);next.syncedAt=Date.now();save(next);},equal:equal};
 }
 root.HubSyncState={create:create,reconcile:reconcile,equal:equal};
}(typeof window!=='undefined'?window:globalThis));
