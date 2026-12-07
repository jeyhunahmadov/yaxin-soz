// Dostlar: dəvət, sorğular, dostlar arasında bugünkü reytinq, oyuna çağırış
let FR=null,frAt=0;
const frAuth=()=>({p_token:user.token});
const frLink=()=>`${location.origin}${location.pathname}?dost=${encodeURIComponent(user.username)}`;
async function frLoad(){const t=user?.token;if(!t){FR=null;return frBadge()}
 const r=await rpc('ys_friends_list',{p_token:t});if(user?.token!==t)return;FR=r;frAt=Date.now();frBadge()}
const frCount=()=>user&&FR?FR.incoming.length+FR.invites.length:0;
// naviqasiyada və menyuda bildiriş
function frBadge(){document.body.classList.toggle('fr-new',frCount()>0)}
function inviteCards(){return user&&FR?FR.invites.map(i=>`<button class="choice champ" data-join="${esc(i.code)}"><i>🎮</i><div><b>${esc(i.from)} səni oyuna çağırır</b><span>Qoşulmaq üçün bas</span></div></button>`).join(''):''}
function bindInviteCards(){$('view').querySelectorAll('[data-join]').forEach(b=>b.onclick=async()=>{const code=b.dataset.join;
 try{const r=await rpc('ys_room_join',{p_code:code,p_name:user.username.slice(0,16)});FR.invites=FR.invites.filter(i=>i.code!==code);frBadge();if(tab!=='match'){tab='match';view++;nav()}openRoom(r.code,r.key)}
 catch(e){alert(e.message);frLoad().catch(()=>{})}})}
async function challenge(name,btn){btn.disabled=true;
 try{const n=user.username.slice(0,16),r=await rpc('ys_race_create',{p_name:n,p_max:10,p_min:5});
  await rpc('ys_friend_invite',{...frAuth(),p_name:name,p_code:r.code,p_key:r.key});
  srv({a:'push',token:user.token,name}).catch(()=>{});
  store.set('ys_room',{code:r.code,key:r.key,t:Date.now()});await go('match');setTimeout(()=>say(`${name} çağırıldı. Bildirişi açıqdırsa, telefonuna xəbər gedəcək. Qoşulanda «Oyunu başlat» bas.`),1800)}
 catch(e){btn.disabled=false;say(e.message)}}
const frShare=async()=>{const t=`Yaxın Söz-də dostum ol! Mənim adım: ${user.username}\n${frLink()}`;
 try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);say('Link kopyalandı — dostuna göndər')}}catch{}};
const frDo=async(fn,args,done)=>{try{const r=await rpc(fn,{...frAuth(),...args});await go('friends');if(done)say(done(r))}catch(e){say(e.message)}};
VIEWS.friends=async v=>{
 const pending=store.get('ys_addfriend','');
 if(!user){$('view').innerHTML=rtabs('friends')+`<div class="card center stack"><h2>👥 Dostlar</h2><p class="mu">${pending?`<b>${esc(pending)}</b> ilə dost olmaq üçün hesabına daxil ol.`:'Dost əlavə etmək və aranızda reytinqə baxmaq üçün hesab lazımdır.'}</p><button class="pri" id="fl">Daxil ol / qeydiyyat</button></div>`;rbind();$('fl').onclick=()=>go('account');return}
 await frLoad();if(v!==view)return;
 const inc=FR.incoming.map(n=>`<div class="ex"><b>${esc(n)}</b><span class="hb"><button class="small pri" data-yes="${esc(n)}">Qəbul et</button><button class="small ghost" data-no="${esc(n)}">Yox</button></span></div>`).join('');
 const table=FR.table||[];
 const res=x=>x.solved?`✅ ${x.attempts} cəhd${x.hints?' · 💡'+x.hints:''}`:x.gave?'🏳️':x.attempts?'▶️ oynayır':'—';
 $('view').innerHTML=rtabs('friends')+inviteCards()
 +(pending&&pending.toLowerCase()!==user.username.toLowerCase()?`<div class="card center stack"><p><b>${esc(pending)}</b> ilə dost olmaq istəyirsən?</p><button class="pri" id="py">Dostluq sorğusu göndər</button><button class="ghost" id="pn2">Yox</button></div>`:'')
 +(inc?`<div class="card"><h2>📩 Dostluq sorğuları</h2>${inc}</div>`:'')
 +'<div id="push"></div>'
 +`<div class="card stack"><h2>➕ Dost əlavə et</h2><form class="joinrow" id="ff"><input id="fn" placeholder="İstifadəçi adı" maxlength="20" autocomplete="off" autocapitalize="none"><button class="pri">Göndər</button></form><button id="fs">📨 Dəvət linki göndər</button>${FR.outgoing.length?`<p class="mu">Cavab gözləyir: ${FR.outgoing.map(esc).join(', ')}</p>`:''}</div>
 <div id="msg" role="status"></div>
 <h2>🏆 Dostlar arasında — bugünkü söz</h2>`
 +table.map((x,i)=>`<div class="row fr"><span>${i+1}. ${esc(x.username)} <small class="lvl">${lvl(x.xp)}</small>${x.me?' (sən)':''}</span><span class="mu">${res(x)}</span>${x.me?'':`<span class="hb"><button class="small" data-play="${esc(x.username)}">🎮 Çağır</button><button class="small ghost" data-del="${esc(x.username)}" aria-label="Dostluqdan çıxar">✕</button></span>`}</div>`).join('')
 +(table.length<2?'<div class="card mu">Hələ dostun yoxdur. Linki göndər və ya adını yaz.</div>':'');
 rbind();bindInviteCards();pushCard(v);
 $('ff').onsubmit=e=>{e.preventDefault();const n=$('fn').value.trim();if(n)frDo('ys_friend_add',{p_name:n},r=>r.status==='friends'?`Artıq ${r.username} ilə dostsunuz`:r.status==='already'?'Artıq dostunuzdur':`Sorğu göndərildi: ${r.username}`)};
 $('fs').onclick=frShare;
 const clear=()=>store.set('ys_addfriend','');
 if($('py'))$('py').onclick=()=>{clear();frDo('ys_friend_add',{p_name:pending},r=>r.status==='sent'?'Sorğu göndərildi':'Dostsunuz')};
 if($('pn2'))$('pn2').onclick=()=>{clear();go('friends')};
 $('view').querySelectorAll('[data-yes],[data-no]').forEach(b=>b.onclick=()=>frDo('ys_friend_answer',{p_name:b.dataset.yes??b.dataset.no,p_accept:b.dataset.yes!=null}));
 $('view').querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>challenge(b.dataset.play,b));
 $('view').querySelectorAll('[data-del]').forEach(b=>{let armed=0;b.onclick=()=>{if(Date.now()-armed>3000){armed=Date.now();b.textContent='Silinsin?';return}frDo('ys_friend_remove',{p_name:b.dataset.del})}})};
