// TikTok modu: şərhlər söz kimi yoxlanır, tapılanda fasilə + ilk 5 qalib, sonra yeni söz. Hamısı yayımçının brauzerində.
(()=>{
const FEED='ws://localhost:21213/'; // TikFinity masaüstü proqramının hadisə kanalı
const cfg=Object.assign({pause:15,hint:0,hard:false,gap:false,sound:true,low:25},store.get('ys_tok_cfg',{}));
if(cfg.v!==2){cfg.v=2;cfg.pause=15}
const POP=new URLSearchParams(location.search).has('tok');
let T=null,box=null,ws=null,retry=0,timer=0,live=false,left=0,paintQ=false,lock=null;
let shown='',got=false,ac=null,popT=0,pops=[];

// ---------- səs (brauzerdə yaradılır, fayl yoxdur) ----------
function beep(notes,vol=.07){if(!cfg.sound)return;try{ac=ac||new AudioContext();ac.resume();notes.forEach((f,k)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+k*.09;
 o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.24)})}catch{}}
// ---------- xal (digər yarış rejimi ilə eyni cədvəl: points()) ----------
const wins=()=>store.get('ys_tok_wins',{});
function score(u,n,p,won){const all=wins(),me=all[u]||{w:0};
 if(won)for(const k in all)if(k!==u)all[k].s=0;
 all[u]={n,w:(me.w||0)+(won?1:0),p:(me.p||0)+p,s:won?(me.s||0)+1:me.s||0,t:Date.now()};store.set('ys_tok_wins',all)}
const ranked=n=>Object.values(wins()).sort((a,b)=>(b.p||0)-(a.p||0)||b.w-a.w||a.t-b.t).slice(0,n);
function pop(text,cls){if(!box)return;pops.push([text,cls]);if(pops.length>3)pops.shift();if(!popT)nextPop()}
function nextPop(){const x=box&&pops.shift();if(!x){popT=0;return}const e=el('tkpop');e.textContent=x[0];e.className='';void e.offsetWidth;e.className='show '+(x[1]||'');
 popT=setTimeout(()=>{if(box)el('tkpop').className='';nextPop()},pops.length?1500:2400)}
const last=new Map(); // istifadəçi → son gediş vaxtı (spam)

const nick=n=>{n=[...String(n||'').trim()].slice(0,18).join('');return n&&clean(n)?n:'İzləyici'};

// ---------- raund ----------
const save=()=>store.set('ys_tok',T&&{...T,word:b64(T.word),rank:undefined});
function pick(){const used=store.get('ys_tok_used',[]),set=new Set(used),pool=cfg.hard?Engine.words():Engine.pick().map(i=>Engine.words()[i]);
 let w,k=0;do w=pool[Math.random()*pool.length|0];while((!Engine.canSecret(w)||w.length<3||!clean(w)||set.has(w))&&++k<5000);
 store.set('ys_tok_used',[...used,w].slice(-400));return w}
function newRound(){T={no:(T?.no||store.get('ys_tok_no',0))+1,word:pick(),guesses:[],last:null,until:0,win:null,at:Date.now(),best:Date.now()};
 store.set('ys_tok_no',T.no);T.rank=Engine.rank(T.word);save();paint()}
const best=()=>T.guesses.reduce((m,g)=>Math.min(m,g.r),Infinity);
function add(i,u,n){const r=T.rank.rank[i],p=u==='#hint'?0:points(r),g={w:W[i],r,u,n,p},prev=best();
 if(r<prev)T.best=Date.now();T.guesses.push(g);if(T.guesses.length>1500)T.guesses.sort((a,b)=>a.r-b.r).length=1000;T.last=g;
 if(r===1)return win(g);
 const lead=()=>Object.entries(wins()).filter(([,x])=>x.p).sort((a,b)=>b[1].p-a[1].p||a[1].t-b[1].t)[0]?.[0];
 const was=lead();
 if(p){score(u,n,p);T.combo=T.combo?.u===u?{u,k:T.combo.k+1}:{u,k:1}}
 const crown=p&&was&&was!==u&&lead()===u;
 const mark=[10,50,100].find(m=>r<=m&&prev>m);
 if(u==='#hint'){pop(`💡 İpucu açıldı: ${g.w} (${r})`);beep([520,660])}
 else if(mark){pop(`🔥 Top ${mark}! ${n}${p?` +${p} xal`:''}`,'hot');beep([523,659,784,1047])}
 else if(p){pop(`+${p} xal · ${n}`);beep([660,880])}
 if(crown){pop(`👑 ${n} liderliyə keçdi!`,'crown');beep([784,1047,1319])}
 if(p&&T.combo.k>=3)pop(`⚡ ${n}: dalbadal ${T.combo.k} xallı söz!`,'combo');
 save();queue()}
