// Yaxınlıq mühərriki: istənilən sözü gizli söz kimi sıralayır
const Engine=(()=>{
const SUF=/^(çı|çi|çu|çü|lıq|lik|luq|lük|lı|li|lu|lü|sız|siz|suz|süz|ça|çə|daş|kar|şünas|xana|lamaq|ləmək|laşmaq|ləşmək)+$/;
// yalnız köməkçi sözlər aşağı salınır
const STOP='of us və bu o nə hər bir ki də re da'.split(' ');
// iki hərfli əsl sözlər (su, ev, od, at…) cərimələnmir; qalanları (hecalar, nidalar) aşağıda qalır
const TWO=new Set('ər üz əl ev ət un aş su it at ov qu ot an ay il od ud ox iş ip ağ ac üç on ad uc öd öz iz az el al'.split(' '));
let D=128,BASE;
// söyüş və təhqir sözləri: qəbul edilmir, gizli söz olmur, siyahılarda görünmür
const BADW=new Set('sik sikmək amcıq daşşaq qəhbə qəhbəlik qəhbəxana fahişə fahişəlik fahişəxana oğraş oğraşlıq peysər peysərli qancıq gic gicbaş gicbaşlıq gicbeyin gicbəsər gicbəsərlik gicdıllaq giclik gicləşmək gicləşmə gicləşdirmək gicləşdirmə gictəhər gictəhərlik götverən götəş dəyyus dəyyusluq haramzada haramzadə haramzadəlik porno pornobiznes pornofilm pornoqraf pornoqrafik pornoqrafiya pornoqrafiyaçı pornoqraflıq piç qurumsaq qurumsaqlıq əclaf əclafca əclafcasına əclaflaşmaq əclaflaşma əclaflıq əclafyana biqeyrət biqeyrətlik biqeyrətləşmək biqeyrətləşmə'.split(' '));
// qoşa şəkilçili törəmələr (balıqçılıq, şəhərsizlik, dilşünaslıq…)
const LONG=/(çılıq|çilik|çuluq|çülük|sızlıq|sizlik|suzluq|süzlük|lılıq|lilik|şünaslıq|karlıq|xanalıq)$/;
const DENY={at:'ağ su əl ət as ov',alma:'almaq vermə əlçalma tumsuz çuğundur',pişik:'pişi xoruz',qartal:'qart',bal:'ball bala yanaq',çay:'göl'};
let X=new Set(),M,W,ix,V8,VI,ROOT,SRC,PEN,norm,KI,FI;
const by=groups=>{const m=new Map();for(const g of groups||[])for(const i of g){if(!m.has(i))m.set(i,[]);m.get(i).push(g)}return m};
// yalnız söz siyahısı (günün sözü və onlayn otaqlar üçün bu bəs edir)
function load(meta){M=meta;W=M.w;ix=new Map(W.map((w,i)=>[w,i]));X=new Set(M.x||[])}
function init(meta,buf){load(meta);KI=by(M.k);FI=by(M.f);const n=W.length,d=D=M.d||128;let o=0;
 V8=new Int8Array(buf,0,M.nv*d);o=M.nv*d;const i32=()=>{const a=new Int32Array(buf.slice(o,o+n*4));o+=n*4;return a};
 VI=i32();ROOT=i32();SRC=i32();PEN=new Uint8Array(buf,o,n);
 // törəmə söz → kök (siyahıda əsl köklər törəmələrdən qabaq gəlsin)
 BASE=new Int32Array(n).fill(-1);
 for(let i=0;i<n;i++){const w=W[i];if(w.length<5)continue;
  for(let k=w.length-2;k>=3;k--){const b=ix.get(w.slice(0,k));if(b!==undefined&&SUF.test(w.slice(k))){BASE[i]=b;break}}}
 norm=new Float32Array(M.nv);for(let r=0;r<M.nv;r++){let s=0;for(let k=0;k<d;k++)s+=V8[r*d+k]**2;norm[r]=Math.sqrt(s)||1}}
// gizli söz yalnız modeldə özünün vektoru olan sözlərdən seçilir (SRC=-2: vektor alt-sözlərdən qurulub)
const canSecret=w=>ix.has(w)&&!BADW.has(w)&&!X.has(ix.get(w))&&VI[ix.get(w)]>=0&&SRC[ix.get(w)]!==-2;
function rank(word){
 const s=ix.get(word),n=W.length,d=D,a=VI[s];
 const cos=new Float32Array(M.nv);let sum=0,sq=0,cnt=0;
 for(let r=0;r<M.nv;r++){let p=0;for(let k=0;k<d;k++)p+=V8[r*d+k]*V8[a*d+k];const c=p/(norm[r]*norm[a]);cos[r]=c}
 // orta və sapma yalnız əsl vektorlu sözlərdən hesablanır
 for(let i=0;i<n;i++)if(VI[i]>=0&&SRC[i]!==-2){const c=cos[VI[i]];sum+=c;sq+=c*c;cnt++}
 const mean=sum/cnt,sd=Math.sqrt(sq/cnt-mean*mean);
 const cur=M.c[word],near=cur?cur[0]:[],nearSet=new Set(near);
 const rel=cur?cur[1]:(M.m[s]||[]),gw=cur?1.6:1.0;
 const score=new Float32Array(n);
 for(let i=0;i<n;i++){
  const r=ROOT[i];let v;
  const row=VI[i]>=0?VI[i]:(SRC[i]>=0?VI[SRC[i]]:-1);
  if(row>=0){v=(cos[row]-mean)/sd*(VI[i]>=0?1:.8)-.35*(PEN[i]/100);if(VI[i]<0)v-=.9}else v=-2.4;
  const m=M.m[i]||(r>=0?M.m[r]:null);
  if(m){let g=0;for(const x of m){const j=rel.indexOf(x);if(j>=0)g=Math.max(g,1-.12*j)}v+=gw*g*(r>=0?.7:1)}
  if(W[i].length<3&&!nearSet.has(i))v-=TWO.has(W[i])?0:3;
  if(r===s)v+=cur?5:2;else if(r>=0&&nearSet.has(r))v+=1;
  score[i]=v}
 const idx=[];for(let i=0;i<n;i++)if(i!==s)idx.push(i);
 idx.sort((x,y)=>score[y]-score[x]);
 const key=new Float64Array(n);idx.forEach((i,p)=>key[i]=p);
 let t=0;for(const i of idx){const w=W[i];if(w.startsWith(word)&&SUF.test(w.slice(word.length)))key[i]=Math.max(key[i],25+4*t++)}
 // mövzu qrupları: gizli sözlə eyni qrupda olanlar modelin sırası ilə önə keçir
 const mates=new Set();for(const g of KI.get(s)||[])for(const i of g)if(i!==s)mates.add(i);
 [...mates].sort((x,y)=>key[x]-key[y]).forEach((i,p)=>{key[i]=Math.min(key[i],1.4*p+.5+.003*Math.min(key[i],3000))});
 near.forEach((i,p)=>{if(i!==s)key[i]=1.1*p+(near.length>=40?0:.04*Math.min(key[i],200))});
 // əl siyahısı olmayan gizli söz: başqa siyahılardan çıxan qraf qonşuları (graph.js) zəif yaxınlıq kimi önə çəkilir
 const auto=new Set(!cur&&M.gr&&Object.prototype.hasOwnProperty.call(M.gr,word)?M.gr[word]:[]);
 {let p=0;for(const i of auto)if(i!==s)key[i]=Math.min(key[i],.8+1.3*p++ +.04*Math.min(key[i],3000))}
 // xüsusiyyət (etiket) qatı: gizli sözlə ortaq xüsusiyyəti (yetişir, bostanda bitir, şirin…) çox olan sözlər dərin sıralamada irəli çəkilir
 if(M.t){if(!M._wt){const wt=new Map();for(const [tag,l] of Object.entries(M.t)){const wgt=1/(1+Math.log10(Math.max(1,l.length/4)));for(const i of l){if(!wt.has(i))wt.set(i,[]);wt.get(i).push([tag,wgt])}}M._wt=wt}
  const mine=M._wt.get(s);
  if(mine){const mt=new Map(mine),ov=new Map();
   for(const [i,l] of M._wt){if(i===s||nearSet.has(i))continue;let o=0;for(const [tag,wg] of l){if(mt.has(tag))o+=wg}if(o>0)ov.set(i,o)}
   for(const [i,o] of ov)if(key[i]<1e8)key[i]=Math.max(Math.min(key[i],near.length*1.1),key[i]*Math.max(.07,1/(1+.9*o*o)))}} // etiket əl siyahısını keçmir
 for(const w of STOP.concat((DENY[word]||'').split(' '))){const i=ix.get(w);if(i!==undefined&&i!==s&&!nearSet.has(i))key[i]=600+key[i]*.01}

 // söz ailəsi (rəsm – rəssam – rəssamlıq): ailədən biri yaxındırsa, qalanları da uzaq düşmür
 const own=new Set();for(const g of FI.get(s)||[])for(const i of g)if(i!==s)own.add(i);
 [...own].sort((x,y)=>key[x]-key[y]).forEach((i,p)=>{key[i]=Math.min(key[i],6+3*p+.002*Math.min(key[i],3000))});
 const base=key.slice();
 for(const g of M.f||[]){if(g.includes(s))continue;let best=Infinity;for(const i of g)best=Math.min(best,base[i]);
  if(best>300)continue;for(const i of g)key[i]=Math.min(key[i],best*1.5+6+.002*Math.min(base[i],3000))}
 // nadir və törəmə sözlər arxaya: törəmə öz kökündən xeyli sonra, modeldə olmayan nadir söz bir az aşağı
 const keep=i=>nearSet.has(i)||mates.has(i)||own.has(i)||auto.has(i);
 const pre=key.slice();
 for(const i of idx){if(keep(i))continue;const b=BASE[i];
  if(b>=0&&b!==s&&W[b]!==word)key[i]=Math.max(key[i],pre[b]*3+400);
  else if(SRC[i]===-2&&b!==s)key[i]=key[i]*(W[i].length<4?4:1.4)+(W[i].length<4?300:25)}
 {const k0=key.slice();for(let i=0;i<n;i++){const b=BASE[i];if(b>=0&&b!==s&&W[b]!==word&&!nearSet.has(i)&&!W[i].startsWith(word))key[i]=Math.max(key[i],k0[b]*2+120)}}
 // uzun əl siyahısı varsa, o siyahı əsasdır: siyahıdan kənar sözlər onun arxasında modelin sırası ilə gəlir
 if(near.length>=40){const off=near.length*1.1+4;for(let i=0;i<n;i++)if(i!==s&&!nearSet.has(i)&&key[i]<1e8)key[i]+=off}
 // "alma" həm də "almaq"ın inkarı/adı kimi oxunur: meyvə mənasında fel adları (etmə, olma, götürmə…) ən arxaya
 if(word==='alma')for(let i=0;i<n;i++){const w=W[i];if(i!==s&&!nearSet.has(i)&&/(ma|mə)$/.test(w)&&(ix.has(w+(w.endsWith('ma')?'q':'k'))||/.(alma|olma|salma|yolma|vermə|etmə|olunma|edilmə)$/.test(w)&&w!=='palma'))key[i]+=n}
 for(const w of BADW){const i=ix.get(w);if(i!==undefined)key[i]=1e9+i}
 for(const i of X)if(i!==s)key[i]=1e9+i // oyundan çıxarılmış nadir sözlər (tools/del.js)
 idx.sort((x,y)=>key[x]-key[y]);
 const order=[s,...idx],R=new Int32Array(n);order.forEach((i,p)=>R[i]=p+1);
 return {rank:R,order}}
return {init,load,ready:()=>!!V8,rank,canSecret,index:w=>BADW.has(w)||X.has(ix.get(w))?undefined:ix.get(w),words:()=>W,easy:()=>M.easy,pick:()=>M.pick||M.easy,
// təsadüfi oyun üçün gizli sözlər: asan = əl siyahısı tam olanlar, çətin = bütün seçilmiş sözlər
pool:hard=>(M.pick||M.easy).map(i=>W[i]).filter(w=>canSecret(w)&&w.length>=3&&(hard||M.c[w]&&M.c[w][0].length>=40))}
})();
if(typeof module!=='undefined')module.exports=Engine;
