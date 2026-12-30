import fs from 'node:fs';import path from 'node:path';
import {raw,enc,atScale} from './draw.mjs';
import {icon,order,allNames,hot,frameCount,themes,macMap,macKey,names} from './roles.mjs';
import {PNG} from 'pngjs';
import {createHash} from 'node:crypto';
const mkdir=d=>fs.mkdirSync(d,{recursive:true});
const target='dist';mkdir(target);mkdir('work/packed');
const tmp='work/icon-cache';
const key=createHash('sha256');
for(let p of ['roles.mjs','source.mjs','draw.mjs','parts.mjs'])key.update(fs.readFileSync('src/'+p));
for(let p of fs.readdirSync('src/assets').sort())key.update(fs.readFileSync('src/assets/'+p));
const ver=key.digest('hex').slice(0,10);
export const sizes=[32,40,48,56,64,72,80,96,112,128];
const animatedSizes=[32,40,48,56,64,80,96];
function raster(theme,role,size,frame=0){
 const dir=tmp+'/'+ver+'/'+theme+'/'+role;
 const dest=dir+'/'+size+'-'+frame+'.png';if(fs.existsSync(dest))return fs.readFileSync(dest);
 mkdir(dir);
 let p=atScale(icon(role,theme,frame,size),size,Math.min(18,Math.max(2,Math.ceil(650/size))));
 fs.writeFileSync(dest,p);return p;
}
const w16=(b,at,x)=>b.writeUInt16LE(x,at);
const w32=(b,at,x)=>b.writeUInt32LE(x,at);
const int32=x=>{let b=Buffer.alloc(4);w32(b,0,x);return b};
function DIB(icon,size){
 const stride=Math.ceil(size/32)*4;
 const payload=size*size*4+stride*size;
 const b=Buffer.alloc(40+payload);
 w32(b,0,40);w32(b,4,size);w32(b,8,size*2);w16(b,12,1);w16(b,14,32);w32(b,20,size*size*4);
 const a=raw(icon);if(a.width!==size||a.height!==size)throw Error('invalid size');
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   let idx=4*((size-y-1)*size+x),k=40+4*(y*size+x);
   b[k]=a.data[idx+2];b[k+1]=a.data[idx+1];b[k+2]=a.data[idx];b[k+3]=a.data[idx+3];
   if(a.data[idx+3]===0)b[40+size*size*4+y*stride+(x>>3)]|=128>>(x%8);
 }
 return b;
}
function cur(theme,key,frame=0,scales=sizes){
 const head=Buffer.alloc(6+16*scales.length);w16(head,2,2);w16(head,4,scales.length);
 let next=head.length;const buf=[head];
 for(let [k,size] of scales.entries()){
  const o=6+16*k;
  const [x,y]=hot(key,size);head[o]=head[o+1]=size;w16(head,o+4,x);w16(head,o+6,y);
  const b=DIB(raster(theme,key,size,frame),size);
  w32(head,o+8,b.length);w32(head,o+12,next);
  buf.push(b);next+=b.length;
 }
 return Buffer.concat(buf);
}
function chunk(kind,buf){return Buffer.concat([Buffer.from(kind,'ascii'),int32(buf.length),buf,Buffer.alloc(buf.length%2)])}
function ani(theme,key){
 const n=frameCount(key);let parts=[Buffer.from('fram')];
 for(let i=0;i<n;i++)parts.push(chunk('icon',cur(theme,key,i,animatedSizes)));
 return chunk('RIFF',Buffer.concat([Buffer.from('ACON'),chunk('anih',Buffer.concat([36,n,n,0,0,0,0,5,1].map(int32))),chunk('LIST',Buffer.concat(parts))]));
}
function sheet(theme,key,size,n){
 if(n===1)return raster(theme,key,size);
 const vertical=new PNG({width:size,height:size*n});
 for(let f=0;f<n;f++)raw(raster(theme,key,size,f)).data.copy(vertical.data,size*size*4*f);
 return enc(vertical);
}
function build(t){
 let folder='dist/Windows/'+t;mkdir(folder);
 for(let k of order){
   fs.writeFileSync(folder+'/'+k+'.cur',cur(t,k));
   if(frameCount(k)>1)fs.writeFileSync(folder+'/'+k+'.ani',ani(t,k));
 }
 console.log(t,'Win cursor files ready');
 const dict={};for(let [key,ids] of Object.entries({...macMap,Wait:['Wait']}))for(let id of ids)dict[macKey(id)]=key;
 for(let size of [32,40,48]){
   const items={};
   let folder='work/packed/'+t+'-'+size;mkdir(folder);
   for(let key of [...new Set(Object.values(dict))]){
    const [x,y]=hot(key,size);
    const n=frameCount(key);
    const reps=[];
    for(let scale of size===40&&n===1?[1,2,5,10]:[1,2]){
      const fn=key+'-'+scale+'.png'; fs.writeFileSync(folder+'/'+fn,sheet(t,key,size*scale,n)); reps.push(fn);
    }
    items[key]={FrameCount:n,FrameDuration:n>1?5/60:0,HotSpotX:x,HotSpotY:y,PointsWide:size,PointsHigh:size,Representations:reps};
   }
   fs.writeFileSync(folder+'/dict.json',JSON.stringify({theme:t,color:themes[t],size,items,dict},null,2));
   console.log(t,size,'macOS cursor representations ready');
 }
 let test='work/samples/'+t;mkdir(test);
 for(let k of allNames){
    for(let size of [32,40,48,64,80,96,256]){
       for(let frame=0;frame<frameCount(k);frame++){
        fs.writeFileSync(test+'/'+k+'-'+size+'-'+frame+'.png',raster(t,k,size,frame))
       }
    }
 }
 const poster='dist/Assets/'+t;mkdir(poster);
 for(let key of ['Arrow','Hand','Help','No','AppStarting','Wait']){
   fs.writeFileSync(poster+'/'+key+'.png',raster(t,key,512));
 }
 console.log(t,'preview ready');
}
let t=process.argv[2]; if (!t) {for (let theme of Object.keys(themes))build(theme);} else build(t);
fs.writeFileSync('work/packed/roles.json',JSON.stringify({names,order,macMap,hotspots:Object.fromEntries([32,40,48].map(s=>[s,Object.fromEntries(allNames.map(k=>[k,hot(k,s)]))]))},null,2))
