'use strict';
// Desktop, windows, boot sequence and secret ending.
let originalHTML='<!DOCTYPE html>'+document.documentElement.outerHTML;
if(location.protocol !== 'file:') fetch(location.href).then(r=>r.ok?r.text():Promise.reject()).then(t=>{originalHTML=t}).catch(()=>{});
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let sound=false, z=30, opened={}, unlocked=false, updateDone=false, videoBlob=null, videoURL='', toastTimer, jokeIndex=0, endingFrame=0;
const APPS=[['explorer','This Computer','▰'],['trash','Recycle Bin','▥'],['chrome','Google Chrome','●'],['youtube','YouTube','▶'],['calculator','Calculator','▦'],['notes','Notepad','▤'],['memory','Memory Archive','▤'],['evan','Evan.exe','⌘'],['update','2027 Update','⟳'],['terminal','Terminal','>_'],['vault','CLASSIFIED','◈'],['future','Future Post','✦']];
function audio(){if(!sound)return;try{const A=window.AudioContext||window.webkitAudioContext;const ctx=new A();const osc=ctx.createOscillator(),g=ctx.createGain();osc.type='sine';osc.frequency.value=570;g.gain.setValueAtTime(.045,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.12);osc.connect(g);g.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.13);osc.onended=()=>ctx.close()}catch{}}
function toast(s){$('toast').textContent=s;$('toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.display='none',3700)}
function setClock(){const d=new Date();$('clock').textContent=d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+'\n'+d.toLocaleDateString([], {month:'short',day:'numeric',year:'numeric'})}
setClock();setInterval(setClock,20000);
for(let i=0;i<54;i++){const s=document.createElement('span');s.className='star';s.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;width:'+(i%6===0?3:1)+'px;height:'+(i%6===0?3:1)+'px';$('stars').append(s)}
$('mumname').textContent=cfg.name;
$('loginname').textContent=cfg.name;
const allApps=[...APPS,['setup','Settings','⚙']];
let recycled=[];try{recycled=JSON.parse(localStorage.getItem('mumos-recycled')||'[]');if(!Array.isArray(recycled))recycled=[]}catch{}
let hiddenShortcuts=[];try{hiddenShortcuts=JSON.parse(localStorage.getItem('mumos-hidden-shortcuts')||'[]');if(!Array.isArray(hiddenShortcuts))hiddenShortcuts=[]}catch{}
const icons={explorer:'<span class="pc-monitor"></span>',trash:'<span class="pc-bin"><span>♻</span></span>',chrome:'<span class="chrome-fallback"><img src="https://www.google.com/chrome/static/images/chrome-logo.svg" alt="" onerror="this.remove()"></span>',youtube:'<span class="youtube-mark">▶</span>',calculator:'<span class="pc-calculator"><span></span><i></i></span>',notes:'<span class="pc-notepad"></span>',memory:'<span class="pc-folder"></span>',vault:'<span class="pc-folder locked">◈</span>',terminal:'<span class="pc-terminal">&gt;_</span>',setup:'<span class="pc-gear">⚙</span>',update:'<span class="pc-update">⟳</span>',future:'<span class="pc-mail">✉</span>',evan:'<span class="pc-exe">E</span>'};
const tile=([id,name,icon])=>'<span class="tile '+id+'">'+(icons[id]||esc(icon))+'</span>';
let selectedShortcut=null;
function desktopIcons(){$('apps').innerHTML=APPS.filter(a=>!hiddenShortcuts.includes(a[0])).map(a=>'<button class="app'+(selectedShortcut===a[0]?' selected':'')+'" data-app="'+a[0]+'" title="'+esc(a[1])+'" aria-label="'+esc(a[1])+'" aria-pressed="'+(selectedShortcut===a[0])+'">'+tile(a)+'<em>'+esc(a[1])+'</em></button>').join('');}
function persistShortcuts(){try{localStorage.setItem('mumos-recycled',JSON.stringify(recycled));localStorage.setItem('mumos-hidden-shortcuts',JSON.stringify(hiddenShortcuts))}catch{}}
function selectShortcut(id){selectedShortcut=id;document.querySelectorAll('#apps [data-app]').forEach(b=>{const active=b.dataset.app===id;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))})}
function recycleShortcut(id){if(!id||['trash','explorer'].includes(id))return;const a=APPS.find(a=>a[0]===id);if(!a||hiddenShortcuts.includes(id))return;hiddenShortcuts.push(id);recycled.push(id);persistShortcuts();selectedShortcut=null;desktopIcons();refresh('trash');toast(a[1]+' shortcut moved to Recycle Bin.')}
function restoreShortcut(id){recycled=recycled.filter(x=>x!==id);hiddenShortcuts=hiddenShortcuts.filter(x=>x!==id);persistShortcuts();desktopIcons();refresh('trash');toast('Shortcut restored.')}
function resetShortcuts(){recycled=[];hiddenShortcuts=[];persistShortcuts();desktopIcons();refresh('trash');toast('Desktop shortcuts restored.')}
desktopIcons();
$('dock').innerHTML=allApps.filter(a=>['explorer','chrome','calculator','notes','memory','terminal','vault','setup'].includes(a[0])).map(a=>'<button class="dockbtn" data-app="'+a[0]+'" aria-label="'+esc(a[1])+'" title="'+esc(a[1])+'">'+tile(a)+'</button>').join('');
function populateStart(q=''){const found=allApps.filter(a=>a[1].toLowerCase().includes(q.toLowerCase()));$('startapps').innerHTML=found.length?found.map(a=>'<button data-app="'+a[0]+'">'+tile(a)+'<span>'+esc(a[1])+'</span></button>').join(''):'<p>No matching apps.</p>'}
populateStart();
function closeMenus(){$('startmenu').hidden=true;$('contextmenu').hidden=true;$('startbtn').setAttribute('aria-expanded','false')}
$('startbtn').onclick=()=>{const show=$('startmenu').hidden;closeMenus();$('startmenu').hidden=!show;$('startbtn').setAttribute('aria-expanded',String(show));if(show){$('appsearch').value='';populateStart()}};
$('appsearch').oninput=e=>populateStart(e.target.value);
$('appsearch').onkeydown=e=>{if(e.key==='Enter')$('startapps').querySelector('button')?.click()};
let pointerType='mouse',holdTimer,holdPoint,held=false;
document.addEventListener('pointerdown',e=>{pointerType=e.pointerType||'mouse';held=false;const app=e.target.closest('#apps [data-app]');if(pointerType==='touch'&&app){holdPoint=[e.clientX,e.clientY];holdTimer=setTimeout(()=>{held=true;app.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:holdPoint[0],clientY:holdPoint[1]}))},550)}});
document.addEventListener('pointermove',e=>{if(holdPoint&&Math.hypot(e.clientX-holdPoint[0],e.clientY-holdPoint[1])>12){clearTimeout(holdTimer);holdPoint=null}});
['pointerup','pointercancel'].forEach(type=>document.addEventListener(type,()=>{clearTimeout(holdTimer);holdPoint=null}));

