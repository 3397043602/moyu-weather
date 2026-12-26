(function(global){
'use strict'
const modes=['rain','snow','clear','heat','night'];
const demo={rain:['小雨',17,'隔窗听雨'],snow:['小雪',-3,'初雪来信'],clear:['晴天',23,'风的方向'],heat:['酷暑',40,'盛夏午后'],night:['星夜',16,'星河入梦']};
const markers={rain:'雨',snow:'雪',clear:'晴',heat:'夏',night:'夜'};
const cssColors={rain:'#517287',snow:'#956a74',clear:'#87602e',heat:'#ad4b2a',night:'#ffdea1'};
const codes={0:'晴',1:'晴间多云',2:'多云',3:'阴',45:'雾',48:'雾凇',51:'毛毛雨',53:'毛毛雨',55:'毛毛雨',56:'冻雨',57:'冻雨',61:'小雨',63:'中雨',65:'大雨',66:'冻雨',67:'冻雨',71:'小雪',73:'中雪',75:'大雪',77:'雪粒',80:'阵雨',81:'阵雨',82:'强阵雨',85:'阵雪',86:'强阵雪',95:'雷雨',96:'雷雨夹雹',99:'雷雨夹雹'};
function classify(code,temp,day=1){
 const snow=[71,73,75,77,85,86].includes(code), wet=[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(code);
 const mode=snow?'snow':wet?'rain':day===0?'night':temp>=35?'heat':'clear';
 return {mode,status:codes[code]||'天气',temp:Math.round(temp),icon:mode==='clear'&&[2,3,45,48].includes(code)?'cloud':mode}
}
function frame(w,h,m){
 const r=w/h,portrait=r<1.14;
 const W=portrait?900:1600,H=portrait?1600:900;
 const s=Math.max(w/W,h/H),uw=s*W,uh=s*H;
 const ax=portrait?({rain:.50,snow:.34,clear:.426,heat:.71,night:.5})[m]:({rain:.69,snow:.62,clear:.67,heat:.70,night:.62})[m];
 const ay=portrait?(r>.82&&m!=='rain'?.515-.089*Math.min(1,(r-.82)/.26):.515):({rain:.56,snow:.49,clear:.49,heat:.61,night:.47})[m];
 const x=(w-uw)*ax,y=(h-uh)*ay;
 return {W,H,s,x,y,uw,uh,portrait}
}
function isNight(m){return m==='night'}
function bounds(w,h,position='auto'){
 const p=w/h<1.14,scale=p?Math.min(w/615,h/1100):Math.min(w/1530,h/810);
 let width=354*scale,height=274*scale;
 const center=p||position==='center', side=position==='right';
 let cx=center?w/2:side?w-w*.055-width/2:w*.055+width/2;
 let y=p?h*.079:Math.max(0,h*.095);
 if(p&&w/h>.76)y=h*.042;
 return {x:cx-width/2,y,width,height,scale,p}
}
function path(c,coords){c.beginPath();c.moveTo(coords[0],coords[1]);for(let j=2;j<coords.length;j+=2)c.lineTo(coords[j],coords[j+1]);c.stroke()}
function setFont(c,size,face='MoyuInk'){c.font=size+'px "'+face+'","KaiTi","STKaiti","Microsoft YaHei",serif'}
function text(c,str,x,y,size,fill,face='MoyuInk',align='center'){
 setFont(c,size,face);c.fillStyle=fill;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(str,x,y);
}
function gleam(c,x,y,rx,col){
 c.save();c.fillStyle=col;c.translate(x,y);c.scale(rx,rx);c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(.11,-.10,.75,0);c.quadraticCurveTo(.10,.12,0,1);c.quadraticCurveTo(-.09,.12,-.75,0);c.quadraticCurveTo(-.10,-.12,0,-1);c.fill();c.restore()
}
function stamp(c,x,y,night){
 c.save();c.translate(x,y);c.rotate(.038);
 c.lineJoin='round';c.lineWidth=1.7;c.strokeStyle=night?'#efae86':'#b65845';c.fillStyle=night?'#b4402d':'#b54b34';
 c.beginPath();c.roundRect(-14,-25,28,50,5);c.fill();c.stroke();
 c.lineWidth=.95;c.strokeStyle='#ffe6cdbd';c.beginPath();c.roundRect(-12,-23,24,46,3);c.stroke();
 text(c,'墨',0,-3,19,'#fff4dc');text(c,'羽',0,18,19,'#fff4dc');
 c.restore()
}
const crops={rain:[94,86,426,426],snow:[536,79,442,442],clear:[1026,58,409,409],heat:[91,516,435,435],night:[552,516,430,430],cloud:[982,511,466,466]};
function icon(c,sprite,m,x,y,d){
 const [u,v,w,h]=crops[m];c.drawImage(sprite,u,v,w,h,x-d/2,y-d/2,d,d)
}
function paintClock(c,w,h,sprite,m,date,current=null,opts={}){
 const {x,y,scale,p}=bounds(w,h,opts.position), isDark=isNight(m);
 c.save();c.translate(x,y);c.scale(scale,scale);
 const ink=isDark?'#ffefce':'#48332a',sub=isDark?'#f5dfba':'#594238',gold=isDark?'#efc88c':'#a98052';
 const temp=current?current.temp:demo[m][1],status=current?current.status:demo[m][0];
 const pad=k=>String(k).padStart(2,'0');
 const month=date.getMonth()+1,day=date.getDate(),dow='日一二三四五六'[date.getDay()];
 if(!isDark){
  const g=c.createRadialGradient(160,139,30,160,139,257);g.addColorStop(0,'rgba(255,249,232,.42)');g.addColorStop(.61,'rgba(255,247,230,.28)');g.addColorStop(1,'rgba(255,248,232,0)');
  c.fillStyle=g;c.fillRect(-112,-121,545,522)
 }
 c.lineCap='round';c.textBaseline='alphabetic';c.strokeStyle=gold+'ab';c.lineWidth=1.4;
 const dp=month+' 月 '+day+' 日',wk='星期'+dow;
 setFont(c,25.5);
 let dateW=c.measureText(dp).width,weekW=c.measureText(wk).width;
 let total=dateW+weekW+38,start=(354-total)/2;
 text(c,dp,start,26,25.5,sub,'MoyuInk','left');gleam(c,start+dateW+19,17,6,gold);
 text(c,wk,start+dateW+38,26,25.5,sub,'MoyuInk','left');
 path(c,[11,17,start-17,17]);path(c,[354-start+17,17,343,17]);
 let am=opts.twelve,hr=am?date.getHours()%12||12:date.getHours(),time=pad(hr)+pad(date.getMinutes());
 const dx=[31,105,214,288];
 c.save();setFont(c,124,'MoyuTime');
 c.textAlign='center';c.fillStyle=ink;c.textBaseline='alphabetic';
 for(let i=0;i<4;i++)c.fillText(time[i],dx[i],164);
 c.fillStyle=ink;for(let j of [94,137]){c.beginPath();c.arc(160,j,6,0,Math.PI*2);c.fill()}
 c.restore();stamp(c,347,96,isDark);
 if(am)text(c,date.getHours()>=12?'PM':'AM',349,154,15,sub,'Georgia');
 let wt=status.length>3?24:27,number=String(temp)+'°',loc=current?current.city:'演示';
 setFont(c,wt);let tw=c.measureText(status).width;
 setFont(c,37,'MoyuTime');let nw=c.measureText(number).width;
 let lx=current?22:20;setFont(c,lx);let lw=c.measureText(loc).width;
 while(lw>145&&lx>14){setFont(c,--lx);lw=c.measureText(loc).width}
 let extent=70+nw+12+tw+38+lw;
 c.save();c.translate(177,221);const s=Math.min(1,359/extent);c.scale(s,s);let left=-extent/2;
 icon(c,sprite,current?.icon||m,left+26,-2,58);
 text(c,number,left+70,13,37,ink,'MoyuTime','left');text(c,status,left+70+nw+12,9,wt,ink,'MoyuInk','left');
 c.strokeStyle=gold+'99';c.lineWidth=1.2;path(c,[extent/2-lw-19,-11,extent/2-lw-19,11]);
 text(c,loc,extent/2,7,lx,current?.stale?'#bf533e':sub,'MoyuInk','right');
 c.restore()
 if(current?.stale)text(c,'上次更新 '+current.when,177,271,18,isDark?'#f7bd93':'#964531');
 c.restore()
}
const obj={demo,markers,modes,cssColors,codes,classify,frame,bounds,paintClock,icon};
if(typeof module!=='undefined')module.exports=obj;else global.MoyuDesign=obj
})(typeof window!=='undefined'?window:null)



