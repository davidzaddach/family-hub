import {parentPort,workerData} from 'node:worker_threads';
try{
 const {getDocument,OPS,ImageKind}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const task=getDocument({data:workerData,isEvalSupported:false,useSystemFonts:false,disableFontFace:true,verbosity:0});
 const pdf=await task.promise;
 if(pdf.numPages>30)throw new Error('Bitte eine PDF mit höchstens 30 Seiten wählen.');
 let text='',best=null;
 for(let page=1;page<=pdf.numPages;page++){
  const p=await pdf.getPage(page),content=await p.getTextContent();let lastY;
  for(const item of content.items){if(typeof item.str!=='string')continue;const y=item.transform?.[5];if(lastY!==undefined&&Math.abs(y-lastY)>3)text+='\n';text+=item.str+(item.hasEOL?'\n':' ');lastY=y;}text+='\n';if(text.length>100000)throw new Error('PDF enthält zu viel Text.');
  // The largest embedded raster image is usually the recipe photo; ignore small logos.
  try{const ops=await p.getOperatorList();for(let i=0;i<ops.fnArray.length;i++){
   let image;if(ops.fnArray[i]===OPS.paintImageXObject){image=await new Promise(resolve=>{const timer=setTimeout(()=>resolve(null),1500);p.objs.get(ops.argsArray[i][0],value=>{clearTimeout(timer);resolve(value);});});}else if(ops.fnArray[i]===OPS.paintInlineImageXObject)image=ops.argsArray[i][0];
   if(image&&image.width>=150&&image.height>=100&&image.width*image.height<=16000000&&(!best||image.width*image.height>best.width*best.height))best=image;
  }}catch{} // A bad embedded image must not discard successfully extracted recipe text.
 }
 let image='';
 if(best){try{const {createCanvas,ImageData}=await import('@napi-rs/canvas');const w=best.width,h=best.height,rgba=new Uint8ClampedArray(w*h*4);for(let i=0;i<w*h;i++){if(best.kind===ImageKind.RGBA_32BPP){rgba.set(best.data.subarray(i*4,i*4+4),i*4);}else if(best.kind===ImageKind.RGB_24BPP){rgba[i*4]=best.data[i*3];rgba[i*4+1]=best.data[i*3+1];rgba[i*4+2]=best.data[i*3+2];rgba[i*4+3]=255;}else{const row=Math.floor(i/w),col=i%w,value=(best.data[row*Math.ceil(w/8)+(col>>3)]>>(7-col%8)&1)*255;rgba[i*4]=rgba[i*4+1]=rgba[i*4+2]=value;rgba[i*4+3]=255;}}const original=createCanvas(w,h);original.getContext('2d').putImageData(new ImageData(rgba,w,h),0,0);const scale=Math.min(1,1000/Math.max(w,h)),canvas=createCanvas(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));canvas.getContext('2d').drawImage(original,0,0,canvas.width,canvas.height);image=canvas.toDataURL('image/jpeg',.78);}catch{}}
 await task.destroy();
 if(text.trim().length<30)throw new Error('Kein lesbarer Rezepttext. Bei gescannten PDFs bitte den Text per Texterkennung kopieren.');
 parentPort.postMessage({text,image});
}catch(error){parentPort.postMessage({error:error.message?.includes('Password')?'Passwortgeschützte PDFs werden nicht unterstützt.':error.message||'PDF konnte nicht gelesen werden.'});}
