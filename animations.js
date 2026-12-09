'use strict';
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU=Math.PI*2; const rnd=seed=>()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
const random=rnd(112), stars=Array.from({length:1300},()=>[random(),random(),random(),random()]);
const disk=Array.from({length:4200},()=>{let r=.045+.94*Math.pow(random(),.9);return [r,(Math.floor(random()*4)*TAU/4+3.7*Math.log(r+.11)+(random()-.5)*(.45+r*.35)),random(),random()]});
function glow(ctx,x,y,r,color,alpha=1){ctx.save();ctx.globalAlpha=alpha;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()}
function sky(ctx,w,h){ctx.fillStyle='#080b18';ctx.fillRect(0,0,w,h);for(let [x,y,b,s] of stars){ctx.fillStyle=`rgba(${b>.82?'255,219,177':'183,210,255'},${.13+s*.7})`;ctx.beginPath();ctx.arc(x*w,y*h,.25+b*b*.85,0,TAU);ctx.fill()}}
let galaxyRenderer=null;
function gal(target,w,h,time,value){
if(!galaxyRenderer)galaxyRenderer=(()=>{
const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;const ctx=canvas.getContext('2d'),W=960,H=540,TAU=Math.PI*2;
let X=326,Y=275,R=274,narrow=false;const q=.56;
const G=4.30091e-6,rs=18,r0=8.2,nfw=u=>Math.log1p(u)-u/(1+u),haloNorm=155*155*r0/nfw(r0/rs);
function parts(r){return [G*5.5e10*r*r/Math.pow(r*r+3.3*3.3,1.5)+G*9e9*r/Math.pow(r+.65,2)+G*4e6/r,haloNorm*nfw(r/rs)/r]}
function circular(r,f){const [b,d]=parts(r);return Math.sqrt(b+f*d)}
let seed=112;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function glow(c,x,y,r,color,alpha=1){if(alpha<=0)return;c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
const bg=document.createElement('canvas');bg.width=W;bg.height=H;const b=bg.getContext('2d');b.fillStyle='#080b18';b.fillRect(0,0,W,H);
for(let i=0;i<1300;i++){const x=rnd()*W,y=rnd()*H,l=rnd(),s=rnd();dot(b,x,y,.25+l*l*.85,`rgba(${l>.82?'255,219,177':'183,210,255'},${.10+s*.42})`)}
const disk=Array.from({length:4200},(_,i)=>{const r=.045+.94*Math.pow(rnd(),.9),p=(Math.floor(rnd()*4)*TAU/4+3.7*Math.log(r+.11)+(rnd()-.5)*(.45+r*.35)+i*2.399963229728653)%TAU,b=rnd(),s=rnd();const [mass,halo]=parts(20*r);return {r,p,b,s,mass,halo}});
// A uniform acceleration of the animation clock applies to all orbits. Ratios of speeds remain physical.
const speedScale=1.15;const omega=(r,f)=>speedScale*(8.2/r)*(circular(r,f)/220);
const tracerColors=['#f6d79e','#a4e1ee','#e8b6fa'];
const traces=[{r:6,a:.65,col:tracerColors[0]},{r:13,a:2.10,col:tracerColors[1]},{r:19,a:4.00,col:tracerColors[2]}].map(p=>({...p,history:[],lastSample:-1}));
const point=(r,a)=>[X+R*r*Math.cos(a),Y+R*r*q*Math.sin(a)];
let t=0,f=.75,previousTime=0;
function tick(dt){t+=dt;for(const s of disk)s.p=(s.p+dt*speedScale*(8.2/(20*s.r))*Math.sqrt(s.mass+f*s.halo)/220)%TAU;for(const s of traces){s.a=(s.a+dt*omega(s.r,f))%TAU;if(t-s.lastSample>=.026){s.history.push({a:s.a,t});s.lastSample=t}while(s.history.length&&s.history[0].t<t-.72)s.history.shift()}}
function path(c,points,col,lw=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
function chart(){
const left=narrow?82:675,right=narrow?604:930,top=narrow?458:163,bottom=narrow?634:385,px=r=>left+(right-left)*r/20,py=v=>bottom-(bottom-top)*v/260;
const x=narrow?32:640,y=narrow?388:94,width=narrow?596:312,height=narrow?334:374;
ctx.fillStyle='rgba(8,13,28,.65)';ctx.beginPath();ctx.roundRect(x,y,width,height,8);ctx.fill();
ctx.fillStyle='#e9eaf4';ctx.font='28px system-ui';ctx.fillText('Rotation curve',x+14,y+31);
ctx.fillStyle='#bfcbe1';ctx.font='24px system-ui';ctx.fillText('Orbital speed',x+14,y+60);
path(ctx,[[left,top],[left,bottom],[right,bottom]],'rgba(163,180,218,.58)',1.6);
for(const v of [100,200])path(ctx,[[left,py(v)],[right,py(v)]],'rgba(142,165,215,.12)');
ctx.fillStyle='#bfcbe1';ctx.font='24px system-ui';ctx.textAlign='right';ctx.fillText('Radius',right,bottom+27);ctx.textAlign='left';
const samples=Array.from({length:120},(_,i)=>.15+19.85*i/119);
ctx.setLineDash([7,6]);path(ctx,samples.map(r=>[px(r),py(circular(r,0))]),'rgba(161,168,187,.78)',2.5);ctx.setLineDash([]);path(ctx,samples.map(r=>[px(r),py(circular(r,f))]),'#e9d8ac',3.5);
for(const s of traces)dot(ctx,px(s.r),py(circular(s.r,f)),5,s.col);
const lx=x+16,ly=narrow?692:431;
path(ctx,[[lx,ly],[lx+25,ly]],'#e9d8ac',3);ctx.fillStyle='#e5d4a8';ctx.font='22px system-ui';ctx.fillText('Selected',lx+33,ly+7);
const rx=narrow?x+300:lx,ry=narrow?ly:ly+25;ctx.setLineDash([6,4]);path(ctx,[[rx,ry],[rx+25,ry]],'rgba(161,168,187,.78)',2.5);ctx.setLineDash([]);ctx.fillStyle='#bfcbe1';ctx.fillText('No dark matter',rx+32,ry+7);
}
function layout(w,h){
const next=h>w;
if(next===narrow)return;
narrow=next;canvas.width=narrow?640:960;canvas.height=narrow?740:540;
X=narrow?320:326;Y=narrow?206:275;R=narrow?287:274;
}
function draw(){ctx.drawImage(bg,0,0,canvas.width,canvas.height);if(f>.001)glow(ctx,X,Y,R*1.15,'rgba(83,107,204,.26)',f);glow(ctx,X,Y,R*.29,'rgba(255,208,150,.72)');const pattern=t*.12;
// The density-wave pattern is not the stellar material; its speed does not depend on the halo slider.
for(let arm=0;arm<4;arm++){const pts=[];for(let j=0;j<=100;j++){let r=.09+.88*j/100,a=arm*TAU/4+3.7*Math.log(r+.11)+pattern;pts.push(point(r,a))}path(ctx,pts,'rgba(100,139,215,.075)',24);path(ctx,pts,'rgba(160,192,248,.085)',9)}
for(const s of disk){const [x,y]=point(s.r,s.p),phase=4*(s.p-3.7*Math.log(s.r+.11)-pattern),arm=Math.pow(.5+.5*Math.cos(phase),3),alpha=.10+.31*s.s+.28*arm;ctx.fillStyle=s.b>.93?`rgba(255,225,187,${Math.min(.94,alpha+.14)})`:`rgba(150,181,244,${Math.min(.85,alpha)})`;const size=.65+s.b*1.25;ctx.fillRect(x,y,size,size)}
glow(ctx,X,Y,12,'#fff0cb');
for(const s of traces){const r=s.r/20;ctx.beginPath();ctx.ellipse(X,Y,R*r,R*r*q,0,0,TAU);ctx.strokeStyle=s.col+'25';ctx.lineWidth=1;ctx.stroke();let lastPoint=null;for(const h of s.history){const p=point(r,h.a),alpha=Math.max(0,1-(t-h.t)/.72);if(lastPoint){ctx.globalAlpha=.1+.8*alpha;path(ctx,[lastPoint,p],s.col,1.2+2.4*alpha);ctx.globalAlpha=1}lastPoint=p}const [x,y]=point(r,s.a);glow(ctx,x,y,15,s.col,.55);dot(ctx,x,y,3.9,s.col);dot(ctx,x,y,1.7,'#fff9ed')}
ctx.fillStyle='#e8e9f5';ctx.font='29px system-ui';ctx.fillText('Stellar orbits',narrow?22:32,42);
chart()}
return (target,w,h,time,value)=>{layout(w,h);const nextF=Math.max(0,Math.min(1,value));if(nextF!==f){f=nextF;for(const s of traces){s.history=[];s.lastSample=-1}}const dt=Math.max(0,Math.min(.05,time-previousTime));previousTime=time;if(dt>0)tick(dt);draw();target.drawImage(canvas,0,0,w,h)};
})();
galaxyRenderer(target,w,h,time,value);
}
// A fixed Milky Way-like field with an oblique dusty bulge. Render once per size.
function galBackground(ctx,w,h){sky(ctx,w,h);let rng=rnd(317);ctx.save();ctx.translate(w*.51,h*.49);ctx.rotate(-.2);for(let i=0;i<90;i++){let x=(rng()-.5)*w*1.4,y=(rng()-.5)*h*.32;glow(ctx,x,y,12+rng()*h*.38,`rgba(${i%3?'178,126,99':'103,134,203'},.035)`)}glow(ctx,0,0,h*.39,'rgba(255,199,138,.29)');for(let i=0;i<3800;i++){let x=(rng()-.5)*w*1.5,y=(rng()-.5)*h*.55;if(rng()>Math.exp(-Math.abs(y)/(h*.085)))continue;let b=rng();ctx.fillStyle=`rgba(${b>.7?'255,217,165':'186,194,237'},${.13+rng()*.55})`;ctx.fillRect(x,y,.25+b*.9,.25+b*.9)}ctx.strokeStyle='rgba(21,15,27,.48)';ctx.lineWidth=h*.036;for(let j=0;j<4;j++){ctx.beginPath();for(let i=0;i<=100;i++){let x=(i/100-.5)*w*1.5,y=(j-1.5)*h*.045+Math.sin(i*.095+j*2)*h*.034; i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}ctx.restore()}
function anti(ctx,w,h,t,v,bg){ctx.drawImage(bg,0,0,w,h);let s=t%6.2,X=w*.56,Y=h*.49;for(let j=0;j<9;j++){let a=j*2.39996,rr=h*(.018+.008*j);glow(ctx,X+rr*Math.cos(a),Y+rr*.65*Math.sin(a),h*(.055+.009*j),'rgba(182,128,85,.085)')}let path=q=>[X-w*.40*(1-q)+w*.035*(1-q)*Math.sin(q*36),Y+h*.23*(1-q)*Math.sin(q*15)];let p=Math.min(1,s/3.65);if(s<3.65){ctx.strokeStyle='#ffb56e';ctx.lineWidth=1.5;ctx.beginPath();for(let q=Math.max(0,p-.30);q<=p+.001;q+=.005){let [x,y]=path(q);q===Math.max(0,p-.30)?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke();let [x,y]=path(p);glow(ctx,x,y,13,'#ff894f');glow(ctx,X,Y,11,'#6cc9ff');ctx.fillStyle='#ffd7a1';ctx.beginPath();ctx.arc(x,y,3.1,0,TAU);ctx.fill();ctx.fillStyle='#b4e4ff';ctx.beginPath();ctx.arc(X,Y,2.7,0,TAU);ctx.fill();}else{let q=s-3.65;glow(ctx,X,Y,18+q*25,'#fff2b4',Math.exp(-q*2.5));for(let sign of [-1,1]){let d=q*w*.31, ang=-.52;ctx.strokeStyle='#ffe798';ctx.lineWidth=2;ctx.shadowColor='#ffc25b';ctx.shadowBlur=5;ctx.beginPath();for(let j=0;j<70;j++){let l=Math.max(0,d-w*.18)+j/69*Math.min(d,w*.18), amp=2.8*Math.sin(l*.47-q*27);let x=X+sign*l*Math.cos(ang)-amp*Math.sin(ang),y=Y+sign*l*Math.sin(ang)+amp*Math.cos(ang);j?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();ctx.shadowBlur=0}}}
// Wave travels along z. Project planes transverse to z, with a ring of test particles at z=0.
function wave(c,w,h,t,v){
 sky(c,w,h);
 const amp=Math.max(0,Math.min(.32,v)),tau=TAU;
 // The wave propagates toward the viewer (decreasing depth). Its
 // plus-polarised strain acts in the two transverse directions.
 const phase=d=>tau*(d/2.75+t*.39);
 const strain=d=>amp*Math.cos(phase(d));
 const perspective=d=>1/(1+.24*d);
 const project=(x,d,z)=>{const f=perspective(d);return [w*.50+h*.82*x*f,h*.70-h*(.34*d+.75*z)*f,f]};
 const stroke=(pts,col,width=1)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
 const shape=(pts,fill,outline,width=.7)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke()}};
 const ellipse=(x,y,rx,ry,fill,outline,width=.7)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=fill;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke()}};
 const font=(txt,x,y,col='#cedaee',size=.044,align='center')=>{c.font=Math.max(8,h*size)+'px system-ui';c.fillStyle=col;c.textAlign=align;c.fillText(txt,x,y)};
 // A continuous shaded, perspective-projected embedding mesh.
 // The surface height is illustrative, not a literal extra spatial dimension.
 const mesh=(x,d)=>project(x*Math.sqrt(1+strain(d)),d,-.075+amp*.66*Math.sin(phase(d)));
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
 const near=-1.25,far=7.5,N=92,dx=(far-near)/N;
 for(let j=N-1;j>=0;j--){
   const d=near+j*dx,e=d+dx;
   const ridge=.5+.5*Math.sin(phase(d)),lum=Math.pow(ridge,2.1);
   const f=perspective(d),alpha=.68+.26*f/(1+f);
   const points=[mesh(-5,d),mesh(5,d),mesh(5,e),mesh(-5,e)];
   shape(points,'rgba('+Math.round(9+17*lum)+','+Math.round(19+42*lum)+','+Math.round(39+91*lum)+','+alpha+')');
 }
 for(let j=0;j<=N;j+=5){
   const d=near+j*dx;
   stroke([mesh(-5,d),mesh(5,d)],'rgba(111,167,233,'+(.11+.18*perspective(d))+')',.75);
 }
 for(let x=-5;x<=5.01;x+=.32){
   const pts=[];for(let j=0;j<=N;j++)pts.push(mesh(x,near+j*dx));
   stroke(pts,'rgba(104,158,224,.29)',.75);
 }
 c.restore();
 // Sun and Earth are integrated into the same perspective scene.
 const sx=w*.69,sy=h*.105,sr=h*.021; // Distant Sun near the visual horizon; schematic scale.
 glow(c,sx,sy,sr*3.9,'#f5b641',.82);
 glow(c,sx,sy,sr*2.1,'#ffe193',.93);
 const sun=c.createRadialGradient(sx-sr*.25,sy-sr*.28,sr*.09,sx,sy,sr);
 sun.addColorStop(0,'#fff8d4');sun.addColorStop(.65,'#ffdc74');sun.addColorStop(1,'#e59431');
 dot(c,sx,sy,sr,sun);
 const [ex,ey,ef]=project(.98,.38,.27),er=h*.079*ef;
 glow(c,ex,ey,er*1.4,'#5ca9ff',.68);
 c.save();c.beginPath();c.arc(ex,ey,er,0,tau);c.clip();
 const ocean=c.createRadialGradient(ex-er*.36,ey-er*.4,er*.05,ex,ey,er);
 ocean.addColorStop(0,'#679bd3');ocean.addColorStop(.53,'#2863a0');ocean.addColorStop(1,'#0b234e');
 dot(c,ex,ey,er,ocean);
 const continents=[
 [[-.78,-.40],[-.43,-.62],[-.14,-.47],[-.07,-.25],[-.32,-.14],[-.20,.02],[-.41,.16],[-.61,-.06]],
 [[-.22,.04],[.10,.13],[.23,.38],[.02,.73],[-.12,.83],[-.26,.48],[-.35,.24]],
 [[.14,-.49],[.42,-.63],[.76,-.45],[.82,-.18],[.57,-.05],[.44,.13],[.24,-.08],[.10,-.18]],
 [[.29,.02],[.60,.09],[.58,.34],[.41,.56],[.25,.31],[.19,.14]],
 [[.58,.48],[.83,.37],[.91,.55],[.79,.69],[.58,.65]]
 ];
 for(const q of continents)shape(q.map(([x,y])=>[ex+x*er,ey+y*er]),'#68927a');
 for(let k=0;k<8;k++){
   const a=k*2.399+t*.018,x=ex+er*.72*Math.cos(a),y=ey+er*.72*Math.sin(a);
   c.save();c.translate(x,y);c.rotate(a*.43);ellipse(0,0,er*(.12+.06*(k%3)),er*.038,'rgba(235,245,255,.48)');c.restore();
 }
 const shadow=c.createLinearGradient(ex-er,ey-er,ex+er,ey+er);
 shadow.addColorStop(0,'rgba(1,7,20,0)');shadow.addColorStop(.48,'rgba(1,7,20,.06)');shadow.addColorStop(1,'rgba(1,7,20,.78)');
 c.fillStyle=shadow;c.fillRect(ex-er,ey-er,2*er,2*er);c.restore();
 c.beginPath();c.arc(ex,ey,er,0,tau);c.strokeStyle='rgba(143,202,255,.70)';c.lineWidth=.85;c.stroke();
 // Equilateral reference triangle in a tilted plane, with transverse
 // proper-separation changes driven by the same wave phase.
 const cx=-.37,cd=.06,cz=.21,R=.64,tilt=.46;
 const nominal=[0,2*tau/6,4*tau/6].map(a=>[cx+R*Math.cos(a),cd+R*Math.sin(a)*Math.cos(tilt),cz+R*Math.sin(a)*Math.sin(tilt)]);
 const physical=nominal.map(([x,d,z])=>[cx+(x-cx)*Math.sqrt(1+strain(d)),d,cz+(z-cz)*Math.sqrt(1-strain(d))]);
 const pts=physical.map(p=>project(...p));
 // Gold bidirectional laser links and moving light pulses.
 for(let i=0;i<3;i++){
   const [x,y]=pts[i],[xx,yy]=pts[(i+1)%3];
   line(c,x,y,xx,yy,'rgba(255,185,65,.15)',5);
   line(c,x,y,xx,yy,'#d9a754',2.1);
   line(c,x,y,xx,yy,'#ffe7a2',.8);
   for(let k=0;k<2;k++){
     let q=(t*.54+i*.23+k*.48)%1;if(k===1)q=1-q;
     const px=x+(xx-x)*q,py=y+(yy-y)*q;
     glow(c,px,py,h*.024,'#ffc55b',.78);dot(c,px,py,Math.max(1,h*.007),'#fff5c5');
   }
 }
 // Shaded optical-bench spacecraft, ordered by perspective depth.
 function spacecraft(x,y,f,theta){
   const s=Math.max(5,h*.055*f);
   c.save();c.translate(x,y);c.rotate(theta*.19-.22);
   glow(c,0,0,s*2.1,'#eac583',.21);
   ellipse(0,s*.18,s,s*.65,'#6a7687','#b6c2d4',.8);
   ellipse(0,0,s,s*.65,'#b8c2ce','#e6edf4',.9);
   ellipse(0,-s*.035,s*.84,s*.52,'#273b59','#6985b0',.8);
   for(let k=-2;k<=2;k++){const a=k*s*.25;line(c,-s*.64,a*.58,s*.64,a*.58,'rgba(136,177,218,.5)',.45)}
   ellipse(0,-s*.06,s*.42,s*.30,'#b99a56','#f9d99b',.8);
   for(let k of [-1,1]){
     const ax=k*s*.38,ay=-s*.045;
     shape([[ax-s*.14,ay-s*.19],[ax+s*.14,ay-s*.19],[ax+s*.23,ay+s*.17],[ax-s*.23,ay+s*.17]],'#c7a35d','#ffe0a0');
     ellipse(ax,ay-s*.13,s*.13,s*.09,'#192b43','#f9dfaf',.65);
   }
   c.restore();
 }
 [...pts.keys()].sort((a,b)=>physical[b][1]-physical[a][1]).forEach(i=>{
   const [x,y,f]=pts[i];spacecraft(x,y,f,Math.atan2(pts[(i+1)%3][1]-y,pts[(i+1)%3][0]-x));
 });
 // Keep the artwork uncluttered; only a discreet scale cue.
 c.textAlign='left';
}
function hawking(ctx,w,h,t,v){sky(ctx,w,h);let x=w*.5,y=h*.5,r=h*(.085+.21*(v-8)/15),heat=1-(v-8)/15;glow(ctx,x,y,r*3.0,'rgba(255,140,65,.15)',.25+heat*.75);ctx.fillStyle='#03040a';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.strokeStyle='rgba(255,171,97,.63)';ctx.lineWidth=1;ctx.stroke();let rng=rnd(82);for(let i=0;i<Math.round(10+heat*75);i++){let a=rng()*TAU,d=r+((t*(.4+heat)*.3+rng())%1)*h*.47;let xx=x+d*Math.cos(a),yy=y+d*Math.sin(a);ctx.fillStyle=`rgba(255,${Math.round(145+heat*90)},100,${Math.max(0,1-(d-r)/(h*.47))})`;ctx.beginPath();ctx.arc(xx,yy,1.2,0,TAU);ctx.fill()}}

/* Research illustrations. Same DPR-aware canvas engine, palette and controls as the homepage. All are conceptual, not simulations. */
const sample=rnd(1711), cloud=Array.from({length:900},()=>[sample(),sample(),sample(),sample()]);
function line(c,x,y,X,Y,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function ring(c,x,y,r,color,width=1,ratio=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.ellipse(x,y,Math.max(.1,r),Math.max(.1,r*ratio),0,0,TAU);c.stroke()}
function orb(c,x,y,r,color,core){glow(c,x,y,r*4,color,.72);dot(c,x,y,r,core)}
function label(c,w,h,txt,sub){c.font=Math.max(10,w*.029)+'px system-ui';c.fillStyle='#e8e9f5';c.fillText(txt,w*.035,h*.08);if(sub){c.font=Math.max(9,w*.023)+'px system-ui';c.fillStyle='#aebcdb';c.fillText(sub,w*.035,h*.135)}}
function photon(c,x,y,X,Y,col,phase){let dx=X-x,dy=Y-y,len=Math.hypot(dx,dy)||1;c.strokeStyle=col;c.lineWidth=1.35;c.beginPath();for(let i=0;i<=42;i++){let q=i/42,a=2*Math.sin(q*35+phase);let xx=x+dx*q-dy/len*a,yy=y+dy*q+dx/len*a;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke()}
function excited(c,w,h,t){
const bgKey=w+'x'+h;if(!excited.cache||excited.cache.key!==bgKey){const cv=document.createElement('canvas');cv.width=Math.ceil(w*2);cv.height=Math.ceil(h*2);const g=cv.getContext('2d');g.scale(2,2);sky(g,w,h);const rng=rnd(827);g.save();g.beginPath();g.rect(w*.47,0,w*.53,h);g.clip();for(let i=0;i<90;i++){let X=w*(.50+.5*rng()),Y=h*(.49+.27*Math.sin(X/w*7)+(rng()-.5)*.25),R=h*(.035+.18*rng());glow(g,X,Y,R,'rgba(180,113,65,.13)');glow(g,X,Y,R*.67,'rgba(220,158,92,.07)')}for(let i=0;i<38;i++){let X=w*(.50+.48*rng()),Y=h*(.50+(rng()-.5)*.5),R=h*(.025+.07*rng());glow(g,X,Y,R,'rgba(97,149,171,.12)')}g.restore();excited.cache={key:bgKey,cv};}
c.drawImage(excited.cache.cv,0,0,w,h);
const p=t%13,X=w*.30,top=h*.31,bot=h*.71,dx=w*.405,dy=h*.665,entryX=w*.50,coll=2.2,decay=4.0;
const text=(txt,x,y,color='#e4e8f5',size=.024)=>{c.font=Math.max(9,w*size)+'px system-ui';c.fillStyle=color;c.fillText(txt,x,y)};
const unit=z=>Math.max(0,Math.min(1,z)),mix=(a,b,q)=>a+(b-a)*q,purple='#ba94f8',purpleCore='#e5d0ff';
text('Annihilation',w*.035,h*.10,'#bfd5ff');text('χ + χ̄ → e⁺ + e⁻',w*.035,h*.165,'#a4b6d8',.022);
text('Inelastic excitation',w*.035,h*.47,'#dfc7ff');text('χχ → χχ* → χχe⁺e⁻',w*.035,h*.535,'#c2aedc',.022);
text('Interstellar gas',w*.60,h*.10,'#f4cf9a');line(c,w*.47,h*.055,w*.47,h*.92,'rgba(170,182,224,.25)');
function track(x,y,xx,yy,start,duration,col,core,r=3,hold=0){
 if(p<start||p>start+duration+hold)return;
 let u=unit((p-start)/duration),a=mix(x,xx,u),b=mix(y,yy,u),tail=Math.max(0,u-.28);
 line(c,mix(x,xx,tail),mix(y,yy,tail),a,b,col,1.35);orb(c,a,b,r,col,core);
}
if(p<coll){let q=unit(p/coll);for(let [i,Y] of [top,bot].entries()){let col=i?purple:'#8caeff';for(let k of [-1,1]){let xx=X-w*.17*(1-q),yy=Y+k*h*.115*(1-q);line(c,xx-w*.055,yy+k*h*.035,xx,yy,col,1.3);orb(c,xx,yy,3,col,i?purpleCore:'#e0e9ff')}}}
if(p>=coll&&p<coll+.6){glow(c,X,top,h*.085,'#c4dbff',Math.exp(-(p-coll)*5));glow(c,X,bot,h*.08,purple,Math.exp(-(p-coll)*5));}
if(p>=coll&&p<decay){let f=unit((p-coll)/(decay-coll)),a=mix(X,dx,f),b=mix(bot,dy,f);line(c,X,bot,a,b,'rgba(186,148,248,.55)',1.4);orb(c,a,b,3.8,purple,purpleCore);ring(c,a,b,7+Math.sin(t*7)*2,'rgba(208,169,255,.65)');}
track(X,bot,w*.445,h*.94,coll,2.25,purple,purpleCore,3,0);
if(p>=decay&&p<decay+.7)glow(c,dx,dy,h*.075,'#dbc6ff',Math.exp(-(p-decay)*4));
track(dx,dy,w*.54,h*.83,decay,2.45,purple,purpleCore,3,0);
const arrived=6.2,travel=3.35,end=arrived+travel,y0=h*.50;
function path(z,k){return [entryX+w*.35*z,y0+h*(.035*k+.075*Math.sin(z*19+k*1.4)*z+.08*k*z)]}
function incomingPair(sx,sy,start){
 if(p<start||p>=arrived)return;
 for(let k of [-1,1]){
  let u=unit((p-start)/(arrived-start)),[ax,ay]=path(0,k),xx=mix(sx,ax,u),yy=mix(sy,ay,u);
  let color=k===1?'#ffb169':'#76c8ff',core=k===1?'#ffe5b5':'#d8f4ff';
  line(c,sx,sy,xx,yy,color,1.2);orb(c,xx,yy,2.6,color,core);
 }
}
incomingPair(X,top,coll);
incomingPair(dx,dy,decay);
if(p>=arrived&&p<end){
 let a=unit((p-arrived)/travel);
 for(let k of [-1,1]){
  const color=k===1?'#ffb169':'#76c8ff',core=k===1?'#ffe5b5':'#d8f4ff';
  c.strokeStyle=color;c.lineWidth=1.5;c.beginPath();for(let j=0;j<=90;j++){let z=a*j/90,[xx,yy]=path(z,k);j?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke();
  let [xx,yy]=path(a,k);orb(c,xx,yy,2.6,color,core);
  for(let j=1;j<=4;j++){let z=j*.18;if(a>z){let [u,v]=path(z,k);glow(c,u,v,h*.045,'rgba(255,192,103,.25)',.65+.2*Math.sin(t*5+j))}}
 }
 let [u,v]=path(1,1);glow(c,u,v,h*.055,'rgba(180,113,65,.25)');orb(c,u,v,1.9,'#76c8ff','#d8f4ff');
}
if(p>=end&&p<end+2.6){
 let [u,v]=path(1,1),f=unit((p-end)/2.6);glow(c,u,v,h*.095,'#ffe4a0',Math.exp(-f*3));
 for(let k of [-1,1])photon(c,u,v,u+k*w*.105*f,v+k*h*.18*f,'#ffe49a',t*7);
 text('511 keV γ',w*.73,h*.86,'#ffe1a7',.021);
}
text(p<decay?'Two production channels':p<decay+2?'Three-body de-excitation':p<end?'Propagation and ionisation':'Positron annihilation',w*.51,h*.975,'#f1d6b0',.022);
}
function solar(c,w,h,t){sky(c,w,h);let x=w*.25,y=h*.53,r=h*.12,E=w*.87,ey=h*.62,X=w*.52,Y=h*.40;glow(c,x,y,h*.60,'rgba(255,153,68,.10)');glow(c,x,y,r*2.4,'rgba(255,174,65,.5)');let g=c.createRadialGradient(x-r*.27,y-r*.3,r*.07,x,y,r);g.addColorStop(0,'#fff0b1');g.addColorStop(.65,'#ffbf5d');g.addColorStop(1,'#ba4a24');dot(c,x,y,r,g);for(let [a,b,d] of cloud.slice(0,90)){let ang=a*TAU,rr=r+((b+t*.09)%1)*h*.55;let xx=x+rr*Math.cos(ang),yy=y+rr*Math.sin(ang);line(c,xx,yy,xx+Math.cos(ang)*4,yy+Math.sin(ang)*4,'rgba(255,202,110,.28)')}orb(c,E,ey,h*.025,'#457db9','#92c4e5');let p=t%8;let q=Math.min(1,p/3.6);let ex=w*.73-(w*.73-X)*q, eY=h*.13+(Y-h*.13)*q;if(p<3.6){let sx=x+r*.9,sy=y-r*.35,px=sx+(X-sx)*q,py=sy+(Y-sy)*q,back=Math.max(0,q-.25);line(c,w*.73,h*.13,ex,eY,'rgba(154,181,252,.62)',1.4);orb(c,ex,eY,2.5,'#80aeff','#cfddff');photon(c,sx+(X-sx)*back,sy+(Y-sy)*back,px,py,'rgba(255,205,110,.9)',t*5);glow(c,px,py,7,'#ffca6e',.65);}if(p>=3.6){let z=Math.min(1,(p-3.6)/2.6);glow(c,X,Y,15,'#ffdc9b',Math.exp(-(p-3.6)));photon(c,X,Y,X+(E-X)*z,Y+(ey-Y)*z,'#ffe59b',t*10);line(c,X,Y,X-w*.09*z,Y+h*.17*z,'rgba(140,185,250,.55)');if(p>6.2){let a=Math.min(1,(p-6.2)/1.8);for(let j=0;j<6;j++)ring(c,x,y,r*(1.3+j*.48),`rgba(255,189,90,${a*.12*(1-j/8)})`,1)}}label(c,w,h,p<3.6?'Galactic e⁺ / e⁻ meet sunlight':p<6.2?'Inverse Compton scattering':'An extended solar γ-ray halo',p<3.6?'Injected by dark matter decay':p<6.2?'Energy transferred to a solar photon':'Seen by an observer near Earth');c.font=Math.max(9,w*.023)+'px system-ui';c.fillStyle='#c1d2eb';c.fillText('Earth',E-w*.033,ey+h*.08)}
function collapse(c,w,h,t){
let x=w*.50,y=h*.55,R=h*.32,p=t%12,entry=4.0,crunch=Math.max(0,Math.min(1,(p-entry)/4.4)),horizon=R*(.28+Math.min(p,entry)*.18),scale=1-.78*crunch;
c.fillStyle='#0b1020';c.fillRect(0,0,w,h);
let base=c.createLinearGradient(0,0,w,h);base.addColorStop(0,'#121c37');base.addColorStop(.5,'#273a63');base.addColorStop(1,'#11182d');c.fillStyle=base;c.fillRect(0,0,w,h);
for(let j=0;j<7;j++){let xx=w*(.08+.15*j),yy=h*(.51+.22*Math.sin(j*2.1+t*.14));glow(c,xx,yy,h*.38,'rgba(111,135,201,.10)',.8)}
let r=R*scale,grad=c.createRadialGradient(x,y,0,x,y,R*1.75);grad.addColorStop(0,crunch>.94?'#ffdd9c':'#e2a975');grad.addColorStop(Math.max(.008,r/(R*1.75)*.26),'#be805f');grad.addColorStop(Math.max(.05,r/(R*1.75)*.64),'#856b81');grad.addColorStop(Math.max(.15,r/(R*1.75)),'#485986');grad.addColorStop(1,'rgba(50,64,110,0)');c.fillStyle=grad;c.fillRect(x-R*1.75,y-R*1.75,R*3.5,R*3.5);
for(let j=0;j<6;j++){let rr=r*(.28+.19*j);c.strokeStyle='rgba(241,200,161,'+(.32-j*.037)+')';c.lineWidth=.8;c.beginPath();for(let i=0;i<=100;i++){let a=i/100*TAU,rrr=rr*(1+.028*Math.cos(3*a+t*.38)*(1-crunch)),xx=x+rrr*Math.cos(a),yy=y+rrr*Math.sin(a);i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke()}
c.setLineDash([5,4]);ring(c,x,y,horizon,'rgba(177,213,255,.72)',1.25);c.setLineDash([]);c.font=Math.max(9,w*.023)+'px system-ui';c.fillStyle='#b9d8ff';c.fillText('Cosmological horizon',w*.06,h*.87);
if(crunch>.92){let b=R*.13*Math.min(1,(crunch-.92)/.08);glow(c,x,y,b*3,'rgba(255,193,115,.24)');dot(c,x,y,Math.max(.1,b),'#02040b');ring(c,x,y,Math.max(.1,b),'rgba(247,201,135,.76)',1)}
label(c,w,h,p<entry?'A continuous radiation overdensity':p<8.4?'Collapse after horizon entry':'Primordial black hole',p<entry?'The horizon grows relative to the perturbation':p<8.4?'Gravity overcomes radiation pressure':'A black hole formed before the first stars')
}
let growthRenderer=null;
function growth(c,w,h,t){
if(!growthRenderer)growthRenderer=(()=>{

const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;const c=canvas.getContext('2d'),W=960,H=540,TAU=2*Math.PI,X=480,Y=292;
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)},mix=(a,b,q)=>a+(b-a)*q;
let seed=3719;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function dot(ctx,x,y,r,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,Math.max(.15,r),0,TAU);ctx.fill()}
function glow(ctx,x,y,r,col,alpha=1){if(alpha<=0)return;ctx.save();ctx.globalAlpha=alpha;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()}
function ell(ctx,x,y,rx,ry,angle,col,lw=1,start=0,end=TAU){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,start,end);ctx.stroke()}
const bg=document.createElement('canvas');bg.width=W;bg.height=H;const b=bg.getContext('2d');b.fillStyle='#080b17';b.fillRect(0,0,W,H);for(let i=0;i<14;i++){let x=rnd()*W,y=rnd()*H;glow(b,x,y,90+rnd()*190,i%3===0?'rgba(97,62,111,.12)':'rgba(43,77,143,.12)',.7)}for(let i=0;i<950;i++){let x=rnd()*W,y=rnd()*H,z=rnd(),a=(.08+.38*rnd())*(.35+.65*smooth(90,310,Math.hypot(x-X,(y-Y)*1.3)));dot(b,x,y,.22+.7*z*z,`rgba(${z>.9?'255,219,178':'173,202,248'},${a})`)}
// Unequal, gently curved streams; most bending occurs only near the compact disc.
const streams=[{angle:-2.95,R:405,bend:.50,phase:.8},{angle:-.58,R:382,bend:.38,phase:2.7},{angle:1.42,R:350,bend:.76,phase:4.1},{angle:2.15,R:275,bend:.22,phase:1.4}];
function project(r,a,z=0){let u=r*Math.cos(a),v=r*.70*Math.sin(a)+z,tilt=-.13;return [X+u*Math.cos(tilt)-v*Math.sin(tilt),Y+u*Math.sin(tilt)+v*Math.cos(tilt)]}
function angle(s,u,t){return s.angle+s.bend*u+1.35*Math.pow(u,6)+.13*Math.sin(u*5.1+s.phase)*(1-u)+.025*Math.sin(t*.33+s.phase)}
function massGrowth(t){return smooth(2.4,20.2,t)}
function discRadius(r,g){return r+g*(23-.11*(r-22))}
function flow(s,u,t,offset=0){let r=28+s.R*Math.pow(1-u,1.1)+22*massGrowth(t)*Math.pow(u,3),a=angle(s,u,t)+offset*(.26+.74*(1-u));return project(r,a,Math.sin(u*8+s.phase)*23*(1-u)+offset*42*(1-u))}
const gas=Array.from({length:1150},()=>({s:Math.floor(rnd()*streams.length),u:rnd(),o:(rnd()-.5)*1.25,size:.35+1.65*rnd()**2,speed:.05+.065*rnd(),light:rnd()}));
// A schematic host potential gives differential circulation, not Keplerian orbits
// about the seed at all galactic radii. Every newly formed star has nonzero motion.
function omega(r){return .095+.25*Math.pow(100/Math.max(100,r),1.25)}
const pockets=[{s:0,u:.30},{s:0,u:.53},{s:1,u:.25},{s:1,u:.49},{s:2,u:.22},{s:2,u:.47},{s:3,u:.30}].map((p,i)=>{let s=streams[p.s],r=28+s.R*Math.pow(1-p.u,1.1),a=angle(s,p.u,0);return {r,a,birth:6.6+i*.48,z:(rnd()-.5)*32}});
const newborn=Array.from({length:310},()=>{let p=pockets[Math.floor(rnd()*pockets.length)],r=Math.max(111,p.r+(rnd()-.5)*100),a=p.a+(rnd()-.5)*.43,birth=p.birth+rnd()*4.5;return {r,a,birth,z:p.z+(rnd()-.5)*35,sz:.55+1.6*rnd()**2,warm:rnd()>.8,phase:rnd()*TAU,omega:omega(r)*(.85+.3*rnd())}});
function orbit(r,a,z,rate,t,phase){let dt=Math.max(0,t-5.4),rr=r*(1+.045*Math.sin(phase+.7*rate*dt));return project(rr,a+rate*dt,z+6*Math.sin(phase+rate*dt))}
const diskDust=Array.from({length:420},()=>({r:22+76*rnd()**1.8,a:rnd()*TAU,sz:.4+.95*rnd(),z:(rnd()-.5)*4}));
function draw(t){let inf=smooth(1.6,5.8,t),disc=smooth(2.4,7.6,t),stellar=smooth(7.3,14.5,t);c.drawImage(bg,0,0);
// The broad gas reservoir is distinct from the compact accretion flow.
glow(c,X,Y,265,'rgba(78,105,185,.16)',.32+.68*inf);glow(c,X,Y,150,'rgba(142,107,175,.14)',inf);
for(let k=0;k<streams.length;k++){let s=streams[k];if(inf<=0)continue;for(let j=0;j<9;j++){let off=(j-4)*.105;c.beginPath();for(let n=0;n<=90;n++){let u=n/90,[x,y]=flow(s,u,t,off);n?c.lineTo(x,y):c.moveTo(x,y)}c.lineCap='round';c.strokeStyle=`rgba(${j%2?'110,143,218':'136,112,190'},${inf*(.008+.017*(1-Math.abs(j-4)/5))})`;c.lineWidth=13+9*(1-Math.abs(j-4)/5);c.stroke()}for(let j=0;j<14;j++){let u=.07+j*.064,[x,y]=flow(s,u,t);glow(c,x,y,(47-22*u)*(1+.20*Math.sin(j*2.4+s.phase)),'rgba(101,135,202,.09)',inf)}}
// Diffuse, irregular clouds separate the host from the neat compact disc.
for(const p of pockets){let [x,y]=orbit(p.r,p.a,p.z,omega(p.r),t,p.a),f=inf*(.38+.62*smooth(p.birth-3,p.birth,t));glow(c,x,y,65,'rgba(98,124,209,.18)',f);glow(c,x+18,y-8,39,'rgba(146,109,181,.17)',f)}
for(const g of gas){let u=(g.u+t*g.speed)%1,fade=smooth(0,.12,u)*(1-smooth(.9,1,u)),[x,y]=flow(streams[g.s],u,t,g.o),warm=smooth(.65,1,u),a=inf*fade*(.12+.46*g.light),col=`rgba(${Math.round(mix(133,255,warm))},${Math.round(mix(178,185,warm))},${Math.round(mix(244,115,warm))},${a})`;if(a<.015)continue;if(g.light>.79){let [px,py]=flow(streams[g.s],Math.max(0,u-.017),t,g.o);c.strokeStyle=col;c.lineWidth=g.size*.7;c.beginPath();c.moveTo(px,py);c.lineTo(x,y);c.stroke()}dot(c,x,y,g.size,col)}
// Condensation and star birth happen in the extended gas, not inside the accretion disc.
for(const p of pockets){let f=smooth(p.birth-2,p.birth+1,t);if(f<=0)continue;let [x,y]=orbit(p.r,p.a,p.z,omega(p.r),t,p.a);glow(c,x,y,48,'rgba(128,153,230,.22)',f);glow(c,x+12,y-4,22,'rgba(192,148,205,.16)',f)}
for(const s of newborn){let f=smooth(s.birth,s.birth+.9,t);if(f<=0)continue;let [x,y]=orbit(s.r,s.a,s.z,s.omega,t,s.phase),a=f*(.90+.10*Math.sin(t*.9+s.phase)),color=s.warm?'255,213,157':'198,223,255';if(s.sz>1.5)glow(c,x,y,s.sz*5,`rgba(${color},.35)`,a);dot(c,x,y,s.sz*(.8+.2*f),`rgba(${color},${a})`)}
// The horizon grows from 15 to 30 visual units during sustained accretion; the inner disc expands with it.
let growth=massGrowth(t),bh=15*(1+growth);glow(c,X,Y,112+18*growth,'rgba(255,139,63,.23)',.12+.88*disc);glow(c,X,Y,58+15*growth,'rgba(255,188,111,.34)',.24+.76*disc);
for(let i=0;i<29;i++){let r=discRadius(23+i*2.65,growth),a=(.04+.23*Math.exp(-i/9))*(.16+.84*disc);ell(c,X,Y,r,r*.39,-.13,`rgba(255,${Math.round(200-i*2.4)},${Math.round(128-i*1.5)},${a})`,1.6)}
for(const d of diskDust){let r=discRadius(d.r,growth),a=d.a+t*(.9+17/d.r),u=r*Math.cos(a),v=.39*r*Math.sin(a)+d.z,x=X+u*Math.cos(-.13)-v*Math.sin(-.13),y=Y+u*Math.sin(-.13)+v*Math.cos(-.13);dot(c,x,y,d.sz,`rgba(255,${Math.round(180+40*(1-d.r/100))},105,${disc*.48})`)}
ell(c,X,Y,bh*1.2,bh*1.16,0,'rgba(255,188,100,.68)',2.8);dot(c,X,Y,bh,'#02030a');ell(c,X,Y,bh*1.07,bh*1.07,0,'rgba(255,221,158,.92)',1.5);
// A foreground portion of the disc crosses just below the silhouette.
for(let i=0;i<6;i++){let r=bh*1.55+i*3;ell(c,X,Y,r,r*.42,-.13,`rgba(255,201,130,${(.19-i*.022)*disc})`,1.8,.12,Math.PI-.12)}
let title=t<2.2?'A massive primordial seed':t<7.4?'Gas inflow and accretion':t<14.5?'The first stellar populations':'An emerging host galaxy';let sub=t<2.2?'A black hole formed before the first stars':t<7.4?'Accreting gas increases the mass of the black hole':t<14.5?'Stars form in dense clouds and join the circulation':'A young, irregular stellar system surrounds the nucleus';
c.fillStyle='#e8e9f5';c.font='27px system-ui';c.fillText(title,30,43);c.fillStyle='#aebcdb';c.font='18px system-ui';c.fillText(sub,30,72);
}

return (target,width,height,time)=>{draw(time%22);target.drawImage(canvas,0,0,width,height)};
})();
growthRenderer(c,w,h,t);
}
function induced(c,w,h,t){
sky(c,w,h);let p=t%13;let mx=w*.23,my=h*.55;
for(let j=0;j<14;j++){let a=j*2.399,rr=h*(.05+.025*j),X=mx+rr*Math.cos(a),Y=my+rr*Math.sin(a),am=.45+.3*Math.sin(t*.7+j*.8);glow(c,X,Y,h*.16,'rgba(144,153,238,.21)',am);glow(c,X+h*.035,Y-h*.025,h*.11,'rgba(249,170,111,.16)',am)}
let start=w*.46,end=w*.97,mid=h*.54,R=h*.27,N=13,M=5;
function P(u,v,z){let ramp=Math.max(0,Math.min(1,(p-2-z*2.7)/2)),phase=z*TAU*1.6-t*2.3,plus=.24*ramp*Math.cos(phase),cross=.10*ramp*Math.sin(phase);let U=u*(1+plus)+v*cross,V=v*(1-plus)+u*cross;let scale=1-.38*z;return [start+(end-start)*z+R*U*.38*scale,mid+R*(V+U*.29)*scale]}
function path(points,col,lw){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
for(let k=N;k>=0;k--){let z=k/N;for(let j=0;j<=M;j++){let a=-1+2*j/M;path([P(a,-1,z),P(a,1,z)],'rgba(111,174,246,.29)',.7);path([P(-1,a,z),P(1,a,z)],'rgba(111,174,246,.29)',.7)}path([P(-1,-1,z),P(1,-1,z),P(1,1,z),P(-1,1,z),P(-1,-1,z)],'rgba(174,207,255,.58)',1.05)}
for(let i=0;i<=M;i++)for(let j=0;j<=M;j++){if(i!==0&&i!==M&&j!==0&&j!==M)continue;let u=-1+2*i/M,v=-1+2*j/M,points=Array.from({length:61},(_,k)=>P(u,v,k/60));path(points,'rgba(123,183,247,.46)',.8)}
let front=Math.min(1,Math.max(0,(p-2)/6));if(front>0){let [x,y]=P(0,0,front);glow(c,x,y,h*.13,'rgba(126,176,255,.15)')}
label(c,w,h,'Scalar-induced gravitational waves','Nonlinear density perturbations source tensor modes');c.font=Math.max(9,w*.023)+'px system-ui';c.fillStyle='#d8c0ab';c.fillText('Scalar perturbations',w*.06,h*.91);c.fillStyle='#bcd9ff';c.fillText('Transverse spacetime deformation',w*.47,h*.91)
}
const bubbleCenters=[[.17,.30,.7],[.42,.61,1.6],[.69,.35,2.6],[.87,.73,3.3],[.28,.79,4.2]];
function transition(c,w,h,t){c.fillStyle='#080b18';c.fillRect(0,0,w,h);let p=t%10;for(let [a,b,d] of cloud)dot(c,a*w,b*h,.25+d*.6,'rgba(124,149,206,.20)');for(let [a,b,d] of bubbleCenters){let x=a*w,y=b*h,r=Math.max(0,(p-d)*h*.09);if(!r)continue;glow(c,x,y,r,'rgba(99,155,218,.20)');ring(c,x,y,r,'rgba(139,205,244,.75)',1.4);if(p>5.2){let q=p-5.2;ring(c,x,y,r+q*h*.11,`rgba(243,179,116,${Math.max(0,.45-q*.08)})`,1)}}label(c,w,h,p<5?'Nucleation and expansion':'Overlapping bubbles and fluid stresses',p<5?'A first-order cosmological phase transition':'A possible source of gravitational waves')}
const trackRandom=rnd(43),tracks=Array.from({length:28},()=>[trackRandom()*TAU,(trackRandom()-.5)*2,trackRandom(),trackRandom()]);
function collisions(c,w,h,t){c.fillStyle='#080b18';c.fillRect(0,0,w,h);let x=w*.5,y=h*.53,R=h*.42,p=t%8;for(let i=1;i<=5;i++){ring(c,x,y,R*i/5,'rgba(116,145,188,.28)',1);for(let k=0;k<32;k++){let a=k*TAU/32;let r=R*i/5;line(c,x+(r-2)*Math.cos(a),y+(r-2)*Math.sin(a),x+(r+2)*Math.cos(a),y+(r+2)*Math.sin(a),'rgba(132,155,191,.35)')}}if(p<1.8){let a=p/1.8;for(let k of [-1,1])orb(c,x+k*w*.43*(1-a),y,3,'#90b8ff','#e0ebff')}else{let q=Math.min(1,(p-1.8)/3);glow(c,x,y,24,'#ffe4a0',Math.exp(-(p-1.8)*2));for(let [a,b,d,e] of tracks){let col=e>.7?'#f5c47f':e>.36?'#81c1ee':'#b4a0f7';c.strokeStyle=col;c.lineWidth=.65+d*1.0;c.beginPath();for(let i=0;i<=42;i++){let z=q*i/42,r=R*z*(.55+d*.52),ang=a+b*z*.78;let X=x+r*Math.cos(ang),Y=y+r*Math.sin(ang);i?c.lineTo(X,Y):c.moveTo(X,Y);if(i===42&&q>.98&&d>.7)glow(c,X,Y,9,col,.7)}c.stroke()}}label(c,w,h,p<1.8?'Incoming particle beams':'Particle production and reconstruction',p<1.8?'A controlled high-energy collision':'Charged tracks in a magnetic field')}
function meteor(c,w,h,t){sky(c,w,h);let x=w*.51,y=h*2.36,r=h*1.83;let g=c.createRadialGradient(x,y,r-h*.12,x,y,r+h*.16);g.addColorStop(0,'#112948');g.addColorStop(.43,'#163b5a');g.addColorStop(.61,'rgba(72,149,225,.75)');g.addColorStop(1,'rgba(82,162,245,0)');dot(c,x,y,r+h*.16,g);dot(c,x,y,r-h*.02,'#101b2c');const meteors=[[.12,.05,.55],[.44,.22,1.65],[.68,.02,3.55],[.25,.14,5.45],[.82,.18,7.35]];for(let [a,b,d] of meteors){let q=((t-d+20)%10);if(q>2.8)continue;let f=q/2.8,X=w*(a+.20*f),Y=h*(b+.65*f),trail=Math.min(.22,f)*h;let dx=trail*.6,dy=trail;let gr=c.createLinearGradient(X-dx,Y-dy,X,Y);gr.addColorStop(0,'rgba(173,198,255,0)');gr.addColorStop(.75,'rgba(255,182,100,.65)');gr.addColorStop(1,'#fff3cc');line(c,X-dx,Y-dy,X,Y,gr,1.7);glow(c,X,Y,9,'#ffce91',.85);dot(c,X,Y,1.5,'#ffedbd')}label(c,w,h,'Meteor shower','Meteoroids entering Earth’s atmosphere')}
const scenes={galaxy:gal,antimatter:anti,wave,hawking,excited,solar,collapse,growth,induced,transition,collisions,meteor};for(const canvas of document.querySelectorAll('canvas[data-scene]')){let ctx=canvas.getContext('2d'),scene=canvas.dataset.scene,parent=canvas.closest('figure'),button=parent.querySelector('button'),range=parent.querySelector('input'),output=parent.querySelector('output'),paused=reduce,t=0,prev=performance.now(),bg=null,w=0,h=0,visible=true;function value(){return range?Number(range.value):.75}function resize(){let box=canvas.getBoundingClientRect();if(box.width<2||box.height<2)return;w=Math.max(1,box.width);h=Math.max(1,box.height);let scale=Math.max(2,Math.min(3,devicePixelRatio||1));canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);ctx.setTransform(scale,0,0,scale,0,0);if(scene==='antimatter'){bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height;let g=bg.getContext('2d');g.scale(scale,scale);galBackground(g,w,h)}draw()}
function draw(){if(!w)return;scenes[scene](ctx,w,h,t,value(),bg);if(output){let m=10**value(),T=1.2269e23/m,years=8.41e-17*m**3/31557600;output.textContent=`${m.toExponential(1)} kg · ${T.toExponential(1)} K · ${years.toExponential(1)} years (idealised lifetime)`;}}
function frame(now){if(!paused&&visible){t+=Math.min(.05,(now-prev)/1000);draw()}prev=now;requestAnimationFrame(frame)}button.textContent=paused?'Play':'Pause';button.addEventListener('click',()=>{paused=!paused;button.textContent=paused?'Play':'Pause'});range?.addEventListener('input',draw);new ResizeObserver(resize).observe(canvas);new IntersectionObserver(e=>{visible=e[0].isIntersecting}).observe(canvas);resize();requestAnimationFrame(frame)}
})();