// ---------- telefon bildirişi ----------
const pushOk=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent),installed=()=>navigator.standalone||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
async function pushSub(){if(!pushOk())return null;const r=await navigator.serviceWorker.getRegistration();return r?await r.pushManager.getSubscription():null}
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function pushSave(s){const j=s.toJSON();await rpc('ys_push_save',{...frAuth(),p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth})}
async function pushOn(){
 if(await Notification.requestPermission()!=='granted')throw Error('Bildirişə icazə verilməyib. Brauzer ayarlarından bu sayt üçün icazə ver.');
 const reg=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;
 let s=await reg.pushManager.getSubscription();
 if(!s){const k=await srv({a:'vapid'});s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:unb64(k.key)})}
 await pushSave(s)}
async function pushOff(){const s=await pushSub();if(!s)return;await rpc('ys_push_remove',{p_endpoint:s.endpoint}).catch(()=>{});await s.unsubscribe().catch(()=>{})}
async function pushCard(v){const box=$('push');if(!box)return;
 if(!pushOk()){box.innerHTML=isIOS&&!installed()?'<div class="card"><h2>🔔 Bildirişlər</h2><p class="mu">iPhone-da bildiriş üçün: Safari-də <b>Paylaş</b> → <b>«Ana ekrana əlavə et»</b>, sonra oyunu yeni ikondan aç, hesabına daxil ol və buraya qayıt.</p></div>':'';return}
 const on=Notification.permission==='granted'&&!!await pushSub().catch(()=>null);if(v!==view||!$('push'))return;
 box.innerHTML=`<div class="card stack"><h2>🔔 Bildirişlər</h2><p class="mu">${on?'Açıqdır: dostun səni oyuna çağıranda telefonuna bildiriş gələcək.':'Dostun səni oyuna çağıranda telefonuna bildiriş gəlsin.'}</p><button id="pb"${on?' class="ghost"':' class="pri"'}>${on?'Bildirişləri söndür':'Bildirişləri aç'}</button></div>`;
 $('pb').onclick=async()=>{$('pb').disabled=true;try{await (on?pushOff():pushOn());say(on?'Bildirişlər söndürüldü':'✅ Bildirişlər açıldı')}catch(e){say(e.message||'Bildiriş açılmadı')}pushCard(v)}}
// bildirişə basanda açıq səhifə Yarış bölməsinə keçir
navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.t==='invite'&&!document.body.classList.contains('match'))frLoad().catch(()=>{}).then(()=>go('match'))});
// dəvət linki: ?dost=ad
(()=>{const n=new URLSearchParams(location.search).get('dost');if(!n)return;store.set('ys_addfriend',n.slice(0,20));history.replaceState(null,'',location.pathname)})();
// yeni sorğu və dəvətləri yoxla (yalnız ekran açıq olanda)
setInterval(()=>{if(user&&!document.hidden&&Date.now()-frAt>40000&&!document.body.classList.contains('match')){frAt=Date.now();frLoad().catch(()=>{})}},5000);
