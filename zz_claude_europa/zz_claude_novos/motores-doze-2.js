/* Regras de sete dos doze jogos, as que valem no site brasileiro desde 23/12/2026. Escrito à mão. Modo Europeu: dúvida de clube tirada da mesa, pares do Rouba-Monte prontos (juntos() do comum.cjs).
   Cerca-Lourenço: clubes no lugar da região de nascimento. Coruja: lugares marcados e idade. Paciência: idade. Rouba-Monte: quem jogou no mesmo time.
   Par ou Ímpar: jogos de Champions. Deixa que Eu Deixo: gols de liga por um clube. Olha o Passarinho: jogos na carreira no lugar do preço. h é o dia do desafio (dias desde 1970): a idade é a daquele dia. */
(window.DADOS_NOVOS??={})["motores-doze-2"]=(M,D)=>{
'use strict';
const {J,sorte,preco}=M,A=M.G,G={},P=D.P,C=i=>D.C[i]||[],GOL=i=>D.GOLS[i];
for(const i in D.J)J[i]??=D.J[i];
const dia=h=>new Date(h*864e5).toISOString().slice(0,10);
const idade=(i,h)=>{const n=J[i][1],d=dia(h);return d.slice(0,4)-n.slice(0,4)-(d.slice(5)<n.slice(5)?1:0)};
const vivos=l=>l.filter(i=>!D.mortos.includes(+i));
const todas=Object.keys(D.C).map(Number).sort((a,b)=>J[a][11]-J[b][11]);

/* Cerca-Lourenço: cada coluna é um clube, e o defensor só fica na coluna de um clube que defendeu */
{
const {H,W,rota}=A['cerca-lourenco'],PESO=20,FAMA=560,CONES=4;
const no=(i,c)=>(C(i).find(x=>x[0]===c)||[0,0])[1],serve=(d,i,x)=>no(i,d.k[x])>0,cols=(d,i)=>[0,1,2,3,4].filter(x=>serve(d,i,x));
const limpo=(k,i)=>!(D.DUV[i]||[]).some(c=>k.includes(c));
const melhorJ=(p,B,mao,cs)=>{let b=null;for(const j of mao)for(const x of cs(j))for(let y=0;y<H;y++){const c=y*W+x;if(B.has(c)||c===p)continue;B.add(c);const d=rota(p,B)[0];B.delete(c);const s=d*10-Math.abs(y-Math.floor(p/W)-1)*.5;if(!b||s>b[0])b=[s,j,c]}return b};
const DE=D.grandes.map(c=>todas.filter(i=>J[i][11]<FAMA&&no(i,c)>=PESO));
G['cerca-lourenco']={H,W,rota,melhorJ,serve,cols,no,grandes:D.grandes,DE,
 gera(r){for(;;){const k=r.tira(D.grandes.filter((c,n)=>DE[n].length>=9),W),by=k.map(c=>DE[D.grandes.indexOf(c)].filter(i=>limpo(k,i))),B=new Set();if(by.some(l=>l.length<7))continue;while(B.size<CONES)B.add((2+r.i(5))*W+r.i(W));
  const m=[];while(m.length<22){const l=by[r.i(W)].filter(i=>!m.includes(i));if(l.length)m.push(r.um(l))}
  const d={p:r.i(W),k,B:[...B],m};if(new Set(m.slice(0,3).map(i=>cols(d,i)[0])).size<2)continue;const s=this.ini(d);while(!s.fim){const b=melhorJ(s.p,new Set(s.B),s.mao,i=>cols(d,i));if(!b)break;this.joga(d,s,[b[1],b[2]])}
  if(s.fim==='ganhou'&&s.n>=4)return d}},
 ini:d=>({p:d.p,B:d.B.slice(),mao:d.m.slice(0,3),prox:3,gente:{},n:0,hist:'',fim:'',cam:[d.p]}),
 joga(d,s,[j,c]){if(!s.mao.includes(j)||s.B.includes(c)||c===s.p)return null;const ok=serve(d,j,c%W);s.n++;s.hist+=ok?'🟩':'🟥';if(ok){s.B.push(c);s.gente[c]=j}
  const k=s.mao.indexOf(j);if(s.prox<d.m.length)s.mao[k]=d.m[s.prox++];else s.mao.splice(k,1);
  const[q,n]=rota(s.p,new Set(s.B));if(q===99)s.fim='ganhou';else{s.p=n;s.cam.push(n);if(Math.floor(n/W)===H-1)s.fim='perdeu';else if(!s.mao.length)s.fim='perdeu'}
  return{ok,j,c}},
 texto:A['cerca-lourenco'].texto};
}

/* Onde a Coruja Dorme: sete lugares marcados no gol, catorze jogadores, e só um cai em cada lugar */
{
const LP=[8e6,15e6,25e6,40e6],LI=[45,40,35,30];
const casa=(i,h)=>LP.filter(x=>preco(i)>=x).length*5+LI.filter(x=>idade(i,h)<=x).length;
const POCO=vivos(M.BASE.coruja);
G.coruja={casa,idade,LUGARES:7,ERROS:5,colunas:['46 ou +','41 a 45','36 a 40','31 a 35','até 30'],linhas:['até 8 mi','8 a 15 mi','15 a 25 mi','25 a 40 mi','40 mi ou +'],
 gera(r,h){for(;;){const by={};for(const i of POCO)(by[casa(i,h)]??=[]).push(i);
  const N=r.tira(Object.keys(by).map(Number),7).sort((a,b)=>b-a);if(new Set(N.map(c=>c%5)).size<4||new Set(N.map(c=>Math.floor(c/5))).size<4)continue;
  const m=N.map(c=>r.um(by[c])),resto=r.mistura(Object.keys(by).map(Number).filter(c=>!N.includes(c)));let v=0;while(m.length<14&&v<40){const i=r.um(by[resto[v++%resto.length]]);if(!m.includes(i))m.push(i)}
  if(m.length===14)return{h,N,m:r.mistura(m)}}},
 ini:d=>({ok:{},er:0,vis:[],alvo:d.N[0],n:0,hist:'',fim:''}),
 livres:(d,s)=>d.N.filter(c=>!s.ok[c]),
 joga(d,s,[i,c]){if(!d.N.includes(c)||s.ok[c]||!d.m.includes(i)||Object.values(s.ok).includes(i))return null;const ok=casa(i,d.h)===c;s.n++;s.hist+=ok?'🦉':'⬜';
  if(ok){s.ok[c]=i;const l=this.livres(d,s);if(!l.length)s.fim='ganhou';else s.alvo=l[0]}else{s.er++;if(!s.vis.includes(i))s.vis.push(i);if(s.er>=this.ERROS)s.fim='perdeu'}
  return{ok,i,c,certo:casa(i,d.h)}},
 texto:(d,s)=>Object.keys(s.ok).length+' de 7 corujas, com '+s.er+(s.er===1?' erro':' erros')+'\n'+s.hist};
}

/* Paciência da Geração: igual à de antes, com a idade no lugar do ano de nascimento */
{
const O=A.paciencia,POCO=vivos(M.BASE.idade),DIF=O.D;
// Metade das cartas sai por idade, e não por jogador: a maioria dos famosos tem entre 33 e 48 anos, e a mesa saía fácil demais.
const mao=(r,h)=>{const by=new Map();for(const i of r.mistura(POCO)){const a=Math.floor(idade(i,h)/4);(by.get(a)||by.set(a,[]).get(a)).push(i)}const l=[];while(l.length<27){const f=[...by.values()].filter(x=>x.length);const t=f.flat().length;let n=r.i(t);l.push(r()<.5?r.um(f).pop():f.find(x=>(n-=x.length)<0).pop())}return l};
G.paciencia={...O,idade,
 gera(r,h){const v=i=>idade(i,h);for(;;){const l=mao(r,h),cs=[0,1,2,3].map(i=>l.slice(i*3,i*3+3)),m=l.slice(12);if(O.resolve(v(m[0]),cs.map(c=>c.map(v)),m.slice(1).map(v)))return{h,cs,m}}},
 joga(d,s,m){let ev;const v=i=>idade(i,d.h);if(m==='monte'){if(this.monte(d,s)<=0)return null;s.cur=d.m[s.m++];s.pilha.push(s.cur);ev={vira:s.cur}}
  else{const i=s.cs[m][s.cs[m].length-1];if(!i)return null;const ok=Math.abs(v(i)-v(s.cur))<=DIF;if(ok){s.cs[m].pop();s.cur=i;s.pilha.push(i);s.hist+='🟩'}else{s.er++;s.hist+='🟥';if(!s.vistos.includes(i))s.vistos.push(i);if(this.monte(d,s)>0)s.q++;else s.fim='x'}ev={ok,i}}
  const n=this.resta(s),pode=this.abertas(s).some(i=>i&&Math.abs(v(i)-v(s.cur))<=DIF);if(!n||s.fim==='x'||(this.monte(d,s)<=0&&!pode))s.fim=n<=3?'ganhou':'perdeu';return ev}};
}

/* Rouba-Monte: junta quem jogou junto, no mesmo time e na mesma época. Poucos pares no baralho, e o Seu Zé conhece bastante.
   Só o mesmo clube em qualquer época não serve: mais da metade dos famosos já passou por um clube em comum, e aí toda carta bateria.
   Os pares já vêm prontos do gerador, com prova: jogo pelo clube na mesma temporada, ou dois anos ou mais em comum. Par em dúvida nunca entra no mesmo baralho. */
{
const O=A['rouba-monte'],CARTAS=28,POCO=D.mesa,EMD=new Set(D.EMD),NADA=[[],false];
const junto=(a,b)=>{                 // [clubes em que jogaram juntos, com os anos; se há dúvida]
 const k=a<b?a+'-'+b:b+'-'+a,l=D.PAR[k];return l?[l,false]:EMD.has(k)?[[],true]:NADA};
const comuns=(a,b)=>junto(a,b)[0],bate=(a,b)=>comuns(a,b).length>0;
G['rouba-monte']={sabe:.85,POCO,comuns,bate,junto,
 gera(r){for(;;){const c=[r.um(POCO)],l=r.mistura(POCO);
  // Cada carta entra com um ou dois pares no baralho, e nenhuma passa de quatro: juntar por chute não resolve.
  for(const i of l){if(c.length===CARTAS)break;if(c.includes(i)||c.some(x=>junto(i,x)[1]))continue;const n=c.filter(x=>bate(i,x));if(!n.length||n.length>2)continue;if(n.some(x=>c.filter(y=>y!==x&&bate(x,y)).length>=4))continue;c.push(i)}
  if(c.length<CARTAS)continue;for(let t=0;t<30;t++){const b=r.mistura(c),m=b.slice(0,4);
   if(m.every((i,n)=>m.slice(0,n).every(j=>!bate(i,j)))&&b.slice(4,7).some(i=>m.some(j=>bate(i,j)))){const d={c:b,z:r.i(1e9)};if(this.chance(d,16)>=6)return d}}}},
 // Baralho em que nem quem sabe tudo costuma ganhar do Seu Zé fica de fora: de 16 partidas certas, seis vitórias no mínimo.
 chance(d,n){let v=0;for(let k=0;k<n;k++){const s=this.ini(d,'ze'),q=sorte(d.z+k*7919+5);while(!s.fim){const m=s.vez?this.ze(d,s):this.escolhe(s,0,bate,q);this.joga(d,s,m)}v+=s.fim==='ganhou'}return v},
 ini:O.ini,
 // O que o Seu Zé acha do par: acerta quase sempre, e às vezes vê parceria onde não há.
 acha(d,a,b){const r=sorte(d.z+Math.min(a,b)*31+Math.max(a,b)*7)();return bate(a,b)?r<this.sabe:r<.03},
 joga(d,s,[c,alvo]){
  const p=s.vez,h=s.h[p];if(!h.includes(c))return null;const T=s.mt[1-p],topo=T[T.length-1];let tipo,com=[];h.splice(h.indexOf(c),1);const nega=(a,b)=>{const k=Math.min(a,b)+'-'+Math.max(a,b);if(!s.vis.includes(k))s.vis.push(k)};
  if(alvo==='monte'&&topo){com=comuns(topo,c);if(com.length){s.mt[p].push(...T,c);s.mt[1-p]=[];s.rb[p]++;tipo='roubou'}else{s.mesa.push(c);nega(topo,c);tipo='errou'}}
  else if(alvo&&s.mesa.includes(alvo)){com=comuns(alvo,c);if(com.length){s.mesa.splice(s.mesa.indexOf(alvo),1);s.mt[p].push(alvo,c);tipo='pegou'}else{s.mesa.push(c);nega(alvo,c);tipo='errou'}}
  else{s.mesa.push(c);tipo='deixou'}
  s.n++;s.vez=1-p;if(!s.h[0].length&&!s.h[1].length){for(const q of[0,1])while(s.k<d.c.length&&s.h[q].length<3)s.h[q].push(d.c[s.k++])}
  const ev={p,c,alvo:alvo==='monte'?topo:alvo,monte:alvo==='monte',tipo,com};s.log.push([p,c,tipo]);if(!s.h[0].length&&!s.h[1].length){const a=s.mt[0].length,b=s.mt[1].length;s.fim=a>b?'ganhou':'perdeu';s.emp=a===b}return ev},
 escolhe(s,p,ba,r){let b=null;const T=s.mt[1-p],topo=T[T.length-1],pro=(v,m)=>{v+=r()*.3;if(!b||v>b[0])b=[v,m]};for(const c of s.h[p]){if(topo&&ba(c,topo))pro(T.length+1,[c,'monte']);let n=0;for(const t of s.mesa)if(ba(c,t)){n++;pro(2,[c,t])}pro(-.5*n,[c,null])}return b[1]},
 ze(d,s){const nao=new Set(s.vis);return this.escolhe(s,1,(a,b)=>!nao.has(Math.min(a,b)+'-'+Math.max(a,b))&&this.acha(d,a,b),sorte(d.z+s.n*31))},
 texto:O.texto};
}

/* Par ou Ímpar: mesma regra, com os jogos de Champions */
{
const O=A['par-ou-impar'],{best,lado}=O,jogos=i=>P[i],POCO=Object.keys(P).map(Number);
const guloso=t=>{t=t.slice();let a=0,b=0;while(t.length){a+=t[0]>=t[t.length-1]?t.shift():t.pop();b+=lado(t)?t.pop():t.shift()}return a-b};
G['par-ou-impar']={...O,jogos,POCO,
 gera(r){const F=[],us=new Set();let n=0;while(F.length<3){const l=r.tira(POCO.filter(i=>!us.has(i)),8),t=l.map(jogos);n++;if(new Set(t).size<8||best(t)<10)continue;if(F.length<2&&guloso(t)>0&&n<400)continue;F.push(l);l.forEach(i=>us.add(i))}return{F}},
 joga(d,s,k){const i=k?s.f.pop():s.f.shift();(s.vez?s.b:s.a).push(i);const q=s.vez;s.vez=1-s.vez;if(!s.f.length){const x=l=>l.reduce((a,j)=>a+jogos(j),0),a=x(s.a),b=x(s.b);s.res.push([a,b,s.a,s.b]);const va=s.res.filter(z=>z[0]>z[1]).length,vb=s.res.filter(z=>z[1]>z[0]).length;if(va===2||vb===2||s.res.length===3)s.fim=va>vb?'ganhou':'perdeu';else s.pausa=1}return{i,q}},
 ze:s=>lado(s.f.map(jogos))};
}

/* Deixa que Eu Deixo: cada carta é um jogador em um clube, e vale quem fez mais gols, até dez a mais */
{
const O=A['deixa-que-eu-deixo'],MAX=10,gols=i=>GOL(i)[0],POCO=Object.keys(D.GOLS).map(Number);
const ganha=(v,l)=>l.some(z=>z>v&&z<=v+MAX&&!ganha(z,l));
G['deixa-que-eu-deixo']={...O,MAX,gols,ganha,POCO,
 gera(r){for(;;){const a=r.um(POCO),l=[a],f=r.mistura(POCO);let u=gols(a);if(u>30)continue;while(l.length<9){const c=f.find(i=>gols(i)>u&&gols(i)<=u+(r()<.6?7:MAX)&&!l.includes(i));if(!c)break;l.push(c);u=gols(c);f.splice(f.indexOf(c),1)}if(l.length<9)continue;
  const y=l.map(gols),ab=y.filter(z=>z>y[0]&&z<=y[0]+MAX),bo=ab.filter(z=>!ganha(z,y));if(ab.length>=2&&bo.length&&bo.length<ab.length)return{a:l[0],l:r.mistura(l.slice(1)),z:r.i(1e9)}}},
 pode(d,s){const u=gols(s.c[s.c.length-1]);return d.l.filter(i=>!s.c.includes(i)&&gols(i)>u&&gols(i)<=u+MAX)},
 ze(d,s){const l=this.pode(d,s),y=[d.a,...d.l].map(gols),b=l.filter(i=>!ganha(gols(i),y)),r=sorte(d.z+s.c.length*77);return b.length&&r()<.6?r.um(b):r.um(l)}};
}
/* Olha o Passarinho: atrás fica quem tem mais jogos na carreira. Entre dois quaisquer da foto, a diferença é de pelo menos 10%. No site brasileiro são 15%; aqui a conta é a mesma em duas fontes, e com 15% os mesmos de sempre abririam toda foto. */
{
const O=A.passarinho,E=O.E,jogos=i=>D.N[i],nasc=i=>J[i][1],POCO=vivos(Object.keys(D.N)).map(Number);
const ok=(t,[a,b,q])=>q?jogos(t[a])>=jogos(t[b]):nasc(t[a])<=nasc(t[b]);
G.passarinho={...O,ok,jogos,POCO,ruins:t=>E.map((e,i)=>ok(t,e)?-1:i).filter(i=>i>=0),
 gera(r){const d=i=>Date.parse(nasc(i))/864e5;for(;;){const l=[];for(const i of r.mistura(POCO)){if(l.length===9)break;if(l.every(x=>Math.abs(d(x)-d(i))>=45&&Math.max(jogos(x),jogos(i))>=1.1*Math.min(jogos(x),jogos(i))))l.push(i)}if(l.length===9&&this.ruins(l).length>=5)return{t:l}}},
 solucao:l=>{const o=l.slice().sort((a,b)=>jogos(b)-jogos(a));return[0,3,6].flatMap(k=>o.slice(k,k+3).sort((a,b)=>nasc(a)<nasc(b)?-1:1))}};
}
return {G,idade,jogos:i=>P[i],gols:GOL,clubes:C,nome:c=>D.clubes[c]}
};
