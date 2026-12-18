const $=s=>document.querySelector(s),B=document.body,v=$('#v'),view=$('#view');
const cfg={theme:'white',click:true};
try{Object.assign(cfg,JSON.parse(localStorage.ipod||'{}'))}catch{}
let lib=[],cur=0,stack=[{id:'main',i:0}],npOpen=false,mode='volume',ac;
const top_=()=>stack.at(-1);
function items(id){
 if(id==='main')return[['Videos',()=>go('videos')],['Now Playing',()=>play(cur,false)],['Add Videos',pick],['Settings',()=>go('settings')]];
 if(id==='settings')return[[`Theme: ${cfg.theme}`,()=>{const a=['white','black','silver'];cfg.theme=a[(a.indexOf(cfg.theme)+1)%3];save()}],[`Clicker Sound: ${cfg.click?'On':'Off'}`,()=>{cfg.click=!cfg.click;save()}],['Clear Library',clear]];
 return lib.map((m,i)=>[m.name,()=>play(i),m.art])}
function render(anim){const s=top_(),list=items(s.id);s.i=Math.max(0,Math.min(s.i,list.length-1));
 $('#title').textContent={main:'iPod',videos:'Videos',settings:'Settings'}[s.id];
 view.className='';if(anim){void view.offsetWidth;view.className=anim}
 if(!list.length){view.innerHTML='<p class="empty">No videos yet.<br>Choose Add Videos.</p>';return}
 const ul=document.createElement('ul');list.forEach(([n,fn,art],i)=>{const li=document.createElement('li');if(i===s.i)li.className='on';if(art){const im=new Image();im.src=art;li.append(im)}
  const sp=document.createElement('span');sp.textContent=n;li.append(sp,'›');li.onclick=()=>{s.i=i;fn();if(!npOpen)render()};ul.append(li)});
 view.replaceChildren(ul);ul.children[s.i].scrollIntoView({block:'nearest'})}
function go(id){stack.push({id,i:id==='videos'?cur:0});render('push')}
function showNP(on){npOpen=on;$('#np').hidden=!on;if(on)$('#title').textContent='Now Playing'}
function play(i,start=true){const m=lib[i];if(!m)return;const changed=i!==cur||v.src!==m.url;cur=i;showNP(true);mode='volume';
 $('#name').textContent=`${i+1}/${lib.length} ${m.name}`;
 if(changed){v.pause();v.src=m.url;v.load()}
 if(start)v.play().catch(()=>{});tick()}
const fmt=t=>isFinite(t)?`${t/60|0}:${String(t%60|0).padStart(2,'0')}`:'0:00';
function tick(showVol){const d=v.duration||0;$('#meter i').style.width=(showVol?v.volume:d?v.currentTime/d:0)*100+'%';
 $('#time').textContent=showVol?`Volume ${Math.round(v.volume*100)}%`:`${mode==='scrub'?'Seek ':''}${fmt(v.currentTime)} / -${fmt(d-v.currentTime)}`;
 $('#state').textContent=v.paused?'❚❚':'▶'}
v.ontimeupdate=v.onplay=v.onpause=v.onloadedmetadata=()=>tick();v.onended=()=>skip(1);
const toggle=()=>{if(!lib.length)return;v.paused?v.play().catch(()=>{}):v.pause()};
const skip=d=>npOpen&&lib.length?play((cur+d+lib.length)%lib.length):scroll(d);
const seek=s=>{if(v.duration)v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+s))};
function beep(){if(!cfg.click)return;ac??=new(window.AudioContext||webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=2200;g.gain.setValueAtTime(.05,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.015);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.02)}
function scroll(d){beep();if(npOpen){if(mode==='scrub'){seek(d*5);tick()}else{v.volume=Math.max(0,Math.min(1,v.volume+d*.05));tick(true)}return}top_().i+=d;render()}
function press(k){beep();if(k==='menu'){if(npOpen)showNP(false);else if(stack.length>1)stack.pop();render('pop')}
 else if(k==='play')toggle();else if(k==='prev')skip(-1);else if(k==='next')skip(1);
 else if(npOpen){mode=mode==='scrub'?'volume':'scrub';tick()}else{items(top_().id)[top_().i]?.[1]();if(!npOpen)render()}}
