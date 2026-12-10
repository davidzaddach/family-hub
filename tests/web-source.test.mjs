import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fetchSource,sourceURL,webSourceRoute} from '../server/web-source.mjs';
const dns=(url,ip='93.184.215.14')=>Response.json({Answer:new URL(url).searchParams.get('type')==='A'?[{type:1,data:ip}]:[]});
test('cloud URL import returns HTML and final source without forwarding credentials',async()=>{
 let calls=[];const result=await fetchSource('https://recipes.example.org/soup','page',async(url,opts)=>{calls.push([url,opts]);if(url.startsWith('https://cloudflare-dns.com/'))return dns(url);assert.equal(opts.redirect,'manual');assert.equal(opts.headers.Cookie,undefined);return new Response('<script type="application/ld+json">{"@type":"Recipe","name":"Soup"}</script>',{headers:{'Content-Type':'text/html'}});});assert.match(result.text,/Soup/);assert.equal(result.source,'https://recipes.example.org/soup');assert.equal(calls.length,3);
});
test('private URLs, DNS and redirects are blocked before destination fetch',async()=>{
 for(const url of ['http://recipes.org','https://127.0.0.1','https://[::1]','https://name.local','https://user:pass@example.org'])assert.throws(()=>sourceURL(url));
 let count=0;await assert.rejects(fetchSource('https://private.example.org','page',async url=>{count++;return dns(url,'10.0.0.1');}),/Private/);assert.equal(count,1);
 await assert.rejects(fetchSource('https://public.example.org','page',async url=>url.startsWith('https://cloudflare-dns.com/')?dns(url):new Response(null,{status:302,headers:{Location:'https://127.0.0.1/secret'}})),/öffentliche/);
 await assert.rejects(fetchSource('https://public.example.org','page',async url=>url.startsWith('https://cloudflare-dns.com/')?Response.json({Answer:new URL(url).searchParams.get('type')==='AAAA'?[{type:28,data:'fd00::1'}]:[{type:1,data:'93.184.215.14'}]}):null),/Private/);
});
test('source and image response limits, type and write origin are enforced',async()=>{
 await assert.rejects(fetchSource('https://recipes.example.org','page',async url=>url.startsWith('https://cloudflare-dns.com/')?dns(url):new Response('x'.repeat(2000001),{headers:{'Content-Type':'text/html'}})),/groß/);
 const res=await webSourceRoute(new Request('https://hub.example.org/api/import-url',{method:'POST',body:'{}'}));assert.equal(res.status,403);
 const image=await fetchSource('https://recipes.example.org/photo','image',async url=>url.startsWith('https://cloudflare-dns.com/')?dns(url):new Response(new Uint8Array([255,216,255]),{headers:{'Content-Type':'image/jpeg'}}));assert.match(image.image,/^data:image\/jpeg;base64,/);
});
