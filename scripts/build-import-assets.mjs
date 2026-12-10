// Self-hosted, lazy-loaded OCR/PDF assets. No recipe data goes to a CDN.
import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
const out=new URL('../public/vendor/import/',import.meta.url);
await mkdir(out,{recursive:true});
const files={
 'tesseract.js/dist/tesseract.esm.min.js':'tesseract.mjs',
 'tesseract.js/dist/worker.min.js':'worker.min.js',
 'tesseract.js-core/tesseract-core-lstm.wasm.js':'tesseract-core-lstm.wasm.js',
 'tesseract.js-core/tesseract-core-lstm.wasm':'tesseract-core-lstm.wasm',
 'tesseract.js-core/tesseract-core-simd-lstm.wasm.js':'tesseract-core-simd-lstm.wasm.js',
 'tesseract.js-core/tesseract-core-simd-lstm.wasm':'tesseract-core-simd-lstm.wasm',
 '@tesseract.js-data/deu/4.0.0_best_int/deu.traineddata.gz':'deu.traineddata.gz',
 'pdfjs-dist/build/pdf.min.mjs':'pdf.mjs',
 'pdfjs-dist/build/pdf.worker.min.mjs':'pdf.worker.mjs',
 'tesseract.js/LICENSE.md':'LICENSE-tesseract.txt',
 'tesseract.js-core/LICENSE':'LICENSE-tesseract-core.txt',
 'pdfjs-dist/LICENSE':'LICENSE-pdfjs.txt',
 'tesseract.js/dist/tesseract.min.js.LICENSE.txt':'NOTICE-tesseract.txt',
 'tesseract.js/dist/worker.min.js.LICENSE.txt':'NOTICE-worker.txt'
};
for(const [source,target] of Object.entries(files))await copyFile(new URL('../node_modules/'+source,import.meta.url),new URL(target,out));
await writeFile(new URL('VERSIONS.json',out),JSON.stringify(await Promise.all(['tesseract.js','tesseract.js-core','pdfjs-dist','@tesseract.js-data/deu'].map(async name=>({name,version:JSON.parse(await readFile(new URL('../node_modules/'+name+'/package.json',import.meta.url),'utf8')).version}))),null,2));