function win(g){score(g.u,g.n,g.p,true);T.win=g;T.until=Date.now()+cfg.pause*1000;save();paint();beep([523,659,784,1047,784,1047,1319],.1);window.ysConfetti?.()}
// şərh → söz: yalnız tək söz qəbul olunur
function comment(u,n,text){
 if(!T||T.win||typeof text!=='string')return;
 const parts=low(text).replace(/[^\p{L}\s]/gu,' ').trim().split(/\s+/);
 if(parts.length!==1||!parts[0]||parts[0].length>40)return;
 const now=Date.now();if(now-(last.get(u)||0)<800)return;
 const i=find(parts[0]);if(i===undefined||!clean(W[i]))return;
 last.set(u,now);if(last.size>5000)last.clear();
 const old=T.guesses.find(g=>g.w===W[i]);if(old)return flash(`“${old.w}” artıq yazılıb: ${old.r}`);
 add(i,u,nick(n))}
function hint(){if(!T||T.win)return false;const b=best(),used=new Set(T.guesses.map(g=>g.w));let r=Math.max(2,Math.floor(Math.min(b,1000)/2));
 while(used.has(W[T.rank.order[r-1]])&&r<2000)r++;
 if(r>=b)return false;T.best=Date.now();add(T.rank.order[r-1],'#hint','💡 İpucu');return true}

// ---------- şərh kanalı ----------
function connect(){
 clearTimeout(retry);if(!box)return;
 try{ws=new WebSocket(FEED)}catch{retry=setTimeout(connect,3000);return}
 ws.onopen=()=>{live=true;got=false;const all=wins();if(all['#test']){delete all['#test'];store.set('ys_tok_wins',all)}status()};
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}
  if(m?.event!=='chat')return;const d=m.data||{},u=d.uniqueId||d.user?.uniqueId||d.userId||d.nickname;
  if(u&&!got){got=true;status()}
  if(u)comment(String(u),d.nickname||d.user?.nickname||u,d.comment)};
 ws.onclose=()=>{live=false;status();if(box)retry=setTimeout(connect,3000)}}
function status(){if(!box)return;const s=box.querySelector('#tkst');s.className=live?'on':'';s.textContent=!live?'TikFinity gözlənilir':got?'Şərhlər gəlir':'TikFinity qoşulub, şərh yoxdur';
 box.querySelector('#tktest').style.display=live?'none':''}

