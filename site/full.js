// Tam ekran düyməsi (.fsb) — bütün ekranlarda
(()=>{
const d=document,el=d.documentElement,req=el.requestFullscreen||el.webkitRequestFullscreen,exit=d.exitFullscreen||d.webkitExitFullscreen;
const full=()=>d.fullscreenElement||d.webkitFullscreenElement;
if(navigator.standalone||matchMedia('(display-mode: standalone)').matches)d.body.classList.add('standalone');
function help(){
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),o=d.createElement('div');o.id='fshelp';
 o.innerHTML=`<div class="card"><h2>⛶ Tam ekran</h2><p class="mu">${ios?'iPhone brauzeri düymə ilə tam ekrana icazə vermir. Saytı <b>Safari</b>-də aç, <b>Paylaş</b> düyməsinə bas, <b>«Ana ekrana əlavə et»</b> seç və oyunu yeni ikondan aç.':'Bu brauzer tam ekranı dəstəkləmir. Saytı Chrome-da aç və ya brauzer menyusundan <b>«Ana ekrana əlavə et»</b> seç.'}</p><button class="pri">Aydındır</button></div>`;
 o.onclick=e=>{if(e.target===o||e.target.closest('button'))o.remove()};d.body.append(o)}
d.addEventListener('click',async e=>{
 if(!e.target.closest('.fsb'))return;
 if(!req)return help();
 try{if(full())await exit.call(d);else await req.call(el,{navigationUI:'hide'})}catch{help()}});
})();
