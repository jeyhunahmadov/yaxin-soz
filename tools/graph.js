// Əl siyahılarından (meta.c) qraf qurur və əl siyahısı olmayan hər söz üçün avtomatik yaxın siyahı çıxarır -> meta.json "gr"
// (meta.g artıq mövzu adları üçün istifadə olunur, ona görə ayrıca açar)
const fs=require('fs'),path=require('path');
function build(m,{max=400,hop=100,alpha=1.2,minScore=.02}={}){
 const ix=new Map(m.w.map((w,i)=>[w,i]));
 const cur=new Map();for(const [w,v] of Object.entries(m.c)){const s=ix.get(w);if(s!==undefined)cur.set(s,v[0])}
 const wt=p=>1/(1+p/12);
 // yönlü əlaqə: X -> Y (Y-nin X siyahısındakı yeri nə qədər öndədirsə, o qədər güclü)
 const out=new Map();for(const [x,l] of cur)out.set(x,new Map(l.map((y,p)=>[y,wt(p)])));
 const edge=new Map(),add=(a,b,v)=>{if(!edge.has(a))edge.set(a,new Map());edge.get(a).set(b,v)};
 for(const [x,l] of out)for(const [y,v] of l){if(x===y)continue;const back=out.get(y)?.get(x)||0;
  const s=v+back+Math.min(v,back);add(x,y,s);add(y,x,s)}
 // tez-tez hər siyahıda olan ümumi sözlər bir az zəiflədilir
 const deg=i=>edge.get(i)?.size||0;
 const res={};
 for(const [t,nb] of edge){if(cur.has(t))continue;
  const score=new Map(),inc=(i,v)=>{if(i!==t)score.set(i,(score.get(i)||0)+v)};
  const direct=[...nb].sort((a,b)=>b[1]-a[1]);
  const total=direct.reduce((a,[,v])=>a+v,0),norm=Math.max(1,Math.sqrt(total));
  for(const [x,v] of direct){inc(x,v);
   const l=cur.get(x);if(!l)continue;
   for(let p=0;p<Math.min(hop,l.length);p++)inc(l[p],alpha*v*wt(p)/norm)}
  const list=[...score].map(([i,v])=>[i,v/(1+Math.log10(1+deg(i)/10))]).filter(x=>x[1]>=minScore)
   .sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,max).map(x=>x[0]);
  if(list.length)res[m.w[t]]=list}
 return res}
module.exports=build;
if(require.main===module){const f=path.join(__dirname,'..','site','meta.json');const m=JSON.parse(fs.readFileSync(f));
 const pk=new Set((m.pick||[]).map(i=>m.w[i]));const g=build(m);m.gr={};for(const k of Object.keys(g))if(pk.has(k))m.gr[k]=g[k];
 fs.writeFileSync(f,JSON.stringify(m));
 const n=Object.keys(m.gr).length;console.log('əl siyahısı',Object.keys(m.c).length,'avtomatik dolan',n,'lüğət',m.w.length)}
