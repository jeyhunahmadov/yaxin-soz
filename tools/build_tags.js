// tools/tags/*.txt ("söz: etiket1 etiket2 ...") -> meta.json "t": {etiket:[söz indeksləri]}  (idempotent: hər dəfə hamısını yenidən qurur)
const fs=require('fs'),path=require('path');
const f=path.join(__dirname,'..','site','meta.json'),m=JSON.parse(fs.readFileSync(f));
const ix=new Map(m.w.map((w,i)=>[w,i]));const words=new Map();
let drop=[];
for(const file of fs.readdirSync(path.join(__dirname,'tags')).filter(x=>/^tags\d+\.txt$/.test(x)).sort((a,b)=>parseInt(a.slice(4))-parseInt(b.slice(4)))){
 for(const line of fs.readFileSync(path.join(__dirname,'tags',file),'utf8').split('\n')){if(!line.trim())continue;
  const k=line.indexOf(': ');if(k<0)continue;const w=line.slice(0,k).trim(),i=ix.get(w);if(i===undefined){drop.push(w);continue}
  if(!words.has(i))words.set(i,new Set());for(const t of line.slice(k+2).trim().split(/\s+/))if(t)words.get(i).add(t)}}
const t={};for(const [i,s] of words)for(const tag of s)(t[tag]=t[tag]||[]).push(i);
for(const k of Object.keys(t))if(t[k].length<2)delete t[k];
m.t=t;fs.writeFileSync(f,JSON.stringify(m));
console.log('etiketli söz',words.size,'etiket',Object.keys(t).length,'atılan',[...new Set(drop)].join(' '))
