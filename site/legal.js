// Məxfilik, şərtlər və mənbələr pəncərəsi ([data-legal] düymələri)
(()=>{
const A=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const html=`<h3>🔒 Hansı məlumat saxlanır</h3><ul>
<li><b>Hesab (istəyə bağlı):</b> istifadəçi adı, şifrənin geri açılmayan izi (hash), razılıq tarixi, giriş açarı, XP xalın və günlük XP sayğacın. «Rəqib tap» oyununda səviyyən rəqiblərə görünür.</li>
<li><b>Dostlar:</b> dost siyahın və sorğular saxlanır. Dostların istifadəçi adını, səviyyəni və günün sözündəki nəticəni (cəhd və ipucu sayını, yazdığın sözləri yox) görür. Hesabı silsən, bunlar da silinir.</li>
<li><b>Bildirişlər (istəyə bağlı):</b> açsan, brauzerin bildiriş ünvanı hesabına bağlanır və dost çağırışı brauzer istehsalçısının bildiriş xidməti (Google, Apple və s.) ilə şifrəli göndərilir. Söndürəndə və ya hesabdan çıxanda silinir.</li>
<li><b>Oyun:</b> günün sözündə yazdığın sözlər, ipucu sayı, nəticə və vaxt. Reytinqdə istifadəçi adın hamıya görünür.</li>
<li><b>Yarış otağı:</b> yazdığın ad və gedişlər otaqdakılara görünür. İstifadə olunmayan otaqlar sonradan silinir.</li>
<li><b>Spamdan qorunma:</b> IP ünvanının özü yox, ondan alınan qısa iz saxlanır və təxminən bir gün sonra silinir. Hostinq xidmətlərinin öz texniki jurnalları ola bilər.</li>
<li><b>Saxtakarlığa qarşı:</b> brauzerdə təsadüfi cihaz nişanı yaradılır. «Rəqib tap» otağında bu nişan və IP izi otaq silinənədək saxlanır; günün sözü açılanda nişan və hesab bağlantısı bir neçə gün saxlanır. Reklam üçün istifadə edilmir.</li>
<li><b>Bu cihazda:</b> oyunun gedişi, adın və cihaz nişanı brauzerin yaddaşında qalır. Reklam və izləmə kukisi yoxdur.</li></ul>
<h3>Nə üçün və kimlə</h3><p class="mu">Məlumat yalnız oyunu işlətmək, reytinq göstərmək və sui-istifadənin qarşısını almaq üçündür. Satılmır və reklam üçün verilmir. Texniki olaraq Supabase (baza) və Netlify (sayt) xidmətlərində, Azərbaycandan kənar serverlərdə saxlanır. Qeydiyyatda razılıq qutusunu işarələməklə bu ötürməyə də razılıq verirsən.</p>
<h3>Razılığın müddəti və geri götürülməsi</h3><p class="mu">Razılıq hesab mövcud olduğu müddətdə qüvvədədir. Hesabı silməklə razılığı istənilən vaxt geri götürürsən; hesab məlumatın və nəticələrin bazadan silinir. Hesab açmadan qonaq kimi də oynaya bilərsən.</p>
<h3>Silmək hüququ</h3><p class="mu">Hesabını istədiyin vaxt silə bilərsən: yuxarıdakı adına bas → «Hesabı sil». Nəticələr və statistika da silinir.</p>
<h3>📜 Qaydalar</h3><ul>
<li>Təhqiredici və söyüşlü adlar qadağandır.</li>
<li>Avtomatik proqramla oynamaq, serveri yükləmək və başqasının hesabına girməyə cəhd etmək olmaz.</li>
<li>Oyun pulsuzdur, pul və ya hədiyyə uduşu yoxdur.</li>
<li>18 yaşın tamam olmayıbsa, hesabı yalnız valideyninin (qanuni nümayəndənin) razılığı ilə aç.</li>
<li>Saxta xal yığmaq (öz hesablarınla oynamaq) olmaz.</li></ul>
<h3>TikTok modu</h3><p>Şərh yazanların TikTok adı, xalı və neçə dəfə qalib olduğu yalnız yayımçının brauzerində saxlanır, serverimizə göndərilmir. Yayımçı siyahını istənilən vaxt sıfırlaya bilər.</p>
<h3>📚 Mənbələr və lisenziyalar</h3><ul>
<li>Şriftlər: <b>Onest</b> və <b>Unbounded</b>, SIL Open Font License 1.1 (${A('FONT-LICENSE.txt','lisenziya mətni')}).</li>
<li>Söz yaxınlığı: <b>fastText</b> Azərbaycan dili vektorları (Facebook AI Research; E. Grave, P. Bojanowski, P. Gupta, A. Joulin, T. Mikolov), ${A('https://fasttext.cc/','fasttext.cc')}, lisenziya ${A('https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0')}. 157 dilli və Vikipediya modelləri birləşdirilib. Dəyişiklik edilib: yalnız oyunun sözləri seçilib (bir qisminin vektoru alt-sözlərdən qurulub), ölçü kiçildilib, rəqəmlər sıxılıb. Dəyişdirilmiş vektor faylı (${A('data.bin','data.bin')}) eyni lisenziya ilə paylaşılır.</li>
<li>Söz siyahısı: «Azərbaycan dilinin orfoqrafiya lüğəti» (Bakı, «Elm», 2021; AMEA Nəsimi adına Dilçilik İnstitutu) əsas götürülüb. Lüğətdəki izahlar və mətn saytda yoxdur.</li>
<li>Əlavə kök sözlər: Azərbaycan Hunspell lüğəti (Mozilla Azərbaycan, ${A('https://www.mozilla.org/MPL/2.0/','MPL 2.0')}), ${A('https://github.com/streetsidesoftware/cspell-dicts/tree/main/dictionaries/az_AZ','@cspell/dict-az-az')} vasitəsilə.</li></ul>
<p class="mu">Yaxın Söz müstəqil layihədir. Contexto və ya onun sahibləri ilə əlaqəsi yoxdur.</p>
<p class="mu">Son yenilənmə: 05.12.2026</p>`;
function open(){
 const o=document.createElement('div');o.id='legal';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 o.innerHTML=`<div class="card"><h2>Məxfilik, şərtlər və mənbələr</h2><div class="body">${html}</div><button type="button" class="pri">Bağla</button></div>`;
 o.onclick=e=>{if(e.target===o||e.target.closest('button'))o.remove()};document.body.append(o)}
document.addEventListener('click',e=>{if(e.target.closest('[data-legal]')){e.preventDefault();open()}});
})();
