// Yalnız tools/del_user.txt-dəki sözləri (istifadəçinin göstərdiyi tip) oyundan çıxarır -> meta.json "x" (indekslər).
// Avtomatik/nadirlik üzrə silmə YOXDUR: o, gündəlik sözləri də çıxarırdı. Fiziki silinmir. İdempotentdir.
const fs=require('fs'),path=require('path'),T=__dirname+'/',dir=path.join(__dirname,'..','site')+'/';
const m=JSON.parse(fs.readFileSync(dir+'meta.json'));
const ix=new Map(m.w.map((w,i)=>[w,i]));
const x=[...new Set(fs.readFileSync(T+'del_user.txt','utf8').split(/\s+/).filter(w=>ix.has(w)).map(w=>ix.get(w)))].sort((a,b)=>a-b);
const X=new Set(x);m.pick=m.pick.filter(i=>!X.has(i));m.easy=m.easy.filter(i=>!X.has(i));m.x=x;
fs.writeFileSync(dir+'meta.json',JSON.stringify(m));
console.log('çıxarıldı',x.length,'qalan söz',m.w.length-x.length,'pick',m.pick.length)
