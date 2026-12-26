/* Motores de Stop da Resenha, Entrosamento, Envelope Fechado, Vestiário e Pirâmide. Modo Europeu: só o norm (letras de fora) mudou. */
(window.DADOS_NOVOS??={})["motores-cinco"]=(()=>{
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ø/g,'o').replace(/ł/g,'l').replace(/đ/g,'d').replace(/ı/g,'i').replace(/ß/g,'ss').replace(/æ/g,'ae').replace(/[^a-z0-9]/g,'');
const velho=(D,e)=>D.antes?.[e[0]]||e[1],chave=(D,e)=>norm(velho(D,e)),nomesDe=(D,e)=>[velho(D,e),...e[9]];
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

const bits=x=>{let c=0;for(;x;x&=x-1)c++;return c};

// ---------- 3. Stop da Resenha
// gente: [id, nome, ano se homônimo, posição, comprovados, em dúvida, fonte, fama, 1 se dá para dizer "não", outros nomes pelos quais é conhecido]
const COLUNAS=6,RELOGIO=75,META_STOP=70,MINIMO_STOP=4,PONTO=10;
// 2 = comprovado; 1 = há vínculo, sem jogo que prove; 0 = o banco não confirma, mas a ficha tem lacuna; -1 = certeza de que não
const vale=(p,t)=>p[4].includes(t)?2:p[5].includes(t)?1:p[8]?-1:0;
function casa(l,q){ // casamento máximo: l[i] = nomes que servem na coluna i
 const dono=new Map(),tenta=(i,v)=>{for(const p of l[i]){if(v.has(p))continue;v.add(p);if(!dono.has(p)||tenta(dono.get(p),v)){dono.set(p,i);return true}}return false};
 let k=0;for(let i=0;i<q;i++)if(tenta(i,new Set()))k++;return [k,dono]
}
const LETRAS=D=>preparar(D,'letras',()=>{const m={};for(const p of D.gente)new Set(nomesDe(D,p).map(x=>norm(x)[0])).forEach(k=>(m[k]??=[]).push(p));return Object.entries(m).filter(([,l])=>l.filter(p=>p[7]>=250).length>=20).map(([k,l])=>[k.toUpperCase(),l]).sort((a,b)=>a[0]<b[0]?-1:1)});
function stop(D,n){
 const L=LETRAS(D),[letra,l]=L[fila(L.length,n,'stop',1)],volta=Math.floor(n/L.length),r=sorte('stop',n),bom=l.filter(p=>p[7]>=170);
 const serve=D.tipos.map((_,t)=>bom.filter(p=>p[4].includes(t)));
 const cl=[],pa=[];D.tipos.forEach(([k],t)=>{if(serve[t].length>=(k==='c'?4:3))(k==='c'?cl:pa).push(t)});
 // as visitas à mesma letra dividem os clubes: metade numa, metade na outra
 const so=(x,q,sal)=>{const m=mistura(x,sorte('stopm',letra,sal,Math.floor(volta/2))),h=Math.ceil(m.length/2),lado=volta%2?m.slice(h):m.slice(0,h),o=volta%2?m.slice(0,h):m.slice(h);return mistura([...mistura(lado,r),...mistura(o,r)].slice(0,q),r)};
 for(let t=0;t<200;t++){
  const p=so(pa,2,'p'),c=(t?mistura(cl,r):so(cl,4,'c')).slice(0,6-p.length),col=[...c,...p];
  if(col.length===COLUNAS&&casa(col.map(x=>serve[x]),COLUNAS)[0]===COLUNAS)return {letra,colunas:col,nomes:l}
 }
 throw Error('sem stop no dia '+n)
}
const contaStop=(g,postos,resto)=>{let c=0,e=0;postos.forEach((p,i)=>{if(!p)return;const v=vale(p,g.colunas[i]);if(v>0)c++;else if(v<0)e++});return {certas:c,erradas:e,pontos:Math.max(0,(c-e)*PONTO+(c>=MINIMO_STOP?resto:0))}};

// ---------- 4. Entrosamento
// Sete posições ligadas por dez linhas; nove jogadores, dois ficam no banco.
const FORMAS=[
 {xy:[[27,12],[73,12],[13,50],[50,50],[87,50],[27,88],[73,88]],l:[[0,2],[1,4],[2,5],[4,6],[3,0],[3,1],[3,2],[3,4],[3,5],[3,6]]},
 {xy:[[50,10],[20,34],[80,34],[50,53],[17,76],[83,76],[50,91]],l:[[0,1],[0,2],[1,3],[2,3],[1,4],[2,5],[3,4],[3,5],[4,6],[5,6]]},
 {xy:[[25,11],[75,11],[50,36],[15,60],[85,60],[34,89],[66,89]],l:[[0,1],[0,2],[1,2],[0,3],[1,4],[2,3],[2,4],[3,5],[4,6],[5,6]]}];
const APITOS=3,ELENCO=9;
function redes(D){return preparar(D,'redes',()=>{const N=D.gente.length,m=new Map(),d=new Set();for(const l of D.lig)m.set(Math.min(l[0],l[1])*N+Math.max(l[0],l[1]),l);for(const [a,b] of D.duv)d.add(Math.min(a,b)*N+Math.max(a,b));return {N,m,d}})}
// 2 = jogaram juntos (comprovado); 1 = mesmo clube na mesma época, sem jogo que prove; 0 = nada
function ligacao(D,a,b){const {N,m,d}=redes(D),k=Math.min(a,b)*N+Math.max(a,b);return m.has(k)?2:d.has(k)?1:0}
const provaDe=(D,a,b)=>{const {N,m}=redes(D);return m.get(Math.min(a,b)*N+Math.max(a,b))};
// Todos os jeitos de pôr os jogadores nas sete posições com as dez linhas acesas. tem[i]: máscara dos parceiros de i.
function encaixes(forma,tem,q,max=1e9){
 const r=[],a=[],viz=forma.xy.map((_,p)=>forma.l.flatMap(([x,y])=>x===p&&y<p?[y]:y===p&&x<p?[x]:[]));
 const f=(p,us)=>{if(r.length>=max)return;if(p===7){r.push(a.slice());return}for(let i=0;i<q;i++)if(!(us>>i&1)&&viz[p].every(v=>tem[a[v]]>>i&1)){a[p]=i;f(p+1,us|1<<i)}};
 f(0,0);return r
}
function entrosa(D,n){
 const q=n%3,r=sorte('entrosa',n),g=turma(D,'entrosa',D.gente.map((_,i)=>i),3,n),forma=FORMAS[Math.floor(n/3)%FORMAS.length],G=g.length,W=Math.ceil(G/32);let melhor=null;
 // para cada um: com quem jogou (sim) e com quem não há dúvida nem nome igual (limpo), em blocos de 32 bits
 const {sim,limpo}=preparar(D,'rede'+q,()=>{const f=t=>g.map((a,i)=>{const m=new Uint32Array(W);g.forEach((b,j)=>{if(i!==j&&t(a,b))m[j>>5]|=1<<(j&31)});return m});return {sim:f((a,b)=>ligacao(D,a,b)===2),limpo:f((a,b)=>ligacao(D,a,b)!==1&&chave(D,D.gente[a])!==chave(D,D.gente[b]))}});
 const viz=forma.xy.map((_,p)=>forma.l.flatMap(([x,y])=>x===p&&y<p?[y]:y===p&&x<p?[x]:[])),tem=(m,i)=>m[i>>5]>>>(i&31)&1;
 const lista=m=>{const l=[];for(let w=0;w<W;w++)for(let x=m[w]>>>0;x;x=(x&x-1)>>>0)l.push(w*32+31-Math.clz32(x&-x));return l};
 for(let t=0;t<16000;t++){
  // o primeiro nome gira pela lista, para o time mudar de verdade a cada dia
  const a=[t<1500?fila(G,Math.floor(n/3),'gira'+q,5):Math.floor(r()*G)],ok=limpo[a[0]].slice();
  for(let p=1;p<7;p++){
   const m=ok.slice();for(const v of viz[p])for(let w=0;w<W;w++)m[w]&=sim[a[v]][w];
   const o=lista(m);if(!o.length)break;const i=o[Math.floor(r()*o.length)];a.push(i);for(let w=0;w<W;w++)ok[w]&=limpo[i][w]
  }
  if(a.length<7)continue;
  // os dois do banco enganam: jogaram com vários, mas não fazem falta
  const banco=lista(ok).map(i=>[i,a.filter(b=>tem(sim[b],i)).length]).filter(x=>x[1]>=2&&x[1]<=5).map(([i,k])=>[i,k+r()*6]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
  if(!banco.length)continue;const y=banco.find(i=>i!==banco[0]&&tem(limpo[banco[0]],i));if(y==null)continue;
  const time=[...a,banco[0],y];
  // cada grupo de nove só serve em um de cada 127 dias da turma: os mesmos nove não voltam no ano
  if(t<15000&&semente(...time.map(i=>g[i]).sort((x,y)=>x-y))%127!==Math.floor(n/3)%127)continue;
  const m=time.map(i=>time.reduce((m,j,k)=>i!==j&&tem(sim[i],j)?m|1<<k:m,0)),lig=m.reduce((s,x)=>s+bits(x),0)/2;if(lig>20&&melhor)continue;
  const e=encaixes(forma,m,ELENCO,60),nota=e.length+Math.max(0,lig-19)*.7;
  // aceita o primeiro bom, não o melhor de todos: escolher sempre o melhor fazia os mesmos nove voltarem
  if(!melhor||nota<melhor.nota)melhor={nota,time,certos:e,lig};
  if(nota<=8+t/1000){melhor={nota,time,certos:e,lig};break}
 }
 if(!melhor)throw Error('sem entrosamento no dia '+n);
 const ordem=mistura([...Array(ELENCO).keys()],r);
 return {forma,oito:ordem.map(k=>g[melhor.time[k]]),certos:melhor.certos.map(c=>c.map(k=>ordem.indexOf(k))),ligacoes:melhor.lig}
}

// ---------- 5. Envelope Fechado
// gente: [id, nome, ano se homônimo, posição, clube, jogos, gols, período, fonte, destaque]
const MOEDAS=100,RIVAL=200,PROPOSTAS=2,FAIXAS=[[1,20],[21,40],[41,70]];
const faixa=v=>FAIXAS.findIndex(([a,b])=>v>=a&&v<=b);
const leva=(meu,dele)=>meu>dele;   // empate fica com o rival
const placarEnv=(g,l)=>g.seis.reduce((s,p,i)=>{s[leva(l[i],g.lances[i])?0:1]+=p[6];return s},[0,0]);
// Todos os grupos de jogadores que dá para comprar com cem moedas sabendo os lances, com a soma de gols
function compras(g){const r=[];for(let m=1;m<64;m++){let c=0,s=0;for(let i=0;i<6;i++)if(m>>i&1){c+=g.lances[i]+1;s+=g.seis[i][6]}if(c<=MOEDAS)r.push([s,m,c])}return r.sort((a,b)=>b[0]-a[0])}
// O que dá para supor só com a posição e os jogos, que estão na tela
const POR_JOGO={ata:.27,mei:.11,lat:.04,zag:.05,0:.12},publico=p=>p[5]*POR_JOGO[p[3]];
function envelope(D,n){
 // seis potes fixos por gols, um nome de cada: sempre há artilheiro e coadjuvante
 const potes=preparar(D,'env',()=>{const l=D.gente.slice().sort((a,b)=>b[6]-a[6]||a[0]-b[0]),t=Math.floor(l.length/6);return Array.from({length:6},(_,i)=>l.slice(i*t,(i+1)*t))}),r=sorte('env',n);
 for(let t=0;t<400;t++){
  // um quarto de cada pote é reserva: só entra quando os seis do dia não dão um desafio bom, e no lugar de dois deles
  const troca=t?mistura([0,1,2,3,4,5],r).slice(0,t<20?1:2):[],l=[];
  potes.forEach((p,i)=>{const h=Math.floor(p.length*.75),m=preparar(D,'envm'+i,()=>mistura(p,sorte('envm',i)));let d=0,x;do x=troca.includes(i)||d>9?m[h+Math.floor(r()*(p.length-h))]:m[fila(h,n+d*7,'env'+i,i*2+1)];while(l.some(y=>y[0]===x[0]||chave(D,y)===chave(D,x)||y[4]===x[4]&&d<20)&&++d<60);l.push(x)});
  if(new Set(l.map(x=>x[4])).size<4)continue;
  const seis=mistura(l,r),tot=seis.reduce((s,p)=>s+p[6],0);
  for(let u=0;u<1500;u++){
   // o rival erra: paga demais por uns e de menos por outros
   const w=seis.map(p=>Math.sqrt(publico(p)*p[6])**.8*Math.exp((r()*2-1)*.5)),k=w.reduce((a,b)=>a+b,0),lances=w.map(x=>Math.max(4,Math.min(70,Math.round(x/k*RIVAL))));
   lances[lances.indexOf(Math.max(...lances))]+=RIVAL-lances.reduce((a,b)=>a+b,0);
   if(Math.max(...lances)>70||Math.min(...lances)<4)continue;
   const g={seis,lances},c=compras(g),vence=c.filter(x=>x[0]*2>tot);
   // quantos jeitos de gastar bem vencem: nem um só, nem qualquer um
   const cheias=c.filter(x=>!c.some(y=>y!==x&&(y[1]&x[1])===x[1])),bons=cheias.filter(x=>x[0]*2>tot).length;
   if(!vence.length||bons/cheias.length>.13||bons<1||c[0][0]*2<tot*1.1&&u<1000)continue;
   // quem compra só pelo que está na tela perde
   const pub=c.map(([s,m])=>[seis.reduce((a,p,i)=>m>>i&1?a+publico(p):a,0),s]).sort((a,b)=>b[0]-a[0]);if(pub.slice(0,3).some(x=>x[1]*2>tot))continue;
   // três lances à mostra, um de cada tamanho quando dá; os outros três só mostram a grossura
   const ab=[];for(const i of mistura([0,1,2,3,4,5],r))if(ab.length<3&&!(ab.some(j=>faixa(lances[j])===faixa(lances[i]))&&ab.length<2))ab.push(i);
   for(const i of [0,1,2,3,4,5])if(ab.length<3&&!ab.includes(i))ab.push(i);
   return {seis,lances,abertos:ab.sort(),bons,cheias:cheias.length,melhor:c[0]}
  }
 }
 throw Error('sem envelope no dia '+n)
}

// ---------- 6. Vestiário
// Cinco armários, cinco jogadores, quatro pistas. pista: [tipo, a, b]
//  está: quem tem a está no armário b | vizinhos: os dois que têm a são vizinhos | lado: quem tem a é vizinho de quem tem b
//  antes: quem tem a fica à esquerda de quem tem b | pontas: ninguém que tem a fica nas pontas | ponta: quem tem a fica numa ponta
const ORDENS=permuta(5),CHAVES=2;
const T5=[...Array(32).keys()];
// quem[t]: máscara de quem tem o tipo t. ord[armário] = jogador
function bate5(p,ord,quem){
 const [k,a,b]=p,A=quem[a],B=quem[b],tem=(m,i)=>m>>ord[i]&1;
 if(k==='esta')return !!tem(A,b);
 if(k==='naoesta')return !tem(A,b);
 if(k==='vizinhos'){const l=[0,1,2,3,4].filter(i=>tem(A,i));return l.length===2&&l[1]-l[0]===1}
 if(k==='separados'){const l=[0,1,2,3,4].filter(i=>tem(A,i));return l.length===2&&l[1]-l[0]>1}
 const ia=[0,1,2,3,4].find(i=>tem(A,i)),ib=[0,1,2,3,4].find(i=>tem(B,i));
 if(k==='lado')return Math.abs(ia-ib)===1;
 if(k==='antes')return ia<ib;
 if(k==='ponta')return ia===0||ia===4;
 if(k==='pontas')return !tem(A,0)&&!tem(A,4);
}
const TURMAS_V=8;
function vestiario(D,n){
 const r=sorte('vest',n),g=turma(D,'vest',D.gente,TURMAS_V,n),T=D.tipos;let reserva=null;
 for(let t=0;t<4000;t++){
  const cinco=[],nomes=new Set();while(cinco.length<5){const p=g[Math.floor(r()*g.length)],k=chave(D,p);if(!nomes.has(k)){nomes.add(k);cinco.push(p)}}
  const quem={},um=[],dois=[],tres=[];
  T.forEach((_,i)=>{if(cinco.some(p=>p[5].includes(i)))return;const m=cinco.reduce((m,p,k)=>p[4].includes(i)?m|1<<k:m,0);quem[i]=m;const q=bits(m);if(q===1)um.push(i);else if(q===2)dois.push(i);else if(q===3)tres.push(i)});
  if(um.length<3||dois.length<2)continue;
  const certo=mistura([0,1,2,3,4],r),l=[];
  for(const a of [...um,...dois,...tres])for(let b=0;b<5;b++)l.push(['esta',a,b]);
  for(const a of [...dois,...tres])for(let b=0;b<5;b++)l.push(['naoesta',a,b]);
  for(const a of dois)l.push(['vizinhos',a],['separados',a],['pontas',a]);
  for(const a of um){l.push(['ponta',a]);for(const b of um)if(a!==b&&quem[a]!==quem[b]){if(a<b)l.push(['lado',a,b]);l.push(['antes',a,b])}}
  const vale=l.filter(p=>bate5(p,certo,quem)),mapa=p=>{let c=0n;ORDENS.forEach((o,i)=>{if(bate5(p,o,quem))c|=1n<<BigInt(i)});return c};
  const conta=x=>{let c=0;for(;x;x&=x-1n)c++;return c};
  for(let u=0;u<25;u++){
   const esc=[],tipos=new Set(),pega=(ks,q)=>{for(const p of mistura(vale.filter(p=>ks.includes(p[0])),r)){if(!q)return;const ts=p[0]==='lado'||p[0]==='antes'?[p[1],p[2]]:[p[1]];if(ts.some(x=>tipos.has(x)))continue;esc.push(p);ts.forEach(x=>tipos.add(x));q--}};
   pega(['esta'],2);pega(['vizinhos','lado','separados'],1);pega(['antes','ponta','pontas','naoesta','lado'],1);
   if(esc.length<4||new Set(esc.map(p=>p[0])).size<3)continue;
   const ms=esc.map(mapa);if(conta(ms.reduce((a,b)=>a&b))!==1)continue;
   if(ms.some((_,i)=>conta(ms.filter((_,j)=>j!==i).reduce((a,b)=>a&b))===1))continue;      // nenhuma pista sobra
   // pelo menos duas pistas em que mais de um jogador serve
   const larga=esc.filter(p=>bits(quem[p[1]])>1).length,res={cinco,pistas:mistura(esc,r),certo,quem};
   if(larga>=2&&larga<=3&&esc.some(p=>T[p[1]][0]!=='c'||p[2]!=null&&(p[0]==='lado'||p[0]==='antes')&&T[p[2]][0]!=='c'))return res;
   reserva??=res
  }
  if(reserva&&t>1500)return reserva
 }
 if(reserva)return reserva;throw Error('sem vestiário no dia '+n)
}
const resolveVest=g=>ORDENS.filter(o=>g.pistas.every(p=>bate5(p,o,g.quem)));

// ---------- 7. Pirâmide
// categoria: [tipo, clube, gente]; gente: [id, nome, ano se homônimo, posição, valor, detalhe, fonte]. O valor maior fica no topo; na idade, quem nasceu antes.
const DEZ=10,META_PIR=6,ANDAR=[0,1,1,2,2,2,3,3,3,3];
function piramide(D,n){
 // de cada sete dias: três de gols, dois de jogos, um de idade e um de valor
 const t=['gols','jogos','idade','gols','jogos','valor','gols'][n%7],l=D.cats.filter(c=>c[0]===t),k=Math.floor(n/7)*(t==='gols'?3:t==='jogos'?2:1)+(n%7>4?2:n%7>2?1:0),c=l[fila(l.length,k,'pir'+t,1)],r=sorte('pir',n);
 // metades fixas do elenco, alternadas a cada volta da categoria
 const q=l.length>1?1:6,g=q>1?turma(D,'pir'+t,c[2],q,k):c[2];
 const num=p=>t==='idade'?-Date.parse(p[4])/864e5:p[4],longe=(a,b)=>t==='idade'?num(a)-num(b)>=300:t==='valor'?num(a)>=num(b)*1.15:num(a)-num(b)>=Math.max(1,num(b)*(t==='gols'?.12:.07));
 for(let u=0;u<4000;u++){
  const nomes=new Set(),dez=[],folga=u<3000;
  for(const p of mistura(g,r)){const k=chave(D,p);if(nomes.has(k)||dez.some(x=>!(num(x)>num(p)?longe(x,p):num(p)>num(x)&&(folga?longe(p,x):true))))continue;nomes.add(k);dez.push(p);if(dez.length===DEZ)break}
  if(dez.length===DEZ)return {tipo:t,clube:c[1],chegada:dez,ordem:dez.map((_,i)=>i).sort((a,b)=>num(dez[b])-num(dez[a]))}
 }
 throw Error('sem pirâmide no dia '+n)
}

return {norm,velho,nomesDe,bits,sorte,DEZ,META_PIR,ANDAR,piramide,COLUNAS,RELOGIO,META_STOP,MINIMO_STOP,PONTO,vale,casa,LETRAS,stop,contaStop,FORMAS,APITOS,ELENCO,ligacao,provaDe,encaixes,entrosa,MOEDAS,RIVAL,PROPOSTAS,FAIXAS,faixa,leva,placarEnv,compras,envelope,ORDENS,CHAVES,bate5,vestiario,resolveVest}
})();
