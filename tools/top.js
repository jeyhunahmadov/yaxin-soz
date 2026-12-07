const fs=require('fs'),dir=require('path').join(__dirname,'..','site');const E=require(process.env.ENG||dir+'/engine.js');
const m=JSON.parse(fs.readFileSync(dir+'/meta.json')),b=fs.readFileSync(dir+'/data.bin');
E.init(m,b.buffer.slice(b.byteOffset,b.byteOffset+b.length));const W=E.words();
for(const w of process.argv[2].split(',')){const o=E.rank(w).order;console.log(w+': '+o.slice(1,51).map(i=>W[i]).join(' '))}
