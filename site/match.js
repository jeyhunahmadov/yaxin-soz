// Yarış rejimi: eyni telefonda və ya online; 1v1–4v4, 1–5 raundluq turnir
const MINHINT=5,START=60;
// ipucu yaxınlaşdıqca bahalaşır: [ən yaxşı sıra bundan böyükdürsə, qiymət]
const PRICE=[[10000,10],[1000,20],[300,40],[100,60],[50,90],[20,130],[10,180],[MINHINT,250]];
const turnSec=size=>size>=2?60:30; // tək yarışda 30, komandada 60 saniyə
const mtxt=m=>m===0?'vaxtsız':(m??5)+' dəq';
const hintCost=best=>(PRICE.find(([r])=>best>r)||PRICE[PRICE.length-1])[1];
let liveAt=0;
let S=null,NET=null,MR=null,mbusy=false,deadline=0,shell='',mtimer=0,ptimer=0;
const TC=['#ff6b81','#4cb8ff','#4ee29a','#f6c65b'];
const nT=()=>S.teams||2,isF=()=>nT()>2,gone=t=>!!S.out?.includes(t);
const all=()=>[...Array(nT())].map((_,t)=>t);
const tname=t=>isF()?S.players.find(p=>p.team===t)?.name??`Oyunçu ${t+1}`:S.names[t];
// size: 1–4 komandalı, -3 və -4 hər kəs özü üçün
const label=z=>z<0?`${-z} nəfərlik`:`${z} vs ${z}`;
const P=id=>S.players.find(p=>p.id===id);
const cur=()=>P(S.order[S.turn%S.order.length]);
const b64=w=>btoa(String.fromCharCode(...new TextEncoder().encode(w)));
const unb=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
// bütün geniş söz bazasından təkrarsız seçim; son oyunlarda çıxanlar yenidən gəlmir
function pickWords(n){const E=Engine,W=E.words(),pool=E.pick().map(i=>W[i]).filter(w=>E.canSecret(w)&&w.length>=3&&/^[a-zçəğıöşü]+$/.test(w));
 const used=store.get('ys_used',[]),skip=new Set(used),a=pool.filter(w=>!skip.has(w)),out=[];
 while(out.length<n){const p=a.length>n?a:pool,w=p[Math.random()*p.length|0];if(!out.includes(w))out.push(w)}
 store.set('ys_used',[...used,...out].slice(-600));return out}
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function ranking(){const w=unb(S.w);if(!MR||MR.word!==w)MR={word:w,...Engine.rank(w)};return MR}

// ---------- xal sistemi (serverdəki ilə eynidir) ----------
const TOP=[0,200,150,120,100,90,80,70,60,50]; // 1–9-cu sözlər
const points=r=>r<10?TOP[r]:r<=50?51-r:0;
const exrow=(a,b)=>`<div class="ex"><span>${a}</span><span>${b}</span></div>`;
const rules=()=>`<details class="card"><summary>🧮 Xal qaydaları</summary>${exrow('🎁 Başlanğıc (hər tərəfə)',START)}<h3 style="margin-top:10px">Tapılan sözün xalı</h3>${exrow('🎯 1-ci (gizli söz)','+200')}${TOP.slice(2).map((x,i)=>exrow(`${i+2}-ci sıra`,'+'+x)).join('')}${exrow('10–50-ci sıralar','51 − sıra (+41 … +1)')}${exrow('50-dən uzaq',0)}<h3 style="margin-top:10px">💡 İpucunun qiyməti</h3><p class="mu">Ən yaxşı tapılan söz hansı sıradadırsa:</p>${exrow('Hələ söz yoxdur və ya 10000-dən uzaq','−10')}${exrow('1001–10000','−20')}${exrow('301–1000','−40')}${exrow('101–300','−60')}${exrow('51–100','−90')}${exrow('21–50','−130')}${exrow('11–20','−180')}${exrow('6–10','−250')}${exrow('İlk 5','🔒 bağlı')}<ul style="margin-top:10px"><li>İpucunu növbədəki oyunçu komanda xalı ilə alır. İpucu ilə açılan söz xal vermir.</li><li>Təslim olan komanda uduzur. Online dueldən çıxmaq da təslim sayılır.</li><li>3 və 4 nəfərlik oyunda hər kəs özü üçün oynayır. Təslim olan çıxır, qalanlar davam edir.</li><li>Tək yarışda hər gedişə 30 saniyə, komandalı oyunda 60 saniyə (eyni telefonda komanda oyununda gediş saatı yoxdur).</li><li>Tək yarış vaxtsız da seçilə bilər: oyun saatı olmur, gediş saatı qalır.</li><li>Oyun vaxtı oyunun əvvəlində seçilir, raundlar arasında saat dayanır. Vaxt bitəndə xalı çox olan qalibdir.</li><li>Xal bərabər olsa, çox raund udan qalibdir.</li></ul></details>`;
const spent=t=>S.spent?.[t]||0;
const fmt=x=>`${x/60|0}:${String(x%60).padStart(2,'0')}`;
const VS_TIMES=[3,5,10];
const bestRank=()=>Math.min(...S.guesses.map(g=>g.r),Infinity);

// ---------- eyni telefon: server qaydalarının eynisi ----------
function lBegin(){const r=S.round;let o=[];
 if(isF()){const a=S.players.filter(p=>!gone(p.team)).sort((x,y)=>x.team-y.team),n=a.length;for(let i=0;i<n;i++)o.push(a[(i+S.first0+r-1)%n].id)}
 else{const f=(S.first0+r-1)%2,a=S.players.filter(p=>p.team===f),b=S.players.filter(p=>p.team!==f),n=a.length;for(let i=0;i<n;i++)o.push(a[(i+r-1)%n].id,b[(i+r-1)%n].id)}
 if(S.pause){if(S.end)S.end+=Date.now()-S.pause;S.pause=null}
 Object.assign(S,{status:'play',order:o,turn:0,guesses:[],w:b64(S.words[r-1]),dl:0})}
function lDrop(t){if(gone(t))return;S.out=[...(S.out||[]),t];
 if(S.players.filter(p=>!gone(p.team)).length<=1){if(S.status==='play')lEnd(null);S.status='done';return}
 if(S.status!=='play')return;
 const n=S.order.length;let c;for(let k=0;k<n;k++){c=S.order[(S.turn+k)%n];if(!gone(P(c).team))break}
 S.order=S.order.filter(id=>!gone(P(id).team));const m=S.order.length;S.turn=S.order.indexOf(c)+m*(Math.floor(S.turn/m)+1)}
