// Gizli söz havuzu (meta.pick): təkrar/səhv yazılışları çıxarır və yeni kök sözlər əlavə edir. İdempotentdir.
// İstifadə: node tools/addpick.js söz1 söz2 ...   (lüğətdən heç nə silinmir)
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'..','site');const E=require(dir+'/engine.js');
const m=JSON.parse(fs.readFileSync(dir+'/meta.json'));E.load(m);
const strip=w=>w.replace(/ə/g,'e').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ğ/g,'g').replace(/ç/g,'c').replace(/ş/g,'s');
const DROP=['hökümət','kompyuter','eser'];
const b=fs.readFileSync(dir+'/data.bin');E.init(m,b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
const ix=new Map(m.w.map((w,i)=>[w,i]));
const drop=new Set(DROP.map(w=>ix.get(w)));
const removed=m.pick.filter(i=>drop.has(i)).map(i=>m.w[i]);m.pick=m.pick.filter(i=>!drop.has(i));
const have=new Set(m.pick),sp=new Set(m.pick.map(i=>strip(m.w[i]))),added=[],skip=[];
for(const w of process.argv.slice(2)){const i=ix.get(w);
 if(have.has(i))continue;
 if(i===undefined||!E.canSecret(w)||E.index(w)===undefined||!/^[abcçdeəfgğhxıijkqlmnoöprsştuüvyz]{3,11}$/.test(w)||/(maq|mək)$/.test(w)||sp.has(strip(w))||DROP.includes(w)){skip.push(w);continue}
 if(added.length>=150)break;
 m.pick.push(i);have.add(i);sp.add(strip(w));added.push(w)}
fs.writeFileSync(dir+'/meta.json',JSON.stringify(m));
console.log('çıxarıldı',removed.length,removed.join(' '));console.log('əlavə',added.length,added.join(' '));if(skip.length)console.log('atlandı',skip.join(' '));console.log('pick',m.pick.length)
