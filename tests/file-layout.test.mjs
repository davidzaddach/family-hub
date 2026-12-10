import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recipeLayout,cleanRecipeText} from '../public/file-layout.mjs';
test('screenshot layout excludes device chrome and identifies a large recipe photograph',()=>{
 const width=400,height=800,data=new Uint8ClampedArray(width*height*4);function rect(x,y,w,h,r,g,b){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)data.set([r,g,b,255],(j*width+i)*4);}
 rect(0,0,width,height,0,0,0);rect(20,100,360,600,255,255,255);rect(145,200,210,140,170,90,35);
 const result=recipeLayout({data,width,height});assert.deepEqual(result.sheet,{x:20,y:100,width:360,height:600});assert.ok(result.photo.x>=140);assert.equal(result.photo.y,200);assert.equal(result.photo.height,140);
});
test('OCR cleanup separates numbered instructions from ingredients and drops notes',()=>{
 const text=cleanRecipeText('Zebrakuchen\nZutaten\n1 kg Quark\n1. Alles verrühren.\n2. Backen.\nNotizen:\nQR Code');assert.match(text,/1 kg Quark\nZubereitung\n1\./);assert.doesNotMatch(text,/QR Code|Notizen/);
});
test('OCR reconstructs headings, wrapped ingredients and numbered preparation without inventing amounts',()=>{
 const text=cleanRecipeText('Kuchen\n45 min\n1kgMagerquark\n100 g Zucker oder\nweniger, je nachdem\nPck.\nVanillepuddingpulver\n1. Alles verrühren\nund in die Form geben.\n2. Backen.\nNotizen:\nQR');assert.match(text,/Zutaten\n1 kg Magerquark/);assert.match(text,/Zucker oder weniger, je nachdem/);assert.match(text,/Pck\. Vanillepuddingpulver/);assert.match(text,/1\. Alles verrühren und in die Form geben\./);assert.doesNotMatch(text,/QR/);
});
