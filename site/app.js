const API='https://nvwfnyrlhyqxapvsldya.supabase.co/rest/v1/rpc/',PLAY='https://nvwfnyrlhyqxapvsldya.supabase.co/functions/v1/ys-play',KEY='sb_publishable_b3Yu-8hJO6W1RNfWLxvvrQ_STyFq-c2';
const FIRST='2026-12-03';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
// cihaz nişanı: təsadüfi kod, yalnız saxtakarlığa qarşı
const DEV=store.get('ys_dev',null)||(()=>{const d=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');store.set('ys_dev',d);return d})();
let user=store.get('ys_user',null),W,tab='today',G=null,view=0;
const today=()=>new Date(Date.now()+4*36e5).toISOString().slice(0,10);
const nice=d=>d.split('-').reverse().join('.');
async function rpc(fn,args={}){
 const r=await fetch(API+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(args)}).catch(()=>{throw Error('İnternet bağlantısını yoxla')});
 const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch{throw Error('Server xətası, bir az sonra yoxla')}
 if(!r.ok){if(j?.message==='Yenidən daxil ol')setUser(null);throw Error(j?.message||'Server xətası')}
 return j}
// XP və səviyyə: L səviyyəsi üçün cəmi 50·L·(L−1) XP lazımdır (100, 300, 600, 1000…)
const lvl=xp=>Math.floor((1+Math.sqrt(1+.08*(xp||0)))/2);
const RANKS=[[1,'Yeni başlayan'],[3,'Söz həvəskarı'],[6,'Söz ovçusu'],[10,'Söz ustası'],[15,'Söz ustadı'],[25,'Əfsanə']];
const lvlName=l=>RANKS.filter(r=>l>=r[0]).pop()[1];
function xpCard(xp,extra=''){const l=lvl(xp),from=50*l*(l-1),to=50*l*(l+1);
 return `<div class="card xp"><div class="xpt"><b class="lvl big">${l}</b><div><b>Səviyyə ${l}</b><span>${lvlName(l)}</span></div><span class="xpn">${xp||0} XP</span></div><div class="xpbar"><i style="width:${Math.round(100*((xp||0)-from)/(to-from))}%"></i></div><p class="mu">Növbəti səviyyəyə ${to-(xp||0)} XP</p>${extra}</div>`}
function setUser(u){if(u?.token!==user?.token&&typeof FR!=='undefined'){FR=null;frAt=0;document.body.classList.remove('fr-new')}user=u;store.set('ys_user',u);$('me').innerHTML=u?`<span class="un">${esc(u.username)}</span>`+(u.xp!=null?`<small class="lvl">${lvl(u.xp)}</small>`:''):'Daxil ol';nav()}
// sıralama serverdə hesablanır — gizli söz brauzerə gəlmir
async function srv(body){
 const r=await fetch(PLAY,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)}).catch(()=>{throw Error('İnternet bağlantısını yoxla')});
 const j=await r.json().catch(()=>null);
 if(!r.ok){if(j?.message==='Yenidən daxil ol')setUser(null);throw Error(j?.message||'Server xətası, bir az sonra yoxla')}
 return j}