function lEnd(pid){S.history.push({word:S.words[S.round-1],pid,team:pid?P(pid).team:null,n:S.guesses.length});S.status=S.round<S.rounds?'between':'done';S.w=null;S.pause=Date.now()}
function lAct(act,a={}){
 if(S.status==='play'&&S.end&&Date.now()>=S.end){lEnd(null);S.status='done';S.timeup=true;store.set('ys_local',S);return}
 if(act==='guess'){const p=cur(),g=points(a.r);p.pts+=g;S.guesses.push({w:a.w,r:a.r,p:p.id,g});S.turn++;if(a.r===1)lEnd(p.id)}
 else if(act==='hint'){const t=cur().team,c=hintCost(bestRank());S.spent=S.spent||all().map(()=>0);S.spent[t]+=c;S.guesses.push({w:a.w,r:a.r,p:0,g:-c,t})}
 else if(act==='surrender'){const t=S.status==='play'?cur().team:a.team;if(isF())lDrop(t);else{if(S.status==='play')lEnd(null);S.status='done';S.gave=t}}
 else if(act==='pass')S.turn++;
 else if(act==='skip')lEnd(null);
 else if(act==='next'){S.round++;lBegin()}
 else if(act==='again'){S.players.forEach(p=>p.pts=0);startLocal(S.players,S.names,S.rounds,S.minutes);return}
 // növbə dəyişibsə gediş saatı təzələnir
 if(['guess','pass','surrender'].includes(act))S.dl=0;
 store.set('ys_local',S)}
function startLocal(players,names,rounds,minutes=5){
 const words=pickWords(rounds);
 const teams=new Set(players.map(p=>p.team)).size,ffa=teams>2;if(ffa)names=players.map(p=>p.name);
 S={local:true,minutes,end:minutes?Date.now()+minutes*60000:null,rem:minutes?minutes*60000:null,teams,size:ffa?1:players.length/2,rounds,names,players,words,round:1,history:[],spent:Array(teams).fill(0),first0:Math.random()*teams|0,host:0};
 NET=null;store.set('ys_last',{players:players.map(p=>({...p,pts:0})),names,rounds,minutes});lBegin();store.set('ys_local',S)}

// ---------- əlaqə ----------
function apply(s){if(!s||(S&&!S.local&&S.code===s.code&&s.ver<S.ver))return;S=s;if(s.live)liveAt=Date.now()+(s.lwait||0)*1000;gdl=Date.now()+(s.gleft||0)*1000;deadline=Date.now()+s.left*1000;paint()}
async function act(name,arg={}){
 arg={round:S.round,...arg};
 if(S.local){lAct(name,arg);paint();return true}
 try{const s=await rpc('ys_room_act',{p_code:NET.code,p_key:NET.key,p_act:name,p_arg:arg});if(s)apply(s);return true}
 catch(e){say(e.message);return false}}
function stopMatch(){clearTimeout(ptimer);clearInterval(mtimer);clearTimeout(otimer)}
// otaqda kim onlayndır (gözləmə və oyun sonu ekranlarında)
let ONLINE=null,otimer=0,lastRes=null;
const dot=id=>`<i class="dot${ONLINE?.includes(id)?' on':''}" data-on="${id}"></i>`;
async function presence(v){clearTimeout(otimer);if(v!==view||!NET)return;
 if(S&&(S.status==='lobby'||S.status==='done'))try{ONLINE=await rpc('ys_room_online',{p_code:NET.code,p_key:NET.key});document.querySelectorAll('[data-on]').forEach(e=>e.classList.toggle('on',ONLINE.includes(+e.dataset.on)))}catch{}
 if(v===view&&NET)otimer=setTimeout(()=>presence(v),3000)}
function dropRoom(){stopMatch();store.set('ys_room',null);NET=null;S=null}
async function poll(v){
 if(v!==view||!NET)return;
 try{const s=await rpc('ys_room_get',{p_code:NET.code,p_key:NET.key,p_ver:S?S.ver:0});if(v!==view)return;apply(s);if($('net'))$('net').textContent=''}
 catch(e){if(v!==view)return;if(e.message==='Otaq bağlanıb'){dropRoom();return go('match')}if($('net'))$('net').textContent='Bağlantı zəifdir, yenidən yoxlanır...'}
 clearTimeout(ptimer);ptimer=setTimeout(()=>poll(v),document.hidden?5000:1400)}
let timedOut='',gdl=0,expAt=0;
const gameLeft=()=>Math.max(0,Math.ceil(((S.local?(S.pause?S.end-S.pause+Date.now():S.end):gdl)-Date.now())/1000));
function clockTick(v){if(v!==view)return clearInterval(mtimer);
 if(!S||S.status!=='play'||!$('tm'))return;
 const free=S.minutes===0,g=free?Infinity:gameLeft();
 if($('gm')){$('gm').textContent='⏳ '+(free?'∞':fmt(g));$('gm').classList.toggle('low',g<=30)}
 if(S.local){if(!free)S.rem=S.end-Date.now();store.set('ys_local',S);if(g<=0){lAct('expire');paint();return}
  if(S.size>=2)return;
  if(!S.dl)S.dl=Date.now()+30000;
  const t=Math.ceil((S.dl-Date.now())/1000);$('tm').textContent='⏱ '+Math.max(0,t);
  if(t<=0){lAct('pass');if($('mi'))$('mi').value='';paint();say('⏱ Vaxt bitdi, növbə keçdi')}
  return}
 if(g<=0){if(Date.now()-expAt>1500){expAt=Date.now();act('expire')}return}
 if(S.mode==='race')return;
 const left=Math.ceil((deadline-Date.now())/1000);$('tm').textContent='⏱ '+Math.max(0,left);
 const k=S.round+':'+S.turn;
 if(left<=(cur().id===S.me?0:-4)&&timedOut!==k){timedOut=k;act('timeout',{turn:S.turn})}}
function enter(v){shell='';clearTimeout(ptimer);clearInterval(mtimer);mtimer=setInterval(()=>clockTick(v),500)}
function openRoom(code,key){NET={code,key};S=null;ONLINE=null;store.set('ys_room',{code,key,t:Date.now()});store.set('ys_left',null);const v=view;enter(v);$('view').innerHTML='<div class="card">Otağa qoşulur...</div>';poll(v);otimer=setTimeout(()=>presence(v),900)}
function openLocal(){const v=view;enter(v);paint();clockTick(v)}

// ---------- ekranlar ----------
const total=t=>START+S.players.filter(p=>p.team===t).reduce((s,p)=>s+p.pts,0)-spent(t);
const wins=t=>S.history.filter(h=>h.team===t).length;
const nm=id=>esc(P(id)?.name??'—');
const turnId=()=>S.status==='play'?cur().id:null;
const teamCard=t=>{const now=turnId(),act=now!=null&&P(now).team===t,n=wins(t),mine=isF()&&S.players.some(p=>p.team===t&&p.id===S.me);
 return `<div class="team t${t}${act?' act':''}${gone(t)?' gone':''}"><h3>${gone(t)?'🏳️ ':''}${esc(tname(t))}${isF()?lv(S.players.find(p=>p.team===t)):''}${mine?' (sən)':''}</h3><div class="pts">${total(t)}</div><small>${gone(t)?'🏳️ təslim oldu':`xal · ${n} raund${isF()?'':' udub'}${spent(t)?` · 💡−${spent(t)}`:''}`}</small>${isF()?'':S.players.filter(p=>p.team===t).map(p=>`<p class="${p.id===now?'now':''}"><span>${esc(p.name)}${lv(p)}${p.id===S.me?' (sən)':''}</span><span>${p.pts}</span></p>`).join('')}</div>`};
