const fs=require('fs'),dir=require('path').join(__dirname,'..','site');const E=require(dir+'/engine.js');
const m=JSON.parse(fs.readFileSync(dir+'/meta.json')),b=fs.readFileSync(dir+'/data.bin');
E.init(m,b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
for(const f of [__dirname+'/holdout.txt',__dirname+'/two.txt']){for(const l of fs.readFileSync(f,'utf8').trim().split('\n')){const [s,r]=l.split(':');if(!E.canSecret(s))continue;const R=E.rank(s);
 const bad=r.split(' ').map(w=>[w,R.rank[E.index(w)]]).filter(x=>x[1]>100);if(bad.length)console.log(f,s,JSON.stringify(bad))}}
