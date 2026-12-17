const $=s=>document.querySelector(s),B=document.body,v=$('#v'),view=$('#view');
const cfg={theme:'white',click:true,light:true,scan:true,filter:false};
try{Object.assign(cfg,JSON.parse(localStorage.ipod||'{}'))}catch{}
// Procedural demo artwork
function demo(i){const c=document.createElement('canvas');c.width=320;c.height=240;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,320,240),h=[205,300,95][i];
 g.addColorStop(0,`hsl(${h},90%,75%)`);g.addColorStop(.5,`hsl(${h},80%,35%)`);g.addColorStop(1,'#dde');x.fillStyle=g;x.fillRect(0,0,320,240);x.strokeStyle='#fff9';x.lineWidth=2;
 for(let r=10;r<=90;r+=20){x.beginPath();x.ellipse(160,120,r,90,0,0,7);x.stroke();x.beginPath();x.ellipse(160,120,90,r,0,0,7);x.stroke()}
 for(let y=190;y<240;y+=9)x.fillRect(0,y,320,(y-180)/12);return c.toDataURL()}
let lib=['Globe Trotter','Chrome Dreams','Halftone FM'].map((n,i)=>({name:n,art:demo(i)}));
let cur=0,stack=[{id:'main',i:0}],npOpen=false,mode='volume',idle,ac;
const top_=()=>stack.at(-1);
function items(id){
 if(id==='main')return[['Videos',()=>go('videos')],['Cover Flow',()=>go('flow')],['Now Playing',()=>play(cur,false)],['Shuffle Videos',()=>play(Math.random()*lib.length|0)],['Add MP4 Files',pick],['Settings',()=>go('settings')]];
 if(id==='settings'){const t=(label,k)=>[`${label}: ${cfg[k]?'On':'Off'}`,()=>{cfg[k]=!cfg[k];save()}];
  return[[`Theme: ${cfg.theme}`,()=>{const a=['white','black','silver'];cfg.theme=a[(a.indexOf(cfg.theme)+1)%3];save()}],t('Clicker Sound','click'),t('Backlight Timer','light'),t('LCD Scanlines','scan'),t('Retro Filter','filter'),['Clear Library',clear]]}
 return lib.map((m,i)=>[m.name,()=>play(i),m.art])}
function render(anim){const s=top_(),list=items(s.id);s.i=Math.max(0,Math.min(s.i,list.length-1));
 $('#title').textContent={main:'iPod',videos:'Videos',flow:'Cover Flow',settings:'Settings'}[s.id];
 view.className='';if(anim){void view.offsetWidth;view.className=anim}
 if(!list.length){view.textContent='No videos. Choose Add MP4 Files.';return}
 if(s.id==='flow'){let f=$('#flow');if(!f||f.children.length!==list.length+1){view.innerHTML='<div id="flow"></div>';f=$('#flow');lib.forEach(m=>{const im=new Image();im.src=m.art;f.append(im)});f.append(document.createElement('p'))}
  [...f.querySelectorAll('img')].forEach((im,i)=>{const d=i-s.i,q=Math.sign(d);im.style.transform=`translateX(${d?q*75+d*22:0}%) rotateY(${-q*60}deg) scale(${d?.8:1.1})`;im.style.zIndex=99-Math.abs(d);im.onclick=()=>{d?(s.i=i,render()):play(i)}});
  f.lastChild.textContent=lib[s.i].name;return}
 const ul=document.createElement('ul');list.forEach(([n,fn,art],i)=>{const li=document.createElement('li');if(i===s.i)li.className='on';if(art){const im=new Image();im.src=art;li.append(im)}
  const sp=document.createElement('span');sp.textContent=n;li.append(sp,'›');li.onclick=()=>{s.i=i;fn();if(!npOpen)render()};ul.append(li)});
 view.replaceChildren(ul);ul.children[s.i].scrollIntoView({block:'nearest'})}
function go(id){stack.push({id,i:id==='flow'||id==='videos'?cur:0});render('push')}
function showNP(on){npOpen=on;$('#np').hidden=!on;if(on)$('#title').textContent='Now Playing'}
function play(i,start=true){const m=lib[i];if(!m)return;const changed=i!==cur||(m.url&&v.src!==m.url);cur=i;showNP(true);mode='volume';
 $('#name').textContent=`${i+1}/${lib.length} ${m.name}`;$('#art').hidden=!!m.url&&!m.audio;
 $('#art').getContext('2d').clearRect(0,0,320,240);const im=new Image();im.onload=()=>$('#art').getContext('2d').drawImage(im,0,0,320,240);im.src=m.art;
 if(changed){v.pause();m.url?v.src=m.url:v.removeAttribute('src');v.load()}
 if(start&&m.url)v.play().catch(()=>{});tick()}
const fmt=t=>isFinite(t)?`${t/60|0}:${String(t%60|0).padStart(2,'0')}`:'0:00';
function tick(showVol){const d=v.duration||0;$('#meter i').style.width=(showVol?v.volume:d?v.currentTime/d:0)*100+'%';
 $('#time').textContent=!lib[cur]?.url?'Demo: add a video':showVol?`Volume ${Math.round(v.volume*100)}%`:`${mode==='scrub'?'Seek ':''}${fmt(v.currentTime)} / -${fmt(d-v.currentTime)}`;
 $('#state').textContent=v.paused?'❚❚':'▶'}