const low=s=>s.replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase();
const asc=s=>s.replace(/[əöüğışç]/g,c=>({ə:'e',ö:'o',ü:'u',ğ:'g',ı:'i',ş:'s',ç:'c'}[c]));
let ascMap;
// söyüş süzgəci (serverdəki ys_name_ok ilə eyni siyahı)
const PART='sikim sikdir siktir sikik sikey sikis sikiş amciq amcıq yarrak yarraq gotveren götverən gijdillaq gicdillaq gijdillax pezevenk orospu qehbe qəhbə qahba fahise fahişə dalbayob dalbaeb qancıq qanciq ogras oğraş peyser peysər blyat bliat pidoras pidarast fuck bitch nigger nigga porno daşşaq dassaq gicbəsər gicbeser gicbeyin haramzad köpəkoğ kopekog pəzəvəng pezeveng dəyyus deyyus sikmək hitler блят бляд пидор пизд ебан'.split(' ');
const WORD=new Set('piç amcıq itoğlu peyser sik am göt got suka sex seks shit dick cunt porn xuy huy pidr qic gic сука хуй'.split(' '));
function clean(n){const base=low(String(n));
 for(let v of [base,base.replace(/[013457@$!]/g,c=>'oieastasi'['013457@$!'.indexOf(c)]),asc(base)]){
  v=v.replace(/(.)\1{2,}/g,'$1');const joined=v.replace(/[^a-zçəğıöşüа-яё]/g,'');
  if(PART.some(p=>joined.includes(p))||WORD.has(joined)||v.split(/[^a-zçəğıöşüа-яё]+/).some(t=>WORD.has(t)))return false}
 return true}
// vektor faylı (~6,7 MB) yalnız yerli sıralama lazım olanda yüklənir: Random, bir telefonda, TikTok
let META,dataP;
function needData(){if(Engine.ready())return Promise.resolve();
 return dataP??=fetch('data.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>Engine.init(META,b))
  .catch(()=>{dataP=null;throw Error('Söz bazası yüklənmədi. İnterneti yoxla.')})}
function find(t){let i=Engine.index(t);if(i!==undefined)return i;
 if(!ascMap){ascMap=new Map();W.forEach((w,j)=>{const a=asc(w);ascMap.set(a,ascMap.has(a)?-1:j)})}
 const j=ascMap.get(t);return j>=0&&Engine.index(W[j])!==undefined?j:undefined}

function nav(){document.body.classList.toggle('quiet',tab!=='today');const t=[['today','📅','Bugün'],['random','🎲','Random'],['match','⚔️','Yarış'],['archive','🗓️','Arxiv'],['board','🏆','Reytinq']];
 const on={day:'archive',stats:'board',friends:'board'}[tab]||tab;
 $('nav').innerHTML=t.map(([k,i,n])=>`<button data-t="${k}" class="${on===k?'on':''}"><i>${i}</i>${n}</button>`).join('');
 $('nav').querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.t))}
const rtabs=on=>`<div class="seg" style="margin-bottom:12px"><button data-r="board" class="${on==='board'?'on':''}">Sıralama</button><button data-r="friends" class="${on==='friends'?'on':''}">Dostlar</button><button data-r="stats" class="${on==='stats'?'on':''}">Statistikam</button></div>`;
const rbind=()=>$('view').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>go(b.dataset.r));
async function go(t,arg){tab=t;const v=++view;document.body.classList.remove('typing','match');nav();$('view').innerHTML='<div class="card">Yüklənir...</div>';
 try{await VIEWS[t](v,arg)}catch(e){if(v===view){$('view').innerHTML=`<div class="card">${esc(e.message)}<br><br><button id="retry">Yenidən yoxla</button></div>`;$('retry').onclick=()=>go(t,arg)}}}

// ---------- oyun ----------
// temperatur şkalası: [son sıra, rəng, ad]
const HEAT=[[50,'#ff5d73','Qaynar'],[300,'#ffb347','İsti'],[1500,'#9d7bff','Ilıq'],[Infinity,'#4f86c6','Soyuq']];
const heat=r=>HEAT.find(h=>r<=h[0]);
const wcard=(w,r,sub='',last)=>{const [,c,n]=r===1?[1,'#ffce6a','Tapıldı']:heat(r),p=Math.max(3,100*(1-Math.log(r)/Math.log(W.length)));
 return `<div class="row heat${last?' last':''}" style="--c:${c};--p:${p.toFixed(1)}%"><span class="wd">${esc(w)}<small>${n}${sub}</small></span><b class="rk">${r}</b><i></i></div>`};
