// Görünüş effektləri: temperatur işığı və xətti, yeni söz, ekran keçidi, qələbə. Oyun məntiqinə toxunmur.
(()=>{
const d=document,view=d.getElementById('view'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const COL=[[50,'#ff3d6e'],[300,'#ff8a2a'],[1500,'#8f5bff'],[Infinity,'#2f6fd6']];
let screen='',lastWord='',seen=new Set(),timer=0;
function update(){
 // ən yaxın söz → arxa fon rəngi və temperatur xətti
 let best=Infinity;view.querySelectorAll('#list .rk,#last .rk').forEach(e=>best=Math.min(best,+e.textContent));
 const game=view.querySelector('#bar');
 d.body.style.setProperty('--amb',best<Infinity&&game?(best===1?'#ffb52e':COL.find(c=>best<=c[0])[1]):'#6a4cff');
 if(game){let t=game.querySelector('.therm');
  if(!t){t=d.createElement('div');t.className='therm';t.setAttribute('aria-hidden','true');t.innerHTML='<i></i>';game.querySelector('#msg').before(t)}
  const p=best<Infinity?Math.max(3,100*(1-Math.log(best)/Math.log(76601))).toFixed(1):'0';
  if(t.dataset.p!==p){t.dataset.p=p;t.style.setProperty('--p',p+'%');t.style.setProperty('--n',Math.max(1,+p))}}
 // yeni yazılan söz
 const last=view.querySelector('#last .row.heat .wd'),w=last?last.firstChild.textContent:'';
 if(w&&w!==lastWord){lastWord=w;clearTimeout(timer);
  const rows=[last.closest('.row'),...[...view.querySelectorAll('#list .row.heat')].filter(r=>r.querySelector('.wd').firstChild.textContent===w)];
  rows.forEach(r=>r.classList.add('fresh'));
  const r=+rows[0].querySelector('.rk').textContent;
  if(r===1)navigator.vibrate?.(60);
  else if(wasGame&&Date.now()-lastAt>250){lastAt=Date.now();SND.word(r)}}
 if(!w&&game)lastWord='';
 // gizli söz açılanda hərflər çevrilir, qələbədə konfeti
 const word=view.querySelector('.secret .word:not([data-fx])');
 if(word){word.dataset.fx=1;const text=word.textContent,key=location.search+text+(view.querySelector('#nx,#ag')?.textContent||'');
  word.textContent='';[...text].forEach((c,k)=>{const b=d.createElement('b');b.textContent=c;b.style.setProperty('--k',k);word.append(b)});
  if(!seen.has(key)){seen.add(key);word.classList.add('reveal');
   const won=/🎉|🏆|qazan|tapdı/i.test(word.closest('.secret').textContent+(view.querySelector('.champ h2')?.textContent||''));
   if(won)confetti();if(wasGame){won?SND.win():SND.lose();wasGame=false}}}
}
function transition(){
 const first=view.firstElementChild,key=[...d.querySelectorAll('#nav button.on')].map(b=>b.dataset.t)+'|'+(first?first.tagName+first.id+first.className+(view.querySelector('h2,.code,.word')?.textContent||''):'');
 if(key===screen||d.body.classList.contains('typing'))return;screen=key;
 view.classList.remove('enter');void view.offsetWidth;view.classList.add('enter');clearTimeout(view._t);view._t=setTimeout(()=>view.classList.remove('enter'),700)}
// ---------- səslər (fayl yoxdur, brauzer özü yaradır) ----------
let ac=null,muted=false,lastAt=0;try{muted=localStorage.getItem('ys_mute')==='1'}catch{}
const wake=()=>{if(muted)return;try{ac=ac||new AudioContext();if(ac.state!=='running')ac.resume()}catch{}};
d.addEventListener('pointerdown',wake,true);d.addEventListener('keydown',wake,true);
function tone(notes,step=.09,type='sine',vol=.08){if(muted||!ac||d.body.classList.contains('tok'))return;
 try{notes.forEach((f,k)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+k*step;o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+step*1.8);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+step*2)})}catch{}}
const SND={word:r=>{const f=r<=10?880:r<=50?740:r<=300?587:r<=1500?440:300;tone(r<=300?[f,f*1.335]:[f],.08)},
 win:()=>tone([523,659,784,1047,784,1047],.11,'triangle',.1),lose:()=>tone([392,330,262],.16,'triangle'),
 start:()=>tone([523,523,784],.14,'triangle'),join:()=>tone([660,990],.06),tick:()=>tone([1200],.05,'square',.04),err:()=>tone([190,150],.09,'square',.04)};