// ---------- ekran ----------
const el=id=>box.querySelector('#'+id);
let flashT=0;function flash(t){if(!box)return;el('tkmsg').textContent=t;clearTimeout(flashT);flashT=setTimeout(()=>{if(box)el('tkmsg').textContent=''},2500)}
function queue(){if(paintQ)return;paintQ=true;setTimeout(()=>{paintQ=false;paint()},50)} // rAF yox: Chrome örtüləndə dayanır
const tone=r=>r===1?'#ffce6a':heat(r)[1],fill=r=>Math.max(4,100*(1-Math.log(r)/Math.log(W.length))).toFixed(1);
const hue=n=>[...String(n)].reduce((h,c)=>(h*31+c.codePointAt(0))%360,7);
const ava=g=>g.u==='#hint'?'<i class="av hintav">💡</i>':`<i class="av" style="--h:${hue(g.u)}">${esc([...g.n][0]||'?').toLocaleUpperCase('az')}</i>`;
const row=(g,cls='')=>`<div class="tkr ${cls}${g.w.length>17?' xl':g.w.length>12?' long':''}" style="--c:${tone(g.r)};--p:${fill(g.r)}%"><b class="rk${g.r>=10000?' five':''}">${g.r}</b><span class="wd">${esc(g.w)}</span>${ava(g)}<em>${g.u==='#hint'?'İpucu':esc(g.n)}</em>${g.p?`<u>+${g.p}</u>`:''}</div>`;
const medal=i=>['🥇','🥈','🥉','4.','5.'][i];
const line=(i,n,right)=>`<div class="ex"><span>${medal(i)} ${esc(n)}</span><span>${right}</span></div>`;
function paint(){
 if(!box||!T)return;
 box.classList.toggle('won',!!T.win);el('tkno').textContent='Söz #'+T.no;
 if(T.win){
  el('tkpop').className='';pops=[];
  const round=new Map();T.guesses.forEach(g=>{if(g.p){const x=round.get(g.u)||{n:g.n,p:0};x.p+=g.p;round.set(g.u,x)}});
  const streak=wins()[T.win.u]?.s||0,top=ranked(5),mini=[...round.values()].sort((a,b)=>b.p-a.p).slice(0,3);
  const pod=k=>top[k]?`<div class="pod p${k+1}"><i>${k?medal(k):'👑'}</i><span>${esc(top[k].n)}</span><div><b>${top[k].p||0}</b><small>xal · ${top[k].w} qələbə</small></div></div>`:'';
  el('tkwin').innerHTML=`<h2>🎉 Tapıldı!</h2><div class="tkword${T.win.w.length>10?' long':''}">${T.win.w.toLocaleUpperCase('az')}</div><p class="tkname">🏆 ${esc(T.win.n)}</p><p class="tksub">${T.win.p?`+${T.win.p} xal · `:''}${T.guesses.length} cəhddə${streak>1?` · 🔥 ${streak} dəfə dalbadal`:''}</p>
  <h3 class="tkh">Ümumi qaliblər</h3><div class="podium">${pod(1)}${pod(0)}${pod(2)}</div>
  <div class="tknext"><div class="tkring" id="tkring"><b id="tksec"></b></div><span>Yeni söz<br>başlayır</span></div>
  <div class="tkboard all">${top.slice(3).map((p,i)=>line(i+3,p.n,`${p.p||0} xal · ${p.w} qələbə`)).join('')}</div>
  ${mini.length?`<div class="tkmini"><h3 class="tkh">Bu sözdə ən çox xal</h3>${mini.map((p,i)=>`<span>${medal(i)} ${esc(p.n)} <b>+${p.p}</b></span>`).join('')}</div>`:''}`;
  return tick()}
 const players=new Set(T.guesses.filter(g=>g.u!=='#hint').map(g=>g.u)).size,b=best();
 const has=b<Infinity,hero=el('tkhero');
 el('tkn').textContent=T.guesses.length;el('tkp').textContent=players;el('tkb').textContent=has?b:'—';
 hero.style.setProperty('--c',has?tone(b):'#8f7dff');hero.style.setProperty('--p',has?fill(b)+'%':'0%');hero.classList.toggle('near',b<=10);
 el('tkheat').textContent=!has?'Gizli söz gözləyir':b<=10?'Çox az qaldı! 🔥':b<=50?'Qaynar! 🔥':b<=300?'İsti ☀️':b<=1500?'Ilıq 🌤️':'Soyuq ❄️';
 el('tktop').innerHTML=ranked(3).filter(p=>p.p).map((p,i)=>`<span class="m${i+1}"><i>${medal(i)}</i><em>${esc(p.n)}</em><b>${p.p}</b></span>`).join('');
 const fresh=!!T.last&&T.last.w!==shown;if(fresh)shown=T.last.w;
 el('tklast').innerHTML=T.last?row(T.last,'now'+(fresh?' fresh':'')):'<div class="tkempty"><b>İlk sözü sən yaz!</b><span>Məsələn: ev, dəniz, sevgi</span></div>';
 const list=el('tklist');list.innerHTML=[...T.guesses].sort((a,b)=>a.r-b.r).slice(0,80).map(g=>row(g,T.last&&g.w===T.last.w?'mark':'')).join('');
 // yarımçıq görünən sətri göstərmə
 const edge=list.getBoundingClientRect().bottom;while(list.lastElementChild&&list.lastElementChild.getBoundingClientRect().bottom>edge+1)list.lastElementChild.remove();
 document.body.style.setProperty('--amb',b<=50?'#ff3d6e':b<=300?'#ff8a2a':b<=1500?'#8f5bff':'#2f6fd6')}
function tick(){
 if(!box||!T)return;
 if(T.win){left=Math.ceil((T.until-Date.now())/1000);
  if(left<=0)return newRound();
  const s=box.querySelector('#tksec');if(s){s.textContent=left;el('tkring').style.setProperty('--k',Math.min(1,left/cfg.pause))}}
 else if(cfg.hint&&Date.now()-T.best>=cfg.hint*60000)hint()}