const row=(i,last)=>wcard(W[i],G.R.rank[i],'',last);
const key=()=>G.day?'ys_d_'+(user?user.username+'_':'')+G.day:'ys_random';
const saveLocal=()=>store.set(key(),{word:G.day?undefined:G.word,g:G.g.map(i=>W[i]),h:G.h,done:G.done});
function fromSaved(s){G.g=s.g.map(w=>Engine.index(w)).filter(i=>i!==undefined);G.h=s.h;G.done=s.done}
function take(d){
 G.g=d.guesses.map(([w,r])=>{const i=Engine.index(w);G.R.rank[i]=r;return i}).filter(i=>i!==undefined);
 G.no=d.no;if(d.unranked)G.unranked=true;if(d.hints!=null)G.h=d.hints;G.done=d.done;
 if(d.word){G.word=d.word;G.R.order=d.top.map(w=>Engine.index(w));G.R.order.forEach((i,p)=>G.R.rank[i]=p+1)}
 saveLocal()}
const dayReq=(g,op,w)=>srv({a:'day',dev:DEV,day:g.day,token:user?.token,op,w,words:user?undefined:g.g.map(i=>W[i]),gave:g.done===2});
async function startDay(v,day){
 const s=store.get('ys_d_'+(user?user.username+'_':'')+day,null);
 G={day,no:null,word:null,g:[],h:s?.h||0,done:0,R:{rank:{},order:[]}};
 if(s&&!user){G.g=s.g.map(w=>Engine.index(w)).filter(i=>i!==undefined);G.done=s.done}
 const d=await dayReq(G,'state');if(v!==view)return;
 take(d);draw()}
function startRandom(all){
 const W_=Engine.words();let word;
 do{word=all?W_[Math.random()*W_.length|0]:W_[Engine.pick()[Math.random()*Engine.pick().length|0]]}while(!Engine.canSecret(word)||word.length<2);
 G={day:null,no:null,word,g:[],h:0,done:0,R:Engine.rank(word)};saveLocal();draw()}
function title(){return G.day?`SÖZ #${G.no} · ${nice(G.day)}`:'Random söz'}
// arxiv: keçmiş günün sözü — ipucu və sayğaclar yoxdur
const arch=()=>!!G.day&&G.day!==today();
function draw(){
 const old=arch();
 $('view').innerHTML=`<div id="info"><h2 id="ttl"></h2><div id="end"></div></div>
 <div class="meta"${old?' style="display:none"':''}><div><b id="n"></b>cəhd</div><div><b id="h"></b>ipucu</div><div><b id="best"></b>ən yaxşı</div></div>
 <div id="bar"><form class="g" id="f"><input id="in" placeholder="Söz yaz..." autocomplete="off" autocapitalize="none" spellcheck="false"><button class="pri">Yoxla</button></form>
 <div class="acts" id="tools">${old?'':'<button id="hint" class="hintbtn">💡 İpucu al</button>'}${G.day?'':'<button id="new">🎲 Yeni söz</button>'}<button id="give" class="danger">🏳️ Təslim ol</button></div><div id="msg" role="status"></div></div>
 <div id="last"></div><div id="list"></div>`;
 $('f').onsubmit=submit;if($('hint'))$('hint').onclick=hint;
 let armed=0;$('give').onclick=()=>{if(Date.now()-armed>3000){armed=Date.now();$('give').textContent='Əminsən?';setTimeout(()=>{if($('give'))$('give').textContent='🏳️ Təslim ol'},3000);return}giveUp()};
 if($('new'))$('new').onclick=()=>go('random',true);
 for(const b of [$('f').querySelector('button'),$('hint'),$('give')])b?.addEventListener('pointerdown',e=>e.preventDefault());
 $('in').onfocus=()=>{if(!G.done){document.body.classList.add('typing');scrollTo(0,0)}};
 $('in').onblur=()=>document.body.classList.remove('typing');
 if(G.day&&!old&&!user)say('Sıralamada görünmək üçün oynamazdan əvvəl daxil ol');
 render()}