let wasGame=false,wasLobby=false,seats=0,secs='',msg='';
function sounds(){
 const game=!!view.querySelector('#bar'),lobby=!!view.querySelector('.seats,.startbar');
 if(game&&wasLobby)SND.start();
 const n=view.querySelectorAll('.seats i.on').length;if(n>seats&&seats)SND.join();seats=n;
 const gm=view.querySelector('#gm.low')?.textContent||'',t=+(gm.match(/0:(\d\d)/)?.[1]??99);if(gm!==secs&&t>0&&t<=10)SND.tick();secs=gm;
 const m=view.querySelector('#msg')?.textContent||'';if(m!==msg&&/yoxdur|artıq yaz|tək söz|Şəkilçisiz|deyil/.test(m))SND.err();msg=m;
 wasLobby=lobby;wasGame=game||(wasGame&&!!view.querySelector('.secret'))}
// ---------- arxa fon musiqisi (fayl yalnız ilk toxunuşdan sonra yüklənir; yayım ekranında susur) ----------
let music=true,song=null,touched=false;try{music=localStorage.getItem('ys_music')!=='0'}catch{}
function play(){const on=music&&touched&&!d.hidden&&!d.body.classList.contains('tok');
 if(!on){song?.pause();return}
 if(!song){song=new Audio('music.m4a');song.loop=true;song.volume=.6}
 if(song.paused)song.play().catch(()=>{})}
const first=()=>{touched=true;play()};
d.addEventListener('click',first,true);d.addEventListener('keydown',first,true);
d.addEventListener('visibilitychange',play);
new MutationObserver(play).observe(d.body,{attributes:true,attributeFilter:['class']});
// bir 🔊 düyməsi: musiqi və effektlər ayrıca açılıb söndürülür
function soundMenu(){const hb=d.querySelector('header.top .hb');if(!hb)return;
 const b=d.createElement('button');b.type='button';b.id='snd';b.className='fsb small ghost';b.setAttribute('aria-label','Səs ayarları');b.setAttribute('aria-expanded','false');
 const m=d.createElement('div');m.id='sndm';m.className='card';m.hidden=true;
 m.innerHTML='<button type="button" id="mus" class="ghost"></button><button type="button" id="sfx" class="ghost"></button>';
 const show=v=>{m.hidden=!v;b.setAttribute('aria-expanded',v)};
 const draw=()=>{b.textContent=muted&&!music?'🔇':'🔊';
  for(const [id,on,label] of [['mus',music,'🎵 Musiqi'],['sfx',!muted,'🔔 Səs effektləri']]){const x=m.querySelector('#'+id);x.textContent=label+': '+(on?'açıq':'bağlı');x.setAttribute('aria-pressed',on)}};
 b.onclick=()=>show(m.hidden);
 m.querySelector('#mus').onclick=()=>{music=!music;try{localStorage.setItem('ys_music',music?'1':'0')}catch{}draw();touched=true;play()};
 m.querySelector('#sfx').onclick=()=>{muted=!muted;try{localStorage.setItem('ys_mute',muted?'1':'0')}catch{}draw();wake();SND.join()};
 d.addEventListener('click',e=>{if(!m.hidden&&!m.contains(e.target)&&e.target!==b)show(false)});
 draw();hb.prepend(b);d.body.append(m)}
soundMenu();
new MutationObserver(()=>{update();sounds();transition()}).observe(view,{childList:true,subtree:true});
window.ysConfetti=()=>confetti();
function confetti(){
 if(calm||d.getElementById('confetti'))return;
 const c=d.createElement('canvas');c.id='confetti';d.body.append(c);
 const x=c.getContext('2d'),r=Math.min(devicePixelRatio||1,2),W=c.width=innerWidth*r,H=c.height=innerHeight*r;
 const col=['#ff5d73','#ffb347','#9d7bff','#4cb8ff','#4ee29a','#ffce6a'];
 const bits=Array.from({length:130},(_,i)=>{const side=i%2;return{x:side?W:0,y:H*.55,vx:(side?-1:1)*(2+Math.random()*9)*r,vy:-(6+Math.random()*13)*r,s:(4+Math.random()*6)*r,a:Math.random()*6,c:col[i%col.length]}});
 let t0;requestAnimationFrame(function step(t){t0??=t;const age=t-t0;x.clearRect(0,0,W,H);x.globalAlpha=Math.max(0,1-Math.max(0,age-1800)/900);
  for(const b of bits){b.x+=b.vx;b.y+=b.vy;b.vy+=.34*r;b.vx*=.985;b.a+=.18;x.save();x.translate(b.x,b.y);x.rotate(b.a);x.fillStyle=b.c;x.fillRect(-b.s/2,-b.s/4,b.s,b.s/2*Math.abs(Math.cos(b.a*1.7))+2);x.restore()}
  age<2700?requestAnimationFrame(step):c.remove()});
 setTimeout(()=>c.remove(),4000)}
d.addEventListener('pointermove',e=>{const c=e.target.closest?.('.choice');if(!c)return;const b=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-b.left+'px');c.style.setProperty('--my',e.clientY-b.top+'px')},{passive:true});
})();
