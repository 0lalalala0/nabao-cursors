import {Resvg} from '@resvg/resvg-js';
import {PNG} from 'pngjs';
export function render(body,px) {
 const out=new Resvg(body,{fitTo:{mode:'width',value:px},font:{loadSystemFonts:false}}).render();
 return out.asPng();
}
export const raw=p=>PNG.sync.read(p);
export const enc=o=>PNG.sync.write(o,{colorType:6,inputColorType:6,deflateLevel:9});
export const embedPng=(p,x,y,w,h=w)=>'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" xlink:href="data:image/png;base64,'+p.toString('base64')+'"/>';
// Coverage sampling for native icon sizes. All theme layers, including the
// original photo and arrow, share the same subpixel grid prior to export.
export function atScale(source, size, scale = Math.max(2,Math.min(16,Math.ceil(640/size)))) {
 const a=new Resvg(source,{fitTo:{mode:'width',value:size*scale},font:{loadSystemFonts:false}}).render();
 const buf=a.pixels;
 const h=Math.round(a.height/scale);
 if(a.width!==size*scale||h*scale!==a.height)throw Error('non-uniform render grid');
 const out=new PNG({width:size,height:h});
 const total=scale*scale;
 for(let y=0;y<h;y++)for(let x=0;x<size;x++) {
   let r=0,g=0,b=0,alpha=0;
   for(let j=0;j<scale;j++){
    let start=((y*scale+j)*a.width+x*scale)*4;
    for(let i=0;i<scale;i++){
     r+=buf[start++];g+=buf[start++];b+=buf[start++];alpha+=buf[start++];
    }
   }
   let k=(y*size+x)*4;
   if(alpha<total/2){out.data.writeUInt32LE(0,k);continue}
   out.data[k++]=Math.min(255,Math.round(r*255/alpha));
   out.data[k++]=Math.min(255,Math.round(g*255/alpha));
   out.data[k++]=Math.min(255,Math.round(b*255/alpha));
   out.data[k]=Math.round(alpha/total);
 }
 return enc(out);
}
