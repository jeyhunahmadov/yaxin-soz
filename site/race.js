// Eyni anda yarış: hamı növbəsiz yazır, hər söz ortaq siyahıda görünür, ilk tapan qazanır
const rColor=id=>['#ff6b81','#4cb8ff','#4ee29a','#f6c65b','#c792ff','#ff9f5a','#5ee6e6','#ff8ad8','#b5e655','#9aa7ff'][(id-1)%10];
const rBest=id=>Math.min(...S.guesses.filter(g=>g.p===id).map(g=>g.r),Infinity);
const rRank=()=>[...S.players].sort((a,b)=>(S.winner===b.id)-(S.winner===a.id)||rBest(a.id)-rBest(b.id)||a.id-b.id);
const rName=p=>`<b style="color:${rColor(p.id)}">${esc(p.name)}</b>${p.id===S.me?' (sən)':''}${p.left?' · çıxıb':p.out?' · 🏳️':''}`;
const rPlayers=(medals)=>rRank().map((p,i)=>{const n=S.guesses.filter(g=>g.p===p.id).length,b=rBest(p.id);
 return `<div class="ex"><span>${medals?(['🥇','🥈','🥉'][i]||i+1+'.')+' ':''}${rName(p)}</span><span class="nw">${b<Infinity?'#'+b:'—'} · ${n} söz</span></div>`}).join('');
// 2 dəqiqəlik geri sayım
let lwT=0;
function liveWait(v){clearTimeout(lwT);const e=$('lw');if(v!==view||!e||!S?.live)return;
 const t=Math.max(0,Math.ceil((liveAt-Date.now())/1000)),n=S.players.length;
 e.textContent=t?`${10-n} nəfər daha gəlsə, dərhal; yoxsa ${fmt(t)} sonra${n<3?' (ən azı 3 nəfər olmalıdır)':''} başlayır.`:n<3?`Başlamaq üçün daha ${3-n} nəfər lazımdır.`:'Başlayır...';
 lwT=setTimeout(()=>liveWait(v),500)}