const score=()=>`<div class="score live n${nT()}">${all().map(teamCard).join('')}</div>`;
function sides(){$('sideA').innerHTML=all().filter(t=>!(t%2)).map(teamCard).join('');$('sideB').innerHTML=all().filter(t=>t%2).map(teamCard).join('')}
const mrow=(g,last)=>{const p=g.p?P(g.p):null;
 return wcard(g.w,g.r,` · <em style="color:${p?TC[p.team]:TC[g.t]}">${p?esc(p.name):'💡 '+esc(tname(g.t))+' ipucu aldı'}</em>${g.g>0?`<u>+${g.g} xal</u>`:''}`,last)};
const lobbyTeam=t=>{const list=S.players.filter(x=>x.team===t),mine=P(S.me),canMove=!isF()&&!S.quick&&mine&&mine.team!==t;
 return `<div class="team t${t}"><h3>${isF()?`Oyunçu ${t+1}`:esc(S.names[t])}</h3>${[...Array(S.size)].map((_,i)=>{const p=list[i];
  return p?`<p><span>${dot(p.id)}${esc(p.name)}${lv(p)}${p.id===S.me?' (sən)':''}</span></p>`
   :canMove&&i===list.length?'<button type="button" class="small mv" id="sw">↪ Bura keç</button>':'<p><span class="mu">boş yer</span></p>'}).join('')}</div>`};
function paint(){
 if(tab!=='match'||!S)return;
 const key=S.status+':'+S.round+(S.status==='done'?':'+S.host+':'+S.players.map(p=>p.left?0:1).join(''):''),fresh=key!==shell;shell=key;
 if(S.status!=='play')document.body.classList.remove('typing');
 document.body.classList.toggle('match',S.status!=='lobby');
 if(S.mode==='race'){racePaint(fresh||S.status!=='play');return}
 if(S.status==='lobby')return lobby();
 sides();
 if(S.status==='play')return playScreen(fresh);
 if(fresh)endScreen()}
// çıxış: oyun gedirsə yer saxlanır və qayıtmaq olur; otaqdan tamamilə çıxmaq yalnız oyundan kənarda
function leaveBtn(){const b=$('quit'),label=b.textContent;let armed=0;b.onclick=async()=>{
 const live=S.status==='play'||S.status==='between';
 if(Date.now()-armed>3000){armed=Date.now();b.textContent=live?'Çıx? (qayıda bilərsən)':'Əminsən? Bir də bas';setTimeout(()=>b.textContent=label,3000);return}
 if(S.local){if(S.status==='done')store.set('ys_local',null);S=null}
 else if(live){store.set('ys_room',{...NET,t:Date.now(),away:true});stopMatch();NET=null;S=null}
 else{const left=S.quick||S.live?null:{code:S.code,name:P(S.me)?.name,t:Date.now()};
  await rpc('ys_room_act',{p_code:NET.code,p_key:NET.key,p_act:'leave',p_arg:{}}).catch(()=>{});dropRoom();store.set('ys_left',left)}
 go('match')}}
// ---------- oyun sonu: nəticə, paylaşma və otaq bir ekranda ----------
const roomUrl=()=>location.origin+location.pathname+(S&&!S.local&&!S.quick&&!S.live?'?room='+S.code:'');
async function shareText(t){try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);say('Nəticə kopyalandı')}}catch{}}
function bindShare(){const b=$('shr');if(b)b.onclick=()=>{const r=lastRes;shareText(`Yaxın Söz — ${r.title}\n${r.line?r.line+'\n':''}Gizli söz: ${r.words.join(', ')}\n${roomUrl()}`)}}
function result(){const h=S.history;let title,line='';
 if(S.mode==='race'){const w=h[0]?.pid?P(h[0].pid):null;title=w?`Qalib: ${w.name}`:'Sözü tapan olmadı';line=`${S.players.length} oyunçu · ${h[0]?.n??0} söz`}
 else if(isF()){const o=all().sort((x,y)=>gone(x)-gone(y)||total(y)-total(x)||wins(y)-wins(x)),[x,y]=o;
  title=!gone(y)&&total(x)===total(y)&&wins(x)===wins(y)?'Heç-heçə':`Qalib: ${tname(x)}`;line=o.map(t=>`${tname(t)} ${total(t)}`).join(' · ')}
 else{const a=total(0),b=total(1),g=S.gave??null,t=g!==null?1-g:a!==b?(a>b?0:1):wins(0)!==wins(1)?(wins(0)>wins(1)?0:1):null;
  title=t===null?'Heç-heçə':`Qalib: ${S.names[t]}`;line=`${S.names[0]} ${a} : ${b} ${S.names[1]}`}
 return{code:S.local?null:S.code,title,line,words:h.map(x=>x.word.toLocaleUpperCase('az'))}}
const lastCard=()=>lastRes&&lastRes.code===S.code?`<div class="card secret center"><p class="mu">Son oyunun nəticəsi</p><h2>${esc(lastRes.title)}</h2><p class="mu">${esc(lastRes.line)}</p><p>🔑 <b>${lastRes.words.map(esc).join(', ')}</b></p><button id="shr" style="margin-top:10px">📤 Nəticəni paylaş</button></div>`:'';
function members(){return `<div class="card members"><h2>👥 Otaqdakılar</h2>${S.quick||S.live?'':`<p class="mu">Otaq kodu: <b class="rcode">${S.code}</b></p>`}${S.players.map(p=>`<div class="ex"><span>${dot(p.id)}<b style="color:${S.mode==='race'?rColor(p.id):TC[p.team]}">${esc(p.name)}</b>${lv(p)}${p.id===S.me?' (sən)':''}</span><span class="mu">${p.left?'çıxıb':p.id===S.host&&!S.live?'👑 otaq sahibi':S.mode==='race'||isF()?'':esc(S.names[p.team])}</span></div>`).join('')}</div>`}
function endActions(){const host=S.local||S.me===S.host,race=S.mode==='race';
 if(S.live)return `<div class="stack endacts"><button class="pri big-btn" id="nq">🔎 Yeni canlı oyun</button><button id="shr">📤 Nəticəni paylaş</button></div>${members()}`;
 const again=race?'🔄 Yeni sözlə yenidən':`🔄 Eyni ${isF()?'oyunçularla':'komandalarla'} yenidən`;
 return `<div class="stack endacts">${host?`<button class="pri big-btn" id="ag">${again}</button>${S.local||S.quick||isF()?'':`<button id="lb">👥 ${race?'Yeni oyunçu əlavə et':'Komandaları dəyiş'}</button>`}`:'<p class="mu center">Yeni oyunu otaq sahibi başladır. Burada gözlə.</p>'}
 ${S.quick?'<button class="pri" id="nq">🔎 Yeni rəqib tap</button>':''}<div class="two"><button id="shr">📤 Nəticəni paylaş</button>${S.local||S.quick?'':'<button id="inv">📨 Otağa dəvət et</button>'}</div></div>
 ${S.local?'':members()}`}