v.ontimeupdate=v.onplay=v.onpause=v.onloadedmetadata=()=>tick();v.onended=()=>skip(1);
const toggle=()=>{if(!lib[cur]?.url)return;v.paused?v.play().catch(()=>{}):v.pause()};
const skip=d=>lib.length&&npOpen?play((cur+d+lib.length)%lib.length):scroll(d);
const seek=s=>{if(v.duration)v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+s))};
function beep(){if(!cfg.click)return;ac??=new(window.AudioContext||webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=2200;g.gain.setValueAtTime(.05,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.015);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.02)}
function scroll(d){beep();if(npOpen){if(mode==='scrub'){seek(d*5);tick()}else{v.volume=Math.max(0,Math.min(1,v.volume+d*.05));tick(true)}return}top_().i+=d;render()}
function press(k){beep();if(k==='menu'){if(npOpen)showNP(false);else if(stack.length>1)stack.pop();render('pop')}
 else if(k==='play')toggle();else if(k==='prev')skip(-1);else if(k==='next')skip(1);
 else if(npOpen){mode=mode==='scrub'?'volume':'scrub';tick()}else{items(top_().id)[top_().i]?.[1]();if(!npOpen)render()}}
function wake(){B.classList.remove('dim');clearTimeout(idle);if(cfg.light)idle=setTimeout(()=>v.paused&&B.classList.add('dim'),20000)}
function save(){try{localStorage.ipod=JSON.stringify(cfg)}catch{}B.className=[cfg.theme,cfg.scan&&'scan',cfg.filter&&'filter',B.classList.contains('used')&&'used'].filter(Boolean).join(' ');wake()}
const pick=()=>$('#file').click();
function thumb(m){const t=document.createElement('video');t.muted=true;t.playsInline=true;t.preload='auto';t.src=m.url;
 t.onloadedmetadata=()=>t.currentTime=Math.min(2,t.duration/10||0);
 t.onseeked=()=>{if(t.videoWidth){const c=document.createElement('canvas');c.width=320;c.height=240;c.getContext('2d').drawImage(t,0,0,320,240);m.art=c.toDataURL('image/jpeg',.7);if(!npOpen){view.innerHTML='';render()}}t.removeAttribute('src');t.load()};t.load()}
function add(files){const a=[...files].filter(f=>/^(video|audio)\//.test(f.type)||/\.(mp4|webm|m4a|mp3)$/i.test(f.name));if(!a.length)return;
 lib=lib.filter(m=>m.url);a.forEach(f=>{const m={name:f.name.replace(/\.\w+$/,''),url:URL.createObjectURL(f),audio:/^audio|\.(mp3|m4a)$/i.test(f.type||f.name),art:demo(lib.length%3)};lib.push(m);if(!m.audio)thumb(m)});
 cur=0;showNP(false);stack=[{id:'main',i:0}];go('videos')}
function clear(){v.pause();v.removeAttribute('src');v.load();lib.forEach(m=>m.url&&URL.revokeObjectURL(m.url));lib=[];cur=0}
$('#file').onchange=e=>{add(e.target.files);e.target.value=''};$('#pill').onclick=pick;
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();add(e.dataTransfer.files)});
$('#full').onclick=()=>(v.requestFullscreen||v.webkitEnterFullscreen)?.call(v);
// Click wheel: rotation scrolls, a still press is a button, holding prev/next seeks
const w=$('#wheel');let p=null;
const angle=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
w.onpointerdown=e=>{e.preventDefault();w.setPointerCapture(e.pointerId);const k=e.target.dataset.k;p={k,a:angle(e),sum:0,moved:0,held:false};
 if(npOpen&&(k==='prev'||k==='next'))p.t=setTimeout(()=>{p.held=true;p.r=setInterval(()=>seek(k==='next'?5:-5),200)},500)};
w.onpointermove=e=>{if(!p||p.k==='ok')return;const a=angle(e),d=((a-p.a+540)%360)-180;p.a=a;p.sum+=d;p.moved+=Math.abs(d);if(p.moved>10)clearTimeout(p.t);
 while(Math.abs(p.sum)>=20){const s=Math.sign(p.sum);p.sum-=s*20;scroll(s)}};
w.onpointerup=w.onpointercancel=e=>{if(!p)return;clearTimeout(p.t);clearInterval(p.r);if(e.type==='pointerup'&&p.k&&!p.held&&p.moved<10)press(p.k);p=null};
w.onclick=e=>{if(e.detail===0&&e.target.dataset.k)press(e.target.dataset.k)};
addEventListener('keydown',e=>{const k={Enter:'ok',' ':'play',Escape:'menu',ArrowLeft:'prev',ArrowRight:'next'}[e.key];
 if(k){e.preventDefault();press(k)}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();scroll(e.key==='ArrowUp'?-1:1)}wake()});
let wt=0;addEventListener('wheel',e=>{if(Date.now()-wt>70){wt=Date.now();scroll(Math.sign(e.deltaY))}wake()});
addEventListener('pointerdown',()=>{B.classList.add('used');wake()},true);
setInterval(()=>$('#clock').textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}),1000);
save();render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js');
