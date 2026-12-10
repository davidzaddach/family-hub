import http from 'node:http';
import {fetchSource} from '../server/web-source.mjs';
import {importInstagram} from './instagram.mjs';
import {body,fetchRecipe,pdfText,imageData,searchImages} from './import-source.mjs';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import os from 'node:os';
const root=path.resolve(fileURLToPath(new URL('../public/',import.meta.url)));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.wasm':'application/wasm','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg'};
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(req.headers.host!==host+':'+port){res.writeHead(403);res.end('Invalid host');return;}
  if(['/api/import-image','/api/import-url','/api/import-pdf','/api/image','/api/image-search','/api/import-instagram'].includes(url.pathname)){
    const origin='http://'+req.headers.host;
    res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');
    if(req.method!=='POST'||req.headers['x-family-hub']!=='1'||req.headers.origin!==origin){res.writeHead(403);res.end(JSON.stringify({error:'Nur aus Family Hub erreichbar.'}));return;}
    try{
      let result;
      if(url.pathname==='/api/import-pdf'){
        const bytes=await body(req,10*1024*1024);if(bytes.subarray(0,5).toString()!=='%PDF-')throw new Error('Bitte eine PDF-Datei auswählen.');result=await pdfText(bytes);
      }else{
        if(!/^application\/json/.test(req.headers['content-type']||''))throw new Error('JSON erwartet.');const input=JSON.parse((await body(req,4000)).toString());
        if(url.pathname==='/api/import-image')result=await fetchSource(input.url,'image');
        else if(url.pathname==='/api/import-instagram')result=await importInstagram(input.url);
        else if(url.pathname==='/api/image')result={image:await imageData(input.url)};
        else if(url.pathname==='/api/image-search')result={images:await searchImages(input.query)};
        else result={text:await fetchRecipe(input.url),source:input.url};
      }
      res.writeHead(200);res.end(JSON.stringify(result));
    }catch(error){res.writeHead(400);res.end(JSON.stringify({error:error.message}));}return;
  }
  if(url.pathname==='/api/config'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end('{"mode":"demo"}');return;}
  let name;try{name=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);}catch{res.writeHead(400);res.end('Bad URL');return;}
  const file=path.resolve(root,'.'+name);
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  try {const data=await readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(data);}
  catch {res.writeHead(404);res.end('Not found');}
});
const lan=process.argv.includes('--lan');
let host='127.0.0.1';
const port=Number(process.env.FAMILY_HUB_PORT)||(lan?4174:4173);
if(!Number.isInteger(port)||port<1024||port>65535)throw new Error('Ungültiger Vorschauport.');
if(lan){
  const interfaces=os.networkInterfaces();
  const names=Object.keys(interfaces).sort((a,b)=>(a==='en0'?-1:b==='en0'?1:a.localeCompare(b)));
  const addresses=names.flatMap(name=>interfaces[name]||[]);
  const address=addresses.find(a=>!a.internal&&a.family==='IPv4'&&/^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(a.address));
  if(!address){console.error('Kein privates IPv4-Netz gefunden. Mac mit dem WLAN verbinden.');process.exit(1);}
  host=address.address;
}
server.on('error',error=>{console.error('Vorschau konnte nicht starten:',error.message);process.exit(1);});
server.listen(port,host,()=>{
  console.log('Family Hub demo: http://'+host+':'+port);
  if(lan)console.log('iPhone/iPad im gleichen WLAN verbinden. Mac wach lassen. Nur lokale Beispieldaten; keine Cloud-Synchronisierung.');
});