async function awake(){try{lock=await navigator.wakeLock?.request('screen')}catch{}}
document.addEventListener('visibilitychange',()=>{if(box&&!document.hidden)awake()});
// səhnə: həmişə dik (telefon kimi), pəncərəyə görə böyüdülür
function fit(){if(!box)return;const c=box.querySelector('.tkcol'),h=Math.round(Math.min(920,Math.max(747,420*innerHeight/innerWidth))),k=Math.min(innerWidth/420,innerHeight/h);
 c.style.height=h+'px';c.style.setProperty('--low',Math.round(h*cfg.low/100)+'px');c.style.transform=`translate(-50%,-50%) scale(${k})`;if(T)paint()}
addEventListener('resize',fit);
function close(){clearTimeout(popT);popT=0;pops=[];clearTimeout(retry);clearInterval(timer);live=false;const w=ws;ws=null;if(w){w.onclose=null;w.close()}lock?.release?.().catch(()=>{});box?.remove();box=null;T=null;
 document.body.classList.remove('tok');document.body.style.setProperty('--amb','#6a4cff')}
function start(){
 close();document.body.classList.add('tok');
 box=document.createElement('div');box.id='tok';
 box.innerHTML=`<div class="tkcol">
 <header><h1>Yaxın Söz</h1><span id="tkno"></span><span id="tkst"></span></header>
 <div class="tkplay"><p class="tkhow">Şərhə <b>BİR söz</b> yaz!</p>
  <div id="tkhero"><div class="orb">?</div><div class="heatbox"><div class="line"><span id="tkheat"></span><span class="best">ən yaxın <b id="tkb"></b></span></div>
   <div class="gauge"><i></i></div><div class="sub"><span><b id="tkn"></b> cəhd</span><span><b id="tkp"></b> oyunçu</span><span>İlk 50 = xal</span></div></div></div>
 <div id="tktop"></div>
  <div id="tklast"></div><div id="tklist"></div></div>
 <div id="tkwin"></div><div class="rays" aria-hidden="true"></div>
 <div id="tkmsg" role="status"></div>
 <div class="tkfoot"><span class="hb"><button type="button" id="tksnd" title="Səs">${cfg.sound?'🔊':'🔇'}</button><button type="button" id="tkhint" title="İpucu aç">💡</button><button type="button" id="tkskip" title="Sözü keç">⏭</button><button type="button" id="tklow" title="Aşağı boşluğu dəyiş">↕</button><button type="button" class="fsb" aria-label="Tam ekran">⛶</button><button type="button" id="tkx" title="Bağla">✕</button></span>
 <form id="tktest"><input id="tkin" placeholder="Sınaq şərhi (yalnız sənin üçün)" autocomplete="off" autocapitalize="none"><button>Yaz</button></form></div>
 <div id="tkpop" role="status"></div></div>`;
 document.body.append(box);
 el('tklow').onclick=()=>{cfg.low={0:25,25:40,40:0}[cfg.low]??25;store.set('ys_tok_cfg',cfg);fit();flash(`Aşağı boşluq: ${{0:'yox',25:'orta',40:'böyük'}[cfg.low]}`)};
 const twice=(id,fn)=>{let armed=0;el(id).onclick=()=>{if(Date.now()-armed>3000){armed=Date.now();el(id).classList.add('arm');setTimeout(()=>box&&el(id).classList.remove('arm'),3000);return flash('Təsdiq üçün bir də bas')}armed=0;el(id).classList.remove('arm');fn()}};
 twice('tkx',()=>{close();if(POP)window.close();go('match')});
 twice('tkskip',()=>{if(!T.win){flash(`Söz keçildi: ${T.word}`);setTimeout(()=>box&&newRound(),2500)}});
 el('tkhint').onclick=hint;
 el('tksnd').onclick=()=>{cfg.sound=!cfg.sound;store.set('ys_tok_cfg',cfg);el('tksnd').textContent=cfg.sound?'🔊':'🔇';beep([660,880])};
 beep([1],0.001);
 el('tktest').onsubmit=e=>{e.preventDefault();const t=el('tkin').value;el('tkin').value='';last.delete('#test');
  if(find(low(t.trim()))===undefined)return flash('Bu söz bazada yoxdur');comment('#test','Sınaq',t)};
 // yarımçıq raund varsa davam et
 const s=store.get('ys_tok',null);
 if(s?.word){T={...s,word:unb(s.word)};if(Engine.canSecret(T.word)){T.rank=Engine.rank(T.word);paint()}else T=null}
 if(!T)newRound();
 status();fit();connect();timer=setInterval(tick,250);awake();document.fonts?.ready.then(()=>box&&T&&paint())}

