# Yaxın Söz — yaxınlıq düzəlişləri (gündəlik partiya)
Məqsəd: oyun sözlərinin (meta.json "pick" siyahısı) ən yaxın sözlərini əl ilə düzəltmək. Hər partiya 30 söz.
Fayllar: site/ (meta.json, engine.js, data.bin), tools/ (top.js, ev2.js, build_c.js, curatedN.txt ...). Bütün əmrləri repo kökündən işlət: `node tools/top.js ...`
Axın:
1. Hələ düzəldilməmiş sözləri tap: pick siyahısından meta.c-də olmayanlar (ən çox işlənən/ ümumi sözlərdən başla; "yoxlanıb.txt" faylı varsa onu da nəzərə al).
2. `node tools/top.js söz1,söz2,...` ilə hər sözün hazırkı ilk 50 yaxınına bax.
3. Hər söz üçün 20–30 mənaca ən yaxın sözü sıra ilə yaz: `söz: yaxın1 yaxın2 ...` (yalnız lüğətdə olan, şəkilçili törəmələr yox, kök sözün özü olmasın). Faylı curatedN.txt (N növbəti nömrə) kimi saxla.
4. `node tools/build_c.js curatedN.txt` (meta.json-a yazır) sonra `node tools/ev2.js site` — əsas test ≤100 97%-dən aşağı düşməməlidir; düşsə son partiyanı geri al (backup: meta.pre_c.json).
5. Zip yenilə: site qovluğunda `zip -q -9 ../yaxin-soz-netlify.zip <fayllar>` (25 fayl).
6. Netlify-a DEPLOY ETMƏ (istifadəçi "yüklə" yazana qədər). Nəticəni qısa yaz: neçə söz düzəldildi, test nəticəsi.
Cavab dili: Azərbaycanca.
YENİ QAYDA (engine): əl siyahısı 40 və daha çox sözdürsə, o sıra əsasdır, siyahıdan kənar sözlər arxada vektor sırası ilə gəlir. Ona görə hər söz üçün 60–120 mənaca yaxın söz yaz (ən yaxından uzağa): tək sözlər, şəkilçili törəmə yox; əlaqəli əşyalar, fəaliyyətlər, xassələr (isti/şirin kimi), yer, mövsüm, hisslər daxil olsun.
Lüğətdə olmayan söz: `node tools/addword.js yeniSöz oxşarMövcudSöz` (data.bin və meta.json yenilənir).
Sınaq: `node tools/top.js söz1,söz2` və `node tools/rk.js gizliSöz sözA,sözB` (sıra nömrəsi).
Hər işləmənin sonunda: `git add -A && git commit -m "N söz düzəldildi" && git pull --rebase && git push`.
Düzəldilməmiş sözləri tapmaq üçün: `node -e "const m=require('./site/meta.json');const c=m.c;console.log(m.pick.map(i=>m.w[i]).filter(w=>!c[w]).join(' '))"`

AVTOMATİK DOLDURMA: build_c.js-dən sonra HƏMİŞƏ `node tools/graph.js` işlət (meta.json "gr" açarını yenidən qurur; engine yalnız əl siyahısı olmayan gizli sözlər üçün istifadə edir). "g" açarı mövzu adlarıdır, ona toxunma. engine.js dəyişsə, fn/engine.js-i də eyniləşdir. Qeydlər: tools/LOG.md.

NADİR SÖZLƏR (istifadəçi istəyi): oyunda yalnız tanış Azərbaycan sözləri olmalıdır. Hər işləmədə graph.js və build_tags.js-dən SONRA `node tools/del.js` işlət (meta.json "x"). İstifadəçinin yararsız dediyi sözləri tools/del_user.txt-ə, səhvən çıxanları tools/keep.txt-ə əlavə et. Siyahılara nadir/alınma-anlaşılmaz söz yazma.
