import fs from 'node:fs';import {hot}from'../roles.mjs';
const f=x=>fs.readFileSync('src/web/'+x,'utf8');
const uri=file=>'data:image/png;base64,'+fs.readFileSync(file).toString('base64');
const assets={},spots={};
for(let t of ['Rose','Mint']){
 const obj=assets[t]={};
 for(let role of ['Arrow','Hand','Help','No','AppStarting','IBeam','Grab','Grabbing','SizeWE']){
  const out=obj[role]={}, count=role==='AppStarting'?12:1;
  for(let n of [32,40,48,64,80,96]){
   if(!spots[n])spots[n]={};
   spots[n][role]=hot(role,n);
   out[n]=Array.from({length:count},(_,i)=>uri('work/samples/'+t+'/'+role+'-'+n+'-'+i+'.png'));
  }
  if(['Arrow','Hand','Help','No','AppStarting'].includes(role)){
   out.thumb=out[96][0];out.hero=Array.from({length:count},(_,i)=>uri(count>1?'work/samples/'+t+'/'+role+'-256-'+i+'.png':'dist/Assets/'+t+'/'+role+'.png'));
  }
 }
}
const text=f('template.html').replace('/*CSS*/',()=>f('main.css')).replace('/*JS*/',()=>f('page.js')).replace('/*DATA*/',()=>'const assets='+JSON.stringify(assets)+',spots='+JSON.stringify(spots)+';');
fs.writeFileSync('dist/试用娜宝.html',text);
console.log('Bytes:',Buffer.byteLength(text));
