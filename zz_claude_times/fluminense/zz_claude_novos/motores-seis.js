/* Modo clube (Fluminense): os sorteios dos seis jogos, com critérios do Flu no papel dos clubes. */
(window.DADOS_NOVOS??={})["motores-seis"]=(()=>{const module=undefined;
// Sorteios dos seis jogos. Funções puras: o mesmo número de dia gera sempre o mesmo desafio.
// A tela e o teste de 365 dias usam este mesmo arquivo.
const Motores=(()=>{
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const chave=(D,e)=>norm(D.antes?.[e[0]]||e[1]);
function semente(...v){let h=2166136261;for(const x of v){const s=String(x)+'|';for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}}return h>>>0}
function sorte(...v){let a=semente(...v);return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mistura(a,r){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
// Cada volta passa por todos os itens. As metades são fixas, então nada volta antes de meia volta.
function daVez(total,n,sal){
 const volta=Math.floor(n/total),meio=Math.ceil(total/2),todos=mistura([...Array(total).keys()],sorte('ordem',sal));
 return [todos.slice(0,meio),todos.slice(meio)].flatMap((b,i)=>mistura(b,sorte('volta',sal,volta,i)))[n%total]
}
// Fila fixa que anda alguns passos a cada volta: o mesmo item demora quase a volta inteira para reaparecer, e nunca com a mesma companhia.
const fila=(total,n,sal,passo)=>mistura([...Array(total).keys()],sorte('fila',sal))[(n+Math.floor(n/total)*passo)%total];
const memo=new WeakMap();
function preparar(D,k,f){let m=memo.get(D);if(!m)memo.set(D,m={});return m[k]??=f()}
// Rodízio: a lista (em ordem de fama) vira q turmas equilibradas; cada dia usa uma, e ninguém volta antes de q dias.
const turma=(D,k,lista,q,n)=>preparar(D,'turma'+k,()=>{const t=Array.from({length:q},()=>[]);for(let i=0;i<lista.length;i+=q)mistura([...Array(q).keys()],sorte('turma',k,i)).forEach((x,j)=>i+j<lista.length&&t[x].push(lista[i+j]));return t})[n%q];

// ---------- 1. Sobe Sem Cair
// jogador: [id, nome, ano se homônimo, jogos, gols, período, 0, posição, fonte, destaque]. D.gols e D.jogos: {clubes:[[turma, gente]...]}
const MESA=10,META_SOBE=6,ERROS_SOBE=3;   // três erros perdoados; no quarto, cai
// n par: conta de gols; n ímpar: conta de jogos. Na de jogos, o número vai para a posição 4 e os gols para a 3.
function sobe(D0,n){
 const med=n%2?'jogos':'gols',D=D0[med],K=D.clubes.length,m=n>>1,[clube,todos]=D.clubes[fila(K,m,'sobe'+med,0)],volta=Math.floor(m/K);
 // metades fixas da turma, alternadas a cada volta: a turma volta com outros nomes
 const metades=preparar(D,'sobe'+clube,()=>{const l=(med==='gols'?todos.slice():todos.map(x=>[...x.slice(0,3),x[4],x[3],...x.slice(5)])).sort((a,b)=>a[4]-b[4]||a[0]-b[0]),r=sorte('metade'+med,clube),t=[[],[]];for(let i=0;i<l.length;i+=2){const x=r()<.5?0:1;t[x].push(l[i]);if(l[i+1])t[1-x].push(l[i+1])}return t}),r=sorte('sobe',n),a=metades[volta%2],b=metades[1-volta%2];
 for(let t=0;t<9000;t++){
  // na de jogos, 12% de diferença entre vizinhos; na de gols, distância que cresce com o número. Se não der, afrouxa aos poucos.
  const folga=1.12-Math.floor(t/900)*.012,f=t<2500?.7:t<4500?.4:0,l=[],nomes=new Set();
  const longe=(x,y)=>x[4]!==y[4]&&(med==='jogos'?Math.max(x[4],y[4])>=folga*Math.min(x[4],y[4]):Math.abs(x[4]-y[4])>=Math.max(1,Math.round(f*(1+.1*Math.min(x[4],y[4])))));
  for(const x of [...mistura(a,r),...mistura(b,r)])if(!nomes.has(norm(x[1]))&&l.every(y=>longe(x,y))){nomes.add(norm(x[1]));l.push(x);if(l.length===MESA){l.sort((x,y)=>x[4]-y[4]);return {clube,med,mesa:mistura(l,r),escada:l}}}
 }
 throw Error('sem escada em '+clube)
}
// Refaz a partida a partir das escolhas (posições na mesa). Acerto sobe um degrau, erro desce um; no quarto erro, cai e perde metade.
// O número a superar é sempre o do último acerto, mesmo depois de um tropeço.
function sobeEstado(g,sub){
 let gols=-1,erros=0,pilha=[],sup=null;const marcas=[];
 for(const i of sub){const x=g.mesa[i];
  if(x[4]>gols){gols=x[4];sup=i;pilha.push(x[4]);marcas.push(1)}
  else{erros++;marcas.push(0);if(erros>ERROS_SOBE)pilha.length=pilha.length>>1;else pilha.pop()}}
 const caiu=erros>ERROS_SOBE;
 return {gols:Math.max(0,gols),sup,deg:pilha.length,pilha,erros,marcas,fim:caiu?'caiu':sub.length&&!g.mesa.some((x,i)=>!sub.includes(i)&&x[4]>gols)?'topo':null}
}

// ---------- 2. Bolão Retrô
// jogo: [competição, ano, fase, perna, time A, time B, gols A, gols B, mando de A, pênaltis, quem passou, foi campeão, data, estádio, fonte, fama, escalações]
const JOGOS_BOLAO=5,FICHAS=10,META_BOLAO=17;
function bolao(D,n){
 // cinco faixas de fama, um jogo de cada: sempre há um conhecido e um de garimpo
 const f=preparar(D,'bolao',()=>{const t=Math.floor(D.jogos.length/JOGOS_BOLAO);return Array.from({length:JOGOS_BOLAO},(_,i)=>D.jogos.slice(i*t,i===JOGOS_BOLAO-1?D.jogos.length:(i+1)*t))});
 const l=[],chave=x=>x[0]+x[1]+[x[4],x[5]].sort();
 f.forEach((g,i)=>{let d=0,x;do x=g[fila(g.length,n+d*7,'bolao'+i,i*3)];while(l.some(y=>chave(y)===chave(x))&&++d<40);l.push(x)});
 return {jogos:mistura(l,sorte('bolao',n))}
}
const lado=(a,b)=>Math.sign(a-b);
const pagaBolao=(j,a,b)=>a===j[6]&&b===j[7]?3:lado(a,b)===lado(j[6],j[7])?1:0;

// ---------- 3. O Professor Quer
// gente: [id, nome, ano se homônimo, posição, nascimento, tipos que tem, tipos em dúvida, fonte, fama, carreira]
const bits=x=>{let c=0;for(;x;x&=x-1)c++;return c};
const TRIOS=[],QUARTETOS=[];for(let m=1;m<256;m++){if(bits(m)===3)TRIOS.push(m);if(bits(m)===4)QUARTETOS.push(m)}
const uniao=(m,v)=>{let u=0;for(let i=0;i<8;i++)if(m>>i&1)u|=v[i];return u};
// tipos: [tipo do critério, rótulo]. D.colide: pares de critérios em que um quase dá o outro; nunca saem juntos.
const colide=(D,a,b)=>preparar(D,'colide',()=>new Set(D.colide.map(([x,y])=>x+'|'+y))).has(Math.min(a,b)+'|'+Math.max(a,b));
// quantos de cada tipo cabem no mesmo desafio
const CABEM={decada:1,ano:2,titulo:2,tecnico:2,companheiro:2,clube:3,marca:2,origem:1,posicao:0};
// Chance de fechar com três pegando sempre quem resolve mais pedidos na hora. Baixa = a pressa engana, é preciso combinar os três.
function gula(v,certo){const f=(u,q)=>{if(!q)return u===127?1:0;let m=0,l=[];for(let i=0;i<8;i++){const b=bits(v[i]&~u);if(b>m){m=b;l=[i]}else if(b===m&&b)l.push(i)}return l.length?l.reduce((s,i)=>s+f(u|v[i],q-1),0)/l.length:0};return f(0,3)}
const TURMAS=8;
// Procura uma lista boa para uma turma. É lenta: roda antes, no computador (dados/listas.cjs), e o resultado vai em D.listas.
function montarProfessor(D,q,k){
 const T=D.tipos,r=sorte('prof',q,k),g=turma(D,'prof',D.gente,TURMAS,q),fx=preparar(D,'fx',()=>new Map(D.gente.map(p=>[p,T.map((_,i)=>p[6].includes(i)?2:p[5].includes(i)?1:0)])));
 const tf=g.map(p=>fx.get(p)),nm=g.map(p=>chave(D,p));
 for(let t=0;t<40000;t++){
  const oi=[],nomes=new Set();while(oi.length<8&&(globalThis.VIGIA?.()??1)){const i=Math.floor(r()*g.length);if(!nomes.has(nm[i])){nomes.add(nm[i]);oi.push(i)}}
  const tipos=[];
  for(let i=0;i<T.length;i++){let m=0,h=0,k=0;for(;k<8;k++){const x=tf[oi[k]][i];if(x===2)break;if(x){m|=1<<k;h++}}if(k===8&&h>=1&&h<=4)tipos.push([i,m,h])}
  if(tipos.length<9)continue;
  // trio que cobre bastante coisa e um chamariz: alguém de fora que atende muitos dos mesmos pedidos
  const trios=[];for(const m of mistura(TRIOS,r)){const c=tipos.filter(x=>x[1]&m);if(c.length<7)continue;let q=-1,h=2;for(let i=0;i<8;i++)if(!(m>>i&1)){const x=c.filter(y=>y[1]>>i&1).length;if(x>h){h=x;q=i}}if(q>=0)trios.push([m,q,h]);if(trios.length===14)break}
  for(const [trio,isca] of trios){
   const ok=mistura(tipos.filter(x=>x[1]&trio),r).sort((a,b)=>(b[1]>>isca&1)-(a[1]>>isca&1)||(a[2]===1)-(b[2]===1)),sete=[],conta={};let n1=0;
   for(const x of ok){
    const k=T[x[0]][0];
    if((conta[k]||0)>=CABEM[k]||x[2]===1&&n1>=1||sete.some(y=>y[1]===x[1]))continue;       // nem dois pedidos iguais na prática
    if(sete.some(y=>colide(D,x[0],y[0])))continue;
    sete.push(x);conta[k]=(conta[k]||0)+1;n1+=x[2]===1;if(sete.length===7)break
   }
   if(sete.length<7)continue;
   const v=Array(8).fill(0);sete.forEach((x,i)=>{for(let k=0;k<8;k++)if(x[1]>>k&1)v[k]|=1<<i});
   if(v.some(x=>!x))continue;
   let unico=0,dupla=false;for(const m of TRIOS)if(uniao(m,v)===127)unico++;if(unico!==1)continue;
   for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)if((v[i]|v[j])===127)dupla=true;if(dupla)continue;
   // o quarto só salva quem já tem dois dos três certos: nenhum quarteto fecha sem o trio, ou no máximo um
   const qu=QUARTETOS.filter(m=>uniao(m,v)===127).length;if(qu>8)continue;
   const certo=TRIOS.find(m=>uniao(m,v)===127),fora=gula(v,certo)<=.5;
   if(fora)return [oi.map(i=>D.gente.indexOf(g[i])),mistura(sete.map(x=>x[0]),r)]
  }
 }
 return null
}
function professor(D,n){
 const q=n%TURMAS,l=D.listas[q],[oi,pedidos]=l[fila(l.length,Math.floor(n/TURMAS),'prof'+q,1)],oito=oi.map(i=>D.gente[i]);
 const v=oito.map(p=>pedidos.reduce((m,t,i)=>p[5].includes(t)?m|1<<i:m,0)),fecha=m=>uniao(m,v)===127,certos=TRIOS.filter(fecha);
 return {oito,pedidos,trio:[...Array(8).keys()].filter(i=>certos[0]>>i&1),trios:certos.length,quartetos:QUARTETOS.filter(fecha).length,gula:gula(v,certos[0])}
}
const atende=(p,t)=>p[5].includes(t);

// ---------- 4. Tabelinha
const LADO=5,BOLAS=3,CERTAS=18;
const vizinhos=Array.from({length:LADO*LADO},(_,i)=>{const a=Math.floor(i/LADO),b=i%LADO,v=[];for(let x=a-1;x<=a+1;x++)for(let y=b-1;y<=b+1;y++)if(x>=0&&y>=0&&x<LADO&&y<LADO&&(x!==a||y!==b))v.push(x*LADO+y);return v});
const PARES=[];vizinhos.forEach((v,i)=>v.forEach(j=>{if(j>i)PARES.push([i,j])}));
function redes(D){return preparar(D,'redes',()=>{const N=D.gente.length,m=new Map(),d=new Set(),viz=Array.from({length:N},()=>[]);for(const l of D.lig){const [a,b]=l;m.set(Math.min(a,b)*N+Math.max(a,b),l);viz[a].push(b);viz[b].push(a)}for(const [a,b] of D.duv)d.add(Math.min(a,b)*N+Math.max(a,b));return {N,m,d,viz}})}
// 2 = em campo no mesmo jogo do Flu (comprovado); 1 = no Flu no mesmo ano, sem jogo que prove; 0 = nada
function ligacao(D,a,b){const {N,m,d}=redes(D),k=Math.min(a,b)*N+Math.max(a,b);return m.has(k)?2:d.has(k)?1:0}
const provaDe=(D,a,b)=>{const {N,m}=redes(D);return m.get(Math.min(a,b)*N+Math.max(a,b))};
// Menor número de passes da linha de defesa (embaixo) até a linha do gol (em cima)
function menorCaminho(lig){
 const dist=Array(25).fill(-1),de=Array(25).fill(-1);let f=[];for(let i=20;i<25;i++){dist[i]=0;f.push(i)}
 while(f.length){const x=f.shift();if(x<5){const c=[];for(let y=x;y>=0;y=de[y])c.unshift(y);return c}for(const y of vizinhos[x])if(dist[y]<0&&lig(x,y)===2){dist[y]=dist[x]+1;de[y]=x;f.push(y)}}
 return null
}
function tabelinha(D,n){
 const {N,viz}=redes(D),r=sorte('tab',n),turmaDe=preparar(D,'tabt',()=>{const v=[];turma(D,'tab',D.gente.map((_,i)=>i),6,0);for(let q=0;q<6;q++)turma(D,'tab',null,6,q).forEach(i=>v[i]=q);return v});
 const g=turma(D,'tab',null,6,n),hoje=new Set(g);let melhor=null;
 const quer=4+(r()<.55?0:1);   // passes do caminho mais curto: 4 ou 5
 for(let t=0;t<500;t++){
  // caminho garantido: 6 a 8 nomes, subindo com um ou dois desvios
  const alvo=quer+1+Math.floor(r()*2);let cam=null;
  for(let u=0;u<60&&!cam;u++){
   const c=[20+Math.floor(r()*5)];
   while(c.at(-1)>=5&&c.length<alvo){const x=c.at(-1),o=vizinhos[x].filter(y=>!c.includes(y)&&!c.slice(0,-1).some(z=>vizinhos[z].includes(y))&&(y>=5||c.length>=alvo-1));if(!o.length)break;c.push(o[Math.floor(r()*o.length)])}
   if(c.at(-1)<5&&c.length===alvo)cam=c
  }
  if(!cam)continue;
  const casa=Array(25).fill(-1),nomes=new Set();
  const livre=p=>!nomes.has(chave(D,D.gente[p])),por=(i,p)=>{casa[i]=p;nomes.add(chave(D,D.gente[p]))};
  por(cam[0],g[Math.floor(r()*g.length)]);let ok=true;
  for(let i=1;i<cam.length;i++){
   const ant=casa[cam[i-1]],o=viz[ant].filter(p=>hoje.has(p)&&livre(p)&&cam.slice(0,i-1).every(z=>!vizinhos[z].includes(cam[i])||ligacao(D,casa[z],p)===0));
   if(!o.length){ok=false;break}por(cam[i],o[Math.floor(r()*o.length)])
  }
  if(!ok)continue;
  // o resto do time: pouca dúvida e ligações que enganam sem encurtar demais
  for(const i of mistura([...Array(25).keys()].filter(i=>casa[i]<0),r)){
   let m=null;
   for(let u=0;u<45;u++){const p=g[Math.floor(r()*g.length)];if(!livre(p))continue;
    let nota=r()*.8;for(const v of vizinhos[i])if(casa[v]>=0){const k=ligacao(D,p,casa[v]);nota+=k===1?4:k===2?(cam.includes(v)?.45:.1):0}
    const q=vizinhos[i].filter(v=>casa[v]>=0&&ligacao(D,p,casa[v])===2).length;if(q===0)nota+=.5;
    if(!m||nota<m[0])m=[nota,p]}
   if(!m){ok=false;break}por(i,m[1])
  }
  if(!ok)continue;
  const lig=(a,b)=>ligacao(D,casa[a],casa[b]),c=menorCaminho(lig),duvidas=PARES.filter(([a,b])=>lig(a,b)===1).length,certas=PARES.filter(([a,b])=>lig(a,b)===2).length;
  if(!c)continue;
  const nota=duvidas*2+Math.max(0,quer-c.length+1)*3+Math.max(0,certas-CERTAS-3)+Math.max(0,CERTAS-certas);
  if(!melhor||nota<melhor.nota)melhor={nota,casa,par:c.length-1,caminho:c,duvidas,certas};
  if(nota<=2)break
 }
 if(!melhor)throw Error('sem tabelinha no dia '+n);
 return melhor
}

// ---------- 5. Troca de Figurinha
const AMIGOS=7,NAOS=5;   // cinco de paciência: recusa ou troca desfeita gasta uma
// Todas as sequências mais curtas da figurinha inicial até a desejada. aceita[f][a]: o amigo a quer a figurinha f; o amigo a entrega a figurinha a+1.
function rotas(aceita,alvo){
 let f=[[0]];for(let p=0;p<AMIGOS;p++){const nova=[];for(const c of f)for(let a=0;a<AMIGOS;a++)if(!c.includes(a+1)&&aceita[c.at(-1)][a])nova.push([...c,a+1]);const fim=nova.filter(c=>c.at(-1)===alvo);if(fim.length)return fim;f=nova;if(!f.length)return []}
 return []
}
function troca(D,n){
 const T=D.tipos,r=sorte('troca',n),g=turma(D,'troca',D.gente,8,n+3);let reserva=null;
 for(let t=0;t<200000;t++){
  const oito=[],nomes=new Set();for(const p of mistura(g,r)){const k=chave(D,p);if(!nomes.has(k)){nomes.add(k);oito.push(p);if(oito.length===8)break}}
  const tipos=[];T.forEach((x,i)=>{if(oito.some(p=>p[6].includes(i)))return;const h=oito.map((p,k)=>p[5].includes(i)?k:-1).filter(k=>k>=0);if(h.length>=2&&h.length<=4)tipos.push([i,h])});
  if(tipos.length<AMIGOS)continue;
  for(let u=0;u<12;u++){
   // cada amigo quer um tipo diferente, e nunca o tipo da própria figurinha
   const quer=[],conta={};
   for(let a=0;a<AMIGOS;a++){const o=tipos.filter(([i,h])=>!quer.includes(i)&&!h.includes(a+1)&&(conta[T[i][0]]||0)<CABEM[T[i][0]]&&!quer.some(q=>colide(D,i,q)));if(!o.length)break;const x=o[Math.floor(r()*o.length)][0];conta[T[x][0]]=(conta[T[x][0]]||0)+1;quer.push(x)}
   if(quer.length<AMIGOS)continue;
   const aceita=oito.map(p=>quer.map(i=>p[5].includes(i)));
   const ini=aceita[0].filter(Boolean).length;if(ini<2||ini>3)continue;
   // a dourada é sempre um dos três nomes mais conhecidos da rua
   for(const alvo of mistura([1,2,3,4,5,6,7].sort((a,b)=>oito[b][8]-oito[a][8]).slice(0,3),r)){
    const c=rotas(aceita,alvo),l=c[0]?.length-1;
    if(!(l===4||l===5)||c.length>2)continue;
    const res={oito,quer,alvo,par:l,rotas:c};if(l===(n%2?5:4))return res;reserva??=res;if(t>2500)return reserva
   }
  }
 }
 if(reserva)return reserva;throw Error('sem troca no dia '+n)
}

// ---------- 6. Faro de Empresário
// cadeia: [id, nome, ano se homônimo, posição, vendedor, data da compra, preço, comprador, [[data, clube, valor]...], fonte, fama]
// D.listas: [oito cadeias em ordem de data, meta, melhor lucro possível], geradas antes por dados/listas.cjs
const VAGAS=3,NOMES_FARO=8;
function faro(D,n){const l=D.listas,x=l[n%l.length];return {cad:x[0].map(i=>D.cadeias[i]),meta:x[1],melhor:x[2]}}
// Refaz a partida inteira a partir das decisões (1 = compra ou vende; 0 = passa ou segura).
// Tudo acontece na ordem do calendário. A última proposta com valor registrado fecha a venda sozinha.
function faroEstado(g,dec){
 const C=g.cad,mao=new Map(),fora=new Map(),log=[];let lucro=0,u=0,prox=0;
 const reg=(t,k,d,o)=>log.push({t,k,d,...o,lucro,mao:[...mao]});
 for(let volta=0;volta<200;volta++){
  // próximo acontecimento: proposta por quem está na carteira, notícia de quem ficou para trás, ou oferta nova
  let e=null;const cand=(d,o,x)=>{if(!e||d<e.d||d===e.d&&o<e.o)e={d,o,...x}};
  mao.forEach((p,k)=>cand(C[k][8][p][0],0,{t:'prop',k,p}));
  if(prox<C.length)cand(C[prox][5],2,{t:'oferta',k:prox});
  if(e)fora.forEach((x,k)=>x&&cand(x.d,1,{t:'nova',k}));
  if(!e)return {log,lucro,mao:[...mao],fim:true,data:log.at(-1)?.d};
  const c=C[e.k];
  if(e.t==='nova'){const x=fora.get(e.k);fora.set(e.k,null);reg(x.t,e.k,e.d,{p:x.p});continue}
  if(e.t==='oferta'){
   const largar=()=>{const m=c[8].reduce((a,x,i)=>x[2]>c[8][a][2]?i:a,0);fora.set(e.k,c[8][m][2]>c[6]?{t:'perdeu',d:c[8][m][0],p:m}:{t:'escapou',d:c[8][0][0],p:0})};
   if(mao.size>=VAGAS){prox++;largar();reg('cheia',e.k,e.d);continue}
   if(u>=dec.length)return {log,lucro,mao:[...mao],pend:e,data:e.d};
   prox++;if(dec[u++]){mao.set(e.k,0);reg('compra',e.k,e.d)}else{largar();reg('passou',e.k,e.d)}
  }else{
   const v=c[8][e.p],ult=e.p===c[8].length-1;
   if(!ult&&u>=dec.length)return {log,lucro,mao:[...mao],pend:e,data:e.d};
   if(ult||dec[u++]){
    mao.delete(e.k);lucro+=v[2]-c[6];reg('vendeu',e.k,e.d,{p:e.p,auto:ult});
    let m=-1;for(let i=e.p+1;i<c[8].length;i++)if(c[8][i][2]>v[2]&&(m<0||c[8][i][2]>c[8][m][2]))m=i;
    if(m>=0)fora.set(e.k,{t:'cedo',d:c[8][m][0],p:m})
   }else{mao.set(e.k,e.p+1);reg('segurou',e.k,e.d,{p:e.p})}
  }
 }
}
// Melhor lucro possível: para cada nome, passar ou vender em uma das propostas, sem passar de três ao mesmo tempo.
function faroMelhor(C,de=0,ocup=[]){
 let m=[0,[]];
 (function f(k,oc,s,pl){if(k===C.length){if(s>m[0])m=[s,pl];return}
  f(k+1,oc,s,[...pl,-1]);const l=oc.filter(d=>d>C[k][5]);if(l.length<VAGAS)C[k][8].forEach((v,p)=>f(k+1,[...l,v[0]],s+v[2]-C[k][6],[...pl,p]))})(de,ocup,0,[]);
 return {lucro:m[0],plano:m[1]}
}
return {norm,semente,sorte,mistura,daVez,fila,turma,MESA,META_SOBE,ERROS_SOBE,sobe,sobeEstado,JOGOS_BOLAO,FICHAS,META_BOLAO,bolao,lado,pagaBolao,TURMAS,montarProfessor,professor,atende,TRIOS,QUARTETOS,bits,LADO,BOLAS,vizinhos,PARES,redes,ligacao,provaDe,menorCaminho,tabelinha,AMIGOS,NAOS,rotas,troca,VAGAS,NOMES_FARO,faro,faroEstado,faroMelhor}
})();
if(typeof module!=='undefined')module.exports=Motores;

return Motores})();
