const fs=require('fs'),dir=process.argv[2],eng=process.argv[3]||require('path').join(__dirname,'..','site','engine.js');
const E=require(eng);const m=JSON.parse(fs.readFileSync(dir+'/meta.json')),b=fs.readFileSync(dir+'/data.bin');
E.init(m,b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
const med=a=>{a.sort((x,y)=>x-y);return a[a.length>>1]};
for(const f of ['evalset.txt','holdout.txt','two.txt','rare.txt']){let all=[];
 for(const l of fs.readFileSync(__dirname+'/'+f,'utf8').trim().split('\n')){const [s,r]=l.split(':');if(!E.canSecret(s))continue;const R=E.rank(s);
  for(const w of r.split(' ')){const i=E.index(w);if(i!==undefined)all.push(R.rank[i])}}
 const n=all.length;console.log(f.padEnd(12),'cüt',n,'median',med(all),'≤100',(all.filter(x=>x<=100).length/n*100|0)+'%','≤1000',(all.filter(x=>x<=1000).length/n*100|0)+'%','>20000',(all.filter(x=>x>20000).length/n*100|0)+'%')}
