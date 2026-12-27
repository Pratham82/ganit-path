// Runs every question generator 400 times: maths renders, prerequisites come first, and each answer is marked correct.
const fs=require('fs'),vm=require('vm'),katex=require('katex');
const src=['core','ml','check'].map(f=>fs.readFileSync(require('path').join(__dirname,'..',f+'.js'),'utf8')).join('\n')+';globalThis.Z={SECTIONS,TOPICS,TOPIC,mark,setSeed,outer};';
vm.runInThisContext(src);const{SECTIONS,TOPICS,TOPIC,mark,setSeed}=Z;
const seen=new Set(),bad={};const add=(k,m)=>{bad[k]=bad[k]||[];if(bad[k].length<2)bad[k].push(m)};
const tex=(k,s)=>{let m;const p=s.split(/@@([\s\S]+?)@@|\$([\s\S]+?)\$/);for(let i=0;i<p.length;i+=3){if(/[$@]|\\[a-z]|undefined|NaN/.test(p[i]))add(k,'stray: '+p[i]);for(const t of[p[i+1],p[i+2]])if(t!==undefined&&!seen.has(t)){seen.add(t);if(/undefined|NaN|Infinity|\+ -|- -|\+ \+/.test(t))add(k,'ugly: '+t);try{katex.renderToString(t,{throwOnError:true,strict:false})}catch(e){add(k,'KATEX '+t+' '+e.message.slice(0,90))}}}};
let n=0;
for(const s of SECTIONS)for(const a of s.anchors)if(!TOPIC[a])add('anchor',a);
for(const t of TOPICS){for(const p of t.pre)if(!TOPIC[p]||TOPIC[p].i>=t.i)add(t.id,'prereq '+p);
 [t.idea,t.watch,t.use].forEach(x=>tex(t.id,x));if(t.fig&&/NaN|undefined/.test(t.fig()))add(t.id,'fig NaN');
 t.gens.forEach((g,gi)=>{const K=t.id+'#'+gi;let same=new Set();for(let i=0;i<400;i++){setSeed(i*7919+gi);let q;try{q=g()}catch(e){add(K,'THROW '+e.message);break}n++;
  tex(K,q.q);q.s.forEach(x=>tex(K,x));same.add(q.q+q.a+q.fig);if(q.fig&&/NaN/.test(q.fig))add(K,'fig');
  if(q.rows)q.rows.forEach(r=>tex(K,'$'+r+'$'));
  let u=q.a;if(q.k==='n'){if(!Number.isFinite(q.a)){add(K,'nonfinite '+q.q);continue}
   u=q.show||String(Math.round(q.a*100)/100);
   const L=q.s.join(' ').replace(/−/g,'-');const c=[String(Math.round(q.a*100)/100),q.show].filter(Boolean);let fr=L.includes('frac');if(!c.some(z=>L.includes(z))&&!fr)add(K,'sol lacks answer '+q.a+' :: '+L)}
  if(q.k==='m')u=q.a.map(r=>r.map(x=>{if(!Number.isFinite(x))add(K,'inf');return String(Math.round(x*100)/100)}));
  if(q.k==='s')u=q.a.join(', ');
  if(q.k==='c'){if(q.c.length<2)add(K,'few options');q.c.forEach(x=>tex(K,x))}
  const r=mark(q,u);if(r.ok!==true)add(K,'MARK '+JSON.stringify(r)+' '+JSON.stringify(u)+' '+q.q)}
  if(same.size<2)add(K,'variety '+same.size)})}
console.log(TOPICS.length,SECTIONS.map(s=>s.id+s.topics.length).join(' '),n);console.log(JSON.stringify(bad,null,1));
// marker checks
const X=(a,r,l)=>({k:'x',a,r,lead:l});
const T=[[X('3x + 5','exp'),'5+3x',true],[X('3x + 5','exp'),'3x+2+3','r'],[X('3(2x + 5)','fac','3'),'3(5+2x)',true],[X('4(3x+4)','fac','4'),'2(6x+8)','r'],[X('(x+3)(x+3)','fac'),'(x+3)^2',true],[X('6e^(3x)'),'6e^(3x)',true],[X('-x^2'),'-x^2',true],[{k:'n',a:.75},'3/4',true],[{k:'n',a:2/3},'0.67',true],[{k:'n',a:3},'x = 3',true],[{k:'s',a:[2,3]},'x=3 or x=2',true],[{k:'s',a:[2,3]},'2','r'],[{k:'n',a:-4},'−4',true],[X('4ln(x) + 4'),'4 ln x + 4',true],[X('5/x + 6x'),'5/x+6x',true],[X('3x^2'),'3x','f']];
for(const[q,u,w]of T){const r=mark(q,u);const g=r.retry?'r':r.ok||'f';if(g!==w){console.log('MARKER',u,r);process.exitCode=1}}
if(Object.keys(bad).length)process.exitCode=1;
