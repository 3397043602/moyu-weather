(function(){
'use strict';
const M=window.MoyuDesign,FX=window.MoyuFX,$=id=>document.getElementById(id),modes=M.modes,storageKey='joulecarbon.weather.v2';
const body=document.body,buttons=Array.from(document.querySelectorAll('[data-mode]'));
const canvases=['art','fx','dial','fade'].map($),[back,weather,clock,freeze]=canvases.map((c,i)=>c.getContext('2d',{alpha:i!==0}));
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const write=s=>$('status').textContent=s;
const state={mode:reduced?'rain':'auto',speed:15,clock:true,twelve:false,level:reduced?0:85};
function validCity(city){return city&&typeof city.name==='string'&&city.name.length>0&&city.name.length<=64&&Number.isFinite(city.latitude)&&Math.abs(city.latitude)<=90&&Number.isFinite(city.longitude)&&Math.abs(city.longitude)<=180}
try{
 let s=JSON.parse(localStorage.getItem(storageKey));
 if(s){
  if(modes.includes(s.mode)||s.mode==='auto')state.mode=s.mode;
  if(s.mode==='live'&&validCity(s.city)){state.mode='live';state.city=s.city}
  if([15,30,60,300].includes(s.speed))state.speed=s.speed;
  if(Number.isFinite(s.level)&&s.level>=0&&s.level<=100)state.level=s.level;
  state.clock=s.clock!==false;state.twelve=s.twelve===true
 }
}catch{}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}}
let shown=modes.includes(state.mode)?state.mode:'rain',current=null;
let weatherTimer=0,weatherEpoch=0,searchEpoch=0,jobs={},choices=[],idle=0,tipTimer=0;
let w=0,h=0,sceneTime=1.8,last=0,raf=0,flip=null,ready=false,cycleTimer=0,resizer=0;
let art={},sprite;
const pad=n=>String(n).padStart(2,'0');
function fetchImage(name){
 return new Promise((ok,bad)=>{let img=new Image();img.onload=()=>ok(img);img.onerror=bad;img.src=imageData[name]})
}
function pageName(){return (w/h<1.14?'p-':'w-')+shown}
function paintArt(){
 const l=M.frame(w,h,shown);back.save();back.imageSmoothingEnabled=true;back.imageSmoothingQuality='high';back.translate(l.x,l.y);back.scale(l.s,l.s);
 back.drawImage(art[pageName()],0,0,l.W,l.H);back.restore()
}
function drawFX(){
 weather.clearRect(0,0,w,h);
 if(!state.level)return;
 const l=M.frame(w,h,shown);weather.save();weather.translate(l.x,l.y);weather.scale(l.s,l.s);
 FX.paint(weather,shown,sceneTime,{level:state.level/100,art:art[pageName()],portrait:l.portrait});weather.restore()
}
function drawClock(){
 if(!ready)return;
 const d=new Date();clock.clearRect(0,0,w,h);
 $('dial').setAttribute('aria-hidden',String(!state.clock));
 if(state.clock){
  M.paintClock(clock,w,h,sprite,shown,d,current,{twelve:state.twelve});
  $('dial').setAttribute('aria-label',d.toLocaleString('zh-CN',{hour:'2-digit',minute:'2-digit'})+'，'+(current?current.city+' '+current.status+' '+current.temp:'演示 '+M.demo[shown][0]+' '+M.demo[shown][1])+'摄氏度')
 }
}
function keepTime(){drawClock();setTimeout(keepTime,60100-Date.now()%60000)}
function tick(now){
 raf=0;if(!ready||document.hidden||!state.level)return;
 const elapsed=now-last;
 if(elapsed>=32.4){sceneTime+=Math.min(.12,elapsed/1000);drawFX();last=now}
 raf=requestAnimationFrame(tick)
}
function startFX(){if(ready&&state.level&&!document.hidden&&!raf)raf=requestAnimationFrame(tick)}
function resize(){
 if(!ready)return;
 flip?.cancel();flip=null;
 const width=Math.max(1,window.innerWidth),height=Math.max(1,window.innerHeight);
 let ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(3600000/(width*height)));
 w=Math.round(width*ratio);h=Math.round(height*ratio);
 canvases.forEach(c=>{c.width=w;c.height=h});paintArt();drawFX();drawClock()
}
function restartCycle(){
 clearTimeout(cycleTimer);
 if(ready&&state.mode==='auto'&&!document.hidden&&$('panel').hidden)
  cycleTimer=setTimeout(()=>show(modes[(modes.indexOf(shown)+1)%5]),state.speed*1000)
}
function sync(){
 const auto=state.mode==='auto',live=state.mode==='live';
 body.dataset.scene=shown;
 $('stage').setAttribute('aria-label',M.demo[shown][2]);
 $('subtitle').textContent=M.demo[shown][2]+' · '+(live?'城市天气':auto?'自动轮播':'单幅展示');
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===shown)));
 $('cycle').setAttribute('aria-pressed',String(auto));
 $('cycle').setAttribute('aria-label',$('cycle').dataset.tip=auto?'暂停轮播':'开始轮播');
 $('clock').checked=state.clock;$('hourrow').hidden=!state.clock;$('twelve').value=state.twelve?'12':'24';
 $('level').value=state.level;$('percent').textContent=state.level?state.level+'%':'关';
 $('speed').value=String(state.speed);$('offline').hidden=!live;
 if(sprite){const c=$('vignette').getContext('2d');c.clearRect(0,0,128,128);M.icon(c,sprite,current?.icon||shown,64,64,127)}
}
function show(mode){
 const change=mode!==shown;
 const blend=ready&&change&&!reduced&&state.level>0&&!document.hidden&&!!$('fade').animate;
 if(blend){
  flip?.cancel();freeze.drawImage($('art'),0,0);freeze.drawImage($('fx'),0,0);
  if($('panel').hidden)freeze.drawImage($('dial'),0,0)
 }
 shown=mode;sync();restartCycle();
 if(!ready)return;
 if(change){paintArt();drawFX()}
 drawClock();
 if(blend)flip=$('fade').animate([{opacity:1},{opacity:0}],{duration:580,easing:'cubic-bezier(.42,0,.38,1)'})
}
function cancel(key){if(jobs[key])jobs[key].abort()}
function setOffline(mode){
 if(!modes.includes(mode)&&mode!=='auto')return;
 ++weatherEpoch;++searchEpoch;cancel('weather');cancel('search');clearTimeout(weatherTimer);state.mode=mode;delete state.city;current=null;save();
 $('city').value='';$('choices').hidden=true;$('results').replaceChildren();choices=[];show(mode==='auto'?shown:mode);
 write('离线'+(mode==='auto'?'轮播':'演示')+'中，气温为示例值。')
}
async function online(url,key){
 cancel(key);let controller=new AbortController();jobs[key]=controller;
 const tm=setTimeout(()=>controller.abort(),10000);
 try{
 const r=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error(r.status);return await r.json()
 }finally{clearTimeout(tm);if(jobs[key]===controller)delete jobs[key]}
}
async function findCity(event){
 event.preventDefault();const mine=++searchEpoch;let q=$('city').value.trim();
 if(!q){write('请先输入城市名。');return}
 const name=q.length>=3?q.replace(/市$/,''):q;
 let requested=({'台北':'Taipei','臺北':'Taipei','東京':'Tokyo','澳门':'Macau','澳門':'Macau'})[name]||name;
 $('choices').hidden=true;write('正在查找城市…');
 try{
 let data=await online('https://geocoding-api.open-meteo.com/v1/search?language=zh&count=6&name='+encodeURIComponent(requested),'search');
 if(mine!==searchEpoch)return;
 choices=(data.results||[]).filter(validCity);$('results').replaceChildren();
 if(!choices.length){write('没有找到城市，可以试试拼音或英文名。');return}
 choices.forEach((place,i)=>{const o=document.createElement('option');o.textContent=Array.from(new Set([place.name,place.admin1,place.country].filter(Boolean))).join(' · ');o.value=String(i);$('results').append(o)});
 $('results').selectedIndex=0;$('choices').hidden=false;write('确认地区后，点「启用天气」。')
 }catch{if(mine===searchEpoch)write('城市查询失败，请重试或使用离线演示。')}
}
async function refresh(){
 const city=state.city;if(state.mode!=='live'||!validCity(city))return;
 const mine=++weatherEpoch;clearTimeout(weatherTimer);write('正在更新 '+city.name+' 的天气…');
 try{
 const data=await online('https://api.open-meteo.com/v1/forecast?latitude='+city.latitude+'&longitude='+city.longitude+'&current=temperature_2m,weather_code,is_day&timezone=auto','weather');
 if(mine!==weatherEpoch)return;
 const {weather_code:code,temperature_2m:temp,time:at,is_day:day}=data.current||{};
 if(!Number.isFinite(temp)||!Number.isFinite(code)||typeof at!=='string')throw Error('weather');
 current={...M.classify(code,temp,day),city:Array.from(city.name).slice(0,10).join(''),when:at.slice(11,16)};
 show(current.mode);write(city.name+' · '+current.status+' '+current.temp+'°C · 已更新 '+current.when+'（当地）')
 }catch{
 if(mine!==weatherEpoch)return;
 if(current){current.stale=true;write('更新失败，保留上次天气。30 分钟后重试。')}
 else{show('rain');write('天气获取失败，暂时显示小雨示例。30 分钟后重试。')}
 drawClock()
 }finally{if(mine===weatherEpoch)weatherTimer=setTimeout(refresh,1800000)}
}
function useCity(){
 const cho=choices[$('results').selectedIndex];if(!validCity(cho))return;
 state.city={name:cho.name,latitude:cho.latitude,longitude:cho.longitude};state.mode='live';current=null;save();$('city').value=cho.name;$('choices').hidden=true;show(shown);return refresh()
}
function hint(s){clearTimeout(tipTimer);$('hint').textContent=s;$('hint').hidden=false;tipTimer=setTimeout(()=>$('hint').hidden=true,2200)}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{hint('当前播放器不支持全屏')}}
function hideDock(){if(!keyboardFocus&&!overDock)$('dock').classList.add('sleep')}
let keyboardFocus=false,overDock=false;
function reveal(){clearTimeout(idle);$('dock').classList.remove('sleep');idle=setTimeout(hideDock,3700)}
function toggle(on){
 $('panel').hidden=$('shade').hidden=!on;body.classList.toggle('editing',on);$('dock').inert=on;
 $('settings').setAttribute('aria-expanded',String(on));overDock=false;
 if(on){$('close').focus({preventScroll:true});$('panel').scrollTop=0;flip?.cancel()}else{reveal();if(keyboardFocus)$('settings').focus({preventScroll:true})}
 restartCycle()
}
$('settings').onclick=()=>toggle(true);$('close').onclick=$('shade').onclick=()=>toggle(false);
$('dock').onpointerenter=e=>{if(e.pointerType==='mouse'){overDock=true;reveal()}};
$('dock').onpointerleave=()=>{overDock=false;reveal()};
$('dock').onfocusin=reveal;
$('search').onsubmit=findCity;$('use').onclick=useCity;
$('city').oninput=()=>{++searchEpoch;cancel('search');$('choices').hidden=true;choices=[];write('可以查找中文城市名、拼音或英文名。')};
buttons.forEach(b=>b.onclick=()=>{setOffline(b.dataset.mode);reveal()});
$('cycle').onclick=()=>{setOffline(state.mode==='auto'?shown:'auto');reveal()};
$('offline').onclick=()=>setOffline(shown);$('full').onclick=full;
document.addEventListener('fullscreenchange',()=>{
 const on=!!document.fullscreenElement;$('full').setAttribute('aria-pressed',String(on));
 $('full').setAttribute('aria-label',$('full').dataset.tip=on?'退出全屏':'全屏');reveal()
});
function updateClock(){save();sync();drawClock()}
$('clock').onchange=()=>{state.clock=$('clock').checked;updateClock()};
$('twelve').onchange=()=>{state.twelve=$('twelve').value==='12';updateClock()};
$('speed').onchange=()=>{state.speed=Number($('speed').value);save();restartCycle()};
$('level').oninput=()=>{state.level=Number($('level').value);save();sync();if(ready)drawFX();startFX()};
const step=dir=>setOffline(modes[(modes.indexOf(shown)+5+dir)%5]);
let start=null;
$('stage').onpointerdown=e=>{start=[e.clientX,e.clientY,e.pointerId,$('dock').classList.contains('sleep')]};
$('stage').onpointercancel=()=>start=null;
$('stage').onpointerup=e=>{
 if(!start||start[2]!==e.pointerId||e.button>0)return;
 const dx=e.clientX-start[0],dy=e.clientY-start[1],wasHidden=start[3];start=null;
 if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.3){step(dx<0?1:-1);reveal()}
 else if(Math.abs(dx)<12&&Math.abs(dy)<12){if(wasHidden)reveal();else hideDock()}
};
window.addEventListener('pointerdown',()=>{keyboardFocus=false},{passive:true,capture:true});
window.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'&&$('panel').hidden)reveal()},{passive:true});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!$('panel').hidden)toggle(false);else hideDock();return}
 if(e.key==='Tab'){
  keyboardFocus=true;reveal();
  if(!$('panel').hidden){
   const head=$('close'),tail=$('panel').querySelector('a');
   if(e.shiftKey&&document.activeElement===head){tail.focus();e.preventDefault()}
   else if(!e.shiftKey&&document.activeElement===tail){head.focus();e.preventDefault()}
  }
  return
 }
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 if(e.key===' '&&!/BUTTON|A/.test(e.target.tagName)){toggle($('panel').hidden);e.preventDefault();return}
 if(!$('panel').hidden)return;
 const idx='123450'.indexOf(e.key);
 if(idx>=0)setOffline(modes[idx]||'auto');
 else if(e.key==='ArrowLeft')step(-1);
 else if(e.key==='ArrowRight')step(1);
 else if(e.key.toLowerCase()==='f')full();
 else if(e.key.toLowerCase()==='h'){state.clock=!state.clock;updateClock()}
 else if(e.key.toLowerCase()==='s')toggle(true);
 else return;
 e.preventDefault();reveal()
});
window.addEventListener('resize',()=>{if(!resizer)resizer=requestAnimationFrame(()=>{resizer=0;resize()})});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){drawClock();startFX()}restartCycle()});
async function init(){
 sync();
 const names=['icons',...modes.flatMap(m=>['w-'+m,'p-'+m])];
 const fonts=document.fonts?Promise.allSettled([document.fonts.load('28px MoyuInk','墨羽'),document.fonts.load('124px MoyuTime','1234567890')]):Promise.resolve();
 await Promise.all([...names.map(async k=>art[k]=await fetchImage(k)),fonts]);
 sprite=art.icons;ready=true;resize();sync();keepTime();startFX();restartCycle();
 $('busy').hidden=true;body.classList.remove('loading');reveal();
 if(state.mode==='live'){$('city').value=state.city.name;refresh()}
 else write(state.mode==='auto'?'离线轮播中，气温为示例值。':'离线演示中，气温为示例值。')
}
init().catch(e=>{console.error(e);$('busy').textContent='请使用 Edge 或 Chrome 打开完整的 HTML 文件。'})
})();

