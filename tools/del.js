// Nadir/anlaşılmaz sözləri oyundan çıxarır -> meta.json "x" (indekslər). Fiziki silinmir, geri qaytarmaq olar. İdempotentdir.
// Qorunur: gizli söz havuzu, asan sözlər, əl siyahıları, testlər, etiketli sözlər, tools/keep.txt, tanış kökdən törəmələr, fellər.
// Həmişə çıxarılır: tools/del_user.txt (istifadəçinin göstərdikləri).
const fs=require('fs'),path=require('path'),T=__dirname+'/',dir=path.join(__dirname,'..','site')+'/';
const m=JSON.parse(fs.readFileSync(dir+'meta.json')),b=fs.readFileSync(dir+'data.bin');const buf=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
const d=m.d||128,n=m.w.length;let o=m.nv*d;const rd=()=>{const a=new Int32Array(buf.slice(o,o+n*4));o+=n*4;return a};rd();rd();const SRC=rd(),PEN=new Uint8Array(buf,o,n);
const ix=new Map(m.w.map((w,i)=>[w,i]));const words=f=>fs.readFileSync(T+f,'utf8').split(/[\s:]+/).filter(w=>ix.has(w)).map(w=>ix.get(w));
const bad=new Set(words('del_user.txt'));
const keep=new Set([...m.pick,...m.easy,...words('keep.txt'),...words('evalset.txt'),...words('holdout.txt'),...words('two.txt'),...words('rare.txt'),...Object.values(m.t||{}).flat()]);
for(const [w,v] of Object.entries(m.c)){keep.add(ix.get(w));for(const i of v[0])keep.add(i)}
for(const i of bad)keep.delete(i);
const SUF=/^(çı|çi|çu|çü|lıq|lik|luq|lük|lı|li|lu|lü|sız|siz|suz|süz|ca|cə|ça|çə|daş|kar|şünas|xana|baz|dar|maz|məz|lar|lər|ma|mə|maq|mək|la|lə|lan|lən|laş|ləş|dır|dir|dur|dür|ıl|il|ul|ül|ış|iş|uş|üş|ıq|ik|uq|ük|ici|ıcı|ucu|ücü|ki|ında|ən|an)+$/;
const known=i=>!bad.has(i)&&(keep.has(i)||PEN[i]<=60&&SRC[i]!==-2);
const derived=w=>{for(let k=w.length-2;k>=3;k--){const i=ix.get(w.slice(0,k));if(i!==undefined&&known(i)&&SUF.test(w.slice(k)))return true}return false};
const x=[];for(let i=0;i<n;i++){const w=m.w[i];
 if(bad.has(i)){x.push(i);continue}
 if(keep.has(i)||derived(w))continue;
 if(SRC[i]===-2||PEN[i]>90&&!/(maq|mək)$/.test(w))x.push(i)}
const X=new Set(x),before=m.pick.length;m.pick=m.pick.filter(i=>!X.has(i));m.easy=m.easy.filter(i=>!X.has(i));m.x=x;
fs.writeFileSync(dir+'meta.json',JSON.stringify(m));
console.log('çıxarıldı',x.length,'qalan söz',n-x.length,'pick',before,'->',m.pick.length)
