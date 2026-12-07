const fs=require('fs'),dir=require('path').join(__dirname,'..','site');const E=require(dir+'/engine.js');
const m=JSON.parse(fs.readFileSync(dir+'/meta.json')),b=fs.readFileSync(dir+'/data.bin');
E.init(m,b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
const s=process.argv[2],R=E.rank(s).rank;
for(const w of process.argv[3].split(',')){const i=E.index(w);console.log(w,i===undefined?'lüğətdə YOXDUR':R[i])}
