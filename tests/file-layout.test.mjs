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
test('nutrition column dividers are detected without assuming nutrient values',async()=>{
 const {nutritionColumns,nutritionValueParts}=await import('../public/file-layout.mjs');const width=1000,height=1000,data=new Uint8ClampedArray(width*height*4).fill(255),rect=(x,y,w,h,v=150)=>{for(let row=y;row<y+h;row++)for(let col=x;col<x+w;col++)data.set([v,v,v,255],(row*width+col)*4);};
 const layout={sheet:{x:0,y:0,width:1000,height:1000},photo:{x:300,y:400,width:650,height:300}};for(const x of [400,480,560])rect(x,330,2,34);const cols=nutritionColumns({data,width,height},layout);assert.equal(cols.length,4);assert.ok(cols.every(c=>c.y<330&&c.y+c.height>364));
 // The number and a descending gram glyph occupy distinct words, so g cannot become a final 9.
 const r=cols[1],vy=r.y+Math.floor(r.height*.49);rect(r.x+22,vy+3,6,9,0);rect(r.x+30,vy+3,6,9,0);rect(r.x+42,vy+5,7,10,0);const parts=nutritionValueParts({data,width,height},r);assert.ok(parts.gramGlyph);assert.ok(parts.number.x+parts.number.width<=parts.unit.x+3);
 assert.deepEqual(nutritionColumns({data:new Uint8ClampedArray(width*height*4).fill(255),width,height},layout),[]);
});
