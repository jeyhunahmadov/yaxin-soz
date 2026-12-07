// curated2.txt -> meta.json "c" (ən yaxın sözlər); mövcud girişlər qalır, yenisi üzərinə yazılır
const fs=require('fs'),d=require('path').join(__dirname,'..','site')+'/';const m=JSON.parse(fs.readFileSync(d+'meta.json'));
const ix=new Map(m.w.map((w,i)=>[w,i]));let n=0,drop=[];
for(const f of process.argv.slice(2))for(const line of fs.readFileSync(f,'utf8').trim().split('\n')){if(!line.trim())continue;
 const [w,l]=line.split(': ');const s=ix.get(w);if(s===undefined){drop.push(w);continue}
 const seen=new Set([s]),near=[];for(const x of l.split(' ')){const i=ix.get(x);if(i===undefined){drop.push(w+'>'+x);continue}if(!seen.has(i)){seen.add(i);near.push(i)}}
 m.c[w]=[near,(m.m[s]||[])];n++}
fs.writeFileSync(d+'meta.json',JSON.stringify(m));console.log('yazıldı',n,'atılan',drop.join(' '))