const say=t=>{if($('msg'))$('msg').textContent=t};
function render(last){
 const g=[...G.g].sort((a,b)=>G.R.rank[a]-G.R.rank[b]);
 $('ttl').textContent=title();$('n').textContent=G.g.length;$('h').textContent=G.h;$('best').textContent=g.length?G.R.rank[g[0]]:'—';
 $('last').innerHTML=last!=null?row(last,1)+'<div style="height:8px"></div>':'';
 $('list').innerHTML=g.map(i=>row(i)).join('');
 for(const id of ['in','hint','give'])if($(id))$(id).disabled=!!G.done;
 for(const id of ['f','tools'])$(id).style.display=G.done?'none':'';
 if(!G.done){$('end').innerHTML='';return}
 document.body.classList.remove('typing');
 const isToday=G.day===today();
 $('end').innerHTML=`<div class="card secret center"><h2>${G.done===1?'🎉 Tapdın!':'🏳️ Təslim oldun'}</h2><p class="mu">🔑 Gizli söz</p><div class="word">${G.word.toLocaleUpperCase('az')}</div><p class="mu">${G.g.length} cəhd${arch()?'':` · ${G.h} ipucu`}</p>${isToday?'<p class="mu">Bugünün oyunu oynanıldı. Yeni söz sabah. İndi random oynaya bilərsən.</p>':''}
 <button id="top" class="pri big-btn top100">📜 İlk 100 yaxın sözü gör</button>
 <div class="tools" style="margin:10px 0 0"><button id="share">Paylaş</button><button id="nx" class="pri">${G.day?'Random oyna':'Yeni söz'}</button></div></div>`;
 $('nx').onclick=()=>go('random',true);
 // düymə iki siyahı arasında keçir; tapılmasa (təslim olsan) belə açılır
 let all100=false;$('top').onclick=()=>{all100=!all100;
  if(!all100){render();return}
  const mine=new Set(G.g);
  $('last').innerHTML='';$('list').innerHTML='<h2>Ən yaxın 100 söz</h2>'+G.R.order.slice(0,100).map(i=>wcard(W[i],G.R.rank[i],mine.has(i)&&G.R.rank[i]>1?' · <em>✓ sən yazmısan</em>':'')).join('');
  $('top').textContent='↩️ Mənim sözlərimə qayıt';$('list').scrollIntoView({behavior:'smooth'})};
 $('share').onclick=async()=>{const t=`Yaxın Söz — ${G.day?'SÖZ #'+G.no:'Random'}\n${G.done===1?'Tapdım':'Təslim oldum'}: ${G.g.length} cəhd${arch()?'':`, ${G.h} ipucu`}\n${location.origin}${location.pathname}`;
  try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);say('Kopyalandı')}}catch{}}}
function finish(){saveLocal();
 if(!G.day){const s=store.get('ys_rstats',{played:0,solved:0});s.played++;if(G.done===1)s.solved++;store.set('ys_rstats',s)}}
let busy=false;
// günün sözündə hər gediş serverdə yoxlanır
async function online(op,w){if(busy)return false;busy=true;const g=G;say('Yoxlanır…');
 try{const d=await dayReq(g,op,w);if(g!==G||!$('list'))return false;
  if(op==='hint'&&!user)g.h++;
  say(d.unranked?'Bu cihazda bugünün sözü artıq açılıb — nəticə reytinqə düşmür':'');take(d);render(d.last?Engine.index(d.last[0]):null);scrollTo(0,0);return true}
 catch(e){if(g===G)say(e.message);return false}finally{busy=false}}
