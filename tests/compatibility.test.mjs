import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {parse} from 'acorn';
test('all browser JavaScript parses as ES5 classic scripts',()=>{
 for(const name of ['sync-state.js','shopping-list-parser.js','calendar-drag.js','quick-timer.js','symbols.js','tile-fit.js','transfer.js','core.js','photos.js','press.js','app.js'])parse(readFileSync(new URL('../public/'+name,import.meta.url),'utf8'),{ecmaVersion:5,sourceType:'script'});
});
