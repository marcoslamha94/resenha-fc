/* Motor do Grid às Avessas e do Bate Onde?, o mesmo do site brasileiro. No modo Europeu, o país pedido nunca é o de um clube do próprio pedido (D.paisDe). */
(window.DADOS_NOVOS??={})["motores-avessas"]=(()=>{
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const chave=(D,e)=>norm(D.antes?.[e[0]]||e[1]);
function semente(...v){let h=2166136261;for(const x of v){const s=String(x)+'|';for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}}return h>>>0}
function sorte(...v){let a=semente(...v);return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mistura(a,r){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
// Fila fixa que anda alguns passos a cada volta: o mesmo item demora quase a volta inteira para reaparecer, e nunca com a mesma companhia.
const fila=(total,n,sal,passo)=>mistura([...Array(total).keys()],sorte('fila',sal))[(n+Math.floor(n/total)*passo)%total];
const memo=new WeakMap();
function preparar(D,k,f){let m=memo.get(D);if(!m)memo.set(D,m={});return m[k]??=f()}
// Rodízio: a lista (em ordem de fama) vira q turmas equilibradas; cada dia usa uma, e ninguém volta antes de q dias.
const turma=(D,k,lista,q,n)=>preparar(D,'turma'+k,()=>{const t=Array.from({length:q},()=>[]);for(let i=0;i<lista.length;i+=q)mistura([...Array(q).keys()],sorte('turma',k,i)).forEach((x,j)=>i+j<lista.length&&t[x].push(lista[i+j]));return t})[n%q];
function permuta(n){const r=[],f=(a,b)=>{if(!b.length)return r.push(a);b.forEach((x,i)=>f([...a,x],b.filter((_,j)=>j!==i)))};f([],[...Array(n).keys()]);return r}

// ---------- 1. Grid às Avessas
// gente: [id, nome, ano se homônimo, posição, clubes comprovados, clubes em dúvida, fonte, fama, carreira]
// Vagas 0 a 2: linhas; 3 a 5: colunas. Casa c: linha c/3, coluna c%3.
const TENTA_GRID=2,TURMAS_G=10,ESCUDOS_G=12,QUASE_G=14;
const bit=l=>l.reduce((m,x)=>m|1<<x,0);
// Todos os arranjos de escudos que servem. pode[c]: máscara dos escudos possíveis para o jogador da casa c.
function arranjos(pode,q,max=1e9){
 const r=[],a=Array(6).fill(-1);
 const linha=l=>pode[l*3]&pode[l*3+1]&pode[l*3+2],col=c=>pode[c]&pode[c+3]&pode[c+6];
 const f=(v,us)=>{if(r.length>=max)return;if(v===6){r.push(a.slice());return}const m=v<3?linha(v):col(v-3);for(let e=0;e<q;e++)if(m>>e&1&&!(us>>e&1)){a[v]=e;f(v+1,us|1<<e)}};
 f(0,0);return r
}
// Quantos arranjos errados falham por um detalhe só: quanto mais deles, mais cada carreira pesa na conta
function quaseArranjos(pode,q){
 let k=0;const a=Array(6).fill(-1),falta=(v,e)=>{let f=0;for(let i=0;i<3;i++)if(!(pode[v<3?v*3+i:i*3+v-3]>>e&1))f++;return f};
 const custo=[...Array(6).keys()].map(v=>[...Array(q).keys()].map(e=>falta(v,e)));
 const f=(v,us,c)=>{if(v===6){k++;return}for(let e=0;e<q;e++)if(!(us>>e&1)&&c+custo[v][e]<=1)f(v+1,us|1<<e,c+custo[v][e])};
 f(0,0,0);return k-1
}
function grid(D,n){
 const r=sorte('grid',n),g=turma(D,'grid',D.gente,D.turmas||TURMAS_G,n),sim=g.map(p=>bit(p[4])),duv=g.map(p=>bit(p[5])),nm=g.map(p=>chave(D,p)),C=D.clubes.length;let melhor=null;
 const peso=preparar(D,'gridpeso',()=>D.clubes.map((_,c)=>D.gente.filter(p=>p[4].includes(c)).length));
 for(let t=0;t<20000;t++){
  // seis clubes, com preferência pelos mais frequentes
  const cl=[];while(cl.length<6){const c=Math.floor(r()*C);if(!cl.includes(c)&&r()*peso[0]<peso[c]+8)cl.push(c)}
  const casas=[],usados=new Set();let ok=true;
  const ord=[...Array(9).keys()].map(c=>{const m=1<<cl[Math.floor(c/3)]|1<<cl[3+c%3];return [c,g.map((_,i)=>i).filter(i=>(sim[i]&m)===m)]}).sort((a,b)=>a[1].length-b[1].length);
  for(const [c,l] of ord){const o=l.filter(i=>!usados.has(nm[i]));if(!o.length){ok=false;break}const i=o[Math.floor(r()*o.length)];casas[c]=i;usados.add(nm[i])}
  if(!ok)continue;
  // os escudos a mais: os que mais jogadores da grade também vestiram
  const conta=[...Array(C).keys()].filter(c=>!cl.includes(c)&&casas.every(i=>!(duv[i]>>c&1))).map(c=>[c,casas.filter(i=>sim[i]>>c&1).length+r()*.5]).sort((a,b)=>b[1]-a[1]);
  const mais=conta.slice(0,ESCUDOS_G-6);if(mais.length<ESCUDOS_G-6||mais.at(-1)[1]<2)continue;
  const oito=[...cl,...mais.map(x=>x[0])];
  if(casas.some(i=>oito.some(c=>duv[i]>>c&1)))continue;
  const pode=casas.map(i=>oito.reduce((m,c,k)=>sim[i]>>c&1?m|1<<k:m,0)),a=arranjos(pode,ESCUDOS_G,2);
  if(a.length!==1)continue;
  const nota=quaseArranjos(pode,ESCUDOS_G);
  if(!melhor||nota>melhor.nota)melhor={nota,casas,oito};
  if(nota>=QUASE_G||melhor&&t>4000)break
 }
 if(!melhor)throw Error('sem grade no dia '+n);
 const ordem=mistura([...Array(ESCUDOS_G).keys()],r),escudos=ordem.map(k=>melhor.oito[k]);
 return {casas:melhor.casas.map(i=>g[i]),escudos,certo:[0,1,2,3,4,5].map(k=>ordem.indexOf(k)),nota:melhor.nota}
}
const bits=x=>{let c=0;for(;x;x&=x-1)c++;return c};

// ---------- 2. Bate Onde?
// Três cantos, cada um com sua fila de clubes. Cada batida no mesmo canto põe mais dois nomes nele.
// Meio: um clube, por onde o certo passou pouco tempo. Rasteiro: duas condições. Ângulo: três, e o gol vale dois.
// Os errados cumprem todas as condições menos uma.
const CANTOS=['meio','rasteiro','angulo'],NOMES_CANTO=[4,3,5],VALE=[1,1,2],MAIS=2,MAX_NOMES=9,COBRANCAS=5,FUNDO=10;
const RIVAL_B=.5;
const quantos=(canto,vez)=>Math.min(MAX_NOMES,NOMES_CANTO[canto]+MAIS*vez);
// pede: [[clube ou país, tem de ter jogado (1) ou nunca (0)], ...]. cumpre: 1 sim, 0 não, null dúvida
const cumpre=(p,[t,q])=>p[4].includes(t)?q:p[5].includes(t)?null:1-q;
const serve=(p,pede)=>pede.every(c=>cumpre(p,c)===1),naoServe=(p,pede)=>pede.some(c=>cumpre(p,c)===0);
// pedidos possíveis a partir da carreira do certo: duas condições no rasteiro, três no ângulo
const TIPOS_B={1:['dois','menos','pais'],2:['tres','nunca','fora']};
function pedidos(D,p,canto){
 const C=D.clubes.length,cl=p[4].filter(x=>x<C),pa=p[4].filter(x=>x>=C),fora=[...Array(C).keys()].filter(x=>!p[4].includes(x)&&!p[5].includes(x)),r=[];
 if(canto===1)cl.forEach((a,i)=>{for(const b of cl.slice(i+1))r.push(['dois',[[a,1],[b,1]]]);for(const x of pa)if(x!==D.paisDe?.[a])r.push(['pais',[[a,1],[x,1]]]);for(const x of fora)r.push(['menos',[[a,1],[x,0]]])});
 else for(let i=0;i<cl.length;i++)for(let j=i+1;j<cl.length;j++){
  for(let k=j+1;k<cl.length;k++)r.push(['tres',[[cl[i],1],[cl[j],1],[cl[k],1]]]);
  for(const x of pa)if(x!==D.paisDe?.[cl[i]]&&x!==D.paisDe?.[cl[j]])r.push(['fora',[[cl[i],1],[cl[j],1],[x,1]]]);
  for(const x of fora)r.push(['nunca',[[cl[i],1],[cl[j],1],[x,0]]])
 }
 return r
}
// errados que com certeza falham em uma condição e cumprem todas as outras; no "menos", são os que jogaram nos dois
const quase=(D,pede,tipo)=>D.gente.filter(p=>naoServe(p,pede)&&(tipo==='menos'?pede.every(([c])=>p[4].includes(c)):pede.filter(c=>cumpre(p,c)===1).length===pede.length-1));
function montaPedido(D,g,r,usado,raso,feitos,canto,tipo){
 const fresco=p=>!usado.has(p[0])&&!raso.has(chave(D,p)),T=TIPOS_B[canto];
 for(const t of [tipo,...T.filter(x=>x!==tipo)])for(const p of mistura(g.filter(p=>fresco(p)&&p[4].length>=2),r)){
  let m=null;for(const [,pede] of mistura(pedidos(D,p,canto).filter(x=>x[0]===t),r).slice(0,14)){
   if(feitos.has(pede.map(c=>c[0]).sort().join()))continue;
   // o "nunca" só tem graça se muita gente dos dois clubes também jogou no terceiro
   if(t==='nunca'&&D.gente.filter(x=>pede.every(([c])=>x[4].includes(c))).length<3)continue;
   const l=quase(D,pede,t),q=new Set(l.map(x=>chave(D,x))).size;if(q>=MAX_NOMES&&(!m||q>m.q))m={certo:p,pede,l,q}
  }
  if(m)return m
 }
 throw Error('sem pergunta para o canto '+canto)
}
// anos que o jogador passou no clube: passagem curta é mais difícil de lembrar
const epoca=(D,p)=>preparar(D,'epoca',()=>new Map()).get(p[0])??(()=>{const l=p[8].map(x=>x[0]).filter(Boolean).sort((a,b)=>a-b),v=l[l.length>>1]||2010;preparar(D,'epoca').set(p[0],v);return v})();
const tempoNo=(D,p,c)=>p[8].filter(x=>x[2]===D.clubes[c]).reduce((s,[a,b])=>s+(a?(b||2026)-a+1:3),0);
function bate(D,n){
 const r=sorte('bate',n),g=mistura(turma(D,'bate',D.gente,5,n),r),cl=mistura([...D.clubes.keys()],r),usado=new Set(),raso=new Set();
 // clubes do dia: os doze maiores aparecem mais cedo
 const ord=[...cl.filter(c=>c<12),...cl.filter(c=>c>=12)],cantos=[0,1,2].map(()=>[]),feitos=new Set(),giro=Math.floor(r()*3);
 for(let v=0;v<FUNDO;v++)for(let c=0;c<3;c++){
  const clube=ord[(v*3+c+Math.floor((v*3+c)/ord.length))%ord.length],rr=sorte('bate',n,c,v);
  const fresco=p=>!usado.has(p[0])&&!raso.has(chave(D,p));
  if(c){
   const x=montaPedido(D,g,rr,usado,raso,feitos,c,TIPOS_B[c][(giro+v+c)%3]),k=chave(D,x.certo),vi=new Set([k]);usado.add(x.certo[0]);feitos.add(x.pede.map(c=>c[0]).sort().join());
   const nota=p=>(fresco(p)?0:1)+(p[3]===x.certo[3]?0:.8)+Math.abs(Math.log(p[7]/x.certo[7]))*.5+Math.abs(epoca(D,p)-epoca(D,x.certo))*.08+rr()*.8,err=[];
   for(const [p] of x.l.map(p=>[p,nota(p)]).sort((a,b)=>a[1]-b[1])){const k=chave(D,p);if(vi.has(k))continue;vi.add(k);err.push(p);if(v<3)usado.add(p[0]);if(err.length===MAX_NOMES-1)break}
   cantos[c].push({pede:x.pede,certo:x.certo,errados:err});continue
  }
  let ok=g.filter(p=>p[4].includes(clube)&&fresco(p));if(!ok.length)ok=g.filter(p=>p[4].includes(clube));
  const curto=ok.filter(p=>p[4].length>=3&&tempoNo(D,p,clube)<=2);if(curto.length)ok=curto;
  const certo=ok[Math.floor(rr()*ok.length)],nomes=new Set([chave(D,certo)]);usado.add(certo[0]);
  // quem não jogou lá: só com certeza; de preferência da mesma posição e com fama parecida
  const nao=mistura(g.filter(p=>!p[4].includes(clube)&&!p[5].includes(clube)),rr),nota=p=>(fresco(p)?0:3)+(p[3]===certo[3]?0:.8)+Math.abs(Math.log(p[7]/certo[7]))*.5-Math.min(3,p[4].filter(x=>certo[4].includes(x)).length)*.6+Math.abs(epoca(D,p)-epoca(D,certo))*.08+rr()*.8;
  const err=[];for(const [p] of nao.map(p=>[p,nota(p)]).sort((a,b)=>a[1]-b[1])){const k=chave(D,p);if(nomes.has(k))continue;nomes.add(k);err.push(p);if(v<3)usado.add(p[0]);if(err.length===MAX_NOMES-1)break}
  // o lugar do certo é sorteado de novo para cada tamanho de lista
  cantos[c].push({clube,pede:[[clube,1]],certo,errados:err})
 }
 const rival=mistura(r()<RIVAL_B?[2,2,2,1,0]:[2,2,1,1,0],r),alt=Array.from({length:FUNDO},(_,i)=>i>3?0:r()<.7?1:0);
 return {cantos,rival,alt}
}
// Nomes que aparecem no gol: o certo e os primeiros errados, numa ordem que depende do dia, do canto e da vez
function alvos(g,n,canto,vez){const x=g.cantos[canto][vez],l=[x.certo,...x.errados.slice(0,quantos(canto,vez)-1)];return mistura(l,sorte('alvos',n,canto,vez))}


return {sorte,mistura,TENTA_GRID,ESCUDOS_G,arranjos,grid,VALE,MAX_NOMES,FUNDO,quantos,cumpre,serve,naoServe,alvos,bate}
})();