function add(i,kind){G.g.push(i);if(i===G.R.order[0]){G.done=1;finish()}else saveLocal();render(i);scrollTo(0,0)}
function giveUp(){say('');if(G.day)return online('giveup');G.done=2;finish();render();scrollTo(0,0)}
const SUF=/(lar|lər|dan|dən|nın|nin|nun|nün|da|də|ın|in|un|ün|ya|yə|nı|ni|nu|nü|ım|im|um|üm|sı|si|su|sü|a|ə|ı|i|u|ü)$/;
function submit(e){e.preventDefault();const raw=$('in').value.trim();if(!raw||G.done)return;if(/\s/.test(raw))return say('Yalnız tək söz yaz');
 $('in').value='';say('');const t=low(raw),i=find(t);
 if(i===undefined){let s=t;for(let k=0;k<3;k++){s=s.replace(SUF,'');if(s.length>1&&Engine.index(s)!==undefined)return say(`Şəkilçisiz yaz: “${s}”`)}return say('Bu söz bazada yoxdur')}
 if(G.g.includes(i)){render(i);return say('Bu sözü artıq yazmısan')}
 if(G.day){online('guess',W[i]).then(ok=>{if(!ok&&$('in')&&!$('in').value)$('in').value=raw});return}
 add(i)}
function hint(){if(G.day)return online('hint');const o=G.R.order,best=Math.min(...G.g.map(i=>G.R.rank[i]),400);let r=best<=2?3:Math.max(2,Math.floor(best/2));
 while(r<o.length&&G.g.includes(o[r-1]))r++;G.h++;add(o[r-1])}

// ---------- görünüşlər ----------
const VIEWS={
today:v=>startDay(v,today()),
day:(v,d)=>startDay(v,d),
async random(v,fresh){await needData();if(v!==view)return;const s=store.get('ys_random',null);
 if(!fresh&&s&&!s.done&&s.g.length&&Engine.canSecret(s.word)){G={day:null,no:null,word:s.word,R:Engine.rank(s.word)};fromSaved(s);return draw()}
 $('view').innerHTML=`<div class="card stack"><h2>Random oyun</h2><p class="mu">Sistem bazadan gizli söz seçir. İstədiyin qədər oyna.</p><button class="pri" id="e">🎲 Asan sözlər</button><button id="a">🔥 Bütün sözlər (çətin)</button></div>`;
 $('e').onclick=()=>startRandom(false);$('a').onclick=()=>startRandom(true)},
async archive(v){const days=await rpc('ys_days');if(v!==view)return;
 const mark=d=>{const s=store.get('ys_d_'+(user?user.username+'_':'')+d,null);return !s?'':s.done===1?'✅ ':s.done===2?'🏳️ ':'▶️ '};
 $('view').innerHTML=`<div class="card stack"><h2>Tarix seç</h2><input type="date" id="d" min="${FIRST}" max="${today()}" value="${today()}"><button class="pri" id="p">Oyna</button></div>`+
 days.map(x=>`<button class="row" data-d="${x.day}"><span>${mark(x.day)}SÖZ #${x.no}</span><span>${nice(x.day)}</span></button>`).join('');
 $('p').onclick=()=>{const d=$('d').value;if(d>=FIRST&&d<=today())go('day',d)};
 $('view').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>go('day',b.dataset.d))},
async board(v,day=today()){const rows=await rpc('ys_board',{p_day:day});if(v!==view)return;
 $('view').innerHTML=rtabs('board')+`<div class="card stack"><h2>Günün ən yaxşıları</h2><input type="date" id="d" min="${FIRST}" max="${today()}" value="${day}"><p class="mu">Yalnız həmin gün oynayıb tapanlar. Əvvəl ipucusuzlar, sonra ən az cəhd, sonra vaxt.</p></div>`+
 (rows.length?rows.map((r,i)=>`<div class="row"><span>${['🥇','🥈','🥉'][i]||i+1+'.'} ${esc(r.username)}</span><span class="mu">${r.attempts} cəhd${r.hints?' · 💡'+r.hints:''} · ${Math.floor(r.seconds/60)}:${String(r.seconds%60).padStart(2,'0')}</span></div>`).join(''):'<div class="card mu">Hələ heç kim tapmayıb.</div>');
 $('d').onchange=()=>go('board',$('d').value);rbind()},