const cap=()=>isF()?nT():2*S.size;
const lobbyScore=()=>`<div class="score n${nT()}">${all().map(lobbyTeam).join('')}</div>`;
const format=()=>label(isF()?-nT():S.size);
function searching(){
 $('view').innerHTML=`<div class="card center"><div class="spin">🔎</div><h2>${cap()===2?'Rəqib axtarılır...':'Oyunçular axtarılır...'}</h2><p class="mu">${format()} · 3 raund · ${mtxt(S.minutes)} · daha ${cap()-S.players.length} oyunçu lazımdır</p><p class="mu">Bu ekranda gözlə, oyun özü başlayacaq.</p></div>
 ${lobbyScore()}<button id="quit" class="danger" style="width:100%">Axtarışı dayandır</button><div id="net" class="mu center"></div>`;
 leaveBtn()}
// gözləmə otağının ortaq hissələri: 1) dəvət 2) oyunçular, altda həmişə görünən başlatma düyməsi
const inviteCard=info=>`<div class="card center invite"><h2><b class="step">1</b> Dostlarını dəvət et</h2><div class="code">${S.code}</div><div class="two"><button class="pri" id="inv">📨 Link göndər</button><button id="cp">📋 Kodu kopyala</button></div><p class="mu">${info}</p></div>`;
const startBar=(ready,wait)=>`<div class="startbar">${S.me===S.host?`<button class="pri big-btn" id="st"${ready?'':' disabled'}>${ready?'▶️ Oyunu başlat':wait}</button>`:`<p class="waiting">${ready?'⏳ Hamı hazırdır — otaq sahibi başladacaq':'⏳ '+wait}</p>`}</div>`;
const leaveRow='<button id="quit" class="ghost quitrow">✕ Otaqdan çıx</button><div id="msg" role="status"></div><div id="net" class="mu center"></div>';
function lobby(){
 if(S.quick)return searching();
 const host=S.me===S.host,full=S.players.length===cap(),need=cap()-S.players.length;
 $('view').innerHTML=lastCard()+inviteCard(`${isF()?`Növbə ilə · ${nT()} nəfər`:S.size>1?`Komanda ${format()}`:'Növbə ilə · 2 nəfər'} · ${S.rounds} raund · ${mtxt(S.minutes)}`)
 +`<h2 class="sect"><b class="step">2</b> Oyunçular <small>${S.players.length}/${cap()}</small></h2>${lobbyScore()}
 ${host&&!isF()&&S.size>1?'<button id="sh" class="small ghost shuffle">🎲 Komandaları qarışdır</button>':''}
 ${startBar(full,`Daha ${need} oyunçu gözlənilir`)}${leaveRow}`;
 bindInvite();bindShare();
 if($('sw'))$('sw').onclick=()=>act('team',{team:1-P(S.me).team});
 if(host){if($('sh'))$('sh').onclick=()=>act('shuffle');$('st').onclick=()=>act('start')}
 leaveBtn()}
function bindInvite(){
 const url=()=>`${location.origin}${location.pathname}?room=${S.code}`;
 $('inv').onclick=async()=>{const t=`Yaxın Söz oyununa gəl! Linkə bas və adını yaz (kod: ${S.code})\n${url()}`;
  try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);say('Link kopyalandı — dostuna göndər')}}catch{}};
 if($('cp'))$('cp').onclick=async()=>{try{await navigator.clipboard.writeText(S.code);say('Kod kopyalandı')}catch{say('Kod: '+S.code)}};
}
const confirmBtn=(id,fn)=>{const b=$(id);if(!b)return;const label=b.textContent;let armed=0;
 b.onclick=()=>{if(Date.now()-armed>3000){armed=Date.now();b.textContent='Əminsən?';setTimeout(()=>{if(Date.now()-armed>=2900)b.textContent=label},3000);return}armed=0;b.textContent=label;fn()}};
function playScreen(fresh){
 if(fresh){
  const host=S.local||S.me===S.host;
  $('view').innerHTML=`<div class="mhead mhide"><p class="mu"><b>Raund ${S.round}/${S.rounds}</b> · çətinlik ${'★'.repeat(S.round)}</p><span class="hb"><button type="button" class="fsb small ghost" aria-label="Tam ekran">⛶</button><button id="quit" class="ghost small">✕ Çıx</button></span></div>
  <div id="bar"><div id="sc"></div><div class="turn" id="turn"></div><form class="g" id="mf"><input id="mi" placeholder="Söz yaz..." autocomplete="off" autocapitalize="none" spellcheck="false"><button class="pri" id="mb">Göndər</button></form>
  <div class="acts"><button id="mhint" class="hintbtn"></button><button id="pass">⏭ Ötür</button><button id="sur" class="danger">🏳️ Təslim ol</button></div><div id="msg" role="status"></div></div>
  <div id="last"></div><div id="list"></div>
  ${host?'<div class="tools mhide" style="margin-top:12px"><button id="skip" class="ghost">⏩ Raundu keç</button></div>':''}
  <div class="mhide">${rules()}</div><div id="net" class="mu center"></div>`;
  $('mf').onsubmit=mguess;
  for(const id of ['mb','mhint','pass','sur'])$(id).addEventListener('pointerdown',e=>e.preventDefault());
  $('mi').onfocus=()=>{document.body.classList.add('typing');scrollTo(0,0)};$('mi').onblur=()=>document.body.classList.remove('typing');
  $('pass').onclick=()=>act('pass');$('mhint').onclick=buyHint;
  confirmBtn('sur',()=>act('surrender',{team:S.local?cur().team:P(S.me).team}));
  confirmBtn('skip',()=>act('skip'));
  leaveBtn()}
 const c=cur(),my=S.local||c.id===S.me,best=bestRank(),out=!S.local&&gone(P(S.me).team);
 $('sur').style.display=out?'none':'';
 $('sc').innerHTML=score();
 $('turn').style.borderColor=TC[c.team];
 $('turn').innerHTML=`<span>${!S.local&&my?'Sənin növbəndir':'Növbə'}: <b style="color:${TC[c.team]}">${esc(c.name)}</b></span><span class="clocks"><b id="gm">⏳ ${S.minutes===0?'∞':fmt(gameLeft())}</b><span id="tm"></span></span>`;
 $('mb').style.opacity=my?1:.4;$('pass').disabled=!my;
 $('mhint').textContent=best<=MINHINT?`🔒 Bağlıdır`:`💡 İpucu −${hintCost(best)}`;
 $('mhint').disabled=!my||best<=MINHINT||total(c.team)<hintCost(best);
 const l=S.guesses[S.guesses.length-1];
 $('last').innerHTML=l?mrow(l,1):`<p class="mu center" style="padding:10px">Növbə ilə hər oyunçu 1 söz yazır.<br>İlk 50-dəki söz xal gətirir: 50-ci +1, 10-cu +41, 2-ci +150.<br>Yaxınlaşdıqca ipucu bahalaşır.</p>`;
 $('list').innerHTML=[...S.guesses].sort((a,b)=>a.r-b.r).map(g=>mrow(g)).join('')}
