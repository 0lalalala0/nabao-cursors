import {hero} from './source.mjs';
import {svg,point,arrow,rotate,place,group,ink,grad,path,ellipse,circle,outlined,heart,ring,badge,noEntry,ikey,cross,pen,adjust,move,zoom,stick,paw} from './parts.mjs';
export const order=['Arrow','Help','AppStarting','Wait','Crosshair','IBeam','NWPen','No','SizeNS','SizeWE','SizeNWSE','SizeNESW','SizeAll','UpArrow','Hand','Pin','Person'];
export const names={Arrow:'正常选择',Help:'帮助选择',AppStarting:'后台运行',Wait:'忙碌',Crosshair:'精确选择',IBeam:'文本选择',NWPen:'手写',No:'不可用',SizeNS:'垂直调整',SizeWE:'水平调整',SizeNWSE:'沿对角线调整 1',SizeNESW:'沿对角线调整 2',SizeAll:'移动',UpArrow:'候选',Hand:'链接选择',Pin:'位置选择',Person:'人员选择',Grab:'抓取',Grabbing:'抓紧',ZoomIn:'放大',ZoomOut:'缩小',Copy:'复制',Alias:'替身',Menu:'快捷菜单',HorizontalText:'竖排选字',Cell:'单元格'};
export const themes={Rose:'樱花粉',Mint:'薄荷青'};
export const macMap={
 Arrow:['Arrow','ArrowS','ArrowCtx'],Help:[40],IBeam:['IBeam','IBeamS','IBeamXOR'],HorizontalText:[26],No:[3],Hand:[13],
 AppStarting:[4],Crosshair:[7,8],Cell:[20,41],Copy:['Copy',5],Alias:['Alias',2],Menu:[24],
 Grab:[12],Grabbing:[11],ZoomIn:[42],ZoomOut:[43],SizeAll:['Move'],
 SizeWE:[17,18,19,27,28,38],SizeNS:[21,22,23,31,32,36],SizeNWSE:[33,34,35],SizeNESW:[29,30,37]
};
export const macKey=k=>typeof k==='number'?'com.apple.cursor.'+k:'com.apple.coregraphics.'+k;
export const allNames=Object.keys(names);
export const frameCount=role=>['AppStarting','Wait'].includes(role)?12:1;
export const hot=(role,size)=>{
 let [x,y]=['IBeam','Crosshair','HorizontalText','Cell','Wait','SizeNS','SizeWE','SizeNWSE','SizeNESW','SizeAll'].includes(role)?[48,48]
    :['Grab','Grabbing'].includes(role)?[48,47]:role.startsWith('Zoom')?[37,37]:role==='NWPen'?[8,88]:role==='UpArrow'?[48,6]:[5,5];
 return [Math.round(x*size/96),Math.round(y*size/96)];
};
export const shrink={IBeam:.6,HorizontalText:.6,Crosshair:.6,Cell:.6,SizeNS:.62,SizeWE:.62,SizeNWSE:.62,SizeNESW:.62,SizeAll:.62,UpArrow:.62,NWPen:.62,ZoomIn:.64,ZoomOut:.64,Grab:.7,Grabbing:.7};
export function icon(role,theme='Rose',frame=0,display=40,kind='point'){
 const tint=theme==='Mint'?'sea':'rose';
 const accent=tint==='rose'?'sea':'rose';
 const pointArt=(kind==='arrow'?arrow:point);
 const edge=display<=32?1.58:display<=40?1.31:display<=48?1.14:display<=64?.99:.70;
 const small=pointArt(tint,.80,5,5);
 const char=(m='normal',x=12.9,y=15.5,w=80)=>hero(m,x,y,w,{edge});
 const state=(m,bd)=>char(m,12.5,13.8,74.5)+small+bd;
 let b;
 switch(role){
 case 'Arrow': b=char()+small;break;
 case 'Hand':b=char('happy',12.2,14.65,79.5)+small+heart(80,14,8.65,tint);break;
 case 'Help':b=char('help',14.3,4.3,77.1)+small;break;
 case 'No':b=state('cry',noEntry(76.2,75.2,13.6));break;
 case 'AppStarting':b=char('sleep',11,14.4,75)+small+ring(76,76,11.75,frame,accent);break;
 case 'Wait':b=char('sleep',6.7,10,81.7)+ring(21.7,20,12,frame,tint);break;
 case 'Copy':b=state('normal',badge(76,76,'plus',accent));break;
 case 'Alias':b=state('normal',badge(76,76,'alias',tint));break;
 case 'Menu':b=state('normal',badge(76,76,'menu',tint));break;
 case 'Person':b=state('happy',badge(76,76,'person',tint));break;
 case 'Pin':b=state('happy',badge(76,77,'pin',tint));break;
 case 'IBeam':case 'HorizontalText':b=ikey(tint,role==='HorizontalText');break;
 case 'Crosshair':case 'Cell':b=cross(tint,role==='Cell');break;
 case 'NWPen':b=pen(tint);break;
 case 'SizeAll':b=move(tint);break;
 case 'SizeNS':case 'SizeWE':case 'SizeNWSE':case 'SizeNESW':b=adjust(({SizeNS:90,SizeWE:0,SizeNWSE:45,SizeNESW:-45})[role],tint);break;
 case 'UpArrow':b=outlined('M48 6L70 33H54V78H42V33H26Z',grad(tint),ink,3.6,2)+heart(48,77.5,12,tint);break;
 case 'ZoomIn':case 'ZoomOut':b=zoom(role==='ZoomIn',tint);break;
 case 'Grab':case 'Grabbing':b=paw(role==='Grabbing',tint);break;
 default:throw Error('Unknown cursor '+role);
 }
 if(shrink[role]){
  const k=shrink[role],[hx,hy]=hot(role,96);
  b=group('translate('+hx+' '+hy+') scale('+k+') translate('+(-hx)+' '+(-hy)+')',b);
 }
 return svg(b)
}
