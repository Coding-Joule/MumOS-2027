'use strict';
// Personalization, local video storage and offline export.
function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open('MumOS2027',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function saveVideo(file){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('files','readwrite');tx.objectStore('files').put(file,'video');tx.oncomplete=()=>{d.close();resolve()};tx.onerror=()=>{d.close();reject(tx.error)}})}
async function getVideo(){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('files');const r=tx.objectStore('files').get('video');r.onsuccess=()=>{d.close();resolve(r.result)};r.onerror=()=>{d.close();reject(r.error)}})}
function attach(file){if(videoURL)URL.revokeObjectURL(videoURL);videoBlob=file;videoURL=URL.createObjectURL(file);refresh('vault')}
function setupPane(p){p.innerHTML='<div class="tag">Developer tools</div><h2>Make it yours, Evan.</h2><p class="sub">Edit the gift here, attach your video, then restart when you’re ready. Everything stays in this browser unless you export it.</p><form id="configform"><label class="field">What should the desktop call Mum?<input name="name" value="'+esc(cfg.name)+'" required></label><label class="field">Memory archive (one title | memory per line)<textarea name="memories">'+esc(cfg.memories.map(m=>m.title+' | '+m.body.replace(/\n/g,' ')).join('\n'))+'</textarea></label>'+[15,25,40].map((a,i)=>'<label class="field">Future Evan, age '+a+'<textarea name="future'+i+'">'+esc(cfg.future[i])+'</textarea></label>').join('')+'<label class="field">Classified password<input name="password" value="'+esc(cfg.password)+'" required></label><label class="field">Password clue<input name="clue" value="'+esc(cfg.clue)+'" required></label><label class="field">Evan.exe jokes (one per line)<textarea name="jokes">'+esc(cfg.jokes.join('\n'))+'</textarea></label><label class="field">Final New Year message<textarea name="ending">'+esc(cfg.ending)+'</textarea></label><button class="primary">Save personalization</button></form><hr style="margin:25px 0;border:0;border-top:1px solid #ccd9d2"><h2>Attach your video</h2><p class="hint">Choose an MP4 or MOV from Files or Photos. The video is stored on this device, not uploaded to a server.</p><input type="file" accept="video/*" id="file"><p class="status" id="fileStatus">'+(videoBlob?'Video attached: '+esc(videoBlob.name||'personal video'):'No video attached yet.')+'</p><div class="actions"><button class="secondary" id="previewvideo">Preview classified</button><button class="primary" id="giftmode">Restart for Mum</button></div><p class="hint">Open this site in the same browser to keep your edits and video. To move the gift, you can export a standalone HTML file below (large videos may exceed device memory).</p><button class="secondary" id="export">Export offline gift</button><p class="status" id="exportstatus"></p>';
const form=p.querySelector('form');function save(){const f=new FormData(form);cfg={...cfg,name:String(f.get('name')).trim()||'Mum',memories:String(f.get('memories')).split('\n').filter(s=>s.trim()).map(s=>{const a=s.indexOf('|');return a<0?{title:'Memory',body:s.trim()}:{title:s.slice(0,a).trim(),body:s.slice(a+1).trim()}}),future:[0,1,2].map(i=>String(f.get('future'+i))),password:String(f.get('password')).trim()||'evan',clue:String(f.get('clue')),jokes:String(f.get('jokes')).split('\n').filter(s=>s.trim()),ending:String(f.get('ending'))};try{localStorage.setItem('mumos-config',JSON.stringify(cfg))}catch{toast('Browser storage unavailable; edits are temporary.')} $('mumname').textContent=cfg.name;$('loginname').textContent=cfg.name;unlocked=false;['memory','evan','vault','future'].forEach(refresh)}
form.onsubmit=e=>{e.preventDefault();save();toast('Personalization saved.')};p.querySelector('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;attach(f);const s=p.querySelector('#fileStatus');s.textContent='Attaching '+f.name+'…';try{await saveVideo(f);s.textContent='Video saved: '+f.name;toast('Private video attached.')}catch{s.textContent='Video attached for this session only. Storage limit or permission prevented saving.'}};p.querySelector('#previewvideo').onclick=()=>{save();unlocked=true;openApp('vault');refresh('vault')};p.querySelector('#giftmode').onclick=()=>{save();Object.keys(opened).forEach(k=>{opened[k].remove();delete opened[k]});document.querySelectorAll('.dockbtn').forEach(b=>b.classList.remove('open'));unlocked=false;updateDone=false;boot()};p.querySelector('#export').onclick=async()=>{save();const s=p.querySelector('#exportstatus');s.textContent='Preparing your offline gift…';try{let data='';if(videoBlob){if(videoBlob.size>150*1024*1024)throw Error('Video is over 150 MB. Use the same browser or compress the video first.');data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(videoBlob)})}const html=await buildOfflineHTML(cfg,data);const url=URL.createObjectURL(new Blob([html],{type:'text/html'}));const a=document.createElement('a');a.href=url;a.download='MumOS-2027.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);s.textContent='Export ready. Open the HTML file in a browser.'}catch(e){s.textContent='Export failed: '+e.message}}}

async function buildOfflineHTML(settings, videoData) {
  // Load the actual page source, then embed all relative assets for offline use.
  let html = originalHTML;
  if (!html) html = await fetch(location.href).then(r => {
    if (!r.ok) throw new Error('Cannot read page source.');
    return r.text();
  });
  const assets = ['config.js','apps.js','setup.js','script.js'];
  if (html.includes('href="style.css"')) {
    const contents = await Promise.all(['style.css', ...assets].map(name =>
      fetch(new URL(name, location.href)).then(r => {
        if (!r.ok) throw new Error('Missing file: '+name);
        return r.text();
      })
    ));
    html = html.replace('<link rel="stylesheet" href="style.css">', () => '<style>'+contents[0]+'</style>');
    assets.forEach((name,i) => {
      const tag = '<script src="'+name+'"></'+'script>';
      html = html.replace(tag, () => '<script>'+contents[i+1]+'</'+'script>');
    });
  }
  const safe = value => JSON.stringify(value).replace(/</g,'\\u003c');
  const injected = '<script>window.MUMOS_IMPORTED='+safe(settings)+';window.MUMOS_VIDEO='+safe(videoData)+';</'+'script>';
  return html.replace('<head>', () => '<head>'+injected);
}