async stats(v){const r=store.get('ys_rstats',{played:0,solved:0}),s=user?await rpc('ys_stats',{p_token:user.token}):null;if(v!==view)return;
 const box=a=>'<div class="grid">'+a.map(([n,x])=>`<div><b>${x??'—'}</b>${n}</div>`).join('')+'</div>';
 $('view').innerHTML=rtabs('stats')+'<h2>Günün sözü</h2>'+(s?box([['Oynanılan',s.played],['Tapılan',s.solved],['Orta cəhd',s.avg],['Ən yaxşı',s.best],['Ardıcıl gün',s.streak],['Rekord seriya',s.max_streak]]):'<div class="card mu">Statistikan üçün daxil ol.</div>')+
 '<h2 style="margin-top:14px">Random (bu cihazda)</h2>'+box([['Bitən',r.played],['Tapılan',r.solved],['Faiz',r.played?Math.round(100*r.solved/r.played)+'%':null]]);rbind()},
async account(v,mode='in'){
 if(user){const mod=user.role==='moderator';
  $('view').innerHTML=`<div class="card center"><div class="avatar">${esc(user.username[0].toLocaleUpperCase('az'))}</div><h2>${esc(user.username)}</h2><p class="mu">${mod?'🛡️ Moderator':'Oyunçu'}</p></div>
  ${xpCard(user.xp,'<p class="mu">XP yalnız onlayn «Rəqib tap» oyunlarında qazanılan xallarla artır.</p>')}<div class="stack">${mod?'<button class="pri" id="mp">🛡️ Moderator paneli</button>':''}<button id="mys">📊 Statistikam</button>
  <details class="card"><summary>🔒 Şifrəni dəyiş</summary><form class="stack" id="pf"><input id="po" type="password" placeholder="Köhnə şifrə" autocomplete="current-password"><input id="pn" type="password" placeholder="Yeni şifrə (ən azı 6 simvol)" autocomplete="new-password"><button class="pri">Yadda saxla</button></form></details>
  ${mod?'':'<details class="card"><summary>🛡️ Moderator kodum var</summary><div class="stack"><input id="c" placeholder="Moderator kodu" autocomplete="off"><button id="mc">Təsdiqlə</button></div></details>'}
  <details class="card"><summary>🗑️ Hesabı sil</summary><form class="stack" id="df"><p class="mu">Hesabın, nəticələrin və statistikan həmişəlik silinəcək. Geri qaytarmaq mümkün deyil.</p><input id="dp" type="password" placeholder="Şifrən" autocomplete="current-password"><button class="danger">Həmişəlik sil</button></form></details>
  <div id="msg" role="status"></div><button id="out" class="danger">Hesabdan çıx</button><p class="center"><button type="button" class="link" data-legal="privacy">Məxfilik, şərtlər və mənbələr</button></p></div>`;
  $('df').onsubmit=async e=>{e.preventDefault();if(!$('dp').value)return say('Şifrəni yaz');if(!confirm('Hesab həmişəlik silinsin?'))return;
   try{const r=await rpc('ys_delete_account',{p_token:user.token,p_pass:$('dp').value});if(r.error)return say(r.error);await pushOff().catch(()=>{});setUser(null);G=null;go('account')}catch(x){say(x.message)}};
  $('out').onclick=async()=>{await pushOff().catch(()=>{});await rpc('ys_logout',{p_token:user.token}).catch(()=>{});setUser(null);G=null;go('account')};
  $('mys').onclick=()=>go('stats');
  $('pf').onsubmit=async e=>{e.preventDefault();if($('pn').value.length<6)return say('Yeni şifrə ən azı 6 simvol olmalıdır');
   try{const r=await rpc('ys_change_pass',{p_token:user.token,p_old:$('po').value,p_new:$('pn').value});if(r.error)return say(r.error);$('pf').reset();say('✅ Şifrə dəyişdirildi')}catch(x){say(x.message)}};
  if(mod)$('mp').onclick=()=>go('mod');
  else $('mc').onclick=async()=>{try{if(await rpc('ys_claim_mod',{p_token:user.token,p_code:$('c').value.trim()})){setUser({...user,role:'moderator'});go('mod')}else say('Kod səhvdir')}catch(e){say(e.message)}};
  return}
 const reg=mode==='up',keep=$('u')?.value||'';
 $('view').innerHTML=`<div class="card"><div class="seg" style="margin-bottom:14px"><button type="button" id="tin" class="${reg?'':'on'}">Giriş</button><button type="button" id="tup" class="${reg?'on':''}">Qeydiyyat</button></div>
 <form class="stack" id="af" novalidate>
 <label class="label" for="u">İstifadəçi adı</label><input id="u" value="${esc(keep)}" placeholder="${reg?'3–20 hərf, rəqəm və ya _':'Adın'}" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20">
 <label class="label" for="p">Şifrə</label><input id="p" type="password" placeholder="${reg?'Ən azı 6 simvol':'Şifrən'}" autocomplete="${reg?'new-password':'current-password'}" maxlength="72">
 ${reg?'<label class="label" for="p2">Şifrəni təkrar yaz</label><input id="p2" type="password" placeholder="Eyni şifrə" autocomplete="new-password" maxlength="72"><label class="mu check"><input type="checkbox" id="ok"> <span><button type="button" class="link" data-legal="privacy">Məxfilik və şərtləri</button> oxudum, razıyam (məlumatın xaricdəki serverlərdə saxlanmasına da). 18 yaşım yoxdursa, valideynim razıdır.</span></label>':''}
 <label class="mu check"><input type="checkbox" id="show"> Şifrəni göstər</label>
 <div id="msg" role="alert"></div>
 <button class="pri" id="sub">${reg?'Hesab yarat':'Daxil ol'}</button></form>
 <p class="mu center" style="margin-top:12px">${reg?'Hesabla günün reytinqində görünürsən və statistikan saxlanır.':'Şifrəni unutmusansa, moderatordan yeniləməsini istə.'}</p><p class="center"><button type="button" class="link" data-legal="privacy">Məxfilik, şərtlər və mənbələr</button></p></div>`;
 $('tin').onclick=()=>VIEWS.account(v,'in');$('tup').onclick=()=>VIEWS.account(v,'up');
 $('show').onchange=()=>['p','p2'].forEach(i=>{if($(i))$(i).type=$('show').checked?'text':'password'});
 $('af').onsubmit=async e=>{e.preventDefault();const u=$('u').value.trim(),p=$('p').value;
  if(!u||!p)return say('Ad və şifrəni yaz');
  if(reg){if(!/^[A-Za-z0-9_əöüğışçƏÖÜĞIİŞÇ]{3,20}$/.test(u))return say('Ad 3–20 simvol olsun: hərf, rəqəm və ya _ (boşluqsuz)');
   if(p.length<6)return say('Şifrə ən azı 6 simvol olmalıdır');if(p!==$('p2').value)return say('Şifrələr eyni deyil');if(!$('ok').checked)return say('Qeydiyyat üçün razılıq qutusunu işarələ')}
  $('sub').disabled=true;say('Gözlə...');
  try{const r=reg?await rpc('ys_register2',{p_user:u,p_pass:p,p_consent:true}):await rpc('ys_login',{p_user:u,p_pass:p});if(r.error){say(r.error);$('sub').disabled=false;return}if(v!==view)return;setUser(r);go('today')}
  catch(x){say(x.message);if($('sub'))$('sub').disabled=false}}},
