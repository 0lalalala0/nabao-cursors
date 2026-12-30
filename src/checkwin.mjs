import {readFileSync as read,readdirSync} from 'node:fs';
import {build} from 'esbuild';
import {PNG}from'pngjs';import decode from 'decode-ico';import assert from 'node:assert/strict';
import {order,hot} from './roles.mjs';
import {createHash} from 'node:crypto';
await build({entryPoints:['node_modules/ani-cursor/dist/parser.js'],bundle:true,platform:'node',mainFields:['module','main'],format:'esm',outfile:'work/ani-read.mjs'});
const {parseAni}=await import('../work/ani-read.mjs');
const path=process.argv[2]||'dist/Windows';
const cmd=read(path+'/Install.cmd','utf8');
const catalog=cmd.match(/\/d "([^"]+)" \/f/)[1].split(',').map(s=>s.replace('%dst%\\',''));
const ms=['Arrow','Help','AppStarting','Wait','Crosshair','IBeam','NWPen','No','SizeNS','SizeWE','SizeNWSE','SizeNESW','SizeAll','UpArrow','Hand','Pin','Person'];
assert.deepEqual(order,ms);assert.deepEqual(catalog,ms.map((k,i)=>k+([2,3].includes(i)?'.ani':'.cur')));
assert(cmd.includes('HKCU\\Control Panel\\Cursors\\Schemes'));assert(!cmd.includes('HKLM'));
assert(cmd.includes('set "root=%LOCALAPPDATA%\\NaBaoPointers-v1"'));
const generated={files:0,animations:0,frames:0,representations:0,pixelsVerified:0};
for(const tone of ['Rose','Mint']){
 for(const file of catalog)assert(read(path+'/'+tone+'/'+file).length>100);
 const check=(file,data,n)=>{
   const key=file.split('.')[0];
   const variants=decode(data);
   const dims=file.endsWith('ani')?[32,40,48,56,64,80,96]:[32,40,48,56,64,72,80,96,112,128];
   assert.deepEqual(variants.map(i=>i.width),dims);
   const v=Buffer.from(data);
   for(let [idx,k]of variants.entries()){
    const size=k.width,mark=tone+' '+file+' '+size+'#'+n;assert(k.bpp===32&&k.height===size);
    const {x,y}=k.hotspot;
    assert.deepEqual([x,y],hot(key,size));
    let rgba=Buffer.from(k.data);
    if([32,40,48].includes(size)){
      let orig=PNG.sync.read(read('work/samples/'+tone+'/'+key+'-'+size+'-'+n+'.png'));
      assert(Buffer.from(orig.data).equals(rgba),mark+' mismatch after independent decode');
    }
    let px=(x1,y1)=>rgba[(y1*size+x1)*4+3];
    assert(px(x,y)>24||key.startsWith('Zoom'),mark+' transparent hotspot');
    assert([px(0,0),px(size-1,0),px(0,size-1),px(size-1,size-1)].every(v=>v<9),mark+' bounds');
    let offset=v.readUInt32LE(6+16*idx+12),stride=Math.ceil(size/32)*4,mask=offset+40+size*size*4;
    assert.equal(v.readUInt32LE(offset+8),size*2);
    for(let r=0;r<size;r++){
      for(let c=0;c<size;c++){
       const bt=(v[mask+(size-r-1)*stride+(c>>3)]>>(7-(c%8)))&1;
       assert.equal(bt,px(c,r)===0?1:0);
      }
    }
    generated.pixelsVerified+=size*size;generated.representations++;
   }
 };
 const files=readdirSync(path+'/'+tone).filter(k=>/\.(ani|cur)$/.test(k));
 assert.equal(files.length,19);
 for(const file of files){
  const data=read(path+'/'+tone+'/'+file);generated.files++;
  if(file.endsWith('.cur'))check(file,data,0);else {
   const a=parseAni(new Uint8Array(data));const m=a.metadata;
   assert.equal(m.nFrames,12);assert.equal(m.nSteps,12);assert.equal(m.iDispRate,5);assert.equal(m.bfAttributes,1);
   assert.equal(a.images.length,12);assert.equal(new Set(a.images.map(i=>createHash('sha256').update(i).digest('hex'))).size,12);
   for(let [i,d] of a.images.entries()){check(file,d,i);generated.frames++}
   generated.animations++;
  }
 }
}
console.log('Verified',generated);
