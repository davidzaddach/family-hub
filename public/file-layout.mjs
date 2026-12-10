// Pure layout helpers shared by browser import and tests. Coordinates refer to input pixels.
function longestRun(rows,minLength=1){let start=-1,best=null;for(let i=0;i<=rows.length;i++){if(rows[i]&&start<0)start=i;if(!rows[i]&&start>=0){if(i-start>=minLength&&(!best||i-start>best.end-best.start))best={start,end:i};start=-1;}}return best;}
export function recipeLayout({data,width,height}){
 const step=Math.max(1,Math.floor(width/450)),whiteRows=[];
 const whiteAt=(x,y)=>{const p=(y*width+Math.floor(x))*4;return data[p]>240&&data[p+1]>240&&data[p+2]>240;};
 for(let y=0;y<height;y++)whiteRows.push(whiteAt(width*.08,y)&&whiteAt(width*.92,y));
 const paper=longestRun(whiteRows,Math.max(100,height*.25));
 let sheet={x:0,y:0,width,height};
 // A screenshot has dark device chrome around a large white sheet. Ordinary photos stay whole.
 if(paper&&paper.end-paper.start<height*.9){const y=Math.min(paper.end-1,paper.start+5);let left=0,right=width-1;while(left<right&&data[(y*width+left)*4]<230)left++;while(right>left&&data[(y*width+right)*4]<230)right--;if(right-left>width*.65)sheet={x:left,y:paper.start,width:right-left+1,height:paper.end-paper.start};}
 const photoRows=[];
 for(let y=sheet.y;y<sheet.y+sheet.height;y++){let count=0;for(let x=sheet.x;x<sheet.x+sheet.width;x+=step){const p=(y*width+x)*4,r=data[p],g=data[p+1],b=data[p+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);if(lo<225)count++;}photoRows.push(count*step>sheet.width*.27);}
 const run=longestRun(photoRows,Math.max(70,sheet.height*.06));let photo=null;
 if(run){const cols=[];for(let x=sheet.x;x<sheet.x+sheet.width;x++){let count=0;for(let y=sheet.y+run.start;y<sheet.y+run.end;y+=step){const p=(y*width+x)*4;if(Math.min(data[p],data[p+1],data[p+2])<225)count++;}cols.push(count*step>(run.end-run.start)*.35);}const col=longestRun(cols,Math.max(100,sheet.width*.3));if(col)photo={x:sheet.x+col.start,y:sheet.y+run.start,width:col.end-col.start,height:run.end-run.start};}

 return {sheet,photo};
}
export function cleanRecipeText(text){
 const lines=text.replace(/\r/g,'').split('\n').map(l=>l.trim().replace(/^(\d+(?:[.,]\d+)?)\s*(kg|mg|ml|g|l)(?=[A-ZÄÖÜ])/,'$1 $2 ')).filter(Boolean);let start=lines.findIndex(l=>/^(zutaten|ingredients)\b/i.test(l));
 if(start<0){const first=lines.findIndex((l,i)=>i>0&&/^(?:(?:min|max)\.?\s*)?\d+(?:[.,]\d+)?\s*(?:kg|g|ml|l|EL|TL)\b/i.test(l));if(first>=0){lines.splice(first,0,'Zutaten');start=first;}else return lines.join('\n');}
 const numbered=lines.findIndex((l,i)=>i>start&&/^1\s*[.)]\s*\S/.test(l));
 if(numbered>=0&&!lines.slice(start,numbered).some(l=>/^(zubereitung|anleitung|method)/i.test(l)))lines.splice(numbered,0,'Zubereitung');
 const notes=lines.findIndex((l,i)=>i>start&&/^(notizen|notes)\s*:/i.test(l));if(notes>=0)lines.splice(notes);
 const merged=[];let section='';for(const line of lines){if(/^(?:nährwert(?:e|angaben)?|naehrwert(?:e|angaben)?|nutrition|macros|brenn(?:wert|w\.?)|kalorien|energie|kohlen(?:hydrate|h\.?)|fett|eiweiß|eiweiss|protein)\b/i.test(line)){section='metadata';merged.push(line);continue;}if(/^(?:kategorien?|categories|category|tags?|schlagw(?:ö|oe)rter|schlagworte|keywords|küche|kueche|cuisine)\s*(?::|[-–]\s|$)/i.test(line)){section='metadata';merged.push(line);continue;}if(/^(zutaten|ingredients|optionale(?: zutaten)?|optional(?: ingredients)?)\b/i.test(line)){section='ingredients';merged.push(line);continue;}if(/^(zubereitung|anleitung|method)\b/i.test(line)){section='steps';merged.push(line);continue;}const last=merged[merged.length-1]||'';if(section==='steps'&&!/^\d+\s*[.)]\s*/.test(line)&&!/^zubereitung$/i.test(last))merged[merged.length-1]+=' '+line;else if(section==='ingredients'&&(/(?:oder|Pck\.|Packung)\s*$/i.test(last)||/^weniger,?\s+je/i.test(line)))merged[merged.length-1]+=' '+line;else merged.push(line);}return merged.join('\n');
}
// Mask photographs and normalize solid colored labels before OCR.
export function prepareOCR({data,width,height},layout){
 const out=new Uint8ClampedArray(data),s=layout.sheet;
 if(layout.photo){const p=layout.photo;for(let y=p.y;y<p.y+p.height;y++)for(let x=p.x;x<p.x+p.width;x++)out.set([255,255,255,255],(y*width+x)*4);}
 const rows=[];for(let y=s.y;y<s.y+s.height;y++){let count=0;for(let x=s.x;x<s.x+s.width;x++){const i=(y*width+x)*4,hi=Math.max(out[i],out[i+1],out[i+2]),lo=Math.min(out[i],out[i+1],out[i+2]);if(hi-lo>60&&hi>70&&hi<245)count++;}rows.push(count>s.width*.025);}
 let start=-1;for(let y=0;y<=rows.length;y++){if(rows[y]&&start<0)start=y;if(!rows[y]&&start>=0){const end=y;if(end-start>=12&&end-start<Math.min(260,s.height*.22)){const colored=[];for(let x=s.x;x<s.x+s.width;x++){let count=0;for(let j=s.y+start;j<s.y+end;j++){const i=(j*width+x)*4,hi=Math.max(out[i],out[i+1],out[i+2]),lo=Math.min(out[i],out[i+1],out[i+2]);if(hi-lo>60&&hi>70&&hi<245)count++;}colored.push(count>(end-start)*.25);}const box=longestRun(colored,20);if(!box){start=-1;continue;}const left=s.x+box.start,right=s.x+box.end-1;for(let j=s.y+start;j<s.y+end;j++)for(let x=s.x;x<s.x+s.width;x++)if(x<left||x>right)out.set([255,255,255,255],(j*width+x)*4);
 for(let j=s.y+start;j<s.y+end;j++)for(let x=left;x<=right;x++){const i=(j*width+x)*4,v=Math.min(out[i],out[i+1],out[i+2])>180?0:255;out.set([v,v,v,255],i);}}
 start=-1;}}
 return out;
}
// A compact nutrition table has three aligned, thin gray column dividers above the photo.
export function nutritionColumns({data,width},layout){
 const s=layout.sheet,p=layout.photo;if(!p)return [];
 const top=Math.round(s.y+(p.y-s.y)*.55),bottom=p.y-3,lines=[];
 for(let x=Math.round(s.x+s.width*.22);x<s.x+s.width*.82;x++){
  let run=0,start=0,best=null;for(let y=top;y<bottom;y++){const i=(y*width+x)*4,r=data[i],g=data[i+1],b=data[i+2],gray=r>65&&r<245&&Math.max(r,g,b)-Math.min(r,g,b)<18;if(gray){if(!run)start=y;run++;if(run>=24&&(!best||run>best.height))best={y:start,height:run};}else run=0;}
  if(best&&best.height<85){const last=lines[lines.length-1];if(last&&x-last.x<4){if(best.height>last.height){last.y=best.y;last.height=best.height;}continue;}lines.push({x,...best});}
 }
 for(let i=0;i<lines.length-2;i++){const a=lines[i],b=lines[i+1],c=lines[i+2],gap=(c.x-a.x)/2;if(gap<s.width*.05||gap>s.width*.14||Math.abs((b.x-a.x)-(c.x-b.x))>8||Math.max(a.y,b.y,c.y)-Math.min(a.y,b.y,c.y)>5)continue;const y=Math.max(s.y,Math.min(a.y,b.y,c.y)-3),end=Math.min(p.y,Math.max(a.y+a.height,b.y+b.height,c.y+c.height)+4),edges=[a.x-gap,a.x,b.x,c.x,c.x+gap];return edges.slice(0,4).map((left,index)=>({x:Math.round(left+4),y,width:Math.round(edges[index+1]-left-8),height:end-y}));}
 return [];
}
// Separate the printed number from its unit instead of letting OCR read a small g as a trailing 9.
export function nutritionValueParts({data,width},rect){
 const y=rect.y+Math.floor(rect.height*.49),height=rect.y+rect.height-2-y,runs=[];let start=-1;
 const dark=(x,row)=>{const i=(row*width+x)*4;return Math.min(data[i],data[i+1],data[i+2])<165;};
 for(let x=0;x<=rect.width;x++){let ink=false;if(x<rect.width)for(let row=y;row<y+height;row++)if(dark(rect.x+x,row)){ink=true;break;}if(ink&&start<0)start=x;if(!ink&&start>=0){runs.push({start,end:x});start=-1;}}
 let gap=0,split=0;for(let i=1;i<runs.length;i++){const value=runs[i].start-runs[i-1].end;if(value>=gap){gap=value;split=i;}}
 if(gap<2||!split)return null;
 const box=(left,right)=>({x:rect.x+left-3,y:y,width:right-left+6,height:height}),number=box(runs[0].start,runs[split-1].end),unit=box(runs[split].start,runs[runs.length-1].end);
 const bounds=box=>{let top=Infinity,bottom=-1;for(let x=box.x+3;x<box.x+box.width-3;x++)for(let row=y;row<y+height;row++)if(dark(x,row)){top=Math.min(top,row);bottom=Math.max(bottom,row);}return {top,bottom};},n=bounds(number),u=bounds(unit);
 return {number,unit,gramGlyph:runs.length-split===1&&u.top>=n.top+1&&u.bottom>=n.bottom+1};
}