// təhlükəsiz otaqda söz və ipucu serverdə yoxlanır
async function roomMove(kind,w){
 try{say('Yoxlanır…');const s=await srv({a:'room',code:NET.code,key:NET.key,act:kind,w,round:S.round});say('');if(s)apply(s);return true}
 catch(e){say(e.message);return false}}
async function buyHint(){if(mbusy||S.status!=='play')return;
 const best=bestRank();if(best<=MINHINT)return say('İlk 5 sözə çatanda ipucu alınmır');
 if(total(cur().team)<hintCost(best))return say(`Bu ipucu ${hintCost(best)} xaldır, xalın çatmır`);
 mbusy=true;
 if(S.sec){await roomMove('hint');mbusy=false;return}
 await needData();
 const R=ranking(),used=new Set(S.guesses.map(g=>g.w)),top=Math.min(best,4000),start=Math.max(MINHINT,Math.floor(top/2));
 let r=start;while(r<top&&used.has(W[R.order[r-1]]))r++;
 if(r>=top){r=start-1;while(r>=MINHINT&&used.has(W[R.order[r-1]]))r--}
 if(r>=MINHINT&&r<best)await act('hint',{w:W[R.order[r-1]],r});else say('Uyğun ipucu qalmayıb');
 mbusy=false}
async function mguess(e){e.preventDefault();if(mbusy||S.status!=='play')return;
 if(!S.local&&cur().id!==S.me)return say('Sıra sənin deyil');
 const raw=$('mi').value.trim();if(!raw)return;if(/\s/.test(raw))return say('Yalnız tək söz yaz');
 const t=low(raw),i=find(t);if(i===undefined){$('mi').value='';return say('Bu söz bazada yoxdur (şəkilçisiz yaz)')}
 if(S.guesses.some(g=>g.w===W[i])){$('mi').value='';return say('Bu söz artıq yazılıb')}
 mbusy=true;say('');
 if(!S.sec)await needData();
 const ok=S.sec?await roomMove('guess',W[i]):await act('guess',{w:W[i],r:ranking().rank[i]});
 if(ok&&$('mi'))$('mi').value='';
 mbusy=false;scrollTo(0,0)}
function endScreen(){
 const h=S.history[S.history.length-1],done=S.status==='done',gave=S.gave??null;
 const secret=`<div class="card secret center"><button type="button" class="fsb small ghost corner" aria-label="Tam ekran">⛶</button><p class="mu">Raund ${S.round}/${S.rounds}</p><h2>${S.timeup?'⏱ Vaxt bitdi!':h.pid?'🎉 '+nm(h.pid)+' tapdı!':gave!==null||done?'Oyun bitdi':'Raund keçildi'}</h2><p class="mu">🔑 Gizli söz</p><div class="word">${h.word.toLocaleUpperCase('az')}</div><p class="mu">${h.n} söz yazıldı${done||S.minutes===0?'':` · oyun saatı ${fmt(S.local?Math.ceil((S.end-S.pause)/1000):S.gleft)} qalıb`}</p></div>`;
 let top='',rest='';
 if(done&&isF()){
  const order=all().sort((x,y)=>gone(x)-gone(y)||total(y)-total(x)||wins(y)-wins(x)),[x,y]=order,tie=!gone(y)&&total(x)===total(y)&&wins(x)===wins(y);
  top=`<div class="card champ center"><div style="font-size:44px">🏆</div><h2>${tie?'Heç-heçə!':'Qalib: <span style="color:'+TC[x]+'">'+esc(tname(x))+'</span>'}</h2><div class="big">${total(x)} xal</div></div>`;
  rest=`<div class="card"><h2>Yekun sıralama</h2>${order.map((t,i)=>`<div class="ex"><span style="color:${TC[t]}">${gone(t)?'🏳️':['🥇','🥈','🥉'][i]||i+1+'.'} ${esc(tname(t))}</span><span>${wins(t)} tapıntı · ${total(t)} xal</span></div>`).join('')}</div>
  <div class="card"><h2>Raundlar</h2>${S.history.map((x,i)=>`<div class="ex"><span>${i+1}. ${x.word}</span><span style="color:${x.pid?TC[x.team]:'#9a9fc7'}">${x.pid?nm(x.pid):'tapılmadı'}</span></div>`).join('')}</div>`}
 else if(done){const a=total(0),b=total(1),t=gave!==null?1-gave:a!==b?(a>b?0:1):wins(0)!==wins(1)?(wins(0)>wins(1)?0:1):null;
  const finds=p=>S.history.filter(x=>x.pid===p.id).length,rank=[...S.players].sort((x,y)=>y.pts-x.pts||finds(y)-finds(x)),mvp=rank[0];
  top=`<div class="card champ center"><div style="font-size:44px">🏆</div><h2>${t===null?'Heç-heçə!':'Qalib: <span style="color:'+TC[t]+'">'+esc(S.names[t])+'</span>'}</h2><div class="big"><span style="color:${TC[0]}">${a}</span> : <span style="color:${TC[1]}">${b}</span></div>${gave!==null?`<p class="mu">🏳️ ${esc(S.names[gave])} təslim oldu</p>`:''}${mvp.pts?`<p style="margin-top:8px">⭐ Ən yaxşı oyunçu: <b>${esc(mvp.name)}</b> (${mvp.pts} xal)</p>`:''}</div>`;
  rest=`${score()}<div class="card"><h2>Oyunçu sıralaması</h2>${rank.map((p,i)=>`<div class="ex"><span style="color:${TC[p.team]}">${['🥇','🥈','🥉'][i]||i+1+'.'} ${esc(p.name)}</span><span>${finds(p)} tapıntı · ${p.pts} xal</span></div>`).join('')}</div>
  <div class="card"><h2>Raundlar</h2>${S.history.map((x,i)=>`<div class="ex"><span>${i+1}. ${x.word}</span><span style="color:${x.pid?TC[x.team]:'#9a9fc7'}">${x.pid?nm(x.pid):'tapılmadı'}</span></div>`).join('')}</div>`}
 else{top=secret;rest=score()}
 const host=S.local||S.me===S.host;
 if(done)lastRes=result();
 const buttons=done?endActions()+'<button id="quit" class="ghost" style="width:100%;margin-bottom:12px">✕ Otaqdan çıx</button>'
 :`<div class="stack" style="margin-bottom:12px"><button class="pri" id="nx">▶️ ${S.round+1}-ci raunda keç</button>${!S.local&&gone(P(S.me).team)?'':`<button id="sur" class="danger">🏳️ ${S.local?'Oyunu bitir':'Təslim ol'}</button>`}<button id="quit" class="ghost">✕ Oyundan çıx</button></div>`;
 if(done&&S.quick&&user&&P(S.me)?.xp!=null)setUser({...user,xp:Math.max(user.xp||0,P(S.me).xp)});
 $('view').innerHTML=(done?secret:'')+top+(done?endXp():'')+(done?buttons+rest:rest+buttons+rules())+`<div id="msg"></div><div id="net" class="mu center"></div>`;
 if($('nq'))$('nq').onclick=()=>{const size=isF()?-nT():S.size,n=P(S.me).name,min=S.minutes??5;dropRoom();findMatch(size,n,min).catch(()=>go('match'))};
 if($('nx'))$('nx').onclick=()=>act('next');if($('ag'))$('ag').onclick=()=>act('again');if($('lb'))$('lb').onclick=()=>act('lobby');
 confirmBtn('sur',()=>{if(!S.local)return act('surrender',{team:P(S.me).team});S.status='done';store.set('ys_local',S);shell='';paint()});
 if(done){if(S.local&&$('quit'))$('quit').textContent='✕ Yarış menyusu';bindShare();if($('inv'))bindInvite()}
 leaveBtn();scrollTo(0,0)}