document.addEventListener('click',e=>{const app=e.target.closest('[data-app]');if(app){if(held){held=false;return}const id=app.dataset.app;if(app.classList.contains('dockbtn')&&opened[id]?.style.display!=='none'&&app.classList.contains('active')){opened[id].style.display='none';app.classList.remove('active');return}if(app.classList.contains('app')&&pointerType==='mouse'&&e.detail!==0){selectShortcut(id);if(e.detail>=2)openApp(id);return}openApp(id);return}if(e.target.id==='workspace'||e.target.id==='apps')selectShortcut(null);if(!e.target.closest('#startmenu,#startbtn,#contextmenu'))closeMenus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenus();selectShortcut(null)}if(e.key==='Delete'&&selectedShortcut&&document.activeElement?.closest('#apps')){e.preventDefault();recycleShortcut(selectedShortcut)}});
$('setup').onclick=()=>openApp('setup');
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'♫':'♩';$('sound').title=sound?'Sounds on':'Sounds off';audio()};
let contextShortcut=null;
$('workspace').addEventListener('contextmenu',e=>{if(e.target.closest('.win'))return;e.preventDefault();closeMenus();const app=e.target.closest('#apps [data-app]');contextShortcut=app?.dataset.app||null;if(contextShortcut)selectShortcut(contextShortcut);const menu=$('contextmenu');menu.innerHTML=contextShortcut?'<button data-context="open">Open</button>'+(!['explorer','trash'].includes(contextShortcut)?'<button data-context="recycle">Move shortcut to Recycle Bin</button>':''):'<button data-context="explorer">Open file explorer</button><button data-context="refresh">Restore desktop shortcuts</button><button data-context="setup">Personalize gift</button>';menu.hidden=false;menu.style.left=Math.max(0,Math.min(e.clientX,window.innerWidth-menu.offsetWidth-8))+'px';menu.style.top=Math.max(0,Math.min(e.clientY,window.innerHeight-menu.offsetHeight-63))+'px'});
$('contextmenu').onclick=e=>{const action=e.target.closest('[data-context]')?.dataset.context;if(!action)return;closeMenus();if(action==='refresh')resetShortcuts();else if(action==='open')openApp(contextShortcut);else if(action==='recycle')recycleShortcut(contextShortcut);else openApp(action)};
function closeWindows(){Object.values(opened).forEach(w=>w.remove());opened={};document.querySelectorAll('.dockbtn').forEach(b=>b.classList.remove('open','active'));unlocked=false;updateDone=false}
$('restart').onclick=()=>{closeMenus();closeWindows();boot()};
$('shutdown').onclick=()=>{closeMenus();closeWindows();$('offscreen').hidden=false};
$('poweron').onclick=()=>{$('offscreen').hidden=true;boot()};
$('signin').onclick=()=>{$('login').hidden=true;audio()};
function focusWindow(w,id){w.style.zIndex=++z;document.querySelectorAll('.dockbtn').forEach(b=>b.classList.toggle('active',b.dataset.app===id))}
function openApp(id){
  closeMenus();audio();
  if(opened[id]){const w=opened[id];w.style.display='flex';focusWindow(w,id);return}
  const w=document.createElement('section');w.className='win';w.setAttribute('aria-label',allApps.find(a=>a[0]===id)?.[1]||'Settings');
  const work=$('workspace'), width=Math.min(650,work.clientWidth-28);
  w.style.left=Math.max(14,Math.min((work.clientWidth-width)/2+(Object.keys(opened).length%3)*16,work.clientWidth-width-14))+'px';
  w.style.top=(18+(Object.keys(opened).length%3)*20)+'px';
  w.innerHTML='<div class="bar"><strong>'+esc(allApps.find(a=>a[0]===id)?.[2]||'⚙')+' '+esc(w.getAttribute('aria-label'))+'</strong><div class="controls"><button data-min aria-label="Minimize">−</button><button data-max aria-label="Maximize or restore">□</button><button data-close aria-label="Close">×</button></div></div><div class="pane"></div><div class="resizehandle" aria-hidden="true"></div>';
  work.append(w);opened[id]=w;document.querySelector('#dock [data-app="'+id+'"]')?.classList.add('open');focusWindow(w,id);
  w.onpointerdown=()=>focusWindow(w,id);
  w.querySelector('[data-close]').onclick=()=>{w.remove();delete opened[id];document.querySelector('#dock [data-app="'+id+'"]')?.classList.remove('open','active')};
  w.querySelector('[data-min]').onclick=()=>{w.style.display='none';document.querySelector('#dock [data-app="'+id+'"]')?.classList.remove('active')};
  const maximize=()=>w.classList.toggle('full');
  w.querySelector('[data-max]').onclick=maximize;
  const bar=w.querySelector('.bar');bar.ondblclick=e=>{if(!e.target.closest('button'))maximize()};
  bar.onpointerdown=e=>{if(e.target.closest('button')||w.classList.contains('full'))return;bar.setPointerCapture(e.pointerId);const dx=e.clientX-w.offsetLeft,dy=e.clientY-w.offsetTop;bar.onpointermove=ev=>{w.style.left=Math.max(0,Math.min(work.clientWidth-w.offsetWidth,ev.clientX-dx))+'px';w.style.top=Math.max(0,Math.min(work.clientHeight-50,ev.clientY-dy))+'px'};bar.onpointerup=bar.onpointercancel=()=>{bar.onpointermove=null}};
  const handle=w.querySelector('.resizehandle');handle.onpointerdown=e=>{if(w.classList.contains('full'))return;handle.setPointerCapture(e.pointerId);let x=e.clientX,y=e.clientY,ww=w.offsetWidth,hh=w.offsetHeight;handle.onpointermove=ev=>{w.style.width=Math.max(Math.min(280,work.clientWidth),Math.min(work.clientWidth-w.offsetLeft,ww+ev.clientX-x))+'px';w.style.height=Math.max(180,Math.min(work.clientHeight-w.offsetTop,hh+ev.clientY-y))+'px'};handle.onpointerup=handle.onpointercancel=()=>handle.onpointermove=null};
  render(id,w.querySelector('.pane'));
}
const refresh=id=>{if(opened[id])render(id,opened[id].querySelector('.pane'))};
if(window.MUMOS_VIDEO){fetch(window.MUMOS_VIDEO).then(r=>r.blob()).then(attach).catch(()=>{})}else getVideo().then(f=>{if(f){attach(f);refresh('setup')}}).catch(()=>{});
let bootTimer;function boot(){closeMenus();$('login').hidden=true;$('offscreen').hidden=true;clearInterval(bootTimer);$('boot').style.display='flex';$('boottext').textContent='';$('progress').style.width='0';const lines=['Initializing MumOS 2027…','Importing memories from 2026…','Optimizing happiness…','Attempting to uninstall Evan’s mathematics obsession…','ERROR: Critical system dependency.','Boot successful.'];let i=0;bootTimer=setInterval(()=>{$('boottext').textContent+=lines[i]+'\n';$('progress').style.width=(++i/lines.length*100)+'%';if(i===lines.length){clearInterval(bootTimer);bootTimer=setTimeout(finishBoot,750)}},520)}function finishBoot(){clearInterval(bootTimer);clearTimeout(bootTimer);$('boot').style.display='none';$('loginname').textContent=cfg.name;$('login').hidden=false}$('skip').onclick=finishBoot;boot();
function end(){if($('ending').style.display==='flex')return;$('endmessage').textContent=cfg.ending;$('ending').style.display='flex';audio();const c=$('fireworks'),ctx=c.getContext('2d');const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let particles=[],last=0;function size(){c.width=c.clientWidth;c.height=c.clientHeight}size();function fireworks(t){if(!$('ending').style.display||$('ending').style.display==='none')return;ctx.fillStyle='rgba(18,32,46,.18)';ctx.fillRect(0,0,c.width,c.height);if(t-last>600){last=t;const x=c.width*(.12+Math.random()*.76),y=c.height*(.12+Math.random()*.63),color=['#f4d49b','#a7d8c8','#d8a6d7','#f1aa9c'][Math.floor(Math.random()*4)];for(let i=0;i<60;i++){const a=Math.random()*Math.PI*2,s=1+Math.random()*4;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,color})}}particles=particles.filter(p=>p.life>0);for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.025;p.life-=.012;ctx.globalAlpha=p.life;ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,2.5,2.5)}ctx.globalAlpha=1;endingFrame=requestAnimationFrame(fireworks)}if(!reduced){endingFrame=requestAnimationFrame(fireworks)}}
$('back').onclick=()=>{$('ending').style.display='none';cancelAnimationFrame(endingFrame)};
window.addEventListener('resize',()=>Object.values(opened).forEach(w=>{w.style.left=Math.max(0,Math.min(w.offsetLeft,$('workspace').clientWidth-w.offsetWidth))+'px';w.style.top=Math.max(0,Math.min(w.offsetTop,$('workspace').clientHeight-55))+'px'}));


