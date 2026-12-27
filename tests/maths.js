// Re-evaluates solution steps and answers numerically, independently of the generators.
const fs=require('fs'),vm=require('vm');
vm.runInThisContext(['core','ml','check'].map(f=>fs.readFileSync(require('path').join(__dirname,'..',f+'.js'),'utf8')).join('\n')+';globalThis.Z={TOPICS,mark,setSeed,parse,norm};');
const{TOPICS,setSeed,parse}=Z;
const br=(s,i)=>{let d=0,j=i;for(;j<s.length;j++){if(s[j]=='{')d++;if(s[j]=='}'&&!--d)break}return j};
function asc(t){t=t.replace(/\\[dt]frac/g,'\\frac').replace(/\\frac(\d)(\w)/g,'\\frac{$1}{$2}');let k;while((k=t.indexOf('\\frac{'))>=0){const a=k+5,b=br(t,a),c=b+1,d=br(t,c);t=t.slice(0,k)+'(('+t.slice(a+1,b)+')/('+t.slice(c+1,d)+'))'+t.slice(d+1)}
 return t.replace(/\\cdot|\\times/g,'*').replace(/\\div/g,'/').replace(/\\sqrt(\d)/g,'sqrt($1)').replace(/\\sqrt/g,'sqrt').replace(/\\ln/g,'ln').replace(/\\left|\\right|\\,|\\ /g,' ').replace(/[{]/g,'(').replace(/[}]/g,')')}
const val=(t,v={})=>{try{const a=asc(t);if(/\\|\d,\d/.test(a))return null;const z=parse(a)(v);return Number.isFinite(z)?z:null}catch{return null}};
let eq=0,X=0,sub=0;const err={};const E=(k,m)=>{(err[k]=err[k]||[]).length<3&&err[k].push(m)};const cov=new Set();
for(const t of TOPICS)t.gens.forEach((g,gi)=>{const K=t.id+'#'+gi;for(let i=0;i<300;i++){setSeed(i*104729+gi*13+5);const q=g();
 if(K!=='trans#2'&&K!=='gmse#0')/* shapes like 15x64, and e meaning error, aren't arithmetic */for(const st of q.s)for(const m of st.matchAll(/\$([^$]+)\$/g)){const P=m[1].split(/=|\\approx/);const ap=/approx/.test(m[1]);const V=P.map(p=>val(p));for(let j=1;j<V.length;j++)if(V[j]!=null&&V[j-1]!=null&&P[j].trim()&&P[j-1].trim()){eq++;cov.add(K);const d=Math.abs(V[j]-V[j-1]);if(d>1e-6&&d>.0102*Math.max(1,0))E(K,m[1]+'  '+V[j-1]+' vs '+V[j])}}
 const T=[...q.q.matchAll(/\$([^$]+)\$/g)].map(m=>m[1]);const pts=[{x:.7,y:1.3},{x:1.9,y:.4},{x:2.6,y:3.1}];
 if(q.k==='x'&&/^(Expand|Simplify|Factorise)/.test(q.q)){X++;const s=T[T.length-1];cov.add(K);for(const v of pts){const a=val(s,v),b=parse(q.a)(v);if(a==null||Math.abs(a-b)>1e-6*Math.max(1,Math.abs(b)))E(K,q.q+' => '+q.a)}}
 if(q.k==='x'&&/^(Differentiate|Find \$\\int)/.test(q.q)){X++;cov.add(K);const int=/int/.test(q.q);let s=T[0].replace(/\\int|\\,dx/g,'');for(const v of pts){const f=int?w=>parse(q.a)(w):w=>val(s,w),h=1e-5;const d=(f({...v,x:v.x+h})-f({...v,x:v.x-h}))/(2*h),b=int?val(s,v):parse(q.a)(v);if(!(Math.abs(d-b)<1e-3*Math.max(1,Math.abs(b))))E(K,q.q+' => '+q.a+' '+d+' '+b)}}
 if((q.k==='n'||q.k==='s')&&/^(Solve|Find the <b>larger)/.test(q.q)&&T[0].includes('=')&&!/log/.test(T[0])){sub++;cov.add(K);const[l,r]=T[0].split('=');for(const x of q.k==='s'?q.a:[q.a]){const a=val(l,{x}),b=val(r,{x});if(a==null||Math.abs(a-b)>1e-6)E(K,q.q+' x='+x)}}
 if(/^(Work out|\$\\begin)/.test(q.q)&&q.k==='n'){const a=val(T[0]);if(a!=null&&Math.abs(a-q.a)>1e-6)E(K,q.q+' '+q.a);if(a!=null)cov.add(K)}
 const D=q.q.match(/int_\{(\d+)\}\^\{(\d+)\} (.*?)\\,dx/);if(D){cov.add(K);let s=0,a=+D[1],b=+D[2],n=2000;for(let j=0;j<n;j++)s+=val(D[3],{x:a+(b-a)*(j+.5)/n})*(b-a)/n;if(Math.abs(s-q.a)>1e-3)E(K,q.q+' '+s)}
}});
console.log({eq,X,sub},JSON.stringify(err,null,1));if(Object.keys(err).length)process.exitCode=1;