const rRow=(g,last)=>{const p=P(g.p);return wcard(g.w,g.r,` · <em style="color:${rColor(g.p)}">${p?esc(p.name):''}</em>`,last)};
function racePaint(fresh){
 const host=S.me===S.host,me=P(S.me);
 if(S.status==='lobby'&&S.live){
  const need=10-S.players.length;
  $('view').innerHTML=`<div class="card center"><div class="spin">🔴</div><h2>Canlı otaq</h2><div class="big">${S.players.length}/10</div><div class="seats">${[...Array(10)].map((_,i)=>`<i${i<S.players.length?' class="on"':''}></i>`).join('')}</div><p class="mu" id="lw"></p><p class="mu">Bu ekranda qal, oyun özü başlayacaq.</p></div>
  <div class="card">${S.players.map(p=>`<div class="ex"><span>${dot(p.id)}${rName(p)}</span></div>`).join('')}</div>
  <button id="quit" class="danger" style="width:100%">Gözləməni dayandır</button><div id="msg" role="status"></div><div id="net" class="mu center"></div>`;
  liveWait(view);leaveBtn();return}
 if(S.status==='lobby'){
  const ready=S.players.length>=2;
  $('view').innerHTML=lastCard()+inviteCard(`⚡ Eyni anda · ilk tapan qazanır · ${S.minutes} dəqiqə`)
  +`<h2 class="sect"><b class="step">2</b> Oyunçular <small>${S.players.length}/${S.max}</small></h2><div class="card">${S.players.map(p=>`<div class="ex"><span>${dot(p.id)}${rName(p)}</span><span>${p.id===S.host?'👑':''}</span></div>`).join('')}</div>
  ${startBar(ready,'Ən azı 1 dost da lazımdır')}${leaveRow}`;
  bindInvite();bindShare();if(host)$('st').onclick=()=>act('start');leaveBtn();return}
 if(S.status==='play'){
  if(fresh){
   $('view').innerHTML=`<div class="mhead mhide"><p class="mu"><b>${S.live?'🔴 Canlı otaq':'⚡ Eyni anda'}</b> · ilk tapan qazanır</p><span class="hb"><button type="button" class="fsb small ghost" aria-label="Tam ekran">⛶</button><button id="quit" class="ghost small">✕ Çıx</button></span></div>
   <div id="bar"><div class="turn" id="turn"></div><form class="g" id="mf"><input id="mi" placeholder="Söz yaz..." autocomplete="off" autocapitalize="none" spellcheck="false"><button class="pri" id="mb">Yoxla</button></form>
   <div class="acts"><button id="sur" class="danger">🏳️ Təslim ol</button></div><div id="msg" role="status"></div></div>
   <div id="last"></div><div id="list"></div><details class="card mhide" id="who"><summary></summary><div></div></details><div id="net" class="mu center"></div>`;
   $('mf').onsubmit=raceGuess;
   for(const id of ['mb','sur'])$(id).addEventListener('pointerdown',e=>e.preventDefault());
   $('mi').onfocus=()=>{document.body.classList.add('typing');scrollTo(0,0)};$('mi').onblur=()=>document.body.classList.remove('typing');
   confirmBtn('sur',()=>act('surrender'));leaveBtn()}
  const best=rBest(S.me),mine=S.guesses.filter(g=>g.p===S.me),l=mine[mine.length-1];
  $('turn').style.borderColor=rColor(S.me);
  $('turn').innerHTML=`<span>${me.out?'🏳️ Nəticəni gözlə':best<Infinity?`Sənin ən yaxşın: <b>#${best}</b>`:'Hamı eyni anda yazır!'}</span><span class="clocks"><b id="gm">⏳ ${fmt(gameLeft())}</b><span id="tm"></span></span>`;
  for(const id of ['mi','mb','sur'])$(id).disabled=!!me.out;
  $('last').innerHTML=l?rRow(l,1):`<p class="mu center" style="padding:10px">Növbə və xal yoxdur. Hamının yazdığı sözlər burada görünür.</p>`;
  $('list').innerHTML=[...S.guesses].sort((a,b)=>a.r-b.r).map(g=>rRow(g)).join('');
  $('who').querySelector('summary').textContent=`👥 Oyunçular (${S.players.length})`;$('who').lastElementChild.innerHTML=rPlayers();
  $('sideA').innerHTML=`<div class="card"><h2>👥 Oyunçular</h2>${rPlayers()}</div>`;$('sideB').innerHTML='';
  return}
 const h=S.history[0],win=h.pid?P(h.pid):null;lastRes=result();
 $('sideA').innerHTML='';$('sideB').innerHTML='';
 $('view').innerHTML=`<div class="card secret center"><button type="button" class="fsb small ghost corner" aria-label="Tam ekran">⛶</button><h2>${win?'🏆 '+esc(win.name)+(win.id===S.me?' — sən qazandın!':' qazandı!'):S.timeup?'⏱ Vaxt bitdi!':'🏳️ Hamı təslim oldu'}</h2><p class="mu">🔑 Gizli söz</p><div class="word">${h.word.toLocaleUpperCase('az')}</div><p class="mu">${h.n} söz yazıldı</p></div>
 ${endActions()}
 <div class="card"><h2>Sıralama (ən yaxın söz)</h2>${rPlayers(true)}</div>
 <details class="card"><summary>📜 Bütün yazılan sözlər (${S.guesses.length})</summary>${[...S.guesses].sort((a,b)=>a.r-b.r).map(g=>rRow(g)).join('')}</details><button id="quit" class="ghost" style="width:100%">✕ Otaqdan çıx</button><div id="msg"></div><div id="net" class="mu center"></div>`;
 bindShare();if($('inv'))bindInvite();
 if(S.live){$('nq').onclick=()=>{const n=P(S.me).name;dropRoom();findLive(n).catch(()=>go('match'))}}
 else if(host){$('ag').onclick=()=>act('again');$('lb').onclick=()=>act('lobby')}
 leaveBtn();scrollTo(0,0)}
async function raceGuess(e){e.preventDefault();if(mbusy||S.status!=='play'||P(S.me).out)return;
 const raw=$('mi').value.trim();if(!raw)return;if(/\s/.test(raw))return say('Yalnız tək söz yaz');
 const i=find(low(raw));if(i===undefined){$('mi').value='';return say('Bu söz bazada yoxdur (şəkilçisiz yaz)')}
 const dup=S.guesses.find(g=>g.w===W[i]);if(dup){$('mi').value='';return say(`Bu söz artıq yazılıb: #${dup.r} (${P(dup.p)?.name??''})`)}
 mbusy=true;say('');
 if(!S.sec)await needData();
 const ok=S.sec?await roomMove('guess',W[i]):await act('guess',{w:W[i],r:ranking().rank[i]});
 if(ok&&$('mi'))$('mi').value='';
 mbusy=false;scrollTo(0,0)}