async mod(v){await needData();const o=await rpc('ys_mod_overview',{p_token:user.token});if(v!==view)return;
 const next=o.last_day?new Date(Date.parse(o.last_day)+864e5).toISOString().slice(0,10):today();
 $('view').innerHTML=`<div class="grid">${[['İstifadəçi',o.users],['Bu gün oynayan',o.today_played],['Bu gün tapan',o.today_solved],['Cəmi oyun',o.total_games]].map(([n,x])=>`<div><b>${x}</b>${n}</div>`).join('')}</div>
 <div class="card stack" style="margin-top:10px"><h2>Günün sözünü təyin et</h2><input type="date" id="md" min="${today()}" value="${next}"><input id="mw" placeholder="Söz" autocapitalize="none"><button class="pri" id="ms">Yadda saxla</button></div>
 <div class="card stack"><h2>İstifadəçinin şifrəsini yenilə</h2><input id="xu" placeholder="İstifadəçi adı" autocapitalize="none" autocomplete="off"><input id="xp" placeholder="Yeni şifrə (ən azı 6 simvol)" autocapitalize="none" autocomplete="off"><button id="xs">Yenilə</button></div>
 <div class="card stack"><h2>Nəticəni sil</h2><input type="date" id="rd" value="${today()}"><input id="ru" placeholder="İstifadəçi adı" autocapitalize="none"><button id="rm">Sil</button></div><div id="msg"></div>
 <h2>Söz cədvəli</h2>${o.words.map(x=>`<button class="row" data-d="${x.day}" data-w="${esc(x.word)}"><span>${esc(x.word)}</span><span class="mu">${nice(x.day)}</span></button>`).join('')}`;
 $('ms').onclick=async()=>{const w=low($('mw').value.trim());if(!Engine.canSecret(w))return say('Bu söz gizli söz ola bilməz (bazada və ya modeldə yoxdur)');
  try{await rpc('ys_mod_set',{p_token:user.token,p_day:$('md').value,p_word:w});await go('mod');say('Yadda saxlanıldı')}catch(e){say(e.message)}};
 $('xs').onclick=async()=>{try{await rpc('ys_mod_reset',{p_token:user.token,p_user:$('xu').value.trim(),p_new:$('xp').value});$('xp').value='';say('✅ Şifrə yeniləndi')}catch(e){say(e.message)}};
 let armed=0;$('rm').onclick=async()=>{if(Date.now()-armed>3000){armed=Date.now();return say('Silmək üçün bir də bas')}
  try{await rpc('ys_mod_remove',{p_token:user.token,p_day:$('rd').value,p_user:$('ru').value.trim()});say('Silindi')}catch(e){say(e.message)}};
 $('view').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{$('md').value=b.dataset.d;$('mw').value=b.dataset.w;scrollTo(0,0)})}
};
$('me').onclick=()=>go('account');
(async()=>{setUser(user);
 if(user){const t=user.token;rpc('ys_me',{p_token:t}).then(m=>{if(user?.token!==t)return;setUser(m?{...user,...m}:null)}).catch(()=>{})}
 try{META=await fetch('meta.json').then(r=>{if(!r.ok)throw 0;return r.json()});Engine.load(META);W=Engine.words()}
 catch{$('view').innerHTML='<div class="card">Söz bazası yüklənmədi. Səhifəni yenilə.</div>';return}
 const rm=store.get('ys_room',null);
 frLoad().catch(()=>{});
 go(new URLSearchParams(location.search).has('room')||(rm&&!rm.away&&Date.now()-(rm.t||0)<3*36e5)?'match':new URLSearchParams(location.search).has('inv')?'match':store.get('ys_addfriend','')?'friends':'today')})();

// geniş ekran: geri sayım və günün liderləri
function tick(){const s=86400-Math.floor((Date.now()/1000+4*3600)%86400);$('clock').textContent=[s/3600,s/60%60,s%60].map(x=>String(Math.floor(x)).padStart(2,'0')).join(':')}
tick();setInterval(tick,1000);
async function side(){
 try{const r=await rpc('ys_board',{p_day:today()});$('side').innerHTML=r.length?r.slice(0,7).map((x,i)=>`<div class="ex"><span>${['🥇','🥈','🥉'][i]||i+1+'.'} ${esc(x.username)}</span><span>${x.attempts} cəhd</span></div>`).join(''):'Hələ heç kim tapmayıb. Birinci sən ol!'}
 catch{$('side').textContent='Hazırda yüklənmədi.'}}
side();setInterval(side,60000);
