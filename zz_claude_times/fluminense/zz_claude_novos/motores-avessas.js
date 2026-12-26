/* Modo clube (Fluminense): Grid às Avessas e Bate Onde?, com critérios do Flu no papel dos clubes. */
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
// Procura uma grade boa. É lenta: roda antes, no Node (ger/g_c.cjs), e o resultado vai em D.listas.
// gente, sim[i] e duv[i]: Set de critérios. colide(a,b): um critério quase dá o outro. usos: quantas vezes cada jogador já saiu.
const CABEM_G={decada:2,ano:3,titulo:2,tecnico:2,companheiro:3,clube:2,marca:2,origem:1,posicao:2};
function montarGrid(D,sim,duv,colide,usos,sal){
 const r=sorte('grid',sal),C=D.clubes.length,tem=D.clubes.map((_,c)=>sim.map((s,i)=>s.has(c)?i:-1).filter(i=>i>=0)),nm=D.gente.map(p=>chave(D,p));let melhor=null;
 for(let t=0;t<30000;t++){
  const cl=[],conta={},cabe=c=>!cl.includes(c)&&(conta[D.tipos[c]]||0)<CABEM_G[D.tipos[c]]&&!cl.some(x=>colide(x,c));
  const poe=c=>{cl.push(c);conta[D.tipos[c]]=(conta[D.tipos[c]]||0)+1};
  for(let u=0;u<60&&cl.length<6;u++){
   const c=Math.floor(r()*C);if(!cabe(c)||tem[c].length<8)continue;
   // cada linha precisa cruzar com cada coluna
   if(cl.length>=3&&!cl.slice(0,3).every(l=>tem[c].some(i=>sim[i].has(l))))continue;poe(c)
  }
  if(cl.length<6)continue;
  const casas=[],usados=new Set();let ok=true;
  const ord=[...Array(9).keys()].map(c=>{const a=cl[Math.floor(c/3)],b=cl[3+c%3];return [c,tem[a].filter(i=>sim[i].has(b))]}).sort((a,b)=>a[1].length-b[1].length);
  for(const [c,l] of ord){const o=l.filter(i=>!usados.has(nm[i])).sort((a,b)=>usos[a]-usos[b]||a-b);if(!o.length){ok=false;break}const i=o[Math.floor(r()*r()*o.length)];casas[c]=i;usados.add(nm[i])}
  if(!ok||casas.some(i=>cl.some(c=>duv[i].has(c))))continue;
  // os selos a mais: os que mais jogadores da grade também têm
  const pre=[...Array(C).keys()].filter(c=>!cl.includes(c)&&!cl.some(x=>colide(x,c))&&casas.every(i=>!duv[i].has(c))).map(c=>[c,casas.filter(i=>sim[i].has(c)).length+r()*.5]).sort((a,b)=>b[1]-a[1]),mais=[];
  for(const [c,q] of pre){if(q<2||mais.length===ESCUDOS_G-6)break;if(!mais.some(x=>colide(x,c))&&mais.filter(x=>D.tipos[x]===D.tipos[c]).length<3)mais.push(c)}
  if(mais.length<ESCUDOS_G-6)continue;
  const doze=[...cl,...mais],pode=casas.map(i=>doze.reduce((m,c,k)=>sim[i].has(c)?m|1<<k:m,0));
  if(arranjos(pode,ESCUDOS_G,2).length!==1)continue;
  const nota=quaseArranjos(pode,ESCUDOS_G);if(!melhor||nota>melhor.nota)melhor={nota,casas,doze};
  if(nota>=QUASE_G||t>12000)break
 }
 if(!melhor)return null;
 const ordem=mistura([...Array(ESCUDOS_G).keys()],r);
 return [melhor.casas,ordem.map(k=>melhor.doze[k]),[0,1,2,3,4,5].map(k=>ordem.indexOf(k)),melhor.nota]
}
function grid(D,n){const [casas,escudos,certo,nota]=D.listas[fila(D.listas.length,n,'grid',7)];return {casas:casas.map(i=>D.gente[i]),escudos,certo,nota}}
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
// Tipos de pergunta: "dois" e "tres" somam critérios; "menos" e "nunca" terminam com um que a pessoa não pode ter.
const TIPOS_B={1:['dois','menos'],2:['tres','nunca']},FORMA={dois:[2,0],menos:[1,1],tres:[3,0],nunca:[2,1]};
const colide=(D,a,b)=>preparar(D,'colide',()=>new Set(D.colide.map(([x,y])=>x+'|'+y))).has(Math.min(a,b)+'|'+Math.max(a,b));
// Dois critérios na mesma pergunta: nunca do mesmo tipo (menos companheiro) nem um que quase dê o outro.
const combina=(D,a,b)=>a!==b&&(D.tipos[a]!==D.tipos[b]||D.tipos[a]==='companheiro')&&!colide(D,a,b);
// errados que com certeza falham em uma condição e cumprem todas as outras; no "menos", são os que têm os dois
const quase=(D,pede,tipo)=>D.gente.filter(p=>naoServe(p,pede)&&(tipo==='menos'?pede.every(([c])=>p[4].includes(c)):pede.filter(c=>cumpre(p,c)===1).length===pede.length-1));
function montaPedido(D,g,r,usado,raso,feitos,canto,tipo){
 const T=TIPOS_B[canto],C=D.clubes.length;
 for(const base of [g,D.gente])for(const t of [tipo,...T.filter(x=>x!==tipo)]){
  const l=base.filter(p=>!usado.has(p[0])&&!raso.has(chave(D,p))&&p[4].length>=3),[s1,s0]=FORMA[t];let m=null,k=0;
  for(let u=0;u<900&&k<6;u++){
   const p=l[Math.floor(r()*l.length)],pede=[];if(!p)break;
   for(let v=0;v<12&&pede.length<s1;v++){const c=p[4][Math.floor(r()*p[4].length)];if(pede.every(x=>combina(D,x[0],c)))pede.push([c,1])}
   if(pede.length<s1)continue;
   for(let v=0;v<20&&pede.length<s1+s0;v++){const c=Math.floor(r()*C);if(!p[4].includes(c)&&!p[5].includes(c)&&D.tipos[c]!=='marca'&&pede.every(x=>combina(D,x[0],c)))pede.push([c,0])}
   if(pede.length<s1+s0||feitos.has(pede.map(c=>c[0]).sort().join()))continue;
   // o "nunca" só tem graça se mais gente com os outros critérios também tem o terceiro
   if(t==='nunca'&&D.gente.filter(x=>pede.every(([c])=>x[4].includes(c))).length<3)continue;
   const e=quase(D,pede,t),q=new Set(e.map(x=>chave(D,x)).filter(x=>x!==chave(D,p))).size;if(q>=MAX_NOMES-1){k++;if(!m||q>m.q)m={certo:p,pede,l:e,q}}
  }
  if(m)return m
 }
 if(usado.size&&typeof TIME!=='undefined'&&TIME.fim-TIME.ini<15)return montaPedido(D,g,r,new Set(),new Set(),feitos,canto,tipo); // período curto: a pessoa pode voltar em outra cobrança
 throw Error('sem pergunta para o canto '+canto)
}
// época do jogador no Flu: o ano do meio entre os que ele jogou
const epoca=(D,p)=>p[8][p[8].length>>1][0];
function bate(D,n){
 const r=sorte('bate',n),g=mistura(turma(D,'bate',D.gente,5,n),r),cl=mistura([...D.clubes.keys()],r),usado=new Set(),raso=new Set();
 // critérios do meio: um de cada tipo por vez, para o canto não repetir assunto
 const porTipo={};for(const c of cl)if(D.meio.includes(c))(porTipo[D.tipos[c]]??=[]).push(c);const ord=[],filas=mistura(Object.values(porTipo),r);for(let i=0;ord.length<FUNDO*3&&i<40;i++)for(const q of filas)if(q[i]!=null)ord.push(q[i]);
 const cantos=[0,1,2].map(()=>[]),feitos=new Set(),giro=Math.floor(r()*3);
 for(let v=0;v<FUNDO;v++)for(let c=0;c<3;c++){
  const clube=ord[v%ord.length],rr=sorte('bate',n,c,v);
  const fresco=p=>!usado.has(p[0])&&!raso.has(chave(D,p));
  if(c){
   const x=montaPedido(D,g,rr,usado,raso,feitos,c,TIPOS_B[c][(giro+v+c)%2]),k=chave(D,x.certo),vi=new Set([k]);usado.add(x.certo[0]);feitos.add(x.pede.map(c=>c[0]).sort().join());
   const nota=p=>(fresco(p)?0:1)+(p[3]===x.certo[3]?0:.8)+Math.abs(Math.log(p[7]/x.certo[7]))*.5+Math.abs(epoca(D,p)-epoca(D,x.certo))*.08+rr()*.8,err=[];
   for(const [p] of x.l.map(p=>[p,nota(p)]).sort((a,b)=>a[1]-b[1])){const k=chave(D,p);if(vi.has(k))continue;vi.add(k);err.push(p);if(v<3)usado.add(p[0]);if(err.length===MAX_NOMES-1)break}
   cantos[c].push({pede:x.pede,certo:x.certo,errados:err});continue
  }
  let ok=g.filter(p=>p[4].includes(clube)&&fresco(p));if(!ok.length)ok=D.gente.filter(p=>p[4].includes(clube)&&fresco(p));if(!ok.length)ok=D.gente.filter(p=>p[4].includes(clube));
  const certo=ok[Math.floor(rr()*ok.length)],nomes=new Set([chave(D,certo)]);usado.add(certo[0]);
  // quem não jogou lá: só com certeza; de preferência da mesma posição e com fama parecida
  const nao=mistura(D.gente.filter(p=>!p[4].includes(clube)&&!p[5].includes(clube)),rr),nota=p=>(fresco(p)?0:3)+(p[3]===certo[3]?0:.8)+Math.abs(Math.log(p[7]/certo[7]))*.5-Math.min(3,p[4].filter(x=>certo[4].includes(x)).length)*.6+Math.abs(epoca(D,p)-epoca(D,certo))*.08+rr()*.8;
  const err=[];for(const [p] of nao.map(p=>[p,nota(p)]).sort((a,b)=>a[1]-b[1])){const k=chave(D,p);if(nomes.has(k))continue;nomes.add(k);err.push(p);if(v<3)usado.add(p[0]);if(err.length===MAX_NOMES-1)break}
  // o lugar do certo é sorteado de novo para cada tamanho de lista
  cantos[c].push({clube,pede:[[clube,1]],certo,errados:err})
 }
 const rival=mistura(r()<RIVAL_B?[2,2,2,1,0]:[2,2,1,1,0],r),alt=Array.from({length:FUNDO},(_,i)=>i>3?0:r()<.7?1:0);
 return {cantos,rival,alt}
}
// Nomes que aparecem no gol: o certo e os primeiros errados, numa ordem que depende do dia, do canto e da vez
function alvos(g,n,canto,vez){const x=g.cantos[canto][vez],l=[x.certo,...x.errados.slice(0,quantos(canto,vez)-1)];return mistura(l,sorte('alvos',n,canto,vez))}


return {sorte,mistura,TENTA_GRID,ESCUDOS_G,arranjos,montarGrid,grid,VALE,MAX_NOMES,FUNDO,quantos,cumpre,serve,naoServe,alvos,bate}
})();
