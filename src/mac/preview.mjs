import {icon} from '../roles.mjs';import {atScale} from '../draw.mjs';import fs from 'node:fs';
for(let c of ['Rose','Mint']) {
 const root='work/keyart/'+c+'/';fs.mkdirSync(root,{recursive:true});
 for(let k of ['Arrow','No','Help','Hand','AppStarting','Wait']){
   fs.copyFileSync('dist/Assets/'+c+'/'+k+'.png',root+k+'-0.png');
   if(k==='AppStarting')for(let n=1;n<12;n++)fs.writeFileSync(root+k+'-'+n+'.png',atScale(icon(k,c,n,512),512,2))
 }
}
