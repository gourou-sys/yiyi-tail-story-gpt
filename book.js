'use strict';
const stage=$('stage'), set=$('set'), cast=$('cast'), near=$('near'), forest=$('forest'), cap=$('caption');
const all=['rabbit','pig','tiger'], rnd=(a)=>{const out=a.slice();for(let n=out.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[out[n],out[j]]=[out[j],out[n]]}return out};
const marks={rabbit:'hop',pig:'happy',tiger:'roar'};
let SW,SH,W,H,cx,portrait,base,off,now=0,begin=0,previous=performance.now(),pause=false;
let scene,step=0,casts=[],motions=[],watch,activeChoice,pass,mode='cover',goal,slots,highlight='',found='',pushed=-5,sneeze=-10,drag,order,bursting=[],pendingChoice,help=0;
let sound=true,ctx,voice,track,after,lines=[],flip,delay=null,spokenAt=-1,shutAt=0,expected,wardrobe={};
const age=()=>now-begin;
const safe=()=>!track&&!delay&&!lines.length&&!flip;
function schedule(seconds,fn){delay={time:now+seconds,fn}}
function unlock(){
  if(!sound)return;
  try{
    ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch{}
}
function fx(name){
 if(!sound||!ctx||ctx.state!=='running')return;
 const gliss=(t,a,b,d,v)=>{
   const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);
   o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d);
 };
 const t=ctx.currentTime;
 if(name==='jump')gliss(t,180,740,.28,.10);
 if(name==='pop')gliss(t,660,130,.15,.07);
 if(name==='boing'){gliss(t,120,540,.22,.11);gliss(t+.16,540,105,.32,.08)}
 if(name==='chirp'){gliss(t,1600,2910,.14,.035);gliss(t+.15,2320,1610,.19,.026)}
 if(name==='page'||name==='puff'){
   const buf=ctx.createBuffer(1,Math.ceil(.42*ctx.sampleRate),ctx.sampleRate),d=buf.getChannelData(0);
   for(let i=0;i<d.length;i++)d[i]=.13*(Math.random()-.5)*Math.sin(Math.PI*i/d.length)**2;
   const a=ctx.createBufferSource(),f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(2200,t);f.frequency.exponentialRampToValueAtTime(400,t+.42);
   a.buffer=buf;a.connect(f);f.connect(ctx.destination);a.start();
 }
}
function stopVoice(){
 if(voice){voice.onended=voice.onerror=null;voice.pause()}
 track=null;lines=[];after=null;cap.hidden=true;
}
function speak(ids,done){
 if(track)throw Error('Overlapping dialogue '+ids);
 lines=[].concat(ids);after=done;dequeue()
}
function dequeue(){
 if(!lines.length){
  const fn=after;after=null;spokenAt=now;shutAt=now+.7;
  if(fn)fn();
  return;
 }
 const data=lines.shift(),[id,who]=typeof data==='string'?[data,null]:data;
 const t=track={id,who,start:now,elapsed:0,progress:now,fallback:!sound};
 cap.hidden=false;cap.textContent=LINES[id];
 if(!sound)return;
 voice??=new Audio();
 voice.setAttribute('playsinline','');
 const fail=()=>{if(t===track){t.fallback=true;t.start=now-t.elapsed;voice.pause();$('sound').classList.add('problem')}};
 voice.onended=()=>{if(t===track)t.complete=true};voice.onerror=fail;
 voice.src='assets/voice/'+id+'.mp3';
 voice.play().catch(fail);
}
function soundFrame(){
 if(track){
   const t=track;
   if(t.fallback)t.elapsed=now-t.start;
   else if(voice.currentTime>t.elapsed){t.elapsed=voice.currentTime;t.progress=now}
   else if(now-t.progress>3.2){
     voice.pause();t.fallback=true;t.start=now-t.elapsed;$('sound').classList.add('problem')
   }
   if(t.complete||t.fallback&&t.elapsed>=TIME[t.id]){
     track=null;
     if(lines.length)schedule(.23,dequeue);else dequeue()
   }
 }else if(now>shutAt&&!lines.length)cap.hidden=true;
}
function button(el,name,hit,action){
 el.setAttribute('role','button');el.setAttribute('tabindex',0);el.setAttribute('aria-label',name);
 const [x,y,w,h]=hit;
 mk('rect',{x,y,width:w,height:h,rx:30,class:'hit',fill:'transparent'},el);
 el.onclick=e=>{if(!drag&&!flip)action(e)};
 el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action(e)}};
 return el;
}
function burst(x,y,big=false){
 const n=big?28:11;
 for(let i=0;i<n;i++){
  const a=i/n*6.283, sp=(big?480:130)*(1+Math.random());
  const g=group($('dust'),art('M0-18Q1-2 14 0Q2 2 0 18Q-2 2-14 0Q-1-2 0-18',['#fff5b5','#f95d44','#ffa821','#fffcdf'][i%4]));
  bursting.push({g,x,y,s:now,vx:sp*Math.cos(a),vy:sp*Math.sin(a)-(big?410:60),d:big?1.7:.84});
 }
}
function flower(r=1){
 return wrap('scale('+r+')',range(7,i=>wrap('rotate('+i*360/7+')',oval(0,-13,7,12,'#fff7dd')))+oval(0,0,9,9,'#f6aa32'))
}
function leaves(w=1){
 return wrap('scale('+w+')',range(11,i=>wrap(trs((i-5)*32,-25-(i%2)*15,1,(i-5)*11),art('M0 38 Q-89-31 0-87 Q83-37 0 38',['#31694b','#68a64b','#3e8150','#95bb4c'][i%4])+line('M0 22L0-62','#bed974',2)))+
 art('M-193 0 Q-183-81-119-57 Q-61-142-8-62 Q35-100 70-64 Q119-99 186 0Q0 37-193 0','#3a8056')+
 range(8,i=>wrap(trs((i-3.6)*46,-32+(i%2)*17,.55+i%3*.16,i*19),flower())))
}
function scenery(bg){
 forest.style.backgroundImage='url(assets/'+bg+'.webp)';
 forest.style.transform='scale(1.008)';
 forest.style.backgroundPosition=portrait?'49% center':'center 50%';
 const flits=range(23,i=>oval((i*367)%SW,(i*79)%SH,3+i%5,3+i%5,'#fff8c8'));
 const glow=group(set,flits,{opacity:'.66'});
 motions.push(()=>tf(glow,trs(12*Math.sin(now*.76),23*Math.cos(now*.91))));
 const petal=group(near,leaves(.97));tf(petal,trs(off-65,H+40,1.25));
 const petal2=group(near,leaves(.91));tf(petal2,trs(SW-off+24,H+43,1.3));
}
function butterfly(x,y,s){
 const g=group(set,'<g data-p="l"></g><g data-p="r"></g>'+oval(0,0,6,26,ink));const m=pieces(g);
 m.l.innerHTML=m.r.innerHTML=art('M3 4 Q57-94 53-30Q50 0 26 3Q48 26 23 34Q7 35 3 4','#e56730','stroke="#963c27" stroke-width="3"')+oval(34,-25,9,14,'#ffd261')+oval(20,19,6,7,milk);
 button(g,'Butterfly',[-65,-69,130,134],()=>{fx('chirp');burst(x,y);g.animate([{opacity:.25},{opacity:1}],550)});
 motions.push(()=>{const flap=.53+.45*Math.sin(now*15);tf(g,trs(x+36*Math.sin(now*1.6),y+23*Math.cos(now*2.43),s,12*Math.sin(now)));tf(m.l,'scale(-'+flap+' 1)');tf(m.r,'scale('+flap+' 1)')})
}
function title(){
 const g=group(near,'');
 const label=(word,color,x,width,ang)=>'<text x="'+x+'" y="0" transform="rotate('+ang+' '+x+' 0)" font-family="Georgia,serif" font-weight="900" font-size="155" textLength="'+width+'" lengthAdjust="spacingAndGlyphs" text-anchor="middle" stroke-linejoin="round" paint-order="stroke" fill="'+color+'" stroke="#fff5ce" stroke-width="22">'+word+'</text>';
 const titleArt=label('Whose','#155446',-202,494,-4)+label('Tail?','#be4627',276,353,4);
 g.innerHTML=wrap('translate(0 10)',titleArt.replaceAll('#fff5ce','#714125'))+titleArt+wrap('translate(-475 -92) rotate(-22)',flower(1.13))+wrap('translate(455 -82)',flower(.91));
 motions.push(()=>tf(g,trs(cx,H*(portrait?.24:.259)+3*Math.sin(now*2),Math.min(W/1120,1.09),-1)));
}
function add(k,x,y,s,opts={}){
 const a=puppet(cast,k);
 Object.assign(a,{x,y,s,opts,tapped:-2,index:casts.length});
 casts.push(a);return a
}
function tapActor(a,fn){
 const hit=a.k==='rabbit'?[-133,-417,277,425]:[-137,-336,277,347];
 button(a.g,a.k,hit,()=>{a.tapped=now;fx('jump');fn?.(a)});
}
function bounce(t,d=.64){return Math.sin(Math.PI*Math.max(0,Math.min(1,t/d)))}
function drawActor(a){
 const q=age(), extra=a.opts.pose?.(q,a)||{};
 const {x=a.x,y=a.y,s=a.s,...rest}=extra;
 const speaking=track&&track.who===a.k;
 const lip=speaking?mouthAt(track.id,track.elapsed):'X';
 a.pose({x,y,s,time:now+a.index*1.37,lip,...rest,bounce:(rest.bounce||0)+bounce(now-a.tapped)*36});
}
function arrange(){
 const tri=portrait;
 const xs=tri?[.25,.75,.5]:[.198,.5,.802];
 return xs.map((x,i)=>({x:off+W*x,y:H*(tri?(i===2?.88:.56):.789),s:tri?Math.min(W/835,H/1390):W/1460}))
}
function troupe(onTap,final=false){
 const s=portrait?Math.min(1.23,H/1190):Math.min(1.03,W/1350);
 for(const [i,k] of all.entries()){
   const side=i-1,scale=s*(side===0?1.13:.79);
   const a=add(k,cx+side*W*(portrait?.305:.251),H*(portrait?(side===0?.665:.595):.738),scale,{pose:q=>({
     nod:Math.sin(q*2+i)*3,glance:-side*.55,joy:q<1.05&&final,
     gear:final?wardrobe[k]:'',
     bounce:final?Math.max(0,Math.sin(q*4+i))*26:0
   })});
   tapActor(a,onTap)
 }
}
function turn(fn){
 const draw=pageTurn($('sheet'),now,.39,'in');
 fx('page');flip={when:now,draw,fn};
}
function updateTurn(){
 if(!flip)return;
 flip.draw(now);
 if(now-flip.when<.4)return;
 $('sheet').replaceChildren();
 if(flip.fn){const fn=flip.fn;flip={when:now,draw:pageTurn($('sheet'),now,.35,'out')};fn()}
 else flip=null;
}
function mount(){
 [set,cast,near,$('dust')].forEach(el=>el.replaceChildren());
 casts=[];motions=[];bursting=[];drag=null;
 scenery(['find','match','fix'].includes(scene)?'brook':'wood');
 $('home').hidden=scene==='cover';$('repeat').hidden=mode!=='wait';
 $('go').hidden=scene!=='cover'&&scene!=='end';
 $('go').setAttribute('aria-label',scene==='end'?'Play again':'Start the story');
 switch(scene){
  case 'cover':title();troupe(start);butterfly(off+W*.83,H*.34,.95);break;
  case 'opening':opening();break;
  case 'find':case 'match':case 'fix':challenge();break;
  case 'nose':nose();break;
  case 'chorus':chorus();break;
  case 'end':title();troupe(dress,true);butterfly(off+W*.8,H*.31,.81);break;
 }
}
function openPage(next){
 scene=next;begin=now;mode='story';activeChoice=found=highlight='';pushed=-5;sneeze=-10;
 goal=null;shutAt=0;pass=null;pendingChoice=null;help=0;expected=null;
 $('theater').dataset.scene=scene;
 if(next==='find'){goal=['pig','rabbit','tiger'][step];slots=rnd(all)}
 if(next==='fix'){goal='pig';slots=rnd(all)}
 if(next==='match'){goal=order[step];slots=rnd(all)}
 if(next==='end')wardrobe={pig:'crown',rabbit:'bow',tiger:'shades'};
 mount();
 switch(scene){
  case 'opening':speak([['start','pig'],['look','pig'],['wiggle','pig']],()=>{sneeze=now;fx('puff');schedule(.97,()=>speak([['where','pig']],()=>schedule(.45,()=>turn(()=>openPage('find')))))});break;
  case 'find':case 'match':case 'fix':ask();break;
  case 'nose':speak([['mine','pig']],()=>{sneeze=now;fx('boing');schedule(.9,()=>prompt([['tap','pig']],attach))});break;
  case 'chorus':speak([['speak','pig'],['pigTail','pig']],()=>prompt([['yours','pig']],encore));break;
  case 'end':fx('chirp');burst(cx,H*.58,true);speak([['thanks','pig']]);break;
 }
}
function start(){
 if((scene!=='cover'&&scene!=='end')||flip)return;
 stopVoice();step=0;order=rnd(all);unlock();
 $('go').hidden=true;openPage('opening')
}
function opening(){
 const s=portrait?Math.min(2,H/765):1.55;
 const y=H*.796;
 const a=add('pig',cx,y,s,{pose:q=>{
   const gust=now-sneeze,walkin=span(q,0,1.5),miss=sneeze>=0;
   return {x:cx-W*.64*(1-walkin)+Math.sin(q*6)*13,run:q<1.5?1:0,tailId:miss?'':'pig',
    nod:miss?Math.sin(q*4)*7:Math.sin(q*10)*4,joy:!miss&&q>1.43,shock:miss,glance:miss?Math.sin(gust*3):0}
 }});
 tapActor(a,replay);
 const flight=group(near,tail('pig'));
 const lost=group(near,'<text font-size="132" font-weight="900" fill="#a33f27" stroke="#fff7d9" stroke-width="12" paint-order="stroke">?</text>');
 motions.push(()=>{
   const t=now-sneeze,u=span(t,0,1.1);
   vis(flight,sneeze>0&&u<1);tf(flight,trs(cx+100*s+W*.6*u,y-75*s-Math.sin(u*3.14)*H*.34,.74*s,60+370*u));
   vis(lost,sneeze>0&&t>.62);tf(lost,trs(cx+127*s,y-263*s,1+Math.sin(now*4)*.07,14))
 });
 butterfly(off+W*.18,H*.4,.9)
}
function prompt(seq,fn){
 mode='asking';pass=fn;expected=seq;pendingChoice=null;
 speak(seq,()=>{
   mode='wait';watch=now;highlight=help>=2?goal||'pig':'';
   if(pendingChoice){const k=pendingChoice;pendingChoice=null;choose(k)}
 })
}
function choose(k){
 if(flip)return;
 if(mode==='asking'){pendingChoice??=k;return}
 if(mode!=='wait'||!pass)return;
 highlight='';watch=now;
 if(track||delay){pendingChoice??=k;return}
 mode='story';pass(k)
}
function replay(){
 if(mode!=='wait'||!expected||!safe())return;
 prompt(expected,pass)
}
function offerHelp(){
 if(mode!=='wait'||!safe())return;
 if(pendingChoice){const k=pendingChoice;pendingChoice=null;choose(k);return}
 if(now-watch<5.4)return;
 watch=now;
 if(help===0){help++;replay();return}
 if(help===1){help++;highlight=goal||'pig';return}
 if(help===2){help++;if(goal)speak([goal+'Tail']);}
}
function pick(k){
 if(mode!=='wait'&&mode!=='asking')return;
 activeChoice=k;pushed=now;fx('pop');choose(k)
}
function ask(){
 if(scene==='match')prompt([goal+'Ask'],decide);
 else if(scene==='fix')prompt([['long','pig'],['oops','pig'],['need','pig']],decide);
 else prompt([goal+'Find'],decide)
}
function decide(k){
 activeChoice=k;pushed=now;found=k;
 const i=slots.indexOf(k),p=arrange()[i],correct=k===goal;
 if(correct){
   fx('jump');burst(p.x,p.y-185*p.s);
   const seq=scene==='match'?[[step===2?'hello':'yes',k],k,k+'Tell']:scene==='fix'?[['happy','pig']]:k==='pig'?['show']:[[marks[k],k],k+'Tell'];
   schedule(.38,()=>speak(seq,()=>schedule(.52,advance)));
 }else{
   help++;
   const line=scene==='match'?[k,[marks[k],k]]:[k+'Tail'];
   schedule(.23,()=>speak(line,()=>{
     found='';activeChoice='';
     if(help>=2)highlight=goal;
     const again=scene==='match'?goal+'Ask':scene==='fix'?'need':goal+'Find';
     prompt([again],decide)
   }));
 }
}
function advance(){
 if(scene==='find'){
   if(step===0)return turn(()=>openPage('nose'));
   if(step===1){step++;return turn(()=>openPage('find'))}
   return turn(()=>openPage('fix'))
 }
 if(scene==='fix'){step=0;return turn(()=>openPage('match'))}
 if(scene==='match'){
   step++;return turn(()=>openPage(step<3?'match':'chorus'))
 }
}
function challenge(){
 const matching=scene==='match',fixing=scene==='fix';
 const places=arrange();
 if(matching){
   const badge=group(set,oval(0,0,136,136,'#ba7a46')+oval(0,-6,136,136,milk)+oval(0,-6,119,119,'#a9d6bb'));
   const icon=group(badge,tail(goal));
   motions.push(()=>{tf(badge,trs(cx,H*(portrait?.205:.286),portrait?Math.min(.94,H/1570):.83));tf(icon,trs(0,goal==='rabbit'?54:79,goal==='rabbit'?1.19:.88,9*Math.sin(now*4)))});
   button(badge,'Hear the question',[-140,-140,280,280],replay);
 }
 if(fixing){
   const s=portrait?Math.min(H/1310,1.35):1.04;
   const pig=add('pig',cx,H*(portrait?.47:.537),s,{pose:q=>({tailId:found===goal?'pig':'tiger',shock:found!==goal&&q>2,joy:found===goal||q<2,glance:.8,nod:Math.sin(now*3)*4+(q>2&&q<3?Math.sin(q*19)*9:0),bounce:45*bounce(q-.4)})});
   tapActor(pig,replay)
 }
 slots.forEach((k,i)=>{
   const pt=places[i],x=fixing?off+W*(.18+i*.32):pt.x;
   const y=fixing?H*(portrait?.82:.89):matching&&!portrait?H*.84:pt.y;
   const s=fixing?Math.min(W/1450,1):matching?Math.min(.855,pt.s*.91):pt.s;
   const patch=group(set,oval(0,0,180,32,'#73923559'));
   tf(patch,trs(x,y,s));
   const holder=group(cast,'',{'data-choice':k});
   const animal=matching||!fixing?puppet(holder,k):null;
   const bush=matching?null:group(holder,leaves(.91));
   const prop=matching?null:group(holder,tail(k));
   const rays=group(holder,range(9,j=>wrap('rotate('+j*40+')',line('M0-155V-181','#fffbd4',13))));
   const hitW=fixing?383:343;
   button(holder,k+(matching?'':' tail'),[-hitW/2,matching?-395:-320,hitW,420],()=>pick(k));
   const area=holder.querySelector('.hit');
   motions.push(q=>{
     const since=now-pushed,clicked=activeChoice===k&&since<.64,b=bounce(since);
     const chosen=found===k,helping=highlight===k&&mode==='wait';
     const enterT=span(q,.06*i,.46+.06*i);
     const lift=(clicked?b*29:0)+(helping?Math.max(0,Math.sin(now*5))*28:0);
     tf(holder,trs(x,y+45*(1-enterT)-lift,s));
     if(animal){
       const show=matching||chosen;
       animal.g.style.display=show?'':'none';
       if(show)animal.pose({x:0,y:matching?0:-26,s:matching?1:.84,time:now+i*.74,tailId:'',
        bounce:chosen?48*bounce(since,.88):0,joy:chosen&&since>.48,glance:0,
        lip:track?.who===k?mouthAt(track.id,track.elapsed):'X',nod:Math.sin(q*3+i)*2})
     }
     if(prop){
       const peek=chosen&&!fixing?span(since,0,.4):0;
       tf(prop,trs(123*peek,-66-26*peek,.99-peek*.31,Math.sin(q*4.7+i*3)*10+peek*33));
       tf(bush,trs(0,0,1,clicked?Math.sin(since*20)*4:0));
       if(fixing&&chosen&&k==='pig')prop.style.opacity=0;else prop.style.opacity=1;
     }
     vis(rays,helping);if(helping)tf(rays,trs(0,-141,.91+.08*Math.sin(now*5),now*10));
     area.setAttribute('aria-hidden','true')
   });
 });
 if(!portrait&&!fixing)butterfly(off+.087*W,.29*H,.93);
}
function nose(){
 const s=portrait?Math.min(1.8,H/850):1.45, y=H*.812;
 const a=add('pig',cx,y,s,{pose:()=>({shock:!found,tailId:found&&now-pushed>.57?'pig':'',joy:!!found,glance:found?.75:0,nod:found?Math.sin(now*12)*4:0})});
 tapActor(a,()=>pick('pig'));
 const curl=group(near,tail('pig'),{'data-choice':'curl'});
 let dropTime=-1;
 button(curl,'Curly tail',[-105,-226,210,283],()=>{if(now-dropTime>.4)pick('pig')});
 const rays=group(near,range(8,j=>wrap('rotate('+j*45+')',line('M0-97V-123',milk,10))));
 motions.push(q=>{
   const t=span(now-sneeze,0,.7),sneezy=sneeze>0?t:0,landing=found?span(now-pushed,0,.6):0;
   const x=cx+Math.sin(sneezy*Math.PI)*105+landing*65*s;
   const yy=y-(180+120*sneezy)*s-66*Math.sin(sneezy*Math.PI)+(228*landing)*s;
   const r=portrait?.94:.74;
   tf(curl,drag?trs(drag.x,drag.y+82,r):trs(x,yy,r,65*(1-sneezy)+Math.sin(q*4)*7+landing*58));
   curl.style.display=landing>.98?'none':'';
   vis(rays,highlight==='pig'&&!found);
   tf(rays,trs(x,yy-86,r,now*17));
 });
 curl.onpointerdown=e=>{
   if(mode!=='wait'||drag)return;
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(stage.getScreenCTM().inverse());
   drag={id:e.pointerId,x:pt.x,y:pt.y};curl.setPointerCapture(e.pointerId);
 };
 curl.onpointermove=e=>{
   if(e.pointerId!==drag?.id)return;
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(stage.getScreenCTM().inverse());
   drag.x=pt.x;drag.y=pt.y
 };
 curl.onpointerup=e=>{
   if(e.pointerId!==drag?.id)return;
   const inside=Math.abs(drag.x-cx)<s*201&&drag.y>y-510*s&&drag.y<y+55;
   drag=null;dropTime=now;if(inside)pick('pig')
 };
 curl.onpointercancel=curl.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
}
function attach(){
 found='pig';pushed=now;fx('boing');burst(cx,H*.4);
 schedule(.72,()=>speak([['happy','pig'],['thanks','pig']],()=>{step=1;turn(()=>openPage('find'))}))
}
function chorus(){
 const s=portrait?1.68:1.48;
 const a=add('pig',cx,H*.775,s,{pose:()=>({joy:!!found,glance:.18,nod:Math.sin(now*3)*3})});
 tapActor(a,()=>pick('pig'));
 const guide=group(near,
   oval(0,0,37,37,'#fff9ce75')+oval(0,0,21,21,'#fdaf40')+
   art('M12 48L-6 11Q-10-3 4-3Q12-3 19 11L28 27Q36 14 46 22Q52 16 63 24Q76 24 83 37L92 58Q103 98 69 108Q42 119 19 101L-13 77Q-26 58-8 57L18 66Z','#fff7db','stroke="#82432b" stroke-width="5" stroke-linejoin="round"'),{'pointer-events':'none'});
 motions.push(()=>{
  const u=Math.max(0,Math.sin(now*4));
  vis(guide,mode==='wait'&&age()>5.7);
  tf(guide,trs(cx+s*14+u*12,H*.775-s*92+u*26,1.15+u*.08))
 });
 const echo=group(near,range(3,j=>line('M'+(j*29)+' -42 Q'+(j*29+39)+' 0 '+(j*29)+' 42','#fff6cb',13)));
 motions.push(()=>{tf(echo,trs(cx+s*122,H*.775-s*163,.9+Math.sin(now*7)*.11));vis(echo,mode==='wait')})
}
function encore(){
 found='pig';burst(cx,H*.5,true);fx('boing');
 speak([['wiggle','pig']],()=>turn(()=>openPage('end')))
}
function dress(a){
 if(!safe())return;
 const options={pig:['crown','hat','shades'],tiger:['shades','crown','bow'],rabbit:['bow','flower','shades']}[a.k];
 const id=wardrobe[a.k]=options[(options.indexOf(wardrobe[a.k])+1)%options.length];
 burst(a.x,a.y-a.s*196);speak([[id,a.k]])
}
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight;
 portrait=w/h<.92;
 SH=H=Math.max(900,900*h/w);SW=Math.max(900,900*w/h);W=Math.min(SW,1600);
 cx=SW/2;off=cx-W/2;
 stage.setAttribute('viewBox','0 0 '+SW+' '+SH);
 if(scene){mount();for(const a of casts)drawActor(a);for(const m of motions)m(age())}
}
function frame(ms){
 const dt=Math.min(.12,(ms-previous)/1000);previous=ms;
 if(!pause){
   now+=dt;soundFrame();
   if(delay&&now>=delay.time){const fn=delay.fn;delay=null;fn()}
   updateTurn();offerHelp();$('repeat').hidden=mode!=='wait';
   const f=Math.floor(now*FPS);
   if(f!==frame.last||drag){
    frame.last=f;
    for(const a of casts)drawActor(a);
    for(const move of motions)move(age());
    bursting=bursting.filter(p=>{
      const t=now-p.s;if(t>=p.d){p.g.remove();return false}
      tf(p.g,trs(p.x+p.vx*t,p.y+p.vy*t+360*t*t,(1-t/p.d)*1.55,330*t));return true
    })
   }
 }
 requestAnimationFrame(frame)
}
$('home').onclick=()=>{
 stopVoice();flip=null;delay=null;$('sheet').replaceChildren();openPage('cover')
};
$('repeat').onclick=replay;
$('go').onclick=start;
$('sound').onclick=()=>{
 sound=!sound;$('sound').classList.remove('problem');
 $('sound').setAttribute('aria-pressed',String(!sound));$('sound').setAttribute('aria-label',sound?'Mute':'Unmute');
 if(!sound){
   voice?.pause();if(track){track.fallback=true;track.start=now-track.elapsed}
 }else{unlock();replay()}
};
document.addEventListener('visibilitychange',()=>{
 pause=document.hidden;
 if(pause){voice?.pause();drag=null}
 else if(track&&!track.fallback&&sound){
  const t=track;
  voice.play().catch(()=>{if(track===t){t.fallback=true;t.start=now-t.elapsed}})
 }
});
window.addEventListener('resize',resize);
document.oncontextmenu=e=>e.preventDefault();
const paper=$('fibers');paper.width=980;paper.height=670;
const grain=paper.getContext('2d'),pixels=grain.createImageData(paper.width,paper.height);
for(let i=0;i<pixels.data.length;i+=4){
 const r=225+jit(i,17)*52;
 pixels.data.set([r,r,r,255],i)
}
grain.putImageData(pixels,0,0);
resize();openPage('cover');requestAnimationFrame(frame);