function save(){try{localStorage.ipod=JSON.stringify(cfg)}catch{}B.className=cfg.theme+(B.classList.contains('used')?' used':'');render()}
const pick=()=>$('#file').click();
function thumb(m){const t=document.createElement('video');t.muted=true;t.playsInline=true;t.preload='auto';t.src=m.url;
 t.onloadedmetadata=()=>t.currentTime=Math.min(2,t.duration/10||0);
 t.onseeked=()=>{if(t.videoWidth){const c=document.createElement('canvas');c.width=84;c.height=63;c.getContext('2d').drawImage(t,0,0,84,63);m.art=c.toDataURL('image/jpeg',.7);if(!npOpen)render()}t.removeAttribute('src');t.load()};t.load()}
function add(files){const a=[...files].filter(f=>/^video\//.test(f.type)||/\.(mp4|webm|m4v)$/i.test(f.name));if(!a.length)return;
 a.forEach(f=>{const m={name:f.name.replace(/\.\w+$/,''),url:URL.createObjectURL(f)};lib.push(m);thumb(m)});
 showNP(false);stack=[{id:'main',i:0}];go('videos')}
function clear(){v.pause();v.removeAttribute('src');v.load();lib.forEach(m=>URL.revokeObjectURL(m.url));lib=[];cur=0}
$('#file').onchange=e=>{add(e.target.files);e.target.value=''};$('#pill').onclick=pick;
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();add(e.dataTransfer.files)});
$('#full').onclick=()=>(v.requestFullscreen||v.webkitEnterFullscreen)?.call(v);
// Click wheel
const w=$('#wheel');let p=null;
const angle=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
w.onpointerdown=e=>{e.preventDefault();w.setPointerCapture(e.pointerId);const k=e.target.dataset.k;p={k,a:angle(e),sum:0,moved:0,held:false};
 if(npOpen&&(k==='prev'||k==='next'))p.t=setTimeout(()=>{p.held=true;p.r=setInterval(()=>seek(k==='next'?5:-5),200)},500)};
w.onpointermove=e=>{if(!p||p.k==='ok')return;const a=angle(e),d=((a-p.a+540)%360)-180;p.a=a;p.sum+=d;p.moved+=Math.abs(d);if(p.moved>10)clearTimeout(p.t);
 while(Math.abs(p.sum)>=20){const s=Math.sign(p.sum);p.sum-=s*20;scroll(s)}};
w.onpointerup=w.onpointercancel=e=>{if(!p)return;clearTimeout(p.t);clearInterval(p.r);if(e.type==='pointerup'&&p.k&&!p.held&&p.moved<10)press(p.k);p=null};
w.onclick=e=>{if(e.detail===0&&e.target.dataset.k)press(e.target.dataset.k)};
addEventListener('keydown',e=>{const k={Enter:'ok',' ':'play',Escape:'menu',ArrowLeft:'prev',ArrowRight:'next'}[e.key];
 if(k){e.preventDefault();press(k)}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();scroll(e.key==='ArrowUp'?-1:1)}});
let wt=0;addEventListener('wheel',e=>{if(Date.now()-wt>70){wt=Date.now();scroll(Math.sign(e.deltaY))}});
// 3D tilt follows the pointer (not while spinning the wheel)
const pod=$('#ipod');addEventListener('pointermove',e=>{if(p)return;pod.style.setProperty('--ry',(e.clientX/innerWidth-.5)*16+'deg');pod.style.setProperty('--rx',(.5-e.clientY/innerHeight)*12+'deg')});
addEventListener('pointerdown',()=>B.classList.add('used'),true);
setInterval(()=>$('#clock').textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}),1000);
save();
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js');