// ---------- menyu və qurma ----------
const opt={type:'turn',size:1,team:2,rounds:3,min:5,quick:1,max:10};
const SOLO=[[1,'2 nəfər'],[-3,'3 nəfər'],[-4,'4 nəfər']],TEAM=[[2,'2 vs 2'],[3,'3 vs 3'],[4,'4 vs 4']];
const QUICK=[[1,'1 vs 1'],[-3,'3 nəfər'],[-4,'4 nəfər'],[2,'2 vs 2']];
const seg=(k,list)=>`<div class="seg">${list.map(([v,n])=>`<button type="button" data-k="${k}" data-v="${v}" class="${opt[k]===v?'on':''}">${n}</button>`).join('')}</div>`;
const field=(id,ph,val)=>`<input id="${id}" placeholder="${ph}" value="${esc(val||'')}" maxlength="16" autocomplete="off">`;
const myName=()=>user?.username?.slice(0,16)||store.get('ys_name','');
const choice=(id,icon,title,text,cls='')=>`<button class="choice ${cls}" id="${id}"><i>${icon}</i><div><b>${title}</b><span>${text}</span></div></button>`;
const BACK=10*6e4;let backTimer=0;
function menu(){
 document.body.classList.remove('match');
 const old=store.get('ys_local',null);
 // "otağa qayıt" kartı 10 dəqiqədən sonra silinir
 let room=store.get('ys_room',null),l=store.get('ys_left',null);
 if(room&&Date.now()-(room.t||0)>=BACK){store.set('ys_room',null);room=null}
 if(l&&Date.now()-l.t>=BACK){store.set('ys_left',null);l=null}
 const left=!room&&l?.name?l:null;
 clearTimeout(backTimer);
 if(room||left){const v=view;backTimer=setTimeout(()=>{if(v!==view||!$('mOnline'))return;const typed=$('mc').value;menu();$('mc').value=typed},BACK-(Date.now()-(room||left).t)+50)}
 $('view').innerHTML=inviteCards()+(left?choice('cont-x','↩️','Çıxdığın otağa qayıt',`Kod: ${esc(left.code)} · ${esc(left.name)}`,'champ'):'')
 +(room?choice('cont-r','▶️','Otağa qayıt',`Kod: ${esc(room.code)}`,'champ'):'')
 +(old?choice('cont-l','▶️','Yarımçıq oyuna davam et',`Raund ${old.round}/${old.rounds}`,'champ'):'')
 +`<h2>🌐 Onlayn</h2>
 ${choice('mLive','🔴','Canlı otaq','10 nəfər · hamı eyni anda axtarır','main')}
 ${choice('mQuick','🔎','Rəqib tap',user?`Növbə ilə duel · XP qazan · səviyyə ${lvl(user.xp)}`:'Növbə ilə 2–4 nəfər · XP qazan')}
 <h2>👥 Dostlarla</h2>
 ${choice('mOnline','➕','Otaq yarat','Linki göndər, dostların qoşulsun')}
 <form class="joinrow" id="mj"><input id="mc" placeholder="Otaq kodu" aria-label="Otaq kodu" maxlength="5" autocapitalize="characters" autocomplete="off"><button id="mJoin">Qoşul</button></form>
 ${choice('mLocal','📱','Bir telefonda','Telefonu bir-birinizə ötürün')}
 <h2>🎬 Yayım</h2>
 ${choice('mTok','🎬','TikTok modu','Şərhlər avtomatik oynayır')}`+rules();
 if($('cont-x'))$('cont-x').onclick=async()=>{try{const r=await rpc('ys_room_join',{p_code:left.code,p_name:left.name});openRoom(r.code,r.key)}catch(e){store.set('ys_left',null);join(left.code);say(e.message)}};
 if($('cont-r'))$('cont-r').onclick=()=>openRoom(room.code,room.key);
 if($('cont-l'))$('cont-l').onclick=async()=>{try{await needData()}catch(x){return say(x.message)}S=old;NET=null;if(S.status==='play'&&S.rem!=null)S.end=Date.now()+S.rem;else if(!S.end&&S.minutes!==0){S.minutes=5;S.end=Date.now()+300000}S.dl=0;openLocal()};
 $('mj').onsubmit=e=>{e.preventDefault();const c=$('mc').value.trim().toUpperCase();if(c&&c.length!==5)return $('mc').setCustomValidity('Kod 5 simvoldur'),$('mc').reportValidity();join(c)};
 $('mc').oninput=()=>$('mc').setCustomValidity('');
 $('mOnline').onclick=()=>setup('online');$('mLocal').onclick=()=>setup('local');$('mQuick').onclick=()=>quick();$('mLive').onclick=()=>live();bindInviteCards();
 if(user&&Date.now()-frAt>5000){const v=view,n=FR?.invites.length||0;frAt=Date.now();frLoad().then(()=>{if(v===view&&$('mLive')&&(FR?.invites.length||0)!==n){const c=$('mc').value;menu();$('mc').value=c}}).catch(()=>{})}
$('mTok').onclick=()=>needData().then(setupTok).catch(x=>alert(x.message))}
const times=free=>[...VS_TIMES.map(x=>[x,x+' dəq']),...(free?[[0,'Vaxtsız']]:[])];
const back='<button class="ghost small" id="back" style="margin-bottom:10px">← Geri</button>';
async function findMatch(size,name,min){const a={p_name:name,p_size:size,p_min:min};
 // hesabla girilibsə, bu oyunun xalları XP-yə yazılır
 const r=await rpc('ys_room_quick_x',{...a,p_token:user?.token??null,p_dev:DEV});openRoom(r.code,r.key)}
