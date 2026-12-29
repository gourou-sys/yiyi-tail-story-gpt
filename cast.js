'use strict';
const $=s=>document.getElementById(s);
const mk=(tag,attrs={},parent)=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
  parent.append(el);return el;
};
function group(parent,content='',attrs={}){
  const g=mk('g',attrs,parent);g.innerHTML=content;return g;
}
const art=(d,fill,attrs='')=>'<path d="'+d+'" fill="'+fill+'" '+attrs+'/>';
const oval=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
const line=(d,c,w)=>art(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"');
const trs=(x,y,s=1,a=0)=>'translate('+x+' '+y+') rotate('+a+') scale('+s+')';
const wrap=(a,v)=>'<g transform="'+a+'">'+v+'</g>';
const range=(n,fun)=>Array.from({length:n},(_,i)=>fun(i)).join('');
const ink='#492822', milk='#fff6da';
const colors={
 pig:['#ffbcaa','#f18175','#da625a','#754132','#247769'],
 rabbit:['#fffbea','#efcfa8','#f69286','#d3936a','#cb5540'],
 tiger:['#ffc45e','#ed8832','#813d26','#753728','#387ea2']
};
const kinds=Object.keys(colors);
$('inks').innerHTML=kinds.map(k=>'<radialGradient id="'+k+'Skin" cx=".37" cy=".26" r=".82"><stop stop-color="'+colors[k][0]+'"/><stop offset="1" stop-color="'+colors[k][1]+'"/></radialGradient>').join('')+
 '<radialGradient id="rose"><stop stop-color="#f4594c" stop-opacity=".66"/><stop offset="1" stop-color="#fc6959" stop-opacity="0"/></radialGradient>'+
 '<pattern id="dots" width="26" height="24" patternUnits="userSpaceOnUse">'+oval(7,7,4,4,'#fff4c3')+oval(21,19,3,3,'#fff4c3')+'</pattern>';
function tail(k){
 if(k==='pig'){
   const d='M0 0 C-36-49 44-48 36-95 C30-139-52-112-34-74 C-13-28 55-154-10-191';
   return line(d,'#9f473b',36)+line(d,'#fb8e86',29)+wrap('translate(-4 -3)',line(d,'#ffc0a0',8));
 }
 if(k==='rabbit'){
   return line('M0 0L0 -32','#ce965e',30)+range(9,i=>oval(Math.sin(i*.698)*33,-66+Math.cos(i*.698)*33,29,29,'#cc996d'))+
   range(9,i=>oval(Math.sin(i*.698)*32,-68+Math.cos(i*.698)*32,27,27,'#fff9df'))+oval(-3,-70,46,48,'#fff9df')+line('M-32-76Q-23-102 2-92M12-57Q22-76 32-68','#f0d7b7',6);
 }
 const d='M0 0 C-115-90 92-106 15-203';
 return line(d,'#743820',55)+line(d,'#ffa537',48)+art(d,'none','stroke="#573226" stroke-width="50" stroke-dasharray="22 33"')+oval(15,-203,25,26,'#573226');
}
function ear(k){
 if(k==='rabbit')return oval(0,-53,33,89,'#d8a576')+oval(0,-56,31,87,'#fffaee')+oval(1,-59,17,65,'#f59d8a')+oval(-4,-65,6,49,'#fabcad');
 if(k==='tiger')return oval(0,0,44,43,'#763925')+oval(0,-1,35,34,'#ffa840')+oval(0,0,25,23,'#6e3929')+oval(0,9,20,16,'#ffc0a2');
 return art('M42 14Q-20-62-85-6Q-47 0-47 54Q-37 86 23 65Z','#bb5850')+art('M40 11Q-26-70-87-5Q-45-5-45 45Q-36 82 25 58Z','#f7897e')+art('M24 6Q-20-33-56-2Q-21 10-26 54L6 49Z','#d4575c')+art('M28-1Q-30-68-97 5Q-70 20-26-10Q-4-18 28 2Z','#ffb59e');
}
function eyes(side){
 return wrap('translate('+side*51+' 6)',
   '<g data-p="brow'+side+'">'+line('M-14-31Q-4-43 12-34','#793d27',5)+'</g>'+
   '<g class="eyeO">'+oval(0,1,17,21,milk)+'<g data-p="eye'+side+'">'+oval(0,0,14.5,18,ink)+oval(0,7,11,8,'#78402a')+oval(0,-1,11.8,14,'#2f201e')+oval(-4,-7,5,5,'white')+oval(6,6,2.6,2.6,'#ffe49e')+'</g></g>'+
   '<g class="eyeC">'+line('M-13 4Q0-13 13 4',ink,6)+'</g>');
}
function skull(k){
 const skin='url(#'+k+'Skin)',t=k==='tiger',p=k==='pig';
 const shape='M-111-8C-105-135 99-138 111-8C156 112-152 115-111-8Z';
 const tuft=p?art('M-32-85Q-22-102-37-115Q-7-113-7-98Q-2-118-16-125Q8-123 14-103Q19-112 25-110L21-89Z','#ffa48c'):'';
 const markings=t?range(3,i=>wrap('translate('+((i-1)*32+' -82) rotate('+(i-1)*10+')'),art('M-12 0Q0 '+(i===1?89:59)+' 12 0Z','#68321f')))+[-1,1].map(d=>wrap('scale('+d+' 1)',art('M-108-26L-80-16L-111-7ZM-113 0L-81 11L-114 18Z','#713621')+oval(-25,42,36,31,milk))).join(''):'';
 const snout=p?oval(0,30,38,28,'#b95952')+oval(0,27,37,27,'#fb847d')+oval(0,24,36,25,'#ffa494')+oval(-15,26,7,11,'#9b4240')+oval(15,26,7,11,'#9b4240')+line('M-25 12Q-8 1 12 7','#ffd8b2',4):
 art('M-15 20Q0 13 15 20Q15 28 0 34Q-15 28-15 20',t?'#512920':'#be6456')+line('M0 33V39',ink,3)+[-1,1].map(d=>wrap('scale('+d+' 1)',line('M57 37L107 29M58 45L103 49','#945039',2.4))).join('');
 return tuft+art(shape,skin,'stroke="'+colors[k][1]+'" stroke-width="4"')+markings+
 [-1,1].map(d=>oval(75*d,34,36,22,'url(#rose)')+eyes(d)+oval(74*d,30,2,2,'#e68059')+oval(64*d,36,2,2,'#e68059')).join('')+
 snout+'<use class="mouth" href="#mX" transform="translate(0 '+(p?62:44)+') scale(1.63)"/>';
}
function accessory(k){
 if(k==='flower')return wrap('scale(1.95)',flower());
 if(k==='hat')return art('M-54-21L-67-93Q-2-112 66-93L55-21Z','#453665','stroke="#342448" stroke-width="5"')+art('M-57-49Q0-37 57-49L55-20L-55-20Z','#e44f54')+oval(0,-12,95,18,'#302548')+oval(0,-18,94,13,'#54457c')+art('M-28-93L-17-76L4-77L-9-61L-2-41L-24-53L-41-44L-39-63L-52-76L-32-77Z','#ffda73');
 if(k==='crown')return art('M-61 0L-78-69L-31-45L0-94L32-45L78-69L61 0Z','#ffc535','stroke="#a65b1e" stroke-width="5"')+line('M-58-12H58','#fff5ae',8)+art('M0-62L15-42L0-26L-15-42Z','#e45342')+[-1,1].map(d=>oval(78*d,-69,9,9,'#ffa92a')).join('')+oval(0,-94,10,10,'#ffad33');
 if(k==='bow')return [-1,1].map(d=>wrap('scale('+d+' 1)',art('M0-5Q83-83 72-29Q91 44 0 13Z','#c5354c')+art('M0-9Q90-88 68-19Q68 28 0 9Z','#ee5460')+oval(51,-27,6,6,milk))).join('')+oval(0,-1,19,19,'#b82a43');
 if(k==='shades')return line('M-103-8H103',ink,11)+[-1,1].map(d=>wrap('translate('+d*50+' 0)',oval(0,0,43,38,'#993d28')+oval(0,-2,42,36,'#ffbd46')+oval(0,-2,35,30,'#183c48')+line('M-19-5L-4-20M-10 5L8-13','#68949d',5))).join('');
 return '';
}
function puppet(parent,k){
 const [light,base,shade,toe,scarf]=colors[k],p=k==='pig',t=k==='tiger',r=k==='rabbit';
 const skin='url(#'+k+'Skin)',part=(key,v)=>'<g data-p="'+key+'">'+v+'</g>';
 const pair=fn=>[-1,1].map(fn).join('');
 const leg=oval(0,16,23,36,base)+part('shin',oval(0,23,21,30,base)+oval(4,38,26,15,p?toe:light));
 const arm=oval(0,32,21,42,skin)+oval(0,66,19,17,p?toe:light);
 const body=oval(0,-101,74,88,skin)+oval(0,-81,49,53,p?'#ffcead':milk)+
 (t?pair(d=>wrap('scale('+d+' 1)',art('M-73-98L-47-90L-72-82ZM-70-77L-50-67L-65-62Z',toe))):'')+
 part('scarf',art('M-68-150Q75-190 103-139L69-135L90-104L44-126L-4-75Q-73-109-68-150',scarf)+art('M-67-149Q10-151 60-134L-4-76Q-72-107-67-149','url(#dots)')+line('M-68-144Q0-90 66-144',scarf,17));
 const g=group(parent,oval(0,0,112,17,'#67380e30')+
 part('root',part('tail','')+pair(d=>part('leg'+d,leg.replace('shin','shin'+d)))+
 body+pair(d=>part('arm'+d,arm))+
 part('head',pair(d=>part('ear'+d,ear(k)))+skull(k)+part('gear',''))));
 const parts=pieces(g);let oldTail,oldGear;
 return {g,parts,k,pose(o){
   const {x,y,s,time:q,run=0,bounce=0,nod=0,glance=0,gear='',tailId=k,joy=false,lip='X',shock=false}=o;
   const pace=walk(q,{period:.54,A:32,L:76}),u=Math.sin(q*3.55),jump=Math.max(0,bounce);
   tf(g,trs(x,y,s));
   tf(parts.root,trs(0,-jump+pace.drop*run,1,nod));
   tf(parts.head,trs(0,-208+3*u,1,glance*5+Math.sin(q*2)*1.8+(shock?-10:0)));
   if(tailId!==oldTail){parts.tail.innerHTML=tailId?tail(tailId):'';oldTail=tailId}
   if(gear!==oldGear){parts.gear.innerHTML=accessory(gear);oldGear=gear}
   tf(parts.gear,gear==='shades'?trs(0,8):(gear==='bow'||gear==='flower')?trs(58,-75,.88,18):trs(0,-78,.8,-6));
   tf(parts.tail,trs(59,-69,tailId==='rabbit'?.78:.68,56+Math.sin(q*(joy?14:6))*15));
   for(const d of [-1,1]){
     tf(parts['ear'+d],trs(d*(r?47:76),-68,1,d*(r?11:p?3:1)+d*(Math.sin(q*4)*6+(shock?-29:0)))+' scale('+(-d)+' 1)');
     tf(parts['eye'+d],trs(glance*3,shock?-2:0));
     tf(parts['brow'+d],trs(0,shock?-10:0,1,shock?d*16:0));
     tf(parts['leg'+d],trs(d*33,-73,1,run*(d===1?pace.near:pace.far)-d*jump*.3));
     tf(parts['shin'+d],trs(0,34,1,run*(d===1?pace.kNear:pace.kFar)));
     tf(parts['arm'+d],trs(61*d,-123,1,-d*(17+4*u+(joy?105+13*Math.sin(q*10):0)+(shock?43:0))+d*run*pace.near));
   }
   face(parts.head,{shut:blinking(q%4.1,[.67,3.05])||joy&&Math.sin(q*4)>.17,mouth:lip!=='X'?lip:shock?'E':joy?'D':'X'});
 }};
}
