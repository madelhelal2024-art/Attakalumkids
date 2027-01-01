'use strict';
const {slides,order}=window.DECK;
const $=s=>document.getElementById(s), stage=$('stage'), art=$('slide-image'), hits=$('hotspots'), audio=$('audio');
const arab=n=>Number(n).toLocaleString('ar-EG',{useGrouping:false});
const imageFor=id=>'slides/'+String(id).padStart(3,'0')+'.webp';
const sections=[
 ['عن السلسلة',[1,2,62,3,4,5,6]],['المستويات والكتب',[7,63,8,9,10,11,12,13,14,15]],['نموذج الدرس',[16,39,40,41,42,43,17]],['المراجعات والأنشطة',[26,68,69,70,18,19,24,25,22,20,21,23]],['المواد المصاحبة والساعات',[27,28,29]]];
let current=1,anchor=1,stack=[],activeAudio='',activeAudioButton=null,activeVideo=null,zoom=1,toastTimer=0,seq=0;
function valid(id){return !!slides[id]}
function readHash(){let m=location.hash.match(/^#(?:slide=|\/)?(\d+)$/);return m&&valid(+m[1])?+m[1]:1}
function visibleAnchor(id){
 if(order.includes(id))return id;
 if(id>=74&&id<=109)return [9,11,13,15][Math.floor((id-74)/9)];
 if(id>=30&&id<=35)return id<=32?9:11;
 if(id>=64&&id<=67)return 13;
 if(id>=39&&id<=43||id>=55&&id<=59)return 16;
 return ({36:11,37:13,38:15,44:18,45:19,46:20,47:21,48:22,49:23,50:24,51:25,52:26,53:26,54:22,60:19,61:20,71:68,72:69,73:70})[id]||anchor
}
function position(el,a){let [x,y,w,h]=a.rect;Object.assign(el.style,{left:x/19.2+'%',top:y/10.8+'%',width:w/19.2+'%',height:h/10.8+'%'})}
function status(t){const el=$('toast');el.textContent=t;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3300)}
function stopAudio(){audio.pause();audio.removeAttribute('src');audio.load();$('audio-panel').hidden=true;activeAudio='';activeAudioButton?.classList.remove('active');activeAudioButton=null}
function stopVideo(){if(activeVideo){window.Sound&&Sound.duck(false);activeVideo.pause();activeVideo.removeAttribute('src');activeVideo.load();activeVideo.remove();activeVideo=null}}
function stopMedia(){stopAudio();stopVideo()}
function playAudio(a,b){if(activeAudio===a.audio&&!audio.paused){audio.pause();return}stopVideo();if(activeAudio!==a.audio){stopAudio();activeAudio=a.audio;activeAudioButton=b;b?.classList.add('active');audio.src='media/'+a.audio+'.mp3'}$('audio-title').textContent=a.label.replace(/ أو إيقافه/g,'');$('audio-message').textContent='';$('audio-panel').hidden=false;audio.play().catch(()=>{$('audio-message').textContent='اضغط زر التشغيل للاستماع';});}
audio.addEventListener('play',()=>{window.Sound&&Sound.duck(true);$('audio-message').textContent='جاري التشغيل';activeAudioButton?.classList.add('active')});
audio.addEventListener('pause',()=>{window.Sound&&Sound.duck(false);$('audio-message').textContent='متوقف';activeAudioButton?.classList.remove('active')});
audio.addEventListener('ended',()=>{window.Sound&&Sound.duck(false);$('audio-message').textContent='انتهى التسجيل'});
audio.addEventListener('error',()=>{if(activeAudio)$('audio-message').textContent='تعذّر تحميل التسجيل. أعد المحاولة.'});
$('stop-audio').addEventListener('click',stopAudio);
function playVideo(a){
 stopMedia();const v=document.createElement('video');v.className='movie-player';v.controls=true;v.playsInline=true;v.preload='metadata';v.setAttribute('aria-label',a.label);position(v,a);hits.append(v);activeVideo=v;
 v.addEventListener('play',()=>window.Sound&&Sound.duck(true));v.addEventListener('pause',()=>window.Sound&&Sound.duck(false));v.addEventListener('ended',()=>window.Sound&&Sound.duck(false));
 v.src='media/'+a.movie+'.mp4';v.addEventListener('error',()=>status('تعذّر تحميل الفيديو. اضغط مرة أخرى للمحاولة.'));v.play().catch(()=>status('اضغط على زر التشغيل في الفيديو'));
}
function invoke(a,button){
 if(a.audio){playAudio(a,button);return}if(a.movie){playVideo(a);return}
 if(a.url){if(/^https?:/.test(a.url))window.open(a.url,'_blank','noopener,noreferrer');else location.href=a.url;return}
 if(a.to){if(a.to===current){if(current>=39&&current<=43){const v=slides[current].actions.find(x=>x.movie);if(v)playVideo(v)}return}navigate(a.to,a)}
}
function actionName(a){
 const label=a.label.trim();
 if(a.audio)return label.replace(/ أو إيقافه|تشغيل /g,'');
 if(a.movie)return 'تشغيل الفيديو';
 if(a.to&&(/^ص\s|^[\d٠-٩]+$/.test(label)||!label))return slides[a.to]?.title||label;
 return label.replace(/^فتح /,'');
}
function buildHits(){
 hits.replaceChildren();const list=$('actions');list.replaceChildren();let seen=new Set();const aList=slides[current].actions;
 const cov=coverOf(current);
 for(const a of aList){const hide=covered(a,cov);const btn=document.createElement('button');btn.type='button';btn.className='hotspot'+(a.movie?' movie':a.audio?' audio':'');btn.setAttribute('aria-label',a.label);btn.title=a.label;if(a.to)btn.dataset.to=a.to;position(btn,a);btn.addEventListener('click',()=>invoke(a,btn));if(!hide)hits.append(btn);
 const key=a.to?'s'+a.to:a.audio?'a'+a.audio:a.movie?'v'+a.movie:a.url;
 if(!key||seen.has(key)||a.to===current)continue;seen.add(key);const q=document.createElement('button');q.type='button';q.className='quick'+(a.audio||a.movie?' media':'');q.textContent=(a.audio?'◖ ':a.movie?'▶ ':'')+actionName(a);q.addEventListener('click',()=>invoke(a,btn));list.append(q);}
 $('quick-actions').hidden=!list.childElementCount;
}
function updateUI(){
 const s=slides[current];$('slide-title').textContent=s.title;
 $('section-name').textContent=sections.find(g=>g[1].includes(anchor))?.[0]||'العرض التفاعلي';
 const index=order.indexOf(anchor);$('page-counter').textContent=arab(index+1)+' / '+arab(order.length);$('bar').style.width=(100*(index+1)/order.length)+'%';
 $('prev').disabled=index<=0;$('next').disabled=index===order.length-1;$('return').disabled=!stack.length;
}
let lastDir=0;
const coverOf=id=>{const H=window.HSLIDES&&HSLIDES[id];return H?(H.cover==='full'?[0,0,1600,900]:H.cover):null};
function covered(a,cov){if(!cov||!a.rect)return false;const cx=(a.rect[0]+a.rect[2]/2)/1.2,cy=(a.rect[1]+a.rect[3]/2)/1.2;return cx>=cov[0]&&cx<=cov[0]+cov[2]&&cy>=cov[1]&&cy<=cov[1]+cov[3]}
const hsFit=new ResizeObserver(()=>{const k=stage.clientWidth/1600;stage.querySelectorAll('.hs-in').forEach(e=>e.style.transform='scale('+k+')')});hsFit.observe(stage);
function countUp(el,delay){const n=+el.dataset.n;if(matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=arab(n);return}let t0=0;const d=1300;
 setTimeout(()=>{const f=t=>{if(!el.isConnected)return;if(!t0)t0=t;const k=Math.min(1,(t-t0)/d),v=Math.round(n*(1-Math.pow(1-k,3)));el.textContent=arab(v);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)},delay)}
function mountHTML(id){
 stage.querySelectorAll('.hs').forEach(e=>e.remove());const H=window.HSLIDES&&HSLIDES[id];if(!H)return;
 const hs=document.createElement('div');hs.className='hs hs-'+id;const inn=document.createElement('div');inn.className='hs-in';
 if(H.cover==='full')inn.innerHTML='<div class="bg-cream"></div>'+H.html;else{const [x,y,w,h]=H.cover;inn.innerHTML='<div class="cover" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px">'+H.html+'</div>'}
 inn.style.transform='scale('+(stage.clientWidth/1600)+')';hs.append(inn);stage.append(hs);
 inn.querySelectorAll('.count').forEach(el=>{const host=el.closest('[style*="--i"]');const i=host?parseFloat(getComputedStyle(host).getPropertyValue('--i'))||0:0;countUp(el,i*90+420)});
 inn.addEventListener('click',e=>{
  const nm=e.target.closest('.name');if(nm){nm.classList.remove('say');void nm.offsetWidth;nm.classList.add('say');window.Sound&&(Sound.init(),Sound.ui.boing());return}
  const t=e.target.closest('[data-to]');if(!t||t.disabled)return;const to=+t.dataset.to;const r=t.getBoundingClientRect(),sr=stage.getBoundingClientRect();
  const rect=[(r.left-sr.left)/sr.width*1920,(r.top-sr.top)/sr.height*1080,r.width/sr.width*1920,r.height/sr.height*1080];
  const card=!t.classList.contains('hb')&&!t.classList.contains('publisher');
  if(!card){const i=order.indexOf(anchor);if(order[i+1]===to)lastDir=1;else if(order[i-1]===to)lastDir=-1}
  window.Sound&&(Sound.init(),Sound.ui.pop());navigate(to,card?{rect,zoom:true}:null)});
}
function snapshot(){
 if(!art.getAttribute('src'))return null;const g=stage.cloneNode(true);g.removeAttribute('id');g.removeAttribute('tabindex');g.removeAttribute('aria-label');g.setAttribute('aria-hidden','true');
 g.querySelector('#hotspots')?.remove();g.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
 const im=g.querySelector('img');if(im)Object.assign(im.style,{display:'block',width:'100%',height:'100%'});
 g.className='ghost frozen';Object.assign(g.style,{overflow:'hidden',background:'#fdf9f1',direction:'ltr',borderRadius:'10px'});return g}
function transition(g,a,dir){
 if(!g||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const wrap=$('stage-wrap');wrap.querySelectorAll('.ghost').forEach(x=>x.remove());
 Object.assign(g.style,{left:stage.offsetLeft+'px',top:stage.offsetTop+'px',width:stage.offsetWidth+'px',height:stage.offsetHeight+'px'});wrap.append(g);
 const ease='cubic-bezier(.55,0,.2,1)';let out,inn;
 stage.getAnimations().forEach(x=>x.cancel());
 if(a?.zoom&&a.rect){
  const [x,y,w,h]=a.rect,sc=Math.min(3.4,1920/Math.max(w,h*16/9));g.style.transformOrigin=((x+w/2)/19.2)+'% '+((y+h/2)/10.8)+'%';
  out=g.animate([{transform:'scale(1)',opacity:1,filter:'blur(0)'},{transform:'scale('+sc+')',opacity:0,filter:'blur(3px)'}],{duration:720,easing:ease,fill:'forwards'});
  inn=stage.animate([{transform:'scale(.82)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:620,delay:220,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
  window.Sound&&Sound.ui.zoom();
 }else if(dir){
  out=g.animate([{transform:'translateX(0)',opacity:1},{transform:'translateX('+(dir*7)+'%)',opacity:0}],{duration:480,easing:ease,fill:'forwards'});
  inn=stage.animate([{transform:'translateX('+(-dir*7)+'%)',opacity:0},{transform:'translateX(0)',opacity:1}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
  window.Sound&&Sound.ui.whoosh(dir);
 }else{
  out=g.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.04)'}],{duration:420,easing:ease,fill:'forwards'});
  inn=stage.animate([{opacity:0,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}],{duration:460,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
  window.Sound&&Sound.ui.whoosh(1);
 }
 out.finished.then(()=>g.remove()).catch(()=>g.remove());
}
function render(id,a){const snap=snapshot();stopMedia();const current_prev=current;current=id;anchor=visibleAnchor(id);updateUI();const token=++seq;stage.setAttribute('aria-label',slides[id].title);art.alt=slides[id].title;art.src=imageFor(id);buildHits();
 const from=current_prev;mountHTML(id);transition(snap,a,lastDir);lastDir=0;if(window.Journey&&from)Journey.between(from,id,stage);
 window.Motion&&Motion.mount(id,stage,hits);
 const i=order.indexOf(anchor);for(const nxt of [order[i+1],order[i-1],...slides[id].actions.filter(x=>x.to&&x.zoom).slice(0,4).map(x=>x.to)])if(nxt){let img=new Image();img.src=imageFor(nxt);window.Motion&&Motion.preload(nxt)}
}
function navigate(id,a=null,{replace=false,record=true}={}){
 id=Number(id);if(!valid(id)||id===current)return;
 if(record)stack.push(current);if(replace)history.replaceState({id},'', '#slide='+id);else history.pushState({id},'', '#slide='+id);
 render(id,a)
}
function goBack(){if(!stack.length)return;let id=stack.pop();lastDir=-1;history.pushState({id},'','#slide='+id);render(id)}
function step(direction){let p=order.indexOf(anchor)+direction;if(p>=0&&p<order.length){lastDir=direction;navigate(order[p])}}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('return').onclick=goBack;$('home').onclick=()=>navigate(1);$('levels').onclick=()=>navigate(7);
window.addEventListener('popstate',()=>{let id=readHash();if(id!==current){if(stack.at(-1)===id)stack.pop();else stack.push(current);render(id)}});
$('show-targets').onclick=()=>{let on=stage.classList.toggle('show-hotspots');$('show-targets').setAttribute('aria-pressed',String(on));status(on?'مناطق الضغط مميّزة باللون الذهبي':'إخفاء تمييز مناطق الضغط')};
function buildCatalog(){const el=$('catalog');el.replaceChildren();for(const [name,ids] of sections){const sec=document.createElement('section');sec.className='catalog-section';const head=document.createElement('h3');head.textContent=name;sec.append(head);const grid=document.createElement('div');grid.className='cards';for(const id of ids){const b=document.createElement('button');b.className='card'+(id===current?' current':'');const im=document.createElement('img');im.loading='lazy';im.src=imageFor(id);im.alt='';const name=document.createElement('strong');name.textContent=slides[id].title;b.append(im,name);b.onclick=()=>{$('overview-dialog').close();navigate(id)};grid.append(b)}sec.append(grid);el.append(sec)}}
$('overview').onclick=()=>{buildCatalog();$('overview-dialog').showModal()};
$('notes-btn').onclick=()=>{let s=slides[current];$('notes-title').textContent=s.title;const el=$('notes-content');el.replaceChildren();for(const cue of s.cues){let p=document.createElement('p');p.textContent=cue;el.append(p)}if(s.refs.length){let h=document.createElement('h3');h.textContent='المراجع والمواد';el.append(h);let ul=document.createElement('ul');for(const r of s.refs){let li=document.createElement('li');if(/^https?:/.test(r)){let a=document.createElement('a');a.href=r;a.target='_blank';a.rel='noopener noreferrer';a.textContent=r;li.append(a)}else li.textContent=r;ul.append(li)}el.append(ul)}$('notes-dialog').showModal();$('notes-btn').setAttribute('aria-expanded','true')};
$('notes-dialog').addEventListener('close',()=>$('notes-btn').setAttribute('aria-expanded','false'));
$('zoom-page').onclick=()=>{zoom=1.35;$('zoom-title').textContent=slides[current].title;$('zoom-image').src=imageFor(current);$('zoom-image').alt=slides[current].title;$('zoom-image').style.width=zoom*100+'%';$('zoom-dialog').showModal();$('zoom-scroll').scrollTo(0,0)};
$('zoom-in').onclick=()=>{zoom=Math.min(3,zoom+.25);$('zoom-image').style.width=zoom*100+'%'};
$('zoom-out').onclick=()=>{zoom=Math.max(1,zoom-.25);$('zoom-image').style.width=zoom*100+'%'};
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
async function fullscreen(){if(document.body.classList.contains('presentation')){document.body.classList.remove('presentation');if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});return}document.body.classList.add('presentation');if(document.documentElement.requestFullscreen)try{await document.documentElement.requestFullscreen()}catch{} status('للخروج: Esc أو F') }
$('full').onclick=fullscreen;document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('presentation')});
document.addEventListener('keydown',e=>{if(document.getElementById('intro')&&!document.getElementById('intro').classList.contains('leaving')){if(['Enter',' ','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();startShow()}return}if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;const tag=e.target.tagName;if(['INPUT','TEXTAREA','AUDIO','VIDEO','SELECT'].includes(tag))return;
 if(e.key==='ArrowLeft'||e.key==='PageDown'){e.preventDefault();step(1)}else if(e.key==='ArrowRight'||e.key==='PageUp'){e.preventDefault();step(-1)}else if(e.key==='Backspace'){e.preventDefault();goBack()}else if(e.key==='Escape'&&document.body.classList.contains('presentation'))fullscreen();else if(e.key.toLowerCase()==='f')fullscreen();else if(e.key==='Home'){e.preventDefault();navigate(1)}});
const soundBtn=$('sound-btn');function paintSound(m){soundBtn.setAttribute('aria-pressed',String(!m));soundBtn.firstElementChild.textContent=m?'🔇':'🔊';soundBtn.title=m?'تشغيل الأصوات':'كتم الأصوات'}
paintSound(window.Sound?Sound.muted:true);window.Sound&&Sound.onMute(paintSound);
soundBtn.onclick=()=>{if(!window.Sound)return;Sound.init();Sound.setMuted(!Sound.muted);status(Sound.muted?'الأصوات مكتومة':'الأصوات تعمل')};
document.addEventListener('pointerdown',()=>window.Sound&&Sound.init(),{once:true});
const qa=$('quick-actions');if(localStorage.getItem('tk-qa')!=='open')qa.classList.add('collapsed');
qa.querySelector('.quick-heading').addEventListener('click',()=>{qa.classList.toggle('collapsed');localStorage.setItem('tk-qa',qa.classList.contains('collapsed')?'closed':'open')});
const intro=$('intro');
function startShow(){if(!intro||intro.classList.contains('leaving'))return;window.Sound&&(Sound.init(),Sound.ui.start());intro.classList.add('leaving');setTimeout(()=>intro.remove(),950);
 if(window.Journey&&!/[?&]nofilm/.test(location.search)){setTimeout(()=>Journey.play(afterFilm),250)}else $('next').focus({preventScroll:true})}
function afterFilm(){const id=current;current=0;render(id);$('next').focus({preventScroll:true})}
$('journey-btn').onclick=()=>{window.Sound&&Sound.init();window.Journey&&Journey.play(afterFilm)};
if(intro){$('intro-start').onclick=startShow;$('intro-start').focus({preventScroll:true});}
const initial=readHash();history.replaceState({id:initial},'','#slide='+initial);render(initial);