const lv=p=>S.quick&&p?.xp!=null?`<small class="lvl" title="Səviyyə">${lvl(p.xp)}</small>`:'';
function endXp(){if(!S.quick)return '';const p=P(S.me);
 if(!user||p?.xp==null)return '<div class="card center"><p class="mu">XP və səviyyə yığmaq üçün «Rəqib tap»dan əvvəl hesabına daxil ol.</p></div>';
 const got=p.got||0,up=lvl(p.xp)>lvl(p.xp-got);
 const NOXP={net:'Rəqiblə eyni cihaz və ya şəbəkədən oynandığı üçün XP yazılmadı.',cap:'Bu günün XP limiti (1500) doldu.',room:'Otaqda axtarışdan kənar qoşulan var, XP yazılmadı.'};
 return xpCard(p.xp,`${p.noxp?`<p class="mu">${NOXP[p.noxp]||''}</p>`:''}<p class="xpgot">${up?`🎉 Yeni səviyyə: ${lvl(p.xp)}! · `:''}Bu oyunda +${got} XP</p>`)}
function quick(){
 const size=opt.quick,typed=$('qn')?.value;
 if(!times(true).some(([x])=>x===opt.min))opt.min=5;
 $('view').innerHTML=back+`<form class="card stack" id="qf"><h2>🔎 Rəqib tap</h2><p class="label">Sənin adın</p>${field('qn','Adını yaz',typed??myName())}<p class="label">Neçə nəfərlik?</p>${seg('quick',QUICK)}<p class="label">Oyun vaxtı</p>${seg('min',times(true))}<p class="mu">3 raund · hər gedişə ${turnSec(size)} saniyə</p><button class="pri big-btn">Oyun tap</button><div id="msg"></div></form>${user?xpCard(user.xp,'<p class="mu">Bu rejimdə qazandığın hər xal 1 XP-dir. Gündə ən çox 1500 XP; rəqiblə eyni şəbəkədə olanda XP yazılmır.</p>'):'<div class="card center"><p class="mu">XP və səviyyə yalnız hesabla yığılır.</p><button type="button" class="link" id="qlog">Daxil ol / qeydiyyat</button></div>'}`;
 if($('qlog'))$('qlog').onclick=()=>go('account');
 $('back').onclick=menu;
 $('qf').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{opt[b.dataset.k]=+b.dataset.v;quick()});
 $('qf').onsubmit=async e=>{e.preventDefault();const n=$('qn').value.trim();if(!n)return say('Adını yaz');store.set('ys_name',n);say('Gözlə...');
  try{await findMatch(size,n,opt.min)}catch(x){say(x.message)}}}
// canlı otaq: ad yaz → lobidə gözlə → 10 nəfər olanda oyun özü başlayır
async function findLive(name){const r=await rpc('ys_room_live',{p_name:name});openRoom(r.code,r.key)}
function live(){
 $('view').innerHTML=back+`<form class="card stack" id="lf"><h2>🔴 Canlı otaq</h2><p class="mu">10 nəfər toplananda oyun başlayır. 2 dəqiqə keçibsə, ən azı 3 nəfərlə özü başlayır. Hamı eyni gizli sözü eyni anda axtarır, yazılan sözlər hamıya görünür. İlk tapan qazanır. Vaxt: 5 dəqiqə.</p><p class="label">Sənin adın</p>${field('qn','Adını yaz',myName())}<button class="pri big-btn">Otağa gir</button><div id="msg" role="status"></div></form>`;
 $('back').onclick=menu;
 $('lf').onsubmit=async e=>{e.preventDefault();const n=$('qn').value.trim();if(!n)return say('Adını yaz');store.set('ys_name',n);say('Gözlə...');
  try{await findLive(n)}catch(x){say(x.message)}}}
function join(code){
 const invited=code?.length===5;
 $('view').innerHTML=back+`<form class="card stack" id="jf">${invited?`<h2 class="center">Otağa qoşul</h2><div class="center"><div class="code">${esc(code)}</div></div><input id="jc" type="hidden" value="${esc(code)}">`:`<h2>Otağa qoşul</h2><p class="label">Otaq kodu</p><input id="jc" placeholder="5 simvol" maxlength="5" autocapitalize="characters" autocomplete="off">`}<p class="label">Sənin adın</p>${field('jn','Adını yaz',myName())}<button class="pri big-btn">Qoşul</button><div id="msg"></div></form>`;
 $('back').onclick=menu;
 $('jf').onsubmit=async e=>{e.preventDefault();const c=$('jc').value.trim().toUpperCase(),n=$('jn').value.trim();
  if(c.length!==5)return say('5 simvolluq kodu yaz');if(!n)return say('Adını yaz');store.set('ys_name',n);say('Gözlə...');
  const own=store.get('ys_room',null);if(own?.code===c)return openRoom(own.code,own.key);
  try{const r=await rpc('ys_room_join',{p_code:c,p_name:n});openRoom(r.code,r.key)}catch(x){say(x.message)}}}
