export const ink='#533E50';
export const color={rose:'#FF8EA2',sea:'#77D9D2',pinkInk:'#754759',blueInk:'#214955',peach:'#FFB2B6'};
export const path=(d,f='none',s='none',w=0,a='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" '+a+'/>';
export const ellipse=(x,y,rx,ry,f,s='none',w=0,a='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" '+a+'/>';
export const circle=(x,y,r,f,s='none',w=0,a='')=>ellipse(x,y,r,r,f,s,w,a);
export const group=(t,b,a='')=>'<g transform="'+t+'" '+a+'>'+b+'</g>';
export const rotate=(art,r,x=48,y=48)=>group('rotate('+r+' '+x+' '+y+')',art);
export const place=(art,x,y,k=1)=>group('translate('+x+' '+y+') scale('+k+')',art);
export const grad=k=>'url(#'+k+')';
const gradDef=(id,colors,coords='x1="20%" y1="0%" x2="75%" y2="96%"')=>'<linearGradient id="'+id+'" '+coords+'>'+colors.map(([p,c])=>'<stop offset="'+p+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
const defs=[
 gradDef('rose',[[0,'#FFDADD'],[.33,'#FFAFBD'],[.72,'#FC7997'],[1,'#E84A75']]),
 gradDef('sea',[[0,'#D0FFF7'],[.37,'#78E4DD'],[1,'#20919B']]),
 gradDef('pearl',[[0,'#FFFEFC'],[.58,'#FFF6F5'],[1,'#FFAFBA']]),
 gradDef('gold',[[0,'#FFF2B5'],[.6,'#FFCC61'],[1,'#FFA34C']]),
 gradDef('ink',[[0,'#416772'],[.6,'#23555F'],[1,'#163D4B']]),
 gradDef('berry',[[0,'#FFB8C2'],[.57,'#F86083'],[1,'#DE345A']]),
].join('');
export const svg=(body,w=96,h=96,options={})=>'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+(options.defs||'')+'</defs>'+body+'</svg>';
export function point(type='rose',size=1,x=5.3,y=5.3){
 const dark=['sea','ink'].includes(type)?'#173F4B':'#593747';
 const d='M0 0 L30.2 12.8 Q32.25 13.9 29.95 14.68 L19.7 17.6 Q17.8 18.1 17.15 20.09 L13.75 30.6 Q13.01 32.5 12.12 30.56Z';
 const s=path(d,'#fff','#fff',6.8)+path(d,grad(type),dark,3.5)+path('M5.65 5.45L20.5 11.85','none','#FFFFFF',1.9,'opacity=".88"');
 return place(s,x,y,size);
}
export function arrow(type='rose',size=1,x=5.3,y=5.3){
 const d='M0 0 L31 13 Q33 14.4 30.8 15.1 L20 17 L29 26 Q30.45 27.45 28.7 29.25 L26.6 31.3 Q25.1 32.6 23.8 31.3 L15.05 22 L12.7 31.9 Q11.8 33.7 10.8 31.7Z';
 return place(path(d,'white','white',6.9)+path(d,grad(type),type==='sea'?'#20444B':'#58374A',3.3)+path('M6 5.8L19 11.55','none','#FFF',1.8,'opacity=".89"'),x,y,size);
}
export function outlined(d,fill,stroke=ink,width=3.0,outer=1.65) {
 return path(d,fill,'#FFF',width+outer*2)+path(d,fill,stroke,width);
}
export function stick(d,c=grad('rose'),w=5.9,line=ink,th=2.8,b=1.8){
 return path(d,'none','#fff',w+2*(b+th))+path(d,'none',line,w+th*2)+path(d,'none',c,w);
}
export function heart(x,y,r=10,color='rose') {
 const d='M0 8.8C-5.3 4.6-10.2 1-10.2-3.7C-10.2-9.3-4.15-11.25 0-6.3C4.2-11.2 10.2-9.2 10.2-3.7C10.2 1 5.2 4.7 0 8.8Z';
 return place(outlined(d,grad(color),ink,2.35,1.42)+path('M-6.6-3.6Q-6.15-6.1-3.8-5.65','none','#FFF',1.5),x,y,r/10);
}
export function jewel(x,y,size=11,style='rose'){
 return circle(x,y,size,'#fff','#fff',6)+circle(x,y,size,grad(style),ink,2.8)+ellipse(x-size*.3,y-size*.45,size*.38,size*.21,'#fff','none',0,'opacity=".75"');
}
export function ring(x,y,r,t=0,c='rose'){
 let g=c==='rose'?'#FF728F':'#29BDB3';
 return rotate(circle(x,y,r,'none','#fff',13)+circle(x,y,r,'none',ink,9.5)+circle(x,y,r,'none','#fff2f5',5.5)+circle(x,y,r,'none',g,5.8,'stroke-dasharray="'+(r*3.2)+' '+(r*3.2)+'"')+circle(x+r,y,2.8,'#fff'),t*30,x,y);
}
export function noEntry(x,y,r=13){
 return circle(x,y,r,'#FFF','#FFF',6.8)+circle(x,y,r,'#FFF','#86384F',3.3)+circle(x,y,r-2.5,'none','#FF526F',4.2)+path('M'+(x-r*.62)+' '+(y-r*.62)+'l'+(r*1.24)+' '+(r*1.24),'none','#F6486D',5);
}
export function badge(x,y,kind,theme='rose'){
 const bg=circle(x,y,13.8,'#fff','#fff',6.2)+circle(x,y,13.8,grad(theme),ink,3);
 let shape='';
 if(kind==='plus')shape='M0 -6V6M-6 0H6';
 if(kind==='menu')shape='M-5 -5H5M-5 0H5M-5 5H5';
 if(kind==='alias')shape='M-6 6Q-7-3 5-3M1-7L6-3L1 2';
 if(kind==='person')return bg+circle(x,y-4,4.3,ink)+place(path('M-7.4 6.2Q-5.8 1 0 1Q5.8 1 7.4 6.2Q0 11-7.4 6.2Z',ink),x,y);
 if(kind==='pin')return place(outlined('M0 15C-4 10-12 1-12-5A12 12 0 0 1 12-5C12 1 4 10 0 15Z',grad(theme),ink,3.1,1.67)+circle(0,-5,4.6,'white',ink,1.6),x,y);
 return bg+place(path(shape,'none',ink,kind==='menu'?2.7:3.9),x,y);
}
export function adjust(angle=0,theme='rose'){
 const d='M7 48L26.5 31Q29 29.4 29 32V43.8H67V32Q67 29.4 69.5 31L89 48L69.5 65Q67 66.6 67 64V52.2H29V64Q29 66.6 26.5 65Z';
 return rotate(outlined(d,grad(theme),ink,3.6,2.4)+path('M15 47L24.8 38.3M72.5 37L82.3 46.4','none','white',2.25)+circle(48,48,5.4,'white',ink,2.5),angle);
}
export function move(theme='rose') {
 let d='M48 5L61 20H52V44H76V35L91 48L76 61V52H52V76H61L48 91L35 76H44V52H20V61L5 48L20 35V44H44V20H35Z';
 return outlined(d,grad(theme),ink,3.5,1.9)+circle(48,48,10.8,'white',ink,2.45)+heart(48,49,6.35,theme);
}
export function ikey(theme='rose',side=false) {
 const d='M31.5 13Q43 12.4 48 19Q53 12.4 64.5 13M48 19V77M31.5 83Q43 83.6 48 77Q53 83.6 64.5 83';
 let a=path(d,'none','white',9.9)+path(d,'none',ink,5.7)+path('M48 20V76','none',theme==='rose'?'#FFD1D7':'#CBFFF8',1.75)+heart(48,12.5,7.6,theme);
 return side?rotate(a,90):a;
}
export function cross(theme='rose',cell=false) {
 let d=cell?'M48 7V89M7 48H89':'M48 8V36M48 60V88M8 48H36M60 48H88';
 return path(d,'none','white',10.5)+path(d,'none',ink,6.3)+path(d,'none',theme==='rose'?'#FFACC3':'#6CE1DB',2.3)+(cell?'':circle(48,48,3.45,'#fff',ink,1.75)+circle(48,48,1.7,theme==='rose'?'#E93C68':'#117C85'));
}
export function pen(theme='rose') {
 return outlined('M8 88L12 66L65 13Q72 6 79 12L84 17Q89 23 81 31L29 84Z',grad(theme),ink,3.4,1.9)+
 path('M12 66L29 84L8 88Z','#FFF4E2',ink,3.4)+path('M8 88L10.1 77.1L18 85.75Z',ink)+path('M55.8 22.7L73 39.8M61 17.7L78.6 34.5','none',ink,3.3)+path('M21 63L53.3 30.7','none','white',3.6)+heart(73,21,7.4,'pearl');
}
export function paw(down=false,theme='rose'){
 const fur=grad('pearl'),lw=4.1,halo=lw+5.2;
 const E=([x,y,rx,ry,r=0],f,s,w)=>ellipse(x,y,rx,ry,f,s,w,'transform="rotate('+r+' '+x+' '+y+')"');
 if(!down){
  const toes=[[21,46,9.8,11.8,-32],[36,28,10.4,12.8,-11],[60,28,10.4,12.8,11],[75,46,9.8,11.8,32]];
  const palm='M48 41C66 41 80 55 80 69C80 81 67 88 48 88C29 88 16 81 16 69C16 55 30 41 48 41Z';
  const art=toes.map(t=>E(t,'#fff','#fff',halo)).join('')+path(palm,'#fff','#fff',halo)+
   toes.map(t=>E(t,fur,ink,lw)).join('')+path(palm,fur,ink,lw)+
   toes.map(([x,y,rx,ry,r])=>E([x,y+1.6,rx*.5,ry*.5,r],grad(theme),ink,1.7)).join('')+
   toes.map(([x,y,rx,ry,r])=>E([x-rx*.42,y-ry*.5,rx*.22,ry*.14,r-35],'#fff','none',0)).join('')+
   heart(48,66.5,15,theme)+path('M24 64Q25 56 31 52','none','#fff',2.6,'opacity=".9"');
  return rotate(art,-10,48,60);
 }
 const knuckles=[[27.5,43,9.4,9.4],[41.5,37,10,10],[55.5,37,10,10],[69,43,9.4,9.4]];
 const body='M19 57C19 45 31 41 48 41C65 41 77 45 77 57V67C77 80 65 87 48 87C31 87 19 80 19 67Z';
 const art=knuckles.map(t=>E(t,'#fff','#fff',halo)).join('')+path(body,'#fff','#fff',halo)+
  knuckles.map(t=>E(t,fur,ink,lw)).join('')+path(body,fur,'none',0)+
  path('M19 57C19 74 22 87 48 87C74 87 77 74 77 57','none',ink,lw)+
  path('M34.5 46Q35 50 34.4 53M48.5 42Q49 47 48.5 50M62.5 46Q62 50 62.6 53','none',ink,2.6)+
  knuckles.map(([x,y,rx])=>ellipse(x-rx*.35,y-rx*.45,rx*.26,rx*.15,'#fff','none',0,'opacity=".95"')).join('')+
  heart(48,67,11.5,theme)+path('M25 62Q25.5 56 29 53','none','#fff',2.4,'opacity=".9"');
 return rotate(art,-7,48,60);
}
export function zoom(plus=true,theme='rose') {
 return stick('M56 56L84 84',grad(theme),10,ink,3.66)+circle(37,37,27,'#fff6fb','#fff',12)+circle(37,37,27,'#FFFAFC',ink,7.8)+circle(37,37,27,'none',grad(theme),3.5)+
 path('M25.6 37H48.4'+(plus?'M37 25.6V48.4':''),'none',ink,5.4)+path('M19 30Q22 21 31 19','none',theme==='rose'?'#FF93A7':'#64D7CD',3.9);
}
