"use strict";
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)),root=document.documentElement;
const $stage=$('#stage'),target=$('#target'),drag=$('#drag'),bar=$('#bar'),sheet=$('#guide');
const roles=[
 ['Arrow','正常选择','把鼠标移进来试试。','点击位置在左上角的箭尖。'],
 ['Hand','悬停链接','遇到可以点开的链接，','娜宝会捧着脸笑。'],
 ['Help','查看帮助','遇到问号，','娜宝也会歪头想一想。'],
 ['No','不可操作','看到红色的禁止符号，','就换个位置再试。'],
 ['AppStarting','后台运行','娜宝抱着小枕头打个盹。','圆环在转，程序还在忙。']
];
let pick=0,size=40,tone='Rose',count=0,frame=0,timer=null,fraction=.43,dragging=false;
let icons=assets.Rose;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function setCursor(element,role,f=0,defaultStyle='default'){
 const lo=icons[role][size][f],hi=icons[role][size*2][f]||icons[role][size*2][0];
 const xy=spots[size][role].join(' ');
 const base='url("'+lo+'") '+xy+', '+defaultStyle;
 const style='-webkit-image-set(url("'+lo+'") 1x, url("'+hi+'") 2x) '+xy+', '+defaultStyle;
 element.style.cursor=CSS.supports('cursor',style)?style:base;
}
for(const [i,r]of roles.entries()){
 const button=document.createElement('button');button.className='sample';button.dataset.role=r[0];
 button.innerHTML='<img alt="" width="64"><span>'+r[1]+'</span>';
 button.addEventListener('click',()=>{pick=i;refresh()});
 $('#poses').append(button);
}
function updateFrame(){
 const key=roles[pick][0],arr=icons[key];
 $('#large').src=arr.hero[frame];$('#mini').src=arr[size*2][frame]||arr[size][frame];
 setCursor($stage,key,frame);target.style.cursor='inherit';
}
function refresh(){
 clearInterval(timer);frame=0;
 icons=assets[tone];root.dataset.color=tone;
 for(const el of all('[data-tone]'))el.setAttribute('aria-pressed',el.dataset.tone===tone);
 for(const el of all('[data-size]'))el.setAttribute('aria-pressed',+el.dataset.size===size);
 all('.sample').forEach((el,i)=>{
  const k=roles[i][0];el.setAttribute('aria-pressed',i===pick);
  el.querySelector('img').src=icons[k].thumb;
  setCursor(el,k,0,'pointer');
 });
 const r=roles[pick];
 $('#label').textContent=r[1];$('#desc').innerHTML=r[2]+'<br>'+r[3];$('#pixel').textContent='原尺寸 '+size+' px';
 $('#mini').width=size;$('#mini').height=size;$('#large').alt='娜宝 · '+r[1];
 setCursor($('#selectText'),'IBeam',0,'text');setCursor(drag,'Grab',0,'grab');
 setCursor(bar,'SizeWE',0,'ew-resize');
 all('header button,footer button,dialog button').forEach(el=>setCursor(el,'Hand',0,'pointer'));
 updateFrame();
 if(r[0]==='AppStarting'&&!reduce.matches){
   timer=setInterval(()=>{if(document.hidden||sheet.open)return;frame=(frame+1)%12;updateFrame()},1000/12)
 }
}
for(const el of all('[data-tone]'))el.onclick=()=>{tone=el.dataset.tone;refresh()};
for(const el of all('[data-size]'))el.onclick=()=>{size=+el.dataset.size;refresh()};
$('#night').onclick=()=>{
 const night=root.dataset.night!=='true';root.dataset.night=night;
 $('#night').setAttribute('aria-pressed',night);
};
target.onclick=e=>{
 count++;$('#score').textContent='已点亮 '+count+' 次';
 if(reduce.matches)return;
 const host=$stage.getBoundingClientRect(),box=target.querySelector('svg').getBoundingClientRect();
 const x=box.left+box.width/2-host.left,y=box.top+box.height/2-host.top;
 for(let i=0;i<10;i++){
  const dot=document.createElement('span');const ang=(i+count%2*.5)*Math.PI/5;
  dot.className='spark';const r=37+(i%4)*9;
  dot.style.cssText='left:'+x+'px;top:'+y+'px;--x:'+Math.cos(ang)*r+'px;--y:'+Math.sin(ang)*r+'px';
  $stage.append(dot);setTimeout(()=>dot.remove(),690)
 }
};
function slide(f){fraction=Math.min(1,Math.max(f,0));bar.style.setProperty('--fraction',fraction);drag.setAttribute('aria-valuenow',Math.round(100*fraction))}
function slideTo(e){let b=bar.getBoundingClientRect();slide((e.clientX-b.left-16)/(b.width-32))}
drag.onpointerdown=e=>{if(e.button!==0)return;drag.setPointerCapture(e.pointerId);dragging=true;setCursor(drag,'Grabbing',0,'grabbing');setCursor(bar,'Grabbing',0,'grabbing')};
drag.onpointermove=e=>{if(dragging)slideTo(e)};
function release(){dragging=false;setCursor(drag,'Grab',0,'grab');setCursor(bar,'SizeWE',0,'ew-resize')}
drag.onpointerup=drag.onpointercancel=drag.onlostpointercapture=release;
bar.addEventListener('pointerdown',e=>{if(e.target===bar)slideTo(e)});
drag.onkeydown=e=>{const v={ArrowRight:fraction+.05,ArrowLeft:fraction-.05,ArrowUp:fraction+.05,ArrowDown:fraction-.05,Home:0,End:1}[e.key];if(v!=null){e.preventDefault();slide(v)}};
$('#how').onclick=()=>sheet.showModal();$('#close').onclick=()=>sheet.close();
if(reduce.addEventListener)reduce.addEventListener('change',refresh);
refresh();
