// 墨羽天气手帐 · 透明气象层。所有相位只由 t 和固定种子决定；可实时渲染，也可按时间导出。
(function(root){
'use strict';
const {sin,cos,min,max,floor,PI,abs}=Math, turn=2*PI;
let seed=32791;
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const points=Array.from({length:288},()=>Array.from({length:7},rnd));
const clamp=x=>min(1,max(0,x)),phase=x=>x-floor(x);
function ease(x){const s=clamp(x);return s*s*(3-2*s)}
function between(x,a,b){return ease((x-a)/(b-a))}
function veil(x,y,a,b,w,h){let X=(x-a)/w,Y=(y-b)/h;return .12+.88*between(X*X+Y*Y,.48,1.45)}
function ink(c,x,y,w,h,d,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,d,0,turn);c.fill()}
function stroke(c,x,y,X,Y,w,col){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function bloom(c,x,y,r,col,opacity){
 if(opacity<.008||r<.4)return;
 const a=c.globalAlpha;c.globalAlpha=a*opacity;
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(.43,col+'7b');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=a;
}
function star(c,x,y,r,at,rotation=0){
 if(at<=0)return;
 let k=sin(PI*min(1,at));
 if(k<.01)return;
 bloom(c,x,y,r*1.9,'#fffce3',.52*k);
 c.save();c.translate(x,y);c.rotate(rotation);c.scale(k*r,k*r);
 c.fillStyle='#fffef2';c.beginPath();c.moveTo(0,-1.08);c.quadraticCurveTo(.09,-.08,.77,0);
 c.quadraticCurveTo(.09,.07,0,1.08);c.quadraticCurveTo(-.06,.09,-.77,0);
 c.quadraticCurveTo(-.09,-.11,0,-1.08);c.fill();c.restore();
}
function glint(c,x,y,r,t,period,offset){
 const p=phase(t/period+offset);
 if(p<.17)star(c,x,y,r,p/.17,(p-.03)*1.8);
}
const fireAt=[
 {rain:[.471,.596],snow:[.367,.596],clear:[.847,.558],heat:[.849,.665],night:[.5562,.6142]},
 {rain:[.299,.643],snow:[.161,.636],clear:[.803,.632],heat:[.798,.657],night:[.274,.716]}
];
function flame(c,x,y,t,tall){
 const a=c.globalAlpha,f=.52+.18*sin(4.8*t)+.14*sin(8.67*t+.2)+.1*sin(15.77*t);
 const drift=3.2*sin(4.25*t+.74)+1.6*sin(7.16*t);
 bloom(c,x+drift,y,112+21*f,'#ffbd45',.27+.12*f);
 bloom(c,x-drift*.5,y+4,39+9*f,'#fff5a1',.26+.34*f);
 for(let i=0;i<5;i++){
  let p=phase(t*(.34+i*.029)+.18*i),q=p*(1.85-.85*p),dx=(8+i*1.7)*sin(i*2.48+q*3.5)+6*sin(2*t+i);
  let u=x+dx-17*p,v=y-20-(57+7*i)*q,h=(1.3+i*.39)*(1-p*.77);
  c.globalAlpha=a*sin(PI*p)*.78;
  bloom(c,u,v,4*h,'#ffb345',.7);ink(c,u,v,h*.72,h*1.17,.24,'#f3ad3b');
 }
 c.globalAlpha=a;
}
// 玻璃上的一颗水珠。大的水珠只采样窗外一小块插画，倒转后在水珠里压缩成像。
function bead(c,img,x,y,r,H,trail,light,W,Ht){
 if(trail>6){
  const g=c.createLinearGradient(x,y-trail,x,y);g.addColorStop(0,'#f3fbff00');g.addColorStop(1,'#f3fbffa4');
  c.beginPath();c.moveTo(x+1,y-trail);c.bezierCurveTo(x-1.4,y-trail*.7,x+1.7,y-trail*.4,x,y);
  c.strokeStyle=g;c.lineWidth=.86*r;c.stroke()
 }
 const a=c.globalAlpha;
 c.beginPath();c.ellipse(x,y,r,H,.03,0,turn);c.fillStyle='#799db478';c.fill();
 if(img&&r>3.4&&img.width&&img.height){
  const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,sw=min(w,r*14*w/W),sh=min(h,H*12*h/Ht);
  const sx=max(0,min(w-sw,x*w/W-sw*.5)),sy=max(0,min(h-sh,y*h/Ht-sh*.5));
  c.save();c.clip();c.globalAlpha=a*.52;c.translate(x,y);c.rotate(PI);c.drawImage(img,sx,sy,sw,sh,-r,-H,2*r,2*H);c.restore()
 }
 ink(c,x,y+.16*H,r*.88,H*.78,0,'#e9f9ff94');
 ink(c,x+.06*r,y+.48*H,r*.69,H*.36,0,'#f7fdffbc');
 c.globalAlpha=a*(.68+light*.32);ink(c,x-.36*r,y-.44*H,.32*r,.21*H,.5,'#ffffff');
 c.globalAlpha=a;
}
function rainClip(c,tall){
 c.beginPath();c.moveTo(0,0);
 if(tall){
  c.lineTo(838,0);c.lineTo(838,240);c.lineTo(702,358);c.lineTo(650,534);c.lineTo(683,713);
  c.lineTo(631,712);c.bezierCurveTo(630,571,308,663,274,797);c.quadraticCurveTo(261,846,339,848);
  c.lineTo(330,878);c.lineTo(300,897);c.lineTo(320,908);c.lineTo(303,946);c.lineTo(210,959);
  c.lineTo(203,1049);c.lineTo(154,1099);c.lineTo(122,1114);c.lineTo(69,1081);c.lineTo(54,985);
  c.lineTo(20,977);c.lineTo(20,96);c.lineTo(42,0)
 }else{
  c.lineTo(868,0);c.lineTo(867,116);c.lineTo(751,239);c.lineTo(803,331);c.lineTo(723,433);c.lineTo(695,461);c.lineTo(657,546);c.lineTo(618,623);c.lineTo(607,714);c.lineTo(425,738);c.lineTo(414,704);c.lineTo(375,721);c.lineTo(269,720);c.lineTo(165,619);c.lineTo(112,501);c.lineTo(0,425);
 }
 c.closePath();c.clip()
}
function rain(c,t,o,W,H){
 const a=c.globalAlpha,p=o.portrait,h=p?1230:815;
 c.save();rainClip(c,p);
 const slant=.092+.037*sin(t*.7)+.014*sin(t*1.43);
 for(let i=0;i<179;i++){
  let [u,v,z,q,d]=points[i],f=phase(v+t*(372+328*z*z)/h),y=f*h-62,x=1040*u-y*slant,length=13+30*z;
  c.globalAlpha=a*(.32+.49*d)*between(f,0,.07)*(p?veil(x,y,450,260,420,220):veil(x,y,270,180,280,177));
  stroke(c,x,y,x-slant*length,y+length,.65+z*1.12,q>.36?'#ffffffcc':'#668eaa99');
 }
 // 部分水珠原地逐渐汇聚，受重力拖曳后加速离开。
 for(let i=0;i<50;i++){
  const [u,v,z,q,d,b,n]=points[187+i],moving=i<19;
  let f=phase(v+t/(moving?6.7+6*z:18+20*d)),slip=between(f,.16,.48)*.25+between(f,.48,.83)*.66+f*.09;
  let y=moving?(-20+h*slip)+(q-.4)*38:65+q*(h-111)+f*f*29;
  let x=u*882+3.6*sin(13*slip+n*38)*slip,e=moving?1.7+3.4*z:1.02+1.66*z;
  if(abs(x-(p?138:620))<12)continue;
  const fade=between(f,0,.096)*between(f,1,.86);
  c.globalAlpha=a*fade*(.68+.24*n)*(p?veil(x,y,450,252,342,236):veil(x,y,255,180,254,168));
  const speed=moving?between(f,.5,.7)*between(f,.9,.83):0;
  bead(c,o.art,x,y,e,e*(1.12+.54*speed+.2*d),moving?24+124*speed:0,.5+.5*cos(t*3.2+n*12),W,H);
 }
 c.restore();
 {
  const q=phase(t/4.75+.32);
  const slide=.21*between(q,.05,.38)+.78*between(q,.4,.896)+.01*q;
  const x=(p?136+4*slide:621.5-3.5*slide)+1.25*sin(slide*9),y=p?574+527*slide:205+433*slide;
  c.globalAlpha=a*between(q,0,.055)*between(q,.998,.90);
  bead(c,o.art,x,y,4.5+q*2.4,9.3+3.3*sin(q*PI),28+122*slide,.95,W,H);
  c.globalAlpha=a;
  star(c,p?143:618,p?1111:642,15,(q-.835)*6.25,.1);
  bloom(c,p?879:1547,p?573:113,93,'#ffcc67',.33+.10*sin(t*3)+.04*sin(t*11.22));
  glint(c,p?370:520,p?1257:771,10,t,6.2,.47);
 }
}

function snow(c,t,o,W,H){
 const a=c.globalAlpha,p=o.portrait,gust=14*sin(t*.47)+11*sin(t*.85);
 for(let i=0;i<262;i++){
  const [u,v,z,d,h,q,rv]=points[i],depth=z*z,near=i<13,dx=(near?60:14+depth*24)*sin(q*turn+t*(.34+rv*.26));
  let y=phase(v+t*(near?144+68*h:42+depth*99)/(H+75))*(H+75)-36;
  let x=phase(u-t*(10+z*19)/(W+240))*(W+240)-120+dx+gust+sin(2*t+h*turn)*(3+5*depth);
  const r=near?4.5+8*d:1.15+4.2*depth;
  let fade=p?veil(x,y,450,220,356,194)*veil(x,y,587,841,138,102)*veil(x,y,368,923,99,74)*veil(x,y,193,1103,91,73):
    veil(x,y,1227,302,197,147)*veil(x,y,626,636,113,83)*veil(x,y,251,180,255,169)*veil(x,y,910,425,142,105);
  c.globalAlpha=a*fade*(.77+.19*cos(2.4*t+h*turn));
  if(near||depth>.84)bloom(c,x,y,r*(near?2.2:1.66),'#ffffff',near?.74:.7);
  if(!near)ink(c,x,y,r,r*(.93+.12*sin(t*1.2+i)),.07,z<.3&&d>.47?'#a1bcd591':'#fffef6ef')
 }
 c.globalAlpha=a;
 if(!p){
  glint(c,383,677,13,t,6.12,.18);
  glint(c,734,795,9,t,7.4,.85);
  glint(c,1503,740,13,t,8,.55);
  bloom(c,370,555,173,'#ffdfab',.10+.037*sin(1.26*t))
 }else{
  glint(c,260,847,10,t,6.12,.18);
  glint(c,253,1219,13,t,7.4,.85);
  glint(c,646,1255,13,t,8,.55);
  bloom(c,264,758,162,'#ffdfab',.12+.048*sin(1.26*t))
 }
}
function dust(c,t,p,W,H,hot){
 const a=c.globalAlpha;
 for (let i=0;i<82;i++){
  let [u,v,z,h,b,q,n]=points[i],ttl=8+z*8,age=phase(t/ttl+v),alpha=sin(PI*age);
  let x=(!p&&hot?1130+502*u:W*u)+sin(1.18*t+h*turn)*10-age*(hot?20:65);
  let y=b*H+30-(hot?124:69)*age+9*sin(t*.61+q*turn),sz=1.06+n*n*2.4;
  if(y>H||x>W||y<0||x<0)continue;
  let fade=p?veil(x,y,450,210,361,184)*veil(x,y,hot?430:559,hot?877:813,164,139)*veil(x,y,698,1097,116,102):hot?veil(x,y,1318,686,132,153):
   veil(x,y,1152,310,180,160)*veil(x,y,230,172,246,181)*veil(x,y,1294,590,113,64);
  c.globalAlpha=a*fade*alpha*(.62+.3*sin(t*(1+q)+h*13));
  if(z>.71)bloom(c,x,y,sz*2.84,'#ffda87',.8);
  ink(c,x,y,sz,sz,0,n>.3?'#fffef0':'#efc667')
 }
 c.globalAlpha=a
}
function clearSky(c,t,o,W,H){
 const a=c.globalAlpha,p=o.portrait;
 dust(c,t,p,W,H,false);
 const gust=14*sin(t*.8)+18*sin(t*1.4);
 for (let i=0;i<(p?18:21);i++){
  let [u,v,z,h,b,q,n]=points[i+41],depth=h*h,age=phase(v+t*(64+depth*68)/(W+140)),wr=t*(1.35+q*.71)+u*turn;
  const x=W+72-age*(W+149)+sin(wr)*9+gust,y=H*(z*.92+.24*age-.105)+32*sin(t*.81+9.4*u)+7*sin(wr*1.18);
  const fade=p?veil(x,y,450,212,322,185)*veil(x,y,543,822,157,116)*veil(x,y,698,1075,111,74):
   veil(x,y,1158,285,181,163)*veil(x,y,251,180,255,169)*veil(x,y,1310,583,97,82);
  const scale=3+depth*10;
  const rot=.58*sin(wr+.85)+.32*cos(t+q*turn)-.5;
  c.save();
  c.globalAlpha=a*fade*(.7+.23*z);
  c.translate(x,y);c.rotate(rot);c.scale(scale,scale*(.18+.86*abs(cos(wr))));
  c.beginPath();c.moveTo(-1,.17);c.bezierCurveTo(-.69,-.01,-.29,-.84,.99,-.21);c.bezierCurveTo(.51,.09,.17,.77,-1,.17);c.closePath();
  c.fillStyle=cos(wr)>0?(b<.3?'#efb54f':'#ffd985'):'#fffbd7';c.fill();
  c.lineWidth=.093;c.strokeStyle='#c6934cc5';c.stroke();
  stroke(c,-.85,.16,.65,-.12,.076,'#fffdebbe');c.restore();
 }
 if(!p){
  glint(c,539,184,9,t,5.73,.42);
  glint(c,1167,703,12,t,7,.76);
  glint(c,1492,806,12,t,8.05,.21);
  bloom(c,1448+25*sin(1.82*t),58,274,'#fffad5',.18+.09*sin(t*1.6));
  bloom(c,713+39*sin(.9*t),750,231,'#ffe895',.16+.09*cos(t));
 }else{
  glint(c,68,687,9,t,5.73,.42);
  glint(c,708,1189,12,t,7,.76);
  glint(c,583,1535,11,t,8.05,.21);
  bloom(c,784+26*sin(1.82*t),405,271,'#fffad5',.18+.09*sin(t*1.6));
  bloom(c,192+58*sin(.9*t),1425,239,'#ffe895',.16+.09*cos(t));
 }
}
function dapples(c,t,X,Y,k){
 const a=c.globalAlpha,drift=12*sin(t*.92)+16*sin(.57*t+.3);
 c.save();c.translate(X,Y);c.rotate(-.6);c.scale(k,k);
 for(let i=0;i<23;i++){
  let [u,v,z,h,b,q,n]=points[i+153];
  let w=12+z*25,x=drift+(u-.5)*520+12*cos(.73*t+n*turn),y=(v-.5)*173+9*sin(1.4*t+h*turn);
  let s=.5+.24*cos(h*5+t)+.16*sin(2*t+n*turn)+.08*sin(6.26*t+q*turn);
  c.globalAlpha=a*(.06+.13*z);
  ink(c,x,y,w*(.73+.5*s),w*(.15+.25*s),.11*cos(t+h*turn),'#fffbd4');
  c.globalAlpha=a*.036;
  ink(c,x+19,y-23,w*1.53,w*.46,.23*sin(t+h*turn),'#9b692e')
 }
 c.restore()
}
function heat(c,t,o,W,H){
 const a=c.globalAlpha,p=o.portrait;
 dust(c,t,p,W,H,true);
 if(!p){
  dapples(c,t,384,354,.94);dapples(c,t+1.5,1354,785,.68);
  bloom(c,1446,268,264,'#fff095',.16+.1*sin(.62*t));
  glint(c,1264,132,16,t,4.8,.13);
  glint(c,105,601,12,t,6.31,.84);
  glint(c,270,667,10,t,5.2,.52);
  glint(c,1482,701,9,t,6.71,.26)
 }else{
  dapples(c,t,122,417,.84);dapples(c,t+2,675,1402,.95);
  bloom(c,706,761,264,'#fff095',.16+.1*sin(.62*t));
  glint(c,808,541,16,t,4.8,.13);
  glint(c,65,1352,13,t,6.31,.84);
  glint(c,227,1365,10,t,5.2,.52);
  glint(c,761,1175,9,t,6.71,.26)
 }
 const center=o.fire||fireAt[p?1:0].heat;
 for(let j=0;j<3;j++){
  const s=phase(.35*t+j/3),X=W*center[0]+(j-1)*64,Y=H*center[1]-42-(j%2?37:9);
  let f=sin(PI*s);c.globalAlpha=a*.35*f;
  c.beginPath();
  for(let k=0;k<=20;k++){
   let y=Y-64*s-2*k,x=X+sin(k*.24-t*4+j)*5.7+2*s*k/20;
   if(k===0)c.moveTo(x,y);else c.lineTo(x,y)
  }
  c.strokeStyle='#ffe1ac';c.lineWidth=5;c.stroke();c.strokeStyle='#ce7e38';c.lineWidth=1.8;c.stroke()
 }
 c.globalAlpha=a
}
// 只为原画上现有的星点和房屋加光，不移动画面本身。
const village=[[.15,.653],[.16,.73],[.13,.88],[.072,.72],[.09,.864],[.195,.739],[.268,.76],[.238,.869]];
const hillside=[[.169,.615],[.126,.638],[.065,.646],[.169,.647],[.232,.647],[.194,.67],[.107,.696],[.13,.696]];
function shooting(c,t,p){
 const u=phase((t+1.08)/9.64);
 if(u<.129){
  let q=u/.129,x0=p?306:992,y0=p?641:143,x1=p?170:825,y1=p?711:211;
  const x=x0+(x1-x0)*q,y=y0+(y1-y0)*q-24*q*(1-q);
  const tail=Math.min(q,.54)*between(q,1,.77);
  if(tail>.004){
   const x2=x0+(x1-x0)*(q-tail),y2=y0+(y1-y0)*(q-tail)-24*(q-tail)*(1-q+tail),gr=c.createLinearGradient(x2,y2,x,y);
   gr.addColorStop(0,'#ffe1c500');gr.addColorStop(1,'#fffaed');
   c.save();c.globalAlpha*=between(q,0,.2);c.strokeStyle=gr;c.lineWidth=1.65;
   c.beginPath();c.moveTo(x2,y2);c.quadraticCurveTo((x2+x)*.5,(y2+y)*.5-6*tail*tail,x,y);c.stroke();
   bloom(c,x,y,11,'#ffd395',.67);
   ink(c,x,y,2,2,0,'#fffcec');c.restore();
  }
 }
 const v=phase((t-1.6)/9.64);
 if(v<.068){
  const q=v/.068,x=p?797-150*q:730-198*q,y=p?429+99*q:81+87*q,l=72*sin(PI*q);
  const g=c.createLinearGradient(x,y,x+l,y-l*.45);
  g.addColorStop(0,'#fff2d8');g.addColorStop(.68,'#dbeaff65');g.addColorStop(1,'#fff7ec00');
  c.save();c.globalAlpha*=.84*sin(PI*q);
  stroke(c,x,y,x+l,y-l*(p?.66:.439),1.37,g);bloom(c,x,y,9,'#cee1ff',.55);
  ink(c,x,y,1.85,1.85,0,'#ffffec');c.restore()
 }
}
function night(c,t,o,W,H){
 const a=c.globalAlpha,p=o.portrait;
 for(let i=0;i<111;i++){
  const [u,v,z,d,b,q,r]=points[i];
  let x=u*W,y=v*H*(p?.40:.57);
  if(!p&&x>992&&y>64&&x<1480||!p&&x>1440&&y>265)continue;
  const tw=Math.pow(.5+.5*sin(q*turn+t*(1.26+z*1.73)+.6*sin(t+d*turn)),2);
  const shade=p?veil(x,y,450,245,332,254):veil(x,y,230,180,236,172);
  c.globalAlpha=a*(.28+.68*tw)*shade;
  if(i%5===0)bloom(c,x,y,5+7*r,'#ceecff',.42*tw);
  if(i%14===1)star(c,x,y,2+5*r,(tw-.72)*3,.2);
  ink(c,x,y,.66+r*1.22,.66+r*1.22,0,i%4===0?'#ffc990':'#eff6ff')
 }
 c.globalAlpha=a;
 {
  const starHead=.38+.24*sin(t*3.1)+.14*cos(6.7*t+.6);
  bloom(c,p?170:825,p?711:211,25,'#ffd693',starHead);
  star(c,p?170:825,p?711:211,9,.16+starHead*.56,.36);
  const houses=p?hillside:village;
  for(let j=0;j<houses.length;j++){
   const [u,v]=houses[j];bloom(c,u*W,v*H,14+7*(j%3),'#ffb353',.41+.18*sin(t+j*19)+.063*cos(t*4+j))
  }
  bloom(c,p?149:126,p?1042:677,135,'#ff9562',.083+.025*sin(t*.78));
  glint(c,p?849:731,p?349:76,5,t,7.3,.23);
 }
 shooting(c,t,p);
 for(let i=0;i<(p?22:29);i++){
  const [u,v,z,d,b,q,r]=points[i+84],outer=i%4===0;
  const x=u*W+sin(t*(.31+.2*q)+d*turn)*55+sin(t*.89+q*9)*16;
  const y=(p?.63:.77)*H+v*(p?.37:.23)*H-25+sin(t*.78+5*q)*21+13*cos(t*.63+12*r);
  const s=.5+.5*sin(q*turn+(1.42+.72*z)*t+.74*cos(t+15*q)),f=s*s*(3-2*s);
  const strength=p?veil(x,y,537,912,164,144)*veil(x,y,236,1253,99,62):veil(x,y,846,629,135,77);
  c.globalAlpha=a*f*strength;
  if(f<.05)continue;
  const radius=(outer?2.8:1.5)+d*1.5;
  bloom(c,x,y,11*radius,'#eac652',.45);
  bloom(c,x,y,radius*4.2,'#ffbb41',.82);
  ink(c,x,y,radius*.92,radius,0,'#fff5ae');
 }
 c.globalAlpha=a
}


const effects={rain,snow,heat,clear:clearSky,night};
function paint(c,mode,t,opt={}){
 const p=!!opt.portrait,w=p?900:1600,h=p?1600:900,level=clamp(opt.level==null?1:opt.level);
 if(!level||!Object.prototype.hasOwnProperty.call(effects,mode))return;
 const anchor=opt.fire||fireAt[p?1:0][mode];
 c.save();
 try{
  c.globalAlpha*=level;c.lineCap='round';c.lineJoin='round';
  effects[mode](c,t,opt,w,h);
  flame(c,anchor[0]*w,anchor[1]*h,t,p)
 }finally{c.restore()}
}
const FX={paint};
if(typeof module==='object'&&module.exports)module.exports=FX;
if(root)root.MoyuFX=FX;
})(typeof window!=='undefined'?window:null);


