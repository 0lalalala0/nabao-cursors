import fs from 'node:fs';
import {hero}from'../source.mjs';import{svg,point}from'../parts.mjs';import{atScale}from'../draw.mjs';
const rect='M48 8H65C81 8 88 15 88 31V65C88 81 81 88 65 88H31C15 88 8 81 8 65V31C8 15 15 8 31 8Z';
let def='<linearGradient id="tile" x1="10%" x2="87%" y1="0" y2="95%"><stop stop-color="#FFF5F7"/><stop offset=".47" stop-color="#FFD6DB"/><stop offset="1" stop-color="#FF9AB3"/></linearGradient><filter id="sh" x="-22%" y="-22%" width="144%" height="144%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="1.5" stdDeviation="1.2" flood-color="#6b2244" flood-opacity=".24"/></filter>';
let tile='<g filter="url(#sh)"><path d="'+rect+'" fill="url(#tile)" stroke="#FFFFFF" stroke-width=".63"/></g>';
let picture=hero('normal',21.7,22.4,58.7,{edge:.3})+point('rose',.68,16.6,16.6);
const source=svg(tile+'<g filter="url(#sh)">'+picture+'</g>',96,96,{defs:def});
const root='work/NaBao.iconset/';fs.mkdirSync(root,{recursive:true});
for(let size of [16,32,128,256,512]) for(let sc of [1,2]){
 let px=size*sc;fs.writeFileSync(root+'icon_'+size+'x'+size+(sc===1?'':'@2x')+'.png',atScale(source,px,Math.max(1,Math.ceil(736/px))));
}