// bir ekran: ad → oyun növü → say → (istəsən) ayarlar → başlat
function setup(mode){
 const local=mode==='local',names=store.get('ys_names',[]),keep=Object.fromEntries([...$('view').querySelectorAll('input[id]')].map(x=>[x.id,x.type==='checkbox'?x.checked:x.value])),advOpen=$('adv')?.open;
 if(local&&opt.type==='race')opt.type='turn';
 const type=opt.type,team=type==='team',race=type==='race';
 if(type==='turn'&&opt.size>1)opt.size=1;
 const ffa=type==='turn'&&opt.size<0,N=ffa?-opt.size:2;
 if(race&&!VS_TIMES.includes(opt.min))opt.min=5;
 if(!team&&opt.min!==0&&!VS_TIMES.includes(opt.min))opt.min=5;
 const mins=keep.mins??String(opt.min||5);
 const kind=(v,icon,title,text)=>`<button type="button" class="kind${type===v?' on':''}" data-type="${v}"><i>${icon}</i><b>${title}</b><span>${text}</span></button>`;
 const input=(id,ph,val,color)=>`<input id="${id}" placeholder="${ph}" value="${esc(val||'')}" maxlength="16" autocomplete="off"${color?` style="border-color:${color}"`:''}>`;
 let who='';
 if(local&&team)who=`<div class="two">${[0,1].map(t=>`<div class="stack">${input('t'+t,t?'Mavi':'Qırmızı',keep['t'+t],TC[t])}${[...Array(opt.team)].map((_,i)=>input(`n${t}_${i}`,`Oyunçu ${i*2+t+1}`,keep[`n${t}_${i}`]??names[i*2+t])).join('')}</div>`).join('')}</div>`;
 else if(local&&ffa)who=[...Array(N)].map((_,i)=>input('f'+i,`Oyunçu ${i+1}`,keep['f'+i]??names[i],TC[i])).join('');
 else if(local)who=[0,1].map(t=>input(`n${t}_0`,`Oyunçu ${t+1}`,keep[`n${t}_0`]??names[t],TC[t])).join('');
 const count=race?`<p class="label">Ən çox neçə nəfər?</p><div class="stepper"><button type="button" data-step="-1" aria-label="Azalt">−</button><input id="cnt" type="number" inputmode="numeric" min="2" max="30" value="${esc(keep.cnt??String(opt.max))}"><button type="button" data-step="1" aria-label="Artır">+</button></div>`
  :`<p class="label">${team?'Komandalar neçə nəfərlik?':'Neçə nəfər?'}</p>${seg(team?'team':'size',team?TEAM:SOLO)}`;
 const settings=race?`<p class="label">Oyun vaxtı</p>${seg('min',VS_TIMES.map(x=>[x,x+' dəq']))}`
  :`<p class="label">Raund sayı (hər biri daha çətin)</p>${seg('rounds',[1,2,3,4,5].map(x=>[x,x]))}
  ${team?`<p class="label">Oyun vaxtı, dəqiqə (1–120)</p><input id="mins" type="number" inputmode="numeric" min="1" max="120" value="${esc(mins)}">`:`<p class="label">Oyun vaxtı</p>${seg('min',times(true))}`}
  ${team&&!local?`<p class="label">Komanda adları</p><div class="two">${input('t0','Qırmızı',keep.t0,TC[0])}${input('t1','Mavi',keep.t1,TC[1])}</div>`:''}
  ${local&&team?`<label class="mu check"><input type="checkbox" id="mix"${keep.mix?' checked':''}> Oyunçuları təsadüfi böl</label>`:''}`;
 const summary=race?`${opt.min} dəqiqə`:`${opt.rounds} raund · ${team?mins+' dəq':mtxt(opt.min)}`;
 $('view').innerHTML=back+`<form class="card stack setup" id="sf" novalidate><h2>${local?'📱 Bir telefonda':'➕ Otaq yarat'}</h2>
 ${local?'':`<p class="label">Sənin adın</p>${input('on','Adını yaz',keep.on??myName())}`}
 <p class="label">Necə oynayaq?</p><div class="kinds${local?' two':''}">${kind('turn','🔁','Növbə ilə','Hər kəs özü üçün')}${kind('team','👥','Komanda','2 komanda yarışır')}${local?'':kind('race','⚡','Eyni anda','İlk tapan qazanır')}</div>
 ${count}${who?`<p class="label">${team?'Komandalar və oyunçular':'Oyunçuların adları'}</p>${who}`:''}
 <details id="adv" class="adv"${advOpen?' open':''}><summary>⚙️ Ayarlar <span class="mu">${summary}</span></summary><div class="stack">${settings}</div></details>
 <button class="pri big-btn" id="go">${local?'▶️ Oyuna başla':'Otaq yarat və dəvət et'}</button><div id="msg" role="alert"></div></form>`;
 $('back').onclick=menu;
 $('sf').querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{opt.type=b.dataset.type;setup(mode)});
 $('sf').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{opt[b.dataset.k]=+b.dataset.v;setup(mode)});
 $('sf').querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{const i=$('cnt');i.value=Math.min(30,Math.max(2,(+i.value||2)+ +b.dataset.step));opt.max=+i.value});
 const teamNames=()=>[$('t0')?.value.trim()||'Qırmızı',$('t1')?.value.trim()||'Mavi'];
 $('sf').onsubmit=async e=>{e.preventDefault();
  const minutes=team?Number($('mins').value):opt.min,fail=t=>{say(t);$('go').disabled=false};
  if(team&&(!Number.isInteger(minutes)||minutes<1||minutes>120)){$('adv').open=true;return say('Vaxtı 1–120 dəqiqə arasında yaz')}
  if([...$('sf').querySelectorAll('input[id]')].some(x=>x.type==='text'&&!clean(x.value)))return say('Bu ad uyğun deyil, başqa ad yaz');
  if(local){let list=[];
   if(ffa)for(let i=0;i<N;i++)list.push($('f'+i).value.trim()||`Oyunçu ${i+1}`);
   else for(let i=0;i<(team?opt.team:1);i++)for(let t=0;t<2;t++)list.push($(`n${t}_${i}`).value.trim()||`Oyunçu ${i*2+t+1}`);
   store.set('ys_names',list);if(team&&$('mix').checked)list=shuf([...list]);
   try{say('Söz bazası yüklənir...');await needData()}catch(x){return fail(x.message)}
   startLocal(list.map((name,i)=>({id:i+1,name,team:ffa?i:i%2,pts:0})),ffa?list:team?teamNames():[list[0],list[1]],opt.rounds,minutes);return openLocal()}
  const n=$('on').value.trim();if(!n){$('on').focus();return say('Əvvəlcə adını yaz')}
  const max=race?Number($('cnt').value):0;if(race&&(!Number.isInteger(max)||max<2||max>30))return say('Oyunçu sayı 2–30 olmalıdır');
  store.set('ys_name',n);$('go').disabled=true;say('Gözlə...');
  try{let r;
   if(race)r=await rpc('ys_race_create',{p_name:n,p_max:max,p_min:minutes});
   else{if(ffa)r=await rpc('ys_room_ffa',{p_name:n,p_rounds:opt.rounds,p_players:N});
    else{const [a,b]=team?teamNames():[null,null];r=await rpc('ys_room_create',{p_name:n,p_size:team?opt.team:1,p_rounds:opt.rounds,p_team_a:a,p_team_b:b})}
    await rpc('ys_room_minutes',{p_code:r.code,p_key:r.key,p_min:minutes})}
   openRoom(r.code,r.key)}catch(x){fail(x.message)}}}
VIEWS.match=async()=>{stopMatch();S=null;
 let code=(new URLSearchParams(location.search).get('room')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
 const room=store.get('ys_room',null);
 if(code){history.replaceState(null,'',location.pathname);return room?.code===code?openRoom(room.code,room.key):join(code)}
 if(room&&!room.away&&Date.now()-(room.t||0)<3*36e5)return openRoom(room.code,room.key);
 menu()};
