// yeni söz əlavə edir: addword.js yeniSöz oxşarSöz  (vektor oxşar sözün sırasından götürülür)
const fs=require('fs'),d=require('path').join(__dirname,'..','site')+'/';
const m=JSON.parse(fs.readFileSync(d+'meta.json')),b=fs.readFileSync(d+'data.bin');
const n=m.w.length,dim=m.d||128,nv=m.nv;let o=nv*dim;
const rd=()=>{const a=new Int32Array(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+n*4));o+=n*4;return a};
const VI=rd(),ROOT=rd(),SRC=rd(),PEN=new Uint8Array(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+n));
const ix=new Map(m.w.map((w,i)=>[w,i]));
for(let k=2;k+1<process.argv.length;k+=2){const [nw,like]=[process.argv[k],process.argv[k+1]];
 if(ix.has(nw)){console.log('artıq var',nw);continue}
 const l=ix.get(like);if(l===undefined)throw like+' yoxdur';
 ix.set(nw,m.w.length);m.w.push(nw)}
const N=m.w.length,add=N-n;
const V2=new Int32Array(N),R2=new Int32Array(N).fill(-1),S2=new Int32Array(N),P2=new Uint8Array(N);
V2.set(VI);R2.set(ROOT);S2.set(SRC);P2.set(PEN);
for(let k=2,j=n;k+1<process.argv.length;k+=2,j++){if(j>=N)break;const l=ix.get(process.argv[k+1]);V2[j]=-1;R2[j]=-1;S2[j]=l;P2[j]=PEN[l]}
const out=Buffer.concat([b.subarray(0,nv*dim),Buffer.from(V2.buffer),Buffer.from(R2.buffer),Buffer.from(S2.buffer),Buffer.from(P2.buffer)]);
fs.writeFileSync(d+'data.bin',out);fs.writeFileSync(d+'meta.json',JSON.stringify(m));console.log('əlavə',add,'cəmi',N)
