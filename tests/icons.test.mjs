import {test} from 'node:test';
import assert from 'node:assert/strict';
import icons from '../server/icons-worker.mjs';
import {readFileSync} from 'node:fs';
test('public icon endpoint serves only two fixed branding assets, never app or family data',async()=>{
 const req=(path,method='GET')=>new Request('https://icons.example.invalid'+path,{method});
 const png=await icons.fetch(req('/apple-touch-icon.png?v=1'));
 assert.equal(png.status,200);assert.equal(png.headers.get('Content-Type'),'image/png');
 assert.deepEqual(Buffer.from(await png.arrayBuffer()),readFileSync(new URL('../public/apple-touch-icon.png',import.meta.url)));
 assert.equal((await icons.fetch(req('/icon.svg'))).status,200);
 for(const path of ['/','/api/state','/api/google/status','/api/photos/test','/app.js','/anything?url=https://example.com'])assert.equal((await icons.fetch(req(path))).status,404);
 assert.equal((await icons.fetch(req('/apple-touch-icon.png','POST'))).status,405);
 const head=await icons.fetch(req('/apple-touch-icon.png','HEAD'));assert.equal(head.status,200);assert.equal(await head.text(),'');
});