// ---------- qurma ekranı ----------
function setupTok(){
 const pick=(k,list)=>`<div class="seg">${list.map(([v,n])=>`<button type="button" data-c="${k}" data-v="${v}" class="${cfg[k]===v?'on':''}">${n}</button>`).join('')}</div>`;
 $('view').innerHTML=back+`<div class="card stack"><h2>🎬 TikTok modu</h2><p class="mu">Şərhdə yazılan sözlər özü oyuna düşür. Kimsə tapanda qaliblər göstərilir və yeni söz avtomatik başlayır.</p>
 <p class="mu">🏅 İlk 50-yə düşən söz xal verir (digər yarış rejimi ilə eyni): 1-ci +200, 2-ci +150, 3-cü +120, 4–9: +100…+50, 10–50: 51 − sıra. İpucu sözü xal vermir.</p>
 <details class="adv" open><summary>🔌 Şərhləri necə qoşmalı (kompüterdə)</summary><ol><li><b>TikFinity</b> proqramını kompüterə qur, aç və TikTok adını yaz.</li><li>Yayımı başlat, sonra bu səhifədə “Modu başlat” düyməsinə bas (Chrome-da).</li><li>Brauzer yerli şəbəkəyə icazə istəsə, <b>İcazə ver</b>.</li><li>Yuxarıda əvvəl “TikFinity qoşulub”, ilk şərhdən sonra “Şərhlər gəlir” yazılmalıdır.</li></ol><p class="mu">TikFinity TikTok-un rəsmi proqramı deyil. İstifadəsi öz riskinlədir.</p></details>
 <p class="label">Qalibdən sonra fasilə</p>${pick('pause',[[15,'15 san'],[30,'30 san'],[60,'60 san']])}
 <p class="label">Sözlər</p>${pick('hard',[[false,'Asan'],[true,'Bütün (çətin)']])}
 <p class="label">Yaxınlaşma yoxdursa, avtomatik ipucu</p>${pick('hint',[[0,'Yox'],[2,'2 dəq'],[5,'5 dəq']])}
 <p class="label">Aşağıda şərhlər üçün boş yer</p>${pick('low',[[0,'Yox'],[25,'Orta'],[40,'Böyük']])}
 <button class="pri big-btn" id="tkpopup">📱 Dik yayım pəncərəsini aç (tövsiyə)</button>
 <p class="mu">Ayrıca dik pəncərə açılır. LIVE Studio-da yayımın formatını dik (portrait) seç, “Window capture” ilə “Yaxın Söz — YAYIM” pəncərəsini əlavə et və ekranı doldurana qədər böyüt.</p>
 <button class="big-btn" id="tkgo">▶️ Bu pəncərədə başlat</button>
 <button class="small ghost" id="tkreset">Xal və qalib siyahısını sıfırla</button><div id="msg"></div></div>`;
 $('back').onclick=menu;
 const keep=()=>store.set('ys_tok_cfg',cfg);
 $('view').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{cfg[b.dataset.c]=JSON.parse(b.dataset.v);keep();setupTok()});
 $('tkgo').onclick=start;
 $('tkpopup').onclick=()=>{const h=Math.max(600,screen.availHeight-70),w=Math.round(h*9/16);
  if(!window.open(location.pathname+'?tok=1','ys_yayim',`popup,width=${w},height=${h},left=0,top=0`))say('Brauzer pəncərəni blokladı: ünvan sətrində icazə ver');else say('Yayım pəncərəsi açıldı. Bu səhifədə modu başlatma.')};
 let armed=0;$('tkreset').onclick=()=>{if(Date.now()-armed>3000){armed=Date.now();return say('Sıfırlamaq üçün bir də bas')}store.set('ys_tok_wins',{});say('Siyahı sıfırlandı')}}
window.setupTok=setupTok;
// dik yayım pəncərəsi (?tok=1): söz bazası yüklənən kimi özü başlayır
if(POP){document.title='Yaxın Söz — YAYIM';const w=setInterval(()=>{if(typeof W!=='undefined'&&W&&W.length){clearInterval(w);needData().then(()=>setTimeout(start,300)).catch(x=>alert(x.message))}},200)}
})();
