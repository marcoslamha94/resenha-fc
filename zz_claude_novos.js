// Os seis jogos novos: Campo Minado, Gangorra, Dominó de Boteco, Duvido!, Passa o Bastão e Truco do Boleiro (índices 8 a 13).
// Regras, sorteios e dados vieram dos protótipos (zz_claude_prototipos). Aqui eles usam as funções e o visual do site.
// Cada tela devolve duas partes: a tábua (o que a pessoa faz) e a cena (o tabuleiro).
const Novos=(()=>{
const PRIMEIRO=8;
// Sorteios dos seis jogos. Funções puras: o mesmo número de dia gera sempre o mesmo desafio.
// Usado pela página e pelo teste de 365 dias.
const Motores=(()=>{
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
// Nome para comparar no sorteio. D.antes guarda o nome que estava nos dados quando os dias foram montados: trocar o nome exibido não muda o dia de ninguém.
const chave=(D,e)=>norm(D.antes?.[e[0]]||e[1]);
function semente(...v){let h=2166136261;for(const x of v){const s=String(x)+'|';for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}}return h>>>0}
function sorte(...v){let a=semente(...v);return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mistura(a,r){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
// Cada volta passa por todos os itens. As metades são fixas, então nada volta antes de meia volta.
function daVez(total,n,sal){
 const volta=Math.floor(n/total),meio=Math.ceil(total/2),todos=mistura([...Array(total).keys()],sorte('ordem',sal));
 return [todos.slice(0,meio),todos.slice(meio)].flatMap((b,i)=>mistura(b,sorte('volta',sal,volta,i)))[n%total]
}
const memo=new WeakMap();
function preparar(D,k,f){let m=memo.get(D);if(!m)memo.set(D,m={});return m[k]??=f()}

// ---------- Campo Minado
// elenco: [id, nome, ano se houver homônimo, carreira sem lacuna, [[clube, início, fim, jogos]], clubes duvidosos, clubes sem confirmação, fonte]
const LADO=5,BOMBAS=6;
const vizinhos=Array.from({length:LADO*LADO},(_,i)=>{const a=Math.floor(i/LADO),b=i%LADO,v=[];for(let x=a-1;x<=a+1;x++)for(let y=b-1;y<=b+1;y++)if(x>=0&&y>=0&&x<LADO&&y<LADO&&(x!==a||y!==b))v.push(x*LADO+y);return v});
const emVolta=(minas,i)=>vizinhos[i].filter(v=>minas.has(v)).length;
function abrir(minas,abertas,i){const fila=[i];while(fila.length){const x=fila.pop();if(abertas.has(x)||minas.has(x))continue;abertas.add(x);if(!emVolta(minas,x))fila.push(...vizinhos[x])}return abertas}
// Resolve só com os números, sem conhecer ninguém. Devolve quantas rodadas de dedução foram precisas, ou 0 se exigir chute.
function dedutivel(minas,inicio){
 const abertas=abrir(minas,new Set(),inicio),bombas=new Set(),N=LADO*LADO;let passos=0;
 for(;;){
  const regras=[];
  for(const i of abertas){const f=vizinhos[i].filter(v=>!abertas.has(v)&&!bombas.has(v));if(f.length)regras.push([new Set(f),emVolta(minas,i)-vizinhos[i].filter(v=>bombas.has(v)).length])}
  const resto=[];for(let i=0;i<N;i++)if(!abertas.has(i)&&!bombas.has(i))resto.push(i);
  if(resto.length)regras.push([new Set(resto),minas.size-bombas.size]);
  const extra=[];
  for(const [a,x] of regras)for(const [b,y] of regras)if(a.size<b.size&&[...a].every(v=>b.has(v)))extra.push([new Set([...b].filter(v=>!a.has(v))),y-x]);
  const seg=new Set();let nova=false;
  for(const [f,k] of [...regras,...extra]){
   if(k===0)f.forEach(v=>seg.add(v));
   else if(k===f.size)f.forEach(v=>{if(!bombas.has(v)){bombas.add(v);nova=true}})
  }
  for(const v of seg)if(!abertas.has(v)){abrir(minas,abertas,v);nova=true}
  if(abertas.size===N-minas.size)return passos+1;
  if(!nova)return 0;
  passos++
 }
}
function poolCampo(D){return preparar(D,'campo',()=>{
 const p=[];
 D.clubes.forEach((_,c)=>{
  const seg=D.elenco.map((e,i)=>[e,i,e[4].find(x=>x[0]===c)]).filter(([e,,x])=>x&&x[3]>=10&&!e[6].includes(c)).map(([e,i,x])=>[e,Math.min(x[3],320)+(640-i)*.35]).sort((a,b)=>b[1]-a[1]).slice(0,54).map(x=>x[0]);
  const bom=D.elenco.slice(0,330).filter(e=>e[3]&&!e[4].some(x=>x[0]===c)&&!e[5].includes(c)).slice(0,130);
  if(seg.length>=34)p.push({c,seg,bom})
 });
 return p
})}
function campo(D,n){
 const pool=poolCampo(D),{c,seg,bom}=pool[daVez(pool.length,n,'campo')],r=sorte('campo',n);
 let minas,inicio,passos;
 for(let t=0;t<20000;t++){
  inicio=Math.floor(r()*25);
  minas=new Set(mistura([...Array(25).keys()].filter(i=>i!==inicio&&!vizinhos[inicio].includes(i)),r).slice(0,BOMBAS));
  const ini=abrir(minas,new Set(),inicio).size;
  if(ini<=9&&(passos=dedutivel(minas,inicio))>=3)break;
  passos=0
 }
 const vistos=new Set(),pega=(l,q)=>{const s=[];for(const e of mistura(l,r)){const k=chave(D,e);if(vistos.has(k))continue;vistos.add(k);s.push(e);if(s.length===q)break}return s};
 const b=pega(bom,BOMBAS),s=pega(seg,25-BOMBAS);
 return {clube:c,minas:[...minas].sort((a,b)=>a-b),inicio,passos,casas:Array.from({length:25},(_,i)=>(minas.has(i)?b:s).pop())}
}

// ---------- Gangorra
// Oito jogadores, quatro de cada lado, cada gol pesa. Existe um único jeito de deixar os dois lados iguais.
const LADOS=(()=>{const r=[];for(let m=0;m<256;m++){let q=0;for(let b=m;b;b&=b-1)q++;if(q===4&&m&1)r.push(m)}return r})(); // as 35 divisões; o jogador 0 fica sempre do lado 1
const DIAS_G=8;
const pende=(g,m)=>g.reduce((t,x,i)=>t+(m>>i&1?x:-x),0);
const trocasAte=(a,b)=>{let q=0;for(let x=a&~b;x;x&=x-1)q++;return Math.min(q,4-q)};
function gangorra(D,n){
 // rodízio por faixa de gols: o mesmo jogador só volta depois de 8 dias
 const grupos=preparar(D,'gang',()=>{const l=D.firmes.slice().sort((a,b)=>a[5]-b[5]||a[0]-b[0]);return Array.from({length:DIAS_G},(_,k)=>l.filter((_,i)=>i%DIAS_G===k))});
 const l=grupos[n%DIAS_G],r=sorte('gang',n);
 for(let t=0;t<50000;t++){
  const oito=mistura(l,r).slice(0,8),g=oito.map(f=>f[5]),soma=g.reduce((a,b)=>a+b,0);
  if(soma%2||soma<200||soma>520||new Set(oito.map(f=>f[0])).size<8||new Set(oito.map(f=>chave(D,f))).size<8||new Set(g).size<8||g.filter(x=>x>=40).length<2)continue;
  const zero=LADOS.filter(m=>!pende(g,m));if(zero.length!==1)continue;
  // começa a duas trocas da resposta e bem torta
  const ini=mistura(LADOS.filter(m=>trocasAte(m,zero[0])===2&&Math.abs(pende(g,m))>=30),r)[0];if(!ini)continue;
  return {time:oito,certo:zero[0],inicio:r()<.5?ini:255&~ini}
 }
 throw Error('sem gangorra')
}

// ---------- Dominó de Boteco
// Sete clubes em fila formam seis pedras. A mão tem nove: seis fecham a mesa de um jeito só e três sobram.
const PECAS=6,SOBRAS=3;
const mascara=e=>e[4].reduce((m,x)=>x[0]<12?m|1<<x[0]:m,0);
const serveNaPedra=(m,fila,i)=>!!(m>>fila[i]&1&&m>>fila[i+1]&1);
const pedrasDe=(m,fila)=>{let p=0;for(let i=0;i<PECAS;i++)if(serveNaPedra(m,fila,i))p|=1<<i;return p};
// quem passou por muitos grandes caberia em quase toda mesa: sai com peso menor
const peso=x=>{let q=0;for(let b=x[2];b;b&=b-1)q++;return (2/(q*(q-1)))**PESO};
function sorteado(l,r){let t=r()*l.reduce((a,x)=>a+peso(x),0);for(const x of l)if((t-=peso(x))<=0)return x;return l.at(-1)}
const emOrdem=(l,r)=>l.map(x=>[r()**(1/peso(x)),x]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
// de quantos jeitos dá para fechar a mesa (cada pedra com um jogador diferente)
function jeitos(serve,i=0,usados=0){if(i===PECAS)return 1;let q=0;serve.forEach((p,j)=>{if(p>>i&1&&!(usados>>j&1))q+=jeitos(serve,i+1,usados|1<<j)});return q}
function domino(D,n){
 const pool=preparar(D,'dom',()=>D.elenco.filter(e=>{const b=mascara(e);return e[3]&&(b&b-1)&&!e[5].some(c=>c<12)&&!e[6].some(c=>c<12)}).map(e=>[e,mascara(e),e[4].reduce((m,x)=>x[0]<12&&x[3]>=15?m|1<<x[0]:m,0)]));
 // rodízio: quem passou por dois grandes volta em 4 dias ou mais; quem passou por três ou mais, que é quem engana, em 8 ou mais
 const vaga=preparar(D,'vaga',()=>{const v=[],k=[0,0];pool.map((x,i)=>i).sort((a,b)=>pool[a][2]-pool[b][2]||a-b).forEach(i=>{let b=pool[i][2];b&=b-1;const muitos=+!!(b&b-1),ciclo=muitos?ROD_MUITOS:RODIZIO;v[i]=[ciclo,k[muitos]++%ciclo]});return v});
 const r=sorte('dom',n),hoje=pool.filter((_,i)=>n%vaga[i][0]===vaga[i][1]);
 for(let t=0;t<60000;t++){
  const l=t<40000?hoje:pool,fila=mistura([...Array(12).keys()],r).slice(0,PECAS+1),mao=[],nomes=new Set();
  const op=[0,1,2,3,4,5].map(i=>l.filter(x=>serveNaPedra(x[2],fila,i)));if(op.some(o=>!o.length))continue;
  for(const o of op){const v=o.filter(x=>!nomes.has(chave(D,x[0])));if(!v.length)break;const x=sorteado(v,r);mao.push(x);nomes.add(chave(D,x[0]))}
  if(mao.length<PECAS)continue;
  const s=mao.map(x=>pedrasDe(x[1],fila));
  if(s.filter(p=>p&p-1).length<(t<20000?DUPLOS:DUPLOS-1)||jeitos(s)!==1)continue;
  // sobra: jogou em dois ou mais clubes da mesa, mas nunca nos dois da mesma pedra
  const sobra=emOrdem(l.filter(x=>!pedrasDe(x[1],fila)&&!nomes.has(chave(D,x[0]))&&fila.filter(c=>x[2]>>c&1).length>=2),r),tres=[];
  for(const x of sobra){if(nomes.has(chave(D,x[0])))continue;nomes.add(chave(D,x[0]));tres.push(x);if(tres.length===SOBRAS)break}
  if(tres.length<SOBRAS)continue;
  const nove=[...mao,...tres],ordem=mistura(nove.map((_,i)=>i),r);
  return {fila,mao:ordem.map(i=>nove[i][0]),lugar:ordem.map(i=>i<PECAS?i:-1)}
 }
 throw Error('sem mesa de dominó')
}
const RODIZIO=4,ROD_MUITOS=8,DUPLOS=3,PESO=2;

// ---------- Duvido!
// nomes: [id, nome, completo, ano, clubes, clubes duvidosos, países, gringo 0/1/2, sem lacuna, fama, outros nomes, faixas, fonte]
const RIO=[0,1,2,3],SP=[4,5,6,7];
const quantos=(m,g)=>g.filter(c=>m>>c&1).length;
function serve(p,t){
 const [k,a,b]=t;
 if(k==='2c')return !!(p[4]>>a&1&&p[4]>>b&1);
 if(k==='cp')return !!(p[4]>>a&1&&p[6]>>b&1);
 if(k==='cg')return !!(p[4]>>a&1)&&p[7]===1;
 return quantos(p[4],k==='rj'?RIO:SP)>=3
}
// "Não" só quando o banco tem certeza: carreira sem lacuna e nenhum vínculo duvidoso. Senão, não conta nem pune.
function certezaQueNao(p,t){
 if(serve(p,t)||!p[8])return false;
 const [k,a,b]=t,d=p[5];
 if(k==='2c')return !((d>>a&1)||(d>>b&1));
 if(k==='cp')return !(d>>a&1);
 if(k==='cg')return p[7]===0||p[7]===1&&!(d>>a&1);
 return !quantos(d,k==='rj'?RIO:SP)
}
function textoTema(D,t){
 const [k,a,b]=t,c=D.clubes,o=n=>n;
 if(k==='2c')return 'Jogou no '+o(c[a])+' e no '+o(c[b]);
 if(k==='cp')return 'Jogou no '+c[a]+' e '+({'Estados Unidos':'nos Estados Unidos',Portugal:'em Portugal'}[D.paises[b]]||(['Japão','México','Uruguai'].includes(D.paises[b])?'no ':'na ')+D.paises[b]);
 if(k==='cg')return 'Estrangeiro que jogou no '+c[a];
 return 'Jogou em pelo menos 3 dos 4 grandes '+(k==='rj'?'do Rio':'de São Paulo')
}
function duvido(D,n){
 const tipos=preparar(D,'duv',()=>[D.temas.filter(t=>t[0]==='2c'),D.temas.filter(t=>t[0]==='cp'&&t[4]>=15),D.temas.filter(t=>!['2c','cp'].includes(t[0]))]);
 // Dia par usa dois temas de país; dia ímpar troca um deles por estrangeiros ou regionais. Uma fila só, para demorar a repetir.
 const r=sorte('duv',n),par=n%2===0,fila=n+Math.ceil(n/2),cp=i=>tipos[1][daVez(tipos[1].length,fila+i,'cp')];
 const ordem=[tipos[0][daVez(tipos[0].length,n,'2c')],cp(0),par?cp(1):tipos[2][daVez(tipos[2].length,Math.floor(n/2),'cg')]];
 return {rodadas:ordem.sort((a,b)=>b[4]-a[4]).map((t,i)=>{
  const sabe=Math.max(3,Math.min(10,Math.round(2.2+t[4]/8+r()*3.2)));
  return {tema:t,sabe,abre:Math.max(2,Math.min(sabe-1,2+Math.floor(r()*2))),blefe:r()<.4?1+Math.floor(r()*2):0}
 })}
}
function respostas(D,t){return D.nomes.filter(p=>serve(p,t))}

// ---------- Passa o Bastão
function faixasDoClube(D,c){return preparar(D,'fx'+c,()=>{
 const f=[];for(const p of D.nomes)if(p[11])for(const x of p[11])if(x[0]===c)for(let i=1;i<x.length;i+=2)f.push([x[i],x[i+1],p]);
 return f
})}
// Menor número de nomes para cobrir o período e, entre os menores, o caminho de gente mais conhecida.
function minimo(D,c,a,b,fama=0){
 const fx=faixasDoClube(D,c).filter(f=>f[2][9]>=fama&&f[1]>=a&&f[0]<=b),m=new Map();
 const f=y=>{
  if(y>b)return [0,0,[]];if(m.has(y))return m.get(y);
  let melhor=null;m.set(y,null);
  for(const x of fx)if(x[0]<=y&&x[1]>=y){const s=f(x[1]+1);if(!s)continue;const v=[s[0]+1,s[1]+Math.min(x[2][9],700),[x,...s[2]]];if(!melhor||v[0]<melhor[0]||v[0]===melhor[0]&&v[1]>melhor[1])melhor=v}
  m.set(y,melhor);return melhor
 };
 return f(a)
}
function bastao(D,n){
 const op=preparar(D,'bas',()=>D.clubes.map((_,c)=>{
  const l=[];
  for(let a=2000;a<=2010;a++)for(let b=a+13;b<=Math.min(2025,a+23);b++){
   const m=minimo(D,c,a,b);if(!m||m[0]<3||m[0]>5)continue;
   const k=minimo(D,c,a,b,150);if(!k||k[0]>m[0]+1)continue;
   l.push([a,b,m[0]])
  }
  return l
 }).map((l,c)=>[c,l]).filter(([,l])=>l.length>=22).map(([c,l])=>{
  // alterna desafios de 3, 4 e 5 nomes dentro de cada clube
  const g=[4,3,5].map(k=>mistura(l.filter(x=>x[2]===k),sorte('bas',c,k))),o=[];
  for(let i=0;o.length<l.length;i++)for(const x of g)if(i<x.length)o.push(x[i]);
  return [c,o]
 }));
 const [c,l]=op[daVez(op.length,n,'bas')],volta=Math.floor(n/op.length);
 const [a,b,par]=l[(volta+c*3)%l.length];
 return {clube:c,de:a,ate:b,par}
}

// ---------- Truco do Boleiro
const valorCarta=(f,vira)=>(f[9].includes(vira)?1000:0)+f[5];
function maoTruco(D,n,mao){
 const pool=preparar(D,'tru',()=>D.firmes.filter(f=>f[12]>=300&&f[5]>=6&&f[3]<20));
 const r=sorte('truco',n,mao),vira=daVez(12,n*7+mao,'vira');
 const livres=pool.filter(f=>f[3]!==vira&&(f[9].includes(vira)||f[8]&&!f[10].includes(vira)));
 for(let t=0;t<5000;t++){
  const seis=[],ids=new Set(),nomes=new Set(),gols=new Set();
  for(const f of mistura(livres,r)){if(ids.has(f[0])||nomes.has(chave(D,f))||gols.has(f[5]))continue;ids.add(f[0]);nomes.add(chave(D,f));gols.add(f[5]);seis.push(f);if(seis.length===6)break}
  const m=seis.filter(f=>f[9].includes(vira)).length;
  if(m<1||m>3)continue;
  return {vira,minha:seis.slice(0,3),dele:seis.slice(3)}
 }
 throw Error('sem mão de truco')
}
return {norm,semente,sorte,mistura,daVez,LADO,BOMBAS,vizinhos,emVolta,abrir,dedutivel,campo,poolCampo,LADOS,pende,trocasAte,gangorra,PECAS,SOBRAS,mascara,serveNaPedra,pedrasDe,jeitos,domino,serve,certezaQueNao,textoTema,duvido,respostas,faixasDoClube,minimo,bastao,valorCarta,maoTruco}
})();

// ---------- Duvido!, o quadro: sorteio e cabeça do Seu Zé, em funções puras. É o motores_duvido.js de zz_claude_melhorias\duvido, só com o que a versão C usa.
// M são os Motores (sorte, mistura, serve, textoTema...). D junta duvido.js com duvido-cartas.js:
// D.cartasTemas: [tipo, a, b, [quem serve], [quem quase serve]]; D.cartas: [id, nome, ano se houver homônimo, fama, transfermarkt, [[clube, início, fim, jogos]], [[país, clube, início, fim, jogos]], nacionalidade]
const MotoresDuvido=(M=>{
const {sorte,mistura}=M,EPOCA=20800; // 13/12/2026: o calendário do diário conta a partir daqui
const memo=new WeakMap();
const preparar=(D,k,f)=>{let m=memo.get(D);if(!m)memo.set(D,m={});return m[k]??=f()};
const cartas=D=>preparar(D,'cartas',()=>new Map(D.cartas.map(c=>[c[0],c])));
const carta=(D,id)=>cartas(D).get(id);
const logis=x=>1/(1+Math.exp(-x));

// ---------- quem é conhecido
// Jogos do jogador no que o tema pede: o ponto menos conhecido da resposta (para quem serve) ou o que ele de fato fez (para quem quase serve).
function jogosNoTema(c,t){
 const cl=x=>c[5].find(y=>y[0]===x)?.[3]||0,pa=x=>c[6].find(y=>y[0]===x)?.[4]||0,[k,a,b]=t;
 if(k==='cg')return cl(a)||Math.max(0,...c[5].map(y=>y[3]));
 if(k==='rj'||k==='sp'){const g=(k==='rj'?[0,1,2,3]:[4,5,6,7]).map(cl).filter(Boolean).sort((x,y)=>y-x);return g[2]||g[1]||0}
 const v=[cl(a),k==='2c'?cl(b):pa(b)].filter(Boolean);return Math.min(...v)
}
// Familiaridade: famoso e com muitos jogos ali é mais fácil de lembrar. É a mesma conta para o Seu Zé e para os robôs do teste.
const familiar=(c,t)=>.9*Math.log(c[3]/400)+.5*Math.log(Math.max(5,jogosNoTema(c,t))/60);

// ---------- calendário: sai sempre o tema e o jogador que estão há mais tempo sem aparecer
const PEDIDO={
 c:{temas:5,min:t=>t[3].length>=8&&t[4].length>=8,cartas:()=>[12,6]}
};
const temasDe=(D,v)=>preparar(D,'temas'+v,()=>D.cartasTemas.filter(PEDIDO[v].min));
// Escolhe um desafio. visto(chave) diz quando a pessoa ou o tema apareceu pela última vez.
function montar(D,v,r,visto){
 const P=PEDIDO[v],todos=temasDe(D,v),usados=new Set(),gente=new Set(),out=[];
 for(let i=0;i<P.temas;i++){
  // dois temas em cada três são de dois clubes: são os que mais gente reconhece
  const quer=r()<.62?'2c':'outro',op=mistura(todos.filter(t=>!usados.has(t)&&(t[0]==='2c')===(quer==='2c')&&!out.some(o=>o.tema[1]===t[1]&&o.tema[0]===t[0])),r).sort((x,y)=>visto(x)-visto(y));
  let feito=null;
  for(const [folga,cedo] of [[7,1],[4,1],[0,0]]){if(feito)break;for(const t of op.slice(0,40)){
   const [n,ok]=P.cartas(i),pega=(l,q)=>{
    // gente mais conhecida primeiro, mas com rodízio: cada um perde a vez conforme apareceu há pouco tempo
    const cand=l.filter(j=>!gente.has(j)),nota=new Map(cand.map(j=>[j,familiar(carta(D,j),t)*.55+Math.min(60,-visto(j))/16-Math.max(0,9+visto(j))+r()*1.1]));
    return cand.sort((x,y)=>nota.get(y)-nota.get(x)).slice(0,q)
   };
   const s=pega(t[3],ok),q=pega(t[4],n-ok);
   if(s.length<ok||q.length<n-ok)continue;
   if(cedo&&[...s,...q].some(j=>-visto(j)<folga))continue; // ninguém volta em menos de uma semana
   feito={tema:t,sim:s,nao:q};break
  }}
  if(!feito)throw Error('sem tema');
  usados.add(feito.tema);[...(feito.sim||[]),...(feito.nao||[])].forEach(j=>gente.add(j));out.push(feito)
 }
 return out
}
function calendario(D,v,n){
 const c=preparar(D,'cal'+v,()=>({dias:[],visto:new Map()}));
 while(c.dias.length<=n-EPOCA){
  const dia=EPOCA+c.dias.length,l=montar(D,v,sorte('duvido',v,dia),x=>(c.visto.has(x)?c.visto.get(x):-60)-(dia-EPOCA));
  for(const o of l){c.visto.set(o.tema,dia-EPOCA);for(const j of [...(o.sim||[]),...(o.nao||[])])c.visto.set(j,dia-EPOCA)}
  c.dias.push(l)
 }
 return c.dias[n-EPOCA]
}
// n é o dia (diário) ou um número grande sorteado (treino).
const doDia=(D,v,n)=>n>=EPOCA&&n<EPOCA+12000?calendario(D,v,n):montar(D,v,sorte('treino',v,n),()=>-60);

// ---------- o que o Seu Zé sabe: sai do sorteio do dia
const zeSabe=(D,r,t,j,nivel)=>r()<logis(nivel+familiar(carta(D,j),t));

const ENG={};
// ---------- C. Quadro
// Doze nomes à vista, seis servem. A promessa sobe, alguém duvida, e o duvidado aponta os nomes no quadro. Pode errar uma vez. A rodada vale a promessa.
const REGRA_C={mu:4.42,q:2.89,f:.06,ru:1.36,in:.08,mole:1.2,niveis:[-3.71,-.7,1.94]};ENG.REGRA_C=REGRA_C;ENG.SERVEM=6;
ENG.diaC=(D,n)=>{
 const r=sorte('zeC',n);
 return {comeca:r()<.5?0:1,rodadas:doDia(D,'c',n).map(o=>{
  const nv=REGRA_C.niveis[Math.floor(r()*3)],cartas=mistura([...o.sim.map(j=>({id:j,ok:1})),...o.nao.map(j=>({id:j,ok:0}))],r);
  cartas.forEach(c=>{c.ze=zeSabe(D,r,o.tema,c.id,nv)?1:0});
  return {tema:o.tema,cartas,forte:REGRA_C.niveis.indexOf(nv),abre:2+(r()<.4?1:0)}
 })}
};
// Chance de apontar l nomes certos com até um erro, sabendo v que servem e com u desconhecidos.
const chance=(v,u,l)=>{if(l>6)return 0;const g=(r,u,k,e)=>k<=0?1:u<=0||r<=0?0:r/u*g(r-1,u-1,k-1,e)+(e?(u-r)/u*g(r,u-1,k,0):0);return g(6-v,u,l-v,1)};
ENG.chance=chance;
ENG.sabeC=r=>[r.cartas.filter(c=>c.ze&&c.ok).length,r.cartas.filter(c=>!c.ze).length];
// insiste: quantas vezes você já subiu nesta rodada. Quem sobe sem parar e nunca duvida fica suspeito.
// mole: quantas vezes seguidas você deixou a promessa dele passar. Com quem nunca duvida ele abusa.
ENG.zeC=(r,lance,fe,rnd,insiste=1,mole=0)=>{
 const [v,u]=ENG.sabeC(r),q=x=>logis((x-REGRA_C.q-REGRA_C.mole*Math.min(6,Math.max(0,mole-2)))/.7),vale=x=>q(x)*x*(2*chance(v,u,x)-1)+(1-q(x))*REGRA_C.f;
 const duvidar=lance*(1-2*logis((fe-REGRA_C.in*(insiste-1)-lance)/.75));let b=-9,x=0;
 for(const y of [lance+1,lance+2])if(y<=6){const e=vale(y)-(y-lance-1)*.3+(rnd()-.5)*REGRA_C.ru;if(e>b){b=e;x=y}}
 return !x||duvidar+(rnd()-.5)*REGRA_C.ru>b?{duvida:1}:{lance:x}
};
ENG.blefeC=(r,l)=>chance(...ENG.sabeC(r),l)<.6;
// O sinal: quando blefa, ele coça o bigode em 7 de cada 10 vezes. Falando a verdade, em 2 de cada 10.
ENG.SINAL=[.2,.7];ENG.sinalC=(r,l,rnd)=>rnd()<ENG.SINAL[ENG.blefeC(r,l)?1:0];
ENG.apontaC=(r,rnd)=>{const x=r.cartas.map((c,i)=>[c.ze?(c.ok?rnd():9):1+rnd(),i]).sort((a,b)=>a[0]-b[0]);return x.filter(y=>y[0]<9).map(y=>y[1])};
ENG.FE_C=REGRA_C.mu;ENG.feC=(fe,cumpriu,l)=>fe+(cumpriu?(l>=fe?.7:.15):-.5);

return {EPOCA,cartas,carta,familiar,jogosNoTema,temasDe,doDia,logis,zeSabe,PEDIDO,...ENG}
})(Motores);

// ---------- Campo Minado: regras e sorteio, sem tela. É o nucleo.js de zz_claude_melhorias\campo-minado, só com o que a versão A usa.
const Nucleo=(()=>{
const COLS=5;
// b = bombas, v = vidas, mudos = casas seguras que abrem sem número, campo = quantas linhas
const VERSOES={
 A:{linhas:5,b:12,v:2,mudos:6}
};
const vizDe={};
const vizinhos=L=>vizDe[L]??=Array.from({length:L*COLS},(_,i)=>{const a=Math.floor(i/COLS),b=i%COLS,v=[];for(let x=a-1;x<=a+1;x++)for(let y=b-1;y<=b+1;y++)if(x>=0&&y>=0&&x<L&&y<COLS&&(x!==a||y!==b))v.push(x*COLS+y);return v});
const emVolta=(L,minas,i)=>vizinhos(L)[i].filter(v=>minas.has(v)).length;
// ---------- sorteio com semente: o mesmo número dá sempre o mesmo resultado
function semente(...v){let h=2166136261;for(const x of v){const s=String(x)+'|';for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}}return h>>>0}
function sorte(...v){let a=semente(...v);return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mistura(a,r){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
// ---------- quem jogou e quem não jogou
// gente: [id, nome, ano, 1 se tem homônimo + 2 se não tem foto, fama, [[clube, início, fim, jogos, jogos confirmados, períodos se voltou]], clubes em que não jogou (bits), países em que não jogou (bits), fonte]
const EST=['RJ','RJ','RJ','RJ','SP','SP','SP','SP','RS','RS','MG','MG','BA','BA','PE','PR','PR','CE','CE','GO','PE','PE'];
const MINIMO=10,TETO=25,FOLGA=7;
const noClube=(e,c)=>e[5].reduce((t,p)=>t+(p[0]===c?p[4]:0),0);
const noPais=(D,e,p)=>e[5].reduce((t,x)=>t+(D.clubes[x[0]][1]===D.paises[p][0]?x[4]:0),0);
// Pergunta: ['c', clube], ['p', país] ou ['d', clube, outro clube]
const jogos=(D,e,q)=>q[0]==='c'?noClube(e,q[1]):q[0]==='p'?noPais(D,e,q[1]):Math.min(noClube(e,q[1]),noClube(e,q[2]));
const segura=(D,e,q)=>jogos(D,e,q)>=MINIMO;
const bomba=(D,e,q)=>q[0]==='c'?!!(e[6]>>q[1]&1):q[0]==='p'?!!(e[7]>>q[1]&1):noClube(e,q[1])>=MINIMO&&!!(e[6]>>q[2]&1)||noClube(e,q[2])>=MINIMO&&!!(e[6]>>q[1]&1);
// Pista falsa: jogou no rival do estado, no exterior ou em um dos dois clubes.
const quase=(D,e,q)=>q[0]==='d'||(q[0]==='p'?e[5].some(x=>x[4]>=MINIMO&&D.clubes[x[0]][1]&&D.clubes[x[0]][1]!=='Brasil'):e[5].some(x=>x[4]>=MINIMO&&x[0]<D.nc&&x[0]!==q[1]&&EST[x[0]]===EST[q[1]]));
const memo=new WeakMap();
function preparar(D){let m=memo.get(D);if(m)return m;m={pool:{}};
 const conhecidos=q=>D.gente.reduce((n,e)=>n+segura(D,e,q),0);
 m.c=[];for(let c=0;c<D.nc;c++)if(conhecidos(['c',c])>=50)m.c.push(['c',c]);
 m.p=D.paises.map((_,p)=>['p',p]).filter(q=>conhecidos(q)>=32);
 m.d=[];for(let a=0;a<12;a++)for(let b=a+1;b<20;b++)if(conhecidos(['d',a,b])>=27)m.d.push(['d',a,b]);
 memo.set(D,m);return m}
const poolDe=(D,q)=>preparar(D).pool[q]??={s:D.gente.map((e,i)=>i).filter(i=>segura(D,D.gente[i],q)),b:D.gente.map((e,i)=>i).filter(i=>bomba(D,D.gente[i],q))};
// Quarta é dia de país, sábado é dia de dois clubes. Nos outros, um clube. Nenhuma pergunta volta antes de passar por todas.
function pergunta(D,n,sal){const P=preparar(D),d=(n+4)%7,sem=Math.floor((n+4)/7),t=d===3?'p':d===6?'d':'c',k=t==='c'?sem*5+[0,1,2,9,3,4,9][d]:sem,l=P[t],volta=Math.floor(k/l.length);
 const todos=mistura(l,sorte('ordem',sal,t)),meio=Math.ceil(l.length/2);return [todos.slice(0,meio),todos.slice(meio)].flatMap((b,i)=>mistura(b,sorte('volta',sal,t,volta,i)))[k%l.length]}
const EPOCAS=[1978,1988,9999],epoca=e=>EPOCAS.findIndex(a=>e[2]<a);
const COTA={A:[[.25,.42],[.25,.42]]};
// Escolhe a gente do dia. uso(i) devolve [vezes no último ano, dias desde a última].
function escalar(D,ver,q,rnd,uso,folga=FOLGA){
 const V=VERSOES[ver],T=V.linhas*COLS,nb=V.b,ns=T-nb,P=poolDe(D,q),nomes=new Set(),chave=e=>e[1].normalize('NFD').replace(/[^a-zA-Z]/g,'').toLowerCase();
 const sorteia=(lista,qtd,cota,peso)=>{
  const quer=[Math.round(qtd*cota[0]),Math.round(qtd*cota[1])];quer.push(qtd-quer[0]-quer[1]);const r=[];
  const pega=(l,n)=>{const w=l.map(i=>{const [v,d]=uso(i);return v>=TETO?0:peso(D.gente[i])*Math.exp(-v*.22)*(d<folga?0:d<14?.35:1)});
   while(n>0){let t=0;for(let j=0;j<l.length;j++)if(w[j]&&nomes.has(chave(D.gente[l[j]])))w[j]=0;for(const x of w)t+=x;if(!t)break;let z=rnd()*t,j=0;while(j<w.length-1&&(z-=w[j])>0)j++;if(!w[j]){while(j>0&&!w[j])j--}w[j]=0;nomes.add(chave(D.gente[l[j]]));r.push(l[j]);n--}return n};
  let falta=0;for(let k=0;k<3;k++)falta+=pega(lista.filter(i=>epoca(D.gente[i])===k),quer[k]);
  if(falta)falta=pega(lista.filter(i=>!r.includes(i)),falta);return falta?null:r};
 const fama=e=>Math.min(1.6,.15+(e[4]/450)*(e[2]<1978?1.5:1));
 // Quem não tem foto quase nunca pode ser bomba (a carreira tem lacuna). Sem este freio, a silhueta entregaria casa segura.
 const semFoto=(e,p)=>e[3]&2?p:1;
 const cedo=(e)=>q[0]!=='p'&&e[5].some(x=>x[0]===q[1]&&x[1]&&x[1]<2000)?6:1;
 const s=sorteia(P.s,ns,COTA[ver][0],e=>fama(e)*(.25+Math.min(1,jogos(D,e,q)/60))*cedo(e)*semFoto(e,.3));if(!s)return null;
 const b=sorteia(P.b,nb,COTA[ver][1],e=>fama(e)*(quase(D,e,q)?5:1)*semFoto(e,1.3));return b&&{s,b}
}
// ---------- desenho do campo: [bombas em bits, início, casas sem número em bits]. Giros e espelhos dão campos novos.
const bits=(x,T)=>{const r=[];for(let i=0;i<T;i++)if(Math.floor(x/2**i)%2)r.push(i);return r};
function vira(L,i,g){let a=Math.floor(i/COLS),b=i%COLS;if(g&1)b=COLS-1-b;if(g&2)a=L-1-a;if(g&4)[a,b]=[b,a];return a*COLS+b}
const giros=()=>8;
const desenho=(ver,f,g)=>{const L=VERSOES[ver].linhas,T=L*COLS,m=x=>bits(x,T).map(i=>vira(L,i,g));return {minas:m(f[0]).sort((a,b)=>a-b),inicio:[vira(L,f[1],g)],mudos:m(f[2]).sort((a,b)=>a-b)}};
// Partida pronta: casas[i] é a posição da pessoa em D.gente.
function montar(D,ver,q,campo,giro,rnd,uso,folga){
 const d=desenho(ver,D.campos[ver][campo],giro),t=escalar(D,ver,q,rnd,uso,folga);if(!t)return null;
 const T=VERSOES[ver].linhas*COLS,mn=new Set(d.minas),s=mistura(t.s,rnd),b=mistura(t.b,rnd),casas=Array.from({length:T},(_,i)=>mn.has(i)?b.pop():s.pop());return {ver,q,casas,...d}
}
// Treino: sorteia na hora, evitando quem apareceu há pouco (recentes: posição -> há quantas partidas).
function treino(D,ver,n,recentes=new Map()){const r=sorte('treino',ver,n),P=preparar(D),uso=i=>[0,recentes.get(i)??99];
 for(let t=0;;t++){const x=r(),l=x<.64?P.c:x<.82?P.p:P.d,g=montar(D,ver,l[Math.floor(r()*l.length)],Math.floor(r()*D.campos[ver].length),Math.floor(r()*giros(ver)),r,t<20?uso:()=>[0,99]);if(g)return g}}
// Diário: vem do calendário já conferido. Depois do último dia, cai no sorteio, que é igual para todos.
const cod=i=>i.toString(36).padStart(2,'0');
const guardar=(g,campo,giro)=>g.q.join('.')+'|'+cod(campo)+giro+'|'+g.casas.map(cod).join('');
function diario(D,ver,n){const c=D.calendario?.[ver]?.[n-D.calendario.de];if(!c)return treino(D,ver,'dia'+n);
 const [q,f,p]=c.split('|'),[t,...x]=q.split('.');return {ver,q:[t,...x.map(Number)],casas:p.match(/../g).map(x=>parseInt(x,36)),...desenho(ver,D.campos[ver][parseInt(f.slice(0,-1),36)],+f.slice(-1))}}
return {COLS,VERSOES,vizinhos,emVolta,semente,sorte,mistura,EST,MINIMO,TETO,noClube,noPais,jogos,segura,bomba,quase,preparar,pergunta,montar,treino,diario,giros,guardar,desenho}
})();

// Jogo de sempre (0 a 7) que ganhou versão nova: o índice e o endereço ficam, e o site.js decide, pelo formato do desafio, qual das duas abre (nv).
const TROCADOS={},trocar=(i,j)=>{TROCADOS[i]=j},deId=id=>LISTA.find(j=>j.id===id)||Object.values(TROCADOS).find(j=>j.id===id);
// ---------- dados: cada jogo baixa só o dele, na primeira vez que é aberto
const PASTA='zz_claude_novos/',ARQUIVOS=id=>antigo?.arquivos||deId(id)?.arquivos||(id==='duvido'?[id,'duvido-cartas']:id==='passa-o-bastao'?[id,'nomes']:[id]),montados={};
const baixar=arq=>window.DADOS_NOVOS?.[arq]?Promise.resolve():new Promise((ok,erro)=>{const t=document.createElement('script');t.src=PASTA+arq+'.js';t.onload=()=>window.DADOS_NOVOS?.[arq]?ok():erro();t.onerror=()=>{t.remove();erro()};document.head.append(t)});
function dadosDe(id){
 const a=window.DADOS_NOVOS;if(!a||!ARQUIVOS(id).every(x=>a[x]))return null;
 if(antigo)return montados['antes '+id]??=Object.assign({},...ARQUIVOS(id).map(x=>a[x]));
 if(deId(id)?.arquivos)return a[ARQUIVOS(id)[0]];
 return montados[id]??=ARQUIVOS(id).length>1?Object.assign({},...ARQUIVOS(id).map(x=>a[x])):a[id]
}
let D=null,raizViva='';
// Partida do dia que terminou antes de o jogo mudar de versão: abre com o jogo, o sorteio e os dados de então. Só o resultado: ninguém começa uma partida antiga.
// A troca com data (ate: primeiro dia da regra nova) vai além: antes dela todos jogam na regra antiga, e quem estava no meio de uma partida termina nela, no dia ou no treino.
let antigo=null;
const antesDe=i=>ANTIGOS[IDS[i-PRIMEIRO]],deAntes=(i,st)=>{const a=antesDe(i);return a&&st?.done&&st.v===a.v?a:null};
// soNoDia: a regra antiga vale até a véspera só no desafio do dia; o treino já abre na nova.
const emVigor=i=>{const a=antesDe(i);return a?.ate&&dateKey()<a.ate&&!(a.soNoDia&&mode==='treino')?a:null},noMeio=(i,st)=>{const a=antesDe(i);return !!a?.ate&&!(a.soNoDia&&mode==='treino')&&!!st&&!st.done&&st.v===a.v&&a.noMeio(st)};
// A regra que a pessoa vê explicada: a da partida aberta ou, na entrada, a que vale hoje.
const daVez=i=>{const a=typeof k!=='undefined'&&k===i&&s?antigo:emVigor(i);return a?.ate?a.jogo:jogo(i)};
const atual=()=>antigo?.jogo||jogo(k);

// ---------- peças
const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,mv=()=>window.movimento;
const time=c=>{const x=D.clubes[c];return typeof x==='string'?x:x[0]},clube=(c,rotulo)=>clubeComEscudo(time(c),rotulo),escudo=c=>'<span class="so-escudo" role="img" aria-label="'+esc(time(c))+'">'+clubeComEscudo(time(c),'')+'</span>';
const rosto=(id,tam='')=>foto(id,'jogo','h',tam),plural=(...a)=>conta(...a);
const anos=(a,b)=>a===b||!b?a:a+' a '+(b>=2026?'hoje':b);
const TM='https://www.transfermarkt.com/-/leistungsdatendetails/spieler/',linkTM=(id,n='Transfermarkt')=>id?link(TM+id,n):esc(n);
const gasto=(n,de)=>'<div class="erros"><span class="placa" id="gasto">'+n+'</span> de '+de+'</div>';
const alvo=(c,t,extra='')=>'<div class="alvo">'+escudo(c)+'<div><b>'+t+'</b>'+extra+'</div></div>';
const botao=(a,t,classe='light',extra='',v='')=>'<button class="'+classe+'" data-a="'+a+'"'+(v===''?'':' data-v="'+v+'"')+' '+extra+'>'+t+'</button>';
let relogios=[];
// `leitura`: tempo de ler, que não encolhe com o movimento reduzido.
const espera=(f,ms,leitura)=>{const dono=s,t=setTimeout(()=>{if(s===dono&&k>=0&&nv)f()},calmo()&&!leitura?Math.min(ms,60):ms);relogios.push(t);return t};
const parar=()=>{relogios.forEach(t=>{clearTimeout(t);clearInterval(t)});relogios=[]};
const pintar=()=>{const t=atual().tela();$('.vez-do-palpite').innerHTML=t[0];$('#palco').innerHTML=t[1];window.porBandeiras?.(app)};
// Refaz só a tábua e a cena. O foco do teclado volta para o mesmo botão ou, se ele sumiu, para o primeiro que servir.
function redesenhar(foco){
 const el=document.activeElement,meu=app.contains(el)?el:null,m=foco||meu&&(meu.id?'#'+meu.id:meu.dataset.a?'[data-a="'+meu.dataset.a+'"]'+(meu.dataset.v?'[data-v="'+meu.dataset.v+'"]':''):'');
 parar();s.mexeu=1;$('.game').classList.add('jogando');pintar();
 if(m||meu){const b=m&&$(m),c=b&&!b.disabled?b:$('.vez-do-palpite button:enabled,#palco button:enabled');c?.focus({preventScroll:true})}
 atual().depois?.()
}
const salva=foco=>{save();redesenhar(foco)};
function terminar(venceu){parar();clearNotice();finish(venceu)}
// Ficha: a do site, com todas as passagens, quando a base escolhida tem o jogador; senão, a dos dados do jogo.
function ficha(e,c){
 const tem=c==null?null:e[4].some(x=>x[0]===c),aviso=tem===null?'':'<p class="veredito">'+(tem?'Jogou no ':'Sem nenhum registro no ')+esc(time(c))+'.</p>';
 if(isHB&&byId[e[0]]){profile(e[0]);return modal.querySelector('.ficha-topo')?.insertAdjacentHTML('afterend',aviso)}
 openBox(esc(e[1]),fotoFicha(e[0],e[1],'','h')+aviso+e[4].map(([c,a,b,j])=>'<div class="row"><b>'+clube(c)+'</b><span>'+anos(a,b)+', '+plural(j,'jogo','jogos')+'</span></div>').join('')+'<p>Só aparecem os 22 clubes destes jogos. Os jogos são o mínimo comprovado no banco.'+(e[7]?' Conferir no '+linkTM(e[7])+'.':'')+'</p>')
}
// Busca de nomes. Uma linha por jogador, com nome completo e ano. Só ficam juntos os homônimos que a base não sabe separar.
// ps: ele primeiro e, depois, quem tem o mesmo nome. Escolher o homônimo errado não pune quem lembrou do apelido certo.
let gruposDe=null,grupos=null,naLista=[];
function prepararBusca(){
 if(gruposDe===D.nomes)return grupos;
 const m=new Map(),N=Motores.norm;
 const xaras=new Map();
 for(const p of D.nomes){const c=N(p[1])||p[1],igual=c+'|'+N(p[2]||'')+'|'+(p[3]||'');(xaras.get(c)||xaras.set(c,[]).get(c)).push(p);let r=m.get(igual);if(!r)m.set(igual,r={k:c,nome:p[1],eles:[],chaves:new Set([c]),fama:0});r.eles.push(p);r.fama=Math.max(r.fama,p[9]);if(p[2])r.chaves.add(N(p[2]));if(p[10])p[10].forEach(a=>r.chaves.add(a))}
 gruposDe=D.nomes;return grupos=[...m.values()].map(r=>({...r,ps:[...r.eles,...xaras.get(r.k).filter(p=>!r.eles.includes(p))],chaves:[...r.chaves]}))
}
function procurar(t){
 const q=Motores.norm(t);if(q.length<2)return [];
 const nota=r=>r.k===q?0:r.chaves.includes(q)?1:r.k.startsWith(q)?2:r.chaves.some(x=>x.startsWith(q))?3:4;
 return prepararBusca().filter(r=>r.chaves.some(x=>x.includes(q))).map(r=>[nota(r),r]).sort((a,b)=>a[0]-b[0]||b[1].fama-a[1].fama).slice(0,20).map(x=>x[1])
}
// Jogo que traz a própria busca (acha) usa a dele, com esta mesma lista.
function buscar(t){
 if(atual().acha)return atual().acha(t);
 naLista=procurar(t);
 mostrarLista(naLista.map((r,i)=>'<button class="row" data-a="escolher" data-v="'+i+'">'+pessoa(r.eles.length>1?0:r.ps[0][0],'<b>'+esc(r.nome)+'</b><small>'+(r.eles.length>1?r.eles.length+' jogadores com esse nome'+(r.ps[0][3]?', de '+idadeDe(0,r.ps[0][3]):', sem ficha completa na base'):esc([r.ps[0][2],r.ps[0][3]&&idadeDe(r.ps[0][0],r.ps[0][3])].filter(Boolean).join(', ')))+'</small>','jogo','h')+'</button>').join('')||(Motores.norm(t).length>1?'<p>Nenhum nome assim na base. Tente outro, sem punição.</p>':''))
}
function escolher(i){const r=naLista[i];if(!r)return;naLista=[];$('#query').value='';mostrarLista('');atual().disse(r);if(nv&&!s.done&&(atual().correndo?.()||matchMedia('(pointer:fine)').matches))$('#query')?.focus({preventScroll:true})}
const avisar=(t,bom)=>{const a=$('#feedback');if(a){a.textContent=t;a.classList.toggle('bom',!!bom)}};
// ---------- movimento. As funções vêm do zz_claude_movimento.js; sem ele, nada se move.
const anima=(el,q,ms,op)=>mv()?.mexer(el,q,ms,op),virar=(el,delay=0)=>anima(el,[{transform:'perspective(600px) rotateX(-90deg)'},{transform:'perspective(600px) rotateX(24deg)',offset:.45},{transform:'perspective(600px) rotateX(-10deg)',offset:.75},{transform:'none'}],360,{delay,easing:'ease-out',entra:1});
const pendurar=(el,delay=0)=>mv()?.balancar(el,delay),tremer=el=>mv()?.tremer(el);
const cadaUm=(q,f)=>app.querySelectorAll(q).forEach(f);
// Arrastar com o mouse ou com o dedo. b: onde se pega; peca: o que anda; recebe(elemento) devolve o alvo que está embaixo; solta(alvo) só roda em cima de um alvo.
let arrastou=false;
function arrastavel(b,peca,recebe,solta){
 b.ondragstart=()=>false;
 b.onpointerdown=e=>{
  if(e.button||!e.isPrimary)return;const x0=e.clientX,y0=e.clientY;let anda=false,sobre=null;
  // Sem isto, um arrasto rápido sai de cima da peça antes de começar e se perde.
  try{b.setPointerCapture(e.pointerId)}catch{}
  b.onpointermove=v=>{
   const x=v.clientX-x0,y=v.clientY-y0;
   if(!anda){if(Math.hypot(x,y)<9)return;anda=true;peca.classList.add('leva')}
   peca.style.transform='translate('+x+'px,'+y+'px)';
   let c=null;for(const n of document.elementsFromPoint(v.clientX,v.clientY))if(c=recebe(n)||null)break;
   if(c!==sobre){sobre?.classList.remove('sobre');c?.classList.add('sobre');sobre=c}
  };
  b.onpointerup=b.onpointercancel=v=>{
   b.onpointermove=b.onpointerup=b.onpointercancel=null;if(!anda)return;
   // O clique que o navegador manda depois de soltar não conta.
   peca.classList.remove('leva');sobre?.classList.remove('sobre');arrastou=true;setTimeout(()=>arrastou=false,60);
   if(sobre&&v.type==='pointerup')return solta(sobre);
   peca.style.transform=''
  }
 };
 // O dedo arrasta para qualquer lado. Se a janela for tão baixa que a página role, para cima e para baixo ela rola.
 let x,y,meu;
 b.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY;meu=null},{passive:true});
 b.addEventListener('touchmove',e=>{const h=Math.abs(e.touches[0].clientX-x),v=Math.abs(e.touches[0].clientY-y);if(meu==null&&h+v>3)meu=h>v*.4||document.documentElement.scrollHeight<=innerHeight+2;if(meu&&e.cancelable)e.preventDefault()},{passive:false})
}

// ---------- 8. Campo Minado
const BOMBA='<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="m14 7 3-3m0 0 1-2m-1 2 3 0m-3 0 2 2" stroke="#ffc31f" stroke-width="2" stroke-linecap="round"/><circle cx="10.5" cy="14" r="7.5" fill="#1c1416"/><path d="M6 13a5 5 0 0 1 4-4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="m13 6 3 3-2 2-3-3z" fill="#1c1416"/></svg>',BANDEIRA='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M6 22V3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M7 3h13l-4 4.500 4 4.500H7z" fill="#c92a17"/></svg>';
const VIDA='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 21C5 16 2 12.500 2 8.500A5.300 5.300 0 0 1 12 6a5.300 5.300 0 0 1 10 2.500C22 12.500 19 16 12 21Z" fill="currentColor" stroke="#1c1416" stroke-width="1.600"/></svg>';
// Bandeiras desenhadas à mão, simplificadas, na ordem de D.paises
const BAND_CM=(()=>{const f=(...x)=>'<svg viewBox="0 0 30 20" aria-hidden="true">'+x.join('')+'</svg>',r=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>',v=(a,b,c)=>f(r(0,0,10,20,a),r(10,0,10,20,b),r(20,0,10,20,c)),h=(a,b,c)=>f(r(0,0,30,7,a),r(0,6.667,30,7,b),r(0,13.333,30,6.667,c)),c=(x,y,R,k)=>'<circle cx="'+x+'" cy="'+y+'" r="'+R+'" fill="'+k+'"/>',est=(x,y,R,k)=>'<path fill="'+k+'" d="M'+Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?R*.4:R;return (x+Math.cos(a)*q).toFixed(2)+' '+(y+Math.sin(a)*q).toFixed(2)}).join('L')+'Z"/>';
return [v('#009246','#fff','#ce2b37'),f(r(0,0,30,20,'#c60b1e'),r(0,5,30,10,'#ffc400'),r(7,7,4,6,'#ad1519')),f(r(0,0,30,20,'#d00'),r(0,0,12,20,'#060'),c(12,10,4.2,'#ffcc00'),r(10.300,8,3.400,4.500,'#d00')),v('#0055a4','#fff','#ef4135'),h('#111','#d00','#ffce00'),f(r(0,0,30,20,'#e30a17'),c(11,10,5,'#fff'),c(12.300,10,4,'#e30a17'),est(17.500,10,2.600,'#fff')),h('#fff','#0039a6','#d52b1e'),f(r(0,0,30,10,'#0057b7'),r(0,10,30,10,'#ffd700')),f(r(0,0,30,20,'#fff'),c(15,10,6,'#bc002d')),f(r(0,0,30,20,'#de2910'),est(6,6,3.600,'#ffde00'),est(12,2.500,1.200,'#ffde00'),est(14,5,1.200,'#ffde00'),est(14,8.500,1.200,'#ffde00'),est(12,11,1.200,'#ffde00')),f(r(0,0,30,20,'#006c35'),r(6,6,18,2,'#fff'),r(8,9,14,1.500,'#fff'),r(7,13,16,1.200,'#fff')),f(r(0,0,10,20,'#006847'),r(10,0,10,20,'#fff'),r(20,0,10,20,'#ce1126'),c(15,10,2.600,'#8a5a2c')),f(r(0,0,30,20,'#8a1538'),'<path fill="#fff" d="M0 0h9l4 1.250-4 1.250 4 1.250L9 5l4 1.250L9 7.500l4 1.250L9 10l4 1.250-4 1.250 4 1.250L9 15l4 1.250-4 1.250 4 1.250L9 20H0z"/>'),f(r(0,0,30,20,'#fff'),'<path d="M10.500 10a4.500 4.500 0 0 1 9 0z" fill="#cd2e3a"/><path d="M10.500 10a4.500 4.500 0 0 0 9 0z" fill="#0047a0"/>',r(4,3.500,4,1,'#111'),r(4,5.500,4,1,'#111'),r(22,3.500,4,1,'#111'),r(22,5.500,4,1,'#111'),r(4,13.500,4,1,'#111'),r(4,15.500,4,1,'#111'),r(22,13.500,4,1,'#111'),r(22,15.500,4,1,'#111')),f(r(0,0,30,7,'#00732f'),r(0,6.667,30,7,'#fff'),r(0,13.333,30,6.667,'#111'),r(0,0,8,20,'#f00'))]})();
// ---------- textos da pergunta
const NO=c=>'no '+D.clubes[c][0],NAO_PAIS=p=>D.paises[p][1];
const perg={
 titulo:q=>q[0]==='c'?'Quem jogou '+NO(q[1])+'?':q[0]==='p'?'Quem jogou '+NAO_PAIS(q[1])+'?':'Quem jogou '+NO(q[1])+' e '+NO(q[2])+'?',
 nota:q=>q[0]==='p'?'Em qualquer clube de lá':q[0]==='d'?'Tem de ter jogado nos dois':'',
 curto:q=>q[0]==='c'?NO(q[1]):q[0]==='p'?NAO_PAIS(q[1]):NO(q[1])+' e '+NO(q[2]),
 placa:q=>q[0]==='p'?'<span class="pais" role="img" aria-label="'+esc(D.paises[q[1]][0])+'">'+BAND_CM[q[1]]+'</span>':escudo(q[1])+(q[0]==='d'?escudo(q[2]):'')
};
// Quem voltou ao clube tem um período para cada passagem.
const quando=p=>{if(!p[5])return anos(p[1],p[2]);const r=[];for(let i=0;i<p[5].length;i+=2)r.push(anos(p[5][i],p[5][i+1]));return r.slice(0,-1).join(', ')+' e '+r.at(-1)};
const passagem=p=>D.clubes[p[0]][0]+' ('+quando(p)+')';
// Por que era bomba: o nome, o fato e onde ele jogou de verdade. Vem em duas partes, sem HTML, porque a tela e o resumo do fim montam cada um do seu jeito.
function motivo(e,q){
 const mais=(l,n=3)=>l.slice().sort((a,b)=>b[3]-a[3]).slice(0,n).sort((a,b)=>a[1]-b[1]).map(passagem).join(', ');
 if(q[0]==='d'){const [a,b]=Nucleo.noClube(e,q[1])>=Nucleo.MINIMO?[q[1],q[2]]:[q[2],q[1]],p=e[5].find(x=>x[0]===a);return [e[1],' jogou '+NO(a)+' ('+quando(p)+'), mas nunca '+NO(b)+'.']}
 if(q[0]==='p'){const f=e[5].filter(x=>D.clubes[x[0]][1]&&D.clubes[x[0]][1]!=='Brasil');return [e[1],' nunca jogou '+NAO_PAIS(q[1])+'. '+(f.length?'Fora do Brasil: '+mais(f)+'.':'Clubes dele: '+mais(e[5])+'.')]}
 return [e[1],' nunca jogou '+NO(q[1])+'. Jogou em: '+mais(e[5])+'.']
}
const acerto=(e,q)=>[e[1],': '+(q[0]==='p'?e[5].filter(x=>D.clubes[x[0]][1]===D.paises[q[1]][0]):e[5].filter(x=>x[0]===q[1]||x[0]===q[2])).map(passagem).join(', ')+'.'];
const comNegrito=([nome,resto])=>'<b>'+esc(nome)+'</b>'+esc(resto);
const fonteMinado=f=>typeof f==='number'?linkTM(f):f?link(f,/wikidata/.test(f)?'Wikidata':/wikipedia/.test(f)?'Wikipedia':'Fonte'):'';
// Ficha: a do site, com as fontes de cada passagem; se a base não tiver o jogador, a dos dados do jogo.
function fichaMinado(e,q,certo){
 const fato='<p class="veredito">'+comNegrito((certo?acerto:motivo)(e,q))+'</p>';
 if(isHB&&byId[e[0]]){profile(e[0]);return modal.querySelector('.ficha-topo')?.insertAdjacentHTML('afterend',fato)}
 openBox(esc(e[1]),fotoFicha(e[0],e[1],idadeDe(e[0],e[2]),'h')+fato+e[5].map(p=>'<div class="row"><b>'+esc(D.clubes[p[0]][0])+'</b><span>'+quando(p)+', '+plural(p[3],'jogo','jogos')+'</span></div>').join('')+'<p>Os jogos são o mínimo comprovado no banco. Conferir: '+fonteMinado(e[8])+'.</p>')
}
function faiscas(c){if(calmo()||!c?.animate)return;for(let i=0;i<9;i++){const p=document.createElement('i'),a=i/9*6.283;p.className='faisca';c.append(p);p.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*62+'px),calc(-50% + '+Math.sin(a)*52+'px)) scale(.2)',opacity:0}],{duration:460,easing:'cubic-bezier(.1,.7,.4,1)'}).onfinish=()=>p.remove()}}
// Depois da derrota, as respostas certas: quem jogou onde a pergunta pede e em que anos. Primeiro quem faltou abrir.
function certasMinado(gente,abertas){
 const jogou=g.casas.map((_,i)=>i).filter(i=>!g.minas.includes(i)),bloco=(t,l)=>l.length?'<h3>'+t+': '+l.length+'</h3><div class="cm-lista">'+l.map(i=>{const e=gente(i);return '<button class="cm-linha" data-a="tocar" data-v="'+i+'">'+rosto(e[0])+'<span><b data-j="'+e[0]+'">'+esc(e[1])+'</b><small>'+esc(acerto(e,g.q)[1].slice(2,-1))+'</small></span></button>'}).join('')+'</div>':'';
 return '<section class="cm-certas"><h2>Quem jogou '+esc(perg.curto(g.q))+'</h2>'+bloco('Faltou abrir',jogou.filter(i=>!abertas.has(i)))+bloco('Já abertos',jogou.filter(i=>abertas.has(i)))+'</section>'
}
const {b:N_BOMBAS,v:N_VIDAS}=Nucleo.VERSOES.A,N_CASAS=25,N_SEGURAS=N_CASAS-N_BOMBAS;
const campoMinado={id:'campo-minado',nome:'Campo Minado',versao:2,unidade:N_SEGURAS,
 chamada:'Pise em quem jogou. O resto explode.',
 regra:'Pise só em quem jogou. O número diz quantas bombas encostam na casa, até na diagonal. São 2 vidas, e seis casas abrem com “?”.',
 passos:['Toque em um nome para pisar. Se ele jogou onde a pergunta pede, a casa abre. Se não, é bomba.','O número mostra quantas bombas há nas casas vizinhas, inclusive na diagonal. Seis casas abrem com “?”: são seguras, mas não dão pista.','Abra as '+N_SEGURAS+' casas seguras. São '+N_BOMBAS+' bombas e duas vidas.','Os números ajudam, mas não bastam: comece por quem você conhece e use a conta para decidir os outros.','Desconfiou? Marque com a bandeira: botão direito, tecla B ou dedo parado na casa.'],
 fonte:'Casa segura é quem tem pelo menos 10 jogos confirmados. Bomba é quem tem a carreira sem lacuna conhecida e nenhum registro no clube ou no país da pergunta.',
 sortear:n=>mode==='dia'?Nucleo.diario(D,'A',n):Nucleo.treino(D,'A',n),
 inicio(){Object.assign(s,{abertas:[...g.inicio],erros:[],band:[],marcar:false,ult:null})},
 gente:i=>D.gente[g.casas[i]],
 vidas:()=>'<span class="vidas" role="img" aria-label="'+plural(N_VIDAS-s.erros.length,'vida','vidas')+' de '+N_VIDAS+'">'+Array.from({length:N_VIDAS},(_,i)=>'<i'+(i<N_VIDAS-s.erros.length?'':' class="foi"')+'>'+VIDA+'</i>').join('')+'</span>',
 tela(){
  const ab=new Set(s.abertas),er=new Set(s.erros),bd=new Set(s.band),mn=new Set(g.minas),md=new Set(g.mudos),falta=N_SEGURAS-ab.size,perdeu=s.done&&!s.win;
  const fala=s.ult?'<span class="diz'+(s.ult[0]?' bum':'')+'">'+comNegrito((s.ult[0]?motivo:acerto)(this.gente(s.ult[1]),g.q))+'</span>':'São '+N_BOMBAS+' bombas. '+esc(this.gente(g.inicio[0])[1])+' já está aberto.';
  return ['<div class="alvo">'+perg.placa(g.q)+'<div><b>'+esc(perg.titulo(g.q))+'</b>'+(perg.nota(g.q)?'<small>'+perg.nota(g.q)+'</small>':'')+'</div></div>'+
   (s.done?'':'<div class="lados" role="group" aria-label="O que o toque faz">'+botao('modo','Pisar','lado','aria-pressed="'+!s.marcar+'"',0)+botao('modo','Bandeira','lado','aria-pressed="'+!!s.marcar+'"',1)+'</div><div class="conta-minado">'+this.vidas()+'<span class="falta">'+(falta===1?'Falta 1<i> casa</i>':'Faltam '+falta+'<i> casas</i>')+'</span></div>')+
   '<p class="legenda" role="status">'+(s.done?'Toque em um nome para ver as passagens e a fonte.':fala)+'</p>',
  (perdeu?'<p class="cm-chave"><span class="cm-sim">Jogou '+esc(perg.curto(g.q))+'</span><span class="cm-nao">'+BOMBA+(g.q[0]==='d'?'Não jogou nos dois':'Não jogou lá')+'</span></p>':'')+'<div class="gramado minado'+(perdeu?' respostas':'')+'">'+g.casas.map((_,i)=>{
   const e=this.gente(i),m=mn.has(i),a=ab.has(i),x=er.has(i),n=Nucleo.emVolta(5,mn,i),f=s.done,cego=md.has(i)&&!f,xara=e[3]&1;
   const cl=x?'boom':a?'aberta '+(cego?'muda':'n'+Math.min(n,6)):f?(m?'mina':'perdida'):bd.has(i)?'band':'';
   return '<button class="casa '+cl+'" data-a="tocar" data-v="'+i+'" aria-label="'+esc(e[1])+(xara?', '+idadeDe(e[0],e[2]):'')+(a?', seguro, '+(cego?'sem número':plural(n,'bomba','bombas')+' em volta'):x?', bomba':f?m?', bomba':', jogou, faltou abrir':bd.has(i)?', com bandeira':'')+'">'+(a?'<em>'+(cego?'?':n)+'</em>':x||f&&m?'<em>'+BOMBA+'</em>':bd.has(i)?'<em>'+BANDEIRA+'</em>':'<span class="cara-m">'+rosto(e[0])+'</span>')+'<b data-j="'+e[0]+'">'+esc(e[1])+'</b>'+(xara?'<small>'+idadeDe(e[0],e[2])+'</small>':'')+'</button>'}).join('')+'</div>'+(perdeu?certasMinado(i=>this.gente(i),ab):'')]
 },
 depois(){campoMinadoAntigo.depois.call(this)},
 modo(v){s.marcar=!!v;salva()},
 bandeira(i){if(s.done||s.abertas.includes(i)||s.erros.includes(i))return;s.band=s.band.includes(i)?s.band.filter(x=>x!==i):[...s.band,i];salva('[data-a="tocar"][data-v="'+i+'"]');pendurar($('.casa[data-v="'+i+'"] em'))},
 tocar(i){
  if(this.longo){this.longo=false;return}
  const aberta=s.abertas.includes(i);
  if(s.done||aberta||s.erros.includes(i))return fichaMinado(this.gente(i),g.q,!g.minas.includes(i));
  if(s.marcar)return this.bandeira(i);
  if(s.band.includes(i))return toast('Tem bandeira aí. Tire antes de pisar.');
  const casa='.casa[data-v="'+i+'"]';
  if(g.minas.includes(i)){
   s.erros.push(i);s.ult=[1,i];save();if(s.erros.length>=N_VIDAS)terminar(false);else redesenhar();
   virar($(casa));tremer($('.gramado'));return faiscas($(casa))
  }
  s.abertas.push(i);s.band=s.band.filter(x=>x!==i);s.ult=[0,i];save();
  if(s.abertas.length===N_SEGURAS)terminar(true);else redesenhar();
  virar($(casa))
 },
 tecla(e){
  const a=document.activeElement,i=a?.classList.contains('casa')?+a.dataset.v:-1,d={ArrowRight:1,ArrowLeft:-1,ArrowDown:5,ArrowUp:-5}[e.key];
  if(d){e.preventDefault();const j=i<0?g.inicio[0]:i+d;if(j>=0&&j<N_CASAS&&!(Math.abs(d)===1&&i>=0&&Math.floor(i/5)!==Math.floor(j/5)))$('.casa[data-v="'+j+'"]').focus()}
  if(e.key.toLowerCase()==='b'&&i>=0)this.bandeira(i)
 },
 pontos:()=>s.abertas.length,quase:()=>s.abertas.length>=N_SEGURAS-2,letreiro:()=>s.abertas.length+' de '+N_SEGURAS,
 // O site passa este texto por esc(): vai sem HTML.
 resultado(){
  const q=s.erros.length,falta=N_SEGURAS-s.abertas.length;
  if(s.win)return [q?'Atravessou o campo!':'Campo limpo, sem um arranhão!','As '+N_SEGURAS+' casas seguras, '+(q?'com uma bomba pisada.':'e nenhuma bomba pisada.')];
  return [q<N_VIDAS?'Partida encerrada':falta===1?'Faltou uma casa!':'Bum!',q>=N_VIDAS?motivo(this.gente(s.erros.at(-1)),g.q).join(''):'Você abriu '+s.abertas.length+' de '+N_SEGURAS+' casas.']
 },
 partilha:()=>'💣 '+s.abertas.length+' de '+N_SEGURAS+' casas: quem jogou '+perg.curto(g.q)+'\n'+'🟢'.repeat(N_VIDAS-s.erros.length)+'💥'.repeat(s.erros.length)
};

// Versão antiga, de 19 casas e 3 vidas. Só reabre o resultado de quem terminou antes da troca (ver ANTIGOS).
const campoMinadoAntigo={id:'campo-minado',nome:'Campo Minado',versao:1,unidade:19,
 sortear:n=>Motores.campo(D,n),
 inicio(){Object.assign(s,{abertas:[...Motores.abrir(new Set(g.minas),new Set(),g.inicio)],erros:[],band:[],marcar:false})},
 tela(){
  const mn=new Set(g.minas),ab=new Set(s.abertas),er=new Set(s.erros),bd=new Set(s.band);
  return [alvo(g.clube,'Quem jogou no '+esc(time(g.clube))+'?')+(s.done?'':'<div class="lados" role="group" aria-label="O que o toque faz">'+botao('modo','Pisar','lado','aria-pressed="'+!s.marcar+'"',0)+botao('modo','Bandeira','lado','aria-pressed="'+!!s.marcar+'"',1)+'</div>')+
   '<div class="erros"><span class="placa" id="gasto">'+er.size+'</span> de 3 bombas pisadas</div>'+
   '<p class="legenda">'+(s.done?'Toque em um nome para ver as passagens e a fonte.':'Faltam '+plural(19-ab.size,'casa segura','casas seguras')+' e '+plural(6-er.size,'bomba escondida','bombas escondidas')+'.'+(bd.size?' Você marcou '+plural(bd.size,'bandeira','bandeiras')+'.':''))+'</p>',
  '<div class="gramado">'+g.casas.map((e,i)=>{
   const m=mn.has(i),a=ab.has(i),x=er.has(i),n=Motores.emVolta(mn,i),v=s.done;
   const cl=x?'boom':a?'aberta n'+n:v?(m?'mina':'perdida'):bd.has(i)?'band':'';
   return '<button class="casa '+cl+'" data-a="tocar" data-v="'+i+'" aria-label="'+esc(e[1])+(a?', seguro, '+plural(n,'bomba','bombas')+' em volta':x?', bomba':bd.has(i)?', com bandeira':'')+'">'+(a?n?'<em>'+n+'</em>':'':x||v&&m?'<em>'+BOMBA+'</em>':bd.has(i)?'<em>'+BANDEIRA+'</em>':rosto(e[0]))+'<b>'+esc(e[1])+'</b>'+(e[2]?'<small>'+idadeDe(e[0],e[2])+'</small>':'')+'</button>'}).join('')+'</div>']
 },
 depois(){
  cadaUm('.casa',b=>{
   const i=+b.dataset.v;let t;
   b.oncontextmenu=e=>{e.preventDefault();if(!this.longo)this.bandeira(i)};
   b.onpointerdown=e=>{this.longo=false;if(e.pointerType!=='mouse'&&!s.done)t=setTimeout(()=>{this.longo=true;navigator.vibrate?.(15);this.bandeira(i)},430)};
   b.onpointerup=b.onpointerleave=b.onpointercancel=()=>clearTimeout(t)
  })
 },
 modo(v){s.marcar=!!v;salva()},
 bandeira(i){if(s.done||s.abertas.includes(i)||s.erros.includes(i))return;s.band=s.band.includes(i)?s.band.filter(x=>x!==i):[...s.band,i];salva('[data-a="tocar"][data-v="'+i+'"]');pendurar($('.casa[data-v="'+i+'"] em'))},
 tocar(i){
  if(this.longo){this.longo=false;return}
  if(s.done)return ficha(g.casas[i],g.clube);
  if(s.abertas.includes(i)||s.erros.includes(i))return;
  if(s.marcar)return this.bandeira(i);
  if(s.band.includes(i))return toast('Tem bandeira aí. Tire antes de pisar.');
  const mn=new Set(g.minas),e=g.casas[i],antes=new Set(s.abertas);
  if(mn.has(i)){
   s.erros.push(i);save();if(s.erros.length===3)return terminar(false);
   redesenhar();virar($('.casa[data-v="'+i+'"]'));tremer($('.gramado'));return toast('Bum! '+e[1]+' não jogou no '+time(g.clube)+'.','erro')
  }
  s.abertas=[...Motores.abrir(mn,new Set(s.abertas),i)];s.band=s.band.filter(x=>!s.abertas.includes(x));save();
  if(s.abertas.length===19)return terminar(true);
  redesenhar();
  // As casas viram em onda, a partir da que foi pisada.
  const longe=j=>Math.max(Math.abs(Math.floor(j/5)-Math.floor(i/5)),Math.abs(j%5-i%5));
  s.abertas.filter(j=>!antes.has(j)).forEach(j=>virar($('.casa[data-v="'+j+'"]'),longe(j)*60))
 },
 tecla(e){
  const a=document.activeElement,i=a?.classList.contains('casa')?+a.dataset.v:-1,d={ArrowRight:1,ArrowLeft:-1,ArrowDown:5,ArrowUp:-5}[e.key];
  if(d){e.preventDefault();const j=i<0?g.inicio:i+d;if(j>=0&&j<25&&!(Math.abs(d)===1&&i>=0&&Math.floor(i/5)!==Math.floor(j/5)))$('.casa[data-v="'+j+'"]').focus()}
  if(e.key.toLowerCase()==='b'&&i>=0)this.bandeira(i)
 },
 pontos:()=>s.abertas.length,quase:()=>s.abertas.length>=15,letreiro:()=>s.abertas.length+' de 19',
 resultado(){const v=3-s.erros.length;return [s.win?(v===3?'Campo limpo, sem um arranhão!':'Atravessou o campo!'):'Partida encerrada',s.abertas.length+' de 19 casas seguras, '+(s.erros.length?plural(s.erros.length,'bomba pisada','bombas pisadas'):'nenhuma bomba pisada')+'.']},
 partilha:()=>'💣 '+s.abertas.length+' de 19 casas no '+time(g.clube)+'\n'+'🟢'.repeat(3-s.erros.length)+'💥'.repeat(s.erros.length)
};

// ---------- 9. Gangorra
const gangorra={id:'gangorra',nome:'Gangorra',versao:1,unidade:6,
 chamada:'Cada gol pesa. Troque de lado até equilibrar.',
 regra:'Cada gol pesa. Troque jogadores de lado até a gangorra ficar reta.',
 passos:['São quatro jogadores de cada lado. O peso de cada um é o número de gols que fez pelo clube do escudo.','Toque em um jogador de cada lado para trocar os dois. Também dá para arrastar.','Dois do mesmo lado trocam de lugar entre si. Isso só muda a ordem: o peso continua igual e não gasta soltura.','Solte a gangorra: ela mostra quantos gols precisam passar para o outro lado.','Pense em quem tem essa diferença. Para passar 17 gols, dá para trocar quem fez 40 por quem fez 23, por exemplo.','São seis solturas, e só uma divisão deixa os dois lados iguais.'],
 fonte:'Gols e jogos são os totais do Transfermarkt, em todas as competições, para passagens encerradas desde 2003.',
 sortear:n=>Motores.gangorra(D,n),
 inicio(){const l=[[],[]];for(let i=0;i<8;i++)l[g.inicio>>i&1?0:1].push(i);Object.assign(s,{l,hist:[],sel:null,pend:false})},
 mascara:l=>l[0].reduce((m,i)=>m|1<<i,0),
 gols:()=>g.time.map(f=>f[5]),
 lado:i=>s.l[0].includes(i)?0:1,
 ultimo(){const h=s.hist.at(-1);return h&&h[0]===this.mascara(s.l)?h:null},
 cor:d=>d===0?'🟢':Math.abs(d)<=12?'🟡':Math.abs(d)<=40?'🟠':'🔴',
 seta:d=>d>0?'esquerda':'direita',
 // Se duas solturas diferem por uma troca só, a conta entre os dois jogadores já está dada.
 pistas(){
  const r=new Map(),h=s.hist;
  for(let a=0;a<h.length;a++)for(let b=a+1;b<h.length;b++)for(const esp of [0,1]){
   const mb=esp?255&~h[b][0]:h[b][0],db=esp?-h[b][1]:h[b][1],sai=h[a][0]&~mb,entra=mb&~h[a][0];
   if(!sai||sai&sai-1)continue;
   let x=Math.log2(sai),y=Math.log2(entra),d=(h[a][1]-db)/2;if(d<0)[x,y,d]=[y,x,-d];
   r.set(x+'-'+y,'<b>'+esc(g.time[x][1])+'</b> fez '+d+' a mais que <b>'+esc(g.time[y][1])+'</b>')
  }
  return [...r.values()]
 },
 peso(i,fim){
  const f=g.time[i],nasc=f[2]?', '+idadeDe(f[0],f[2]):'',dentro=rosto(f[0])+'<span><b>'+(fim?linkTM(f[11],f[1]):esc(f[1]))+'</b>'+(fim?'':'<small>'+plural(f[4],'jogo','jogos')+(f[2]?'<i>'+idadeDe(f[0],f[2])+'</i>':'')+'</small>')+'</span>'+escudo(f[3]);
  return fim?'<div class="peso fim">'+dentro+'<strong>'+f[5]+'</strong></div>':'<button class="peso" data-i="'+i+'" aria-pressed="'+(s.sel===i)+'" aria-label="'+esc(f[1]+', '+time(f[3])+', '+f[4]+' jogos'+nasc)+'">'+dentro+'</button>'
 },
 brinquedo(l,fim){
  const lado=n=>'<div class="prato" data-lado="'+n+'">'+l[n].map(i=>this.peso(i,fim)).join('')+'<i class="haste"></i></div>';
  return '<div class="parque'+(fim?' fim':'')+'"><div class="pratos">'+lado(0)+lado(1)+'</div><div class="pe"><i class="viga" id="viga"></i><i class="cavalete"></i></div></div>'
 },
 verPistas(){openBox('O que suas trocas mostraram','<ul class="pistas">'+this.pistas().map(x=>'<li>'+x+'</li>').join('')+'</ul>')},
 tentativas(){return '<div class="tent">'+s.hist.map(([,d],n)=>{const t=(n+1)+'ª '+this.conta(d);return s.done?'<span>'+t+'</span>':botao('voltar',t,'','aria-label="Voltar à soltura '+(n+1)+', '+(d?Math.abs(d/2)+' gols a passar da '+this.seta(d):'equilibrada')+'"',n)}).join('')+'</div>'},
 conta:d=>'<b>'+(d>0?'◀ ':'')+Math.abs(d/2)+(d<0?' ▶':'')+'</b>',
 tela(){
  if(s.done){
   const m=g.certo,l=s.win?s.l:[[0,1,2,3,4,5,6,7].filter(i=>m>>i&1),[0,1,2,3,4,5,6,7].filter(i=>!(m>>i&1))],v=this.gols(),t=l[0].reduce((a,i)=>a+v[i],0);
   return ['<p class="igual"><b>'+t+' gols</b> de cada lado</p><p class="legenda">Toque no nome para conferir os gols no Transfermarkt.</p>','<div class="balanca">'+(s.hist.length?'<aside class="solturas"><h3>Suas solturas, em gols a passar</h3>'+this.tentativas()+'</aside>':'')+this.brinquedo(l,true)+'</div>']
  }
  const u=!s.pend&&this.ultimo(),p=this.pistas();
  return ['<p class="fala" id="fala" role="status">'+this.fala(u)+'</p>'+botao('soltar',s.pend?'Balançando…':u?'Troque alguém':'Soltar a gangorra','primary','id="soltar" '+(u||s.pend?'disabled':''))+
   '<div class="erros"><span class="placa" id="gasto">'+s.hist.length+'</span> de 6 solturas</div>'+(p.length&&!s.pend?botao('verPistas','Pistas ('+p.length+')','text so-estreita'):''),
   '<div class="balanca">'+(s.hist.length&&!s.pend?'<aside class="solturas"><h3>Já soltou</h3><p>Toque para voltar àquela divisão.</p>'+this.tentativas()+'</aside>':'')+this.brinquedo(s.l)+
   (p.length&&!s.pend?'<aside class="trocas"><h3>O que suas trocas mostraram</h3><ul class="pistas">'+p.slice(-5).map(x=>'<li>'+x+'</li>').join('')+'</ul>'+(p.length>5?botao('verPistas','Ver as '+p.length,'text'):'')+'</aside>':'')+'</div>']
 },
 fala(u){
  if(s.pend)return 'Lá vai…';
  if(u)return 'Passe '+plural(Math.abs(u[1]/2),'gol','gols')+' da '+this.seta(u[1])+' para a '+this.seta(-u[1]);
  if(s.sel!=null)return 'Trocar '+esc(g.time[s.sel][1])+' por quem?';
  return s.hist.length?'Solte quando achar que equilibrou':'Quem pesa mais? Arrume os lados e solte'
 },
 // A viga gira e os pratos sobem e descem junto; os nomes ficam sempre na horizontal.
 inclina(a){
  const t=$('#viga');if(!t)return;t.style.transform='rotate('+-a+'deg)';
  const y=Math.tan(a*Math.PI/180)*$('.pratos').clientWidth/4;
  cadaUm('.prato',(p,n)=>p.style.transform='translateY('+(n?-y:y)+'px)')
 },
 // No máximo 11 graus, e nunca mais de 24 px de desnível, para o cartão de cima não sumir.
 angulo(d){const teto=Math.min(11,Math.atan(24/($('.pratos').clientWidth/4))*180/Math.PI);return d?Math.sign(d)*teto*(.3+.7*Math.min(1,Math.abs(d)/90)):0},
 depois(){
  if(s.done)return this.inclina(0);
  const u=this.ultimo();
  if(s.pend){this.inclina(0);return this.balancar(s.hist.at(-1)[1])}
  this.inclina(u?this.angulo(u[1]):0);
  cadaUm('.peso',b=>{b.onclick=()=>arrastou||this.toca(+b.dataset.i);arrastavel(b,b,n=>{const c=n.closest('.peso');return c!==b&&c},c=>this.trocar(+b.dataset.i,+c.dataset.i))})
 },
 // Quem já está do lado certo não sai do lugar: a ordem que a pessoa arrumou continua.
 voltar(n){
  const m=s.hist[n][0],fica=(i,k)=>(m>>i&1?0:1)===k,vem=[0,1].map(k=>s.l[1-k].filter(i=>fica(i,k)));
  this.mudar(s.l.map((l,k)=>l.map(i=>fica(i,k)?i:vem[k].shift())))
 },
 toca(i){
  if(s.sel==null||s.sel===i){s.sel=s.sel===i?null:i;return salva('[data-i="'+i+'"]')}
  this.trocar(s.sel,i)
 },
 trocar(a,b){this.mudar(s.l.map(l=>l.map(i=>i===a?b:i===b?a:i)),b)},
 // Troca com os cartões deslizando até o lugar novo.
 mudar(l,foco){
  const antes=new Map([...app.querySelectorAll('.peso')].map(b=>[b.dataset.i,b.getBoundingClientRect()]));
  s.l=l;s.sel=null;salva(foco!=null&&'[data-i="'+foco+'"]');
  cadaUm('.peso',b=>{const o=antes.get(b.dataset.i),n=b.getBoundingClientRect(),x=o.left-n.left,y=o.top-n.top;if(Math.abs(x)+Math.abs(y)>2)anima(b,[{transform:'translate('+x+'px,'+y+'px)',zIndex:3},{transform:'none',zIndex:3}],260)})
 },
 soltar(){
  if(s.pend||this.ultimo())return;
  const m=this.mascara(s.l);s.sel=null;s.hist.push([m,Motores.pende(this.gols(),m)]);s.pend=true;salva()
 },
 balancar(d){
  const fim=this.angulo(d),t0=performance.now(),dur=calmo()?1:d?1500:2300,dono=s;
  const passo=()=>{
   if(s!==dono||!s.pend||!$('#viga'))return;
   const t=(performance.now()-t0)/1000,p=t*1000/dur;
   if(p<1){this.inclina(fim*(1-Math.exp(-3.2*t)*Math.cos(6*t))+6*Math.exp(-(d?2.6:1.7)*t)*Math.sin(7*t)*(1-p));return requestAnimationFrame(passo)}
   this.inclina(fim);s.pend=false;save();
   if(!d||s.hist.length===6)return terminar(!d);
   redesenhar()
  };
  requestAnimationFrame(passo)
 },
 tecla(e){
  if(s.pend)return;const n=+e.key;
  if(n>=1&&n<=8)return this.toca(+app.querySelectorAll('.peso')[n-1].dataset.i);
  if(e.key==='Enter'&&document.activeElement.tagName!=='BUTTON')this.soltar()
 },
 pontos:()=>s.win?7-s.hist.length:0,quase(){const h=s.hist.at(-1);return !!h&&Math.abs(h[1]/2)<=12},letreiro:()=>s.win?'Na '+s.hist.length+'ª':s.hist.length?'Por '+Math.abs(s.hist.at(-1)[1]/2):'Não soltou',
 resultado(){
  const n=s.hist.length,d=n?Math.abs(s.hist.at(-1)[1]/2):0;
  return s.win?[n===1?'De primeira!':n<=3?'Olho de balança!':n<6?'Equilibrou!':'No último fio!','Gangorra reta na '+n+'ª soltura.']:['A gangorra ganhou',(n?'Na última, faltou passar '+plural(d,'gol','gols')+'. ':'')+'A divisão certa está na gangorra.']
 },
 partilha(){const n=s.hist.length;return '⚖️ '+(s.win?'Equilibrei na '+n+'ª de 6':'Não equilibrei')+'\n'+s.hist.map(h=>this.cor(h[1]/2)).join('')}
};

// ---------- regras e sorteios do dominó. É o zz_claude_motor.js de zz_claude_melhorias\domino, sem mudança.
// Regras e sorteios das versões A, B e C do Dominó de Boteco. Funções puras, sem tela: a página e os testes usam este mesmo arquivo.
// gente: [id, nome, ano se houver homônimo, [[clube, início, fim, jogos]], Transfermarkt, posição na lista de fama, Wikipedia]
const MotorDomino=(()=>{
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function semente(...v){let h=2166136261;for(const x of v){const s=String(x)+'|';for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}}return h>>>0}
function sorte(...v){let a=semente(...v);return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mistura(a,r){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}

// ---------- quem é quem
const CHAVE=new Map(),chave=e=>{let k=CHAVE.get(e[1]);if(!k)CHAVE.set(e[1],k=norm(e[1]));return k};
const N=20,MINIMO=10;
const jogou=(e,c)=>e[3].some(x=>x[0]===c);
// Clubes que a pedra pode mostrar: 10 jogos ou mais, do clube em que ele mais jogou para o que menos jogou.
const CLUBES_DE=new WeakMap();
function clubes(e){let l=CLUBES_DE.get(e);if(!l)CLUBES_DE.set(e,l=e[3].filter(x=>x[0]<N&&x[3]>=MINIMO).sort((a,b)=>b[3]-a[3]||a[0]-b[0]).map(x=>x[0]));return l}
// Nas versões B e C, a mesa do dia usa só alguns clubes (S): assim as pontas se repetem e quase sempre há o que jogar.
const doDia=(e,S)=>S?clubes(e).filter(c=>S.includes(c)):clubes(e);
// A pedra encaixou no clube c. Do outro lado aparece o clube da mesa em que o jogador mais jogou, fora esse.
const vira=(e,c,S)=>doDia(e,S).find(x=>x!==c);
// Clubes do dia: sorteados sem repetir, com pelo menos quatro dos 12 grandes.
function clubesDoDia(r,q){for(;;){const l=mistura([...Array(N).keys()],r).slice(0,q);if(l.filter(c=>c<12).length>=Math.min(7,q-2))return l.sort((a,b)=>a-b)}}
// Pedras do dia: gente com dois clubes da mesa ou mais. Clube que já apareceu muito pesa menos, para as pontas variarem.
function pedrasDoDia(D,r,uso,S,q,vistas){
 const nomes=new Set(),b=[],vezes=Array(N).fill(0),l=D.gente.map(e=>[e,doDia(e,S)]).filter(x=>x[1].length>1).map(([e,c])=>{const w=peso(e)*(veterano(e)?5:1)*(c.length-1)**1.5;return [e,c,w*uso.pessoa(e)*uso.par(c[0],c[1],e),w]});
 while(b.length<q){
  // o fundo do monte quase nunca aparece: ali o limite de repetição não conta
  let k=2,op=l.filter(x=>x[2]>0&&!nomes.has(chave(x[0])));if(!op.length){if(b.length<vistas)return null;k=3;op=l.filter(x=>!nomes.has(chave(x[0])))}if(!op.length)return null;
  const x=pega(op,r,x=>x[k]/(1+Math.max(vezes[x[1][0]],vezes[x[1][1]])*.35));
  nomes.add(chave(x[0]));vezes[x[1][0]]++;vezes[x[1][1]]++;b.push(x[0])
 }
 return b
}
const MAPA=new WeakMap();
function porId(D){let m=MAPA.get(D);if(!m)MAPA.set(D,m=new Map(D.gente.map(e=>[e[0],e])));return m}
// Peso no sorteio: os mais famosos primeiro; do 700º em diante, só para completar.
const peso=e=>1/(1+(e[5]/260)**2);
function pega(l,r,p=peso){let t=r()*l.reduce((a,x)=>a+p(x),0);for(const x of l)if((t-=p(x))<=0)return x;return l.at(-1)}
const veterano=e=>Math.min(...e[3].filter(x=>x[0]<N).map(x=>x[1]))<2000;
// "uso" só existe quando o calendário está sendo montado: conta quantas vezes cada pessoa e cada par já saíram no último ano.
const LIVRE={pessoa:()=>1,par:()=>1};

// ---------- A. Mesa de seis pedras, nove jogadores, vários arranjos certos
const PECAS=6,SOBRAS=3,PA={max:3};
const serveNaPedra=(e,fila,i)=>jogou(e,fila[i])&&jogou(e,fila[i+1]);
const pedrasDe=(e,fila)=>{let p=0;for(let i=0;i<PECAS;i++)if(serveNaPedra(e,fila,i))p|=1<<i;return p};
const conta1=x=>{let q=0;for(;x;x&=x-1)q++;return q};
// de quantos jeitos dá para fechar a mesa
function jeitos(serve,i=0,usados=0){if(i===PECAS)return 1;let q=0;serve.forEach((p,j)=>{if(p>>i&1&&!(usados>>j&1))q+=jeitos(serve,i+1,usados|1<<j)});return q}
// uma solução, começando pelo que a pessoa já acertou
function solucao(serve,postos=[]){
 let melhor=null,nota=-1;
 (function f(i,l,u,n){if(i===PECAS){if(n>nota){nota=n;melhor=l}return}serve.forEach((p,j)=>{if(p>>i&1&&!(u>>j&1))f(i+1,[...l,j],u|1<<j,n+(postos[i]===j?1:0))})})(0,[],0,0);
 return melhor
}
function mesaA(D,r,uso=LIVRE){
 const l=D.gente.filter(e=>uso.pessoa(e)>0),w=e=>peso(e)*uso.pessoa(e);
 for(let t=0;t<20000;t++){
  const fila=[],mao=[],nomes=new Set(),novo=e=>!nomes.has(chave(e));
  // anda de clube em clube: sorteia o jogador e ele leva ao clube seguinte
  fila.push(Math.floor(r()*N));
  while(fila.length<=PECAS){
   const c=fila.at(-1),op=l.filter(e=>novo(e)&&clubes(e).includes(c)&&clubes(e).some(x=>!fila.includes(x)&&uso.par(c,x,e)>0));if(!op.length)break;
   const e=pega(op,r,e=>w(e)*(veterano(e)?5:1)),d=mistura(clubes(e).filter(x=>!fila.includes(x)&&uso.par(c,x,e)>0),r)[0];
   fila.push(d);mao.push(e);nomes.add(chave(e))
  }
  if(mao.length<PECAS)continue;
  // sobras que enganam: jogaram em três ou mais clubes da mesa, ou servem numa pedra e tomam o lugar de outro
  const gasta=e=>{for(let i=0;i<PECAS;i++)if(serveNaPedra(e,fila,i)&&uso.par(fila[i],fila[i+1],e)<=0)return true;return false};
  if(mao.some(gasta))continue;
  const isca=e=>{if(gasta(e))return 0;const q=fila.filter(c=>jogou(e,c)).length;return q>=3?6:pedrasDe(e,fila)?3:q===2?1:0};
  for(let k=0;k<SOBRAS;k++){const op=l.filter(e=>novo(e)&&isca(e)>0);if(!op.length)break;const e=pega(op,r,e=>w(e)*isca(e));mao.push(e);nomes.add(chave(e))}
  if(mao.length<PECAS+SOBRAS)continue;
  const s=mao.map(e=>pedrasDe(e,fila)),por=[0,1,2,3,4,5].map(i=>s.filter(p=>p>>i&1).length);
  // no máximo duas pedras com um candidato só; pelo menos quatro jogadores que servem em mais de uma
  if(por.filter(x=>x===1).length>2||s.filter(p=>conta1(p)>1).length<4)continue;
  const j=jeitos(s);if(j>PA.max)continue;
  return {fila,mao:mistura(mao,r).map(e=>e[0])}
 }
 return null
}

// ---------- B. Dominó contra o Seu Zé
const PB={mao:6,dele:6,max:24,clubes:8,ze:.73,empate:0};
// ini: a pedra que abre a mesa. sabe: o que o Seu Zé acha de cada pedra e clube.
function mesaB(D,r,uso=LIVRE,ze=PB.ze){
 const S=clubesDoDia(r,PB.clubes),b=pedrasDoDia(D,r,uso,S,PB.mao+PB.dele+1,99);if(!b)return null;
 const [x,y]=doDia(b[0],S),i=b.map(e=>e[0]);
 return {clubes:S,ini:i[0],pontas:r()<.5?[x,y]:[y,x],mao:i.slice(1,1+PB.mao),dele:i.slice(1+PB.mao,1+PB.mao+PB.dele),ze:Math.floor(r()*1e9),forca:ze}
}
// O que o Seu Zé acha: sabe mais dos famosos, esquece alguns e, de vez em quando, jura que alguém jogou onde não jogou.
function zeAcha(D,g,id,c){
 const e=porId(D).get(id),r=sorte('ze',g.ze,id,c)();
 return jogou(e,c)?r<Math.min(.95,g.forca*(e[5]<150?1.25:e[5]<400?1:.8)):r<.035
}
const inicioB=g=>({S:g.clubes,passes:0,mao:g.mao.slice(),dele:g.dele.slice(),pontas:g.pontas.slice(),corrente:[[g.ini,g.pontas[0],g.pontas[1],-1]],vez:0,t:0,erradas:[],fim:null});
// q: 0 pessoa, 1 Seu Zé. id: pedra, ou null para dizer "não tenho". p: ponta 0 (esquerda) ou 1 (direita). Muda o estado e conta o que houve.
// Errar, ou dizer que não tem quando tinha, custa o mesmo: recebe uma pedra do outro. Não há monte.
const serveEm=(D,e,id)=>e.pontas.some(c=>jogou(porId(D).get(id),c));
// Quem dá a pedra dá a que serve em menos clubes da mesa; no empate, a mais antiga da mão.
function menosUtil(D,e,m){const G=porId(D),f=i=>e.S.filter(c=>jogou(G.get(i),c)).length;return m.reduce((a,i)=>f(i)<f(a)?i:a)}
function jogaB(D,e,q,id,p){
 const m=q?e.dele:e.mao,outro=q?e.mao:e.dele,out={q,id,p,clube:p==null?null:e.pontas[p]};e.t++;
 const pega=()=>{const i=menosUtil(D,e,outro);outro.splice(outro.indexOf(i),1);m.push(i);out.recebeu=i};
 if(id==null){
  const tinha=m.filter(i=>serveEm(D,e,i));out.tipo=tinha.length?'tinha':'passou';out.tinha=tinha[0]??null; // mostra só uma, para dizer que não tem não virar consulta
  if(tinha.length){e.passes=0;pega()}else e.passes++
 }else{
  e.passes=0;const x=porId(D).get(id),c=e.pontas[p];
  if(jogou(x,c)){
   out.tipo='encaixou';out.novo=vira(x,c,e.S);m.splice(m.indexOf(id),1);
   const pd=p?[id,c,out.novo,q]:[id,out.novo,c,q];p?e.corrente.push(pd):e.corrente.unshift(pd);e.pontas[p]=out.novo
  }else{out.tipo='errou';e.erradas.push([id,c]);pega()}
 }
 e.vez=1-q;
 // acaba quando alguém fica sem pedra, quando ninguém tem mesmo o que jogar, ou no limite de jogadas
 if(!e.mao.length||!e.dele.length||e.passes>=2||e.t>=PB.max)e.fim=e.mao.length-e.dele.length<(PB.empate?0:1)?0:1;
 return out
}
// A jogada do Seu Zé: só joga o que acha que serve. Entre as que servem, costuma deixar uma ponta que ele também fecha.
function zeJoga(D,g,e){
 const r=sorte('vez',g.ze,e.t),op=[];
 for(const id of e.dele)for(const p of [0,1]){
  const c=e.pontas[p];if(p&&c===e.pontas[0])continue;if(e.erradas.some(x=>x[0]===id&&x[1]===c)||!zeAcha(D,g,id,c))continue;
  const x=porId(D).get(id),n=vira(x,c,e.S),segue=e.dele.some(o=>o!==id&&zeAcha(D,g,o,n));op.push([(segue?.6:0)+r(),id,p])
 }
 if(!op.length)return [null,null];
 op.sort((a,b)=>b[0]-a[0]);return [op[0][1],op[0][2]]
}

// ---------- C. Efeito dominó: a fila cai atrás e a pessoa põe pedra na frente até chegar ao balcão
const PC={mao:5,cabe:8,meta:10,folga:5,ini:10000,passo:300,min:7000,clubes:6,erro:2,compra:0,monte:23};
// O calendário acerta o ritmo de cada dia (k), para a mesa difícil cair mais devagar.
const passoC=(n,k=1)=>Math.max(PC.min,PC.ini-n*PC.passo)*k; // tempo entre uma queda e outra, em ms, com n pedras postas
function mesaC(D,r,uso=LIVRE){
 const S=clubesDoDia(r,PC.clubes),b=pedrasDoDia(D,r,uso,S,PC.mao+PC.monte,PC.mao+10);if(!b)return null;
 const c=doDia(b[0],S)[Math.floor(r()*2)],G=porId(D),i=b.map(e=>e[0]),mao=mistura(i.slice(0,PC.mao),r);
 return mao.filter(x=>jogou(G.get(x),c)).length>1?{clubes:S,ponta:c,mao,monte:i.slice(PC.mao)}:null
}
const inicioC=g=>({S:g.clubes,k:g.k||1.1,mao:g.mao.slice(),monte:g.monte.slice(),ponta:g.ponta,postas:[],caidas:0,compras:0,erradas:[],fim:null});
const emPe=e=>PC.folga+e.postas.length-e.caidas;
function caiC(e){if(e.fim!=null)return;e.caidas++;if(emPe(e)<=0)e.fim=1}
function jogaC(D,e,id){
 const x=porId(D).get(id),c=e.ponta,out={id,clube:c};
 if(!jogou(x,c)){out.tipo='errou';e.erradas.push([id,c]);for(let k=0;k<PC.erro;k++)caiC(e);return out}
 out.tipo='encaixou';out.novo=vira(x,c,e.S);e.postas.push([id,c,out.novo]);e.ponta=out.novo;
 const i=e.mao.indexOf(id);if(e.postas.length>=PC.meta){e.mao.splice(i,1);e.fim=0;return out}
 // a mão volta a ter cinco: entra a próxima do monte
 out.comprou=e.mao.length<=PC.mao?e.monte.shift():null;if(out.comprou!=null)e.mao[i]=out.comprou;else e.mao.splice(i,1);
 return out
}
// Com a mão cheia, só compra se ninguém dela servir: assim ninguém fica sem saída.
function compraC(D,e){if(e.mao.length>=PC.cabe&&e.mao.some(i=>jogou(porId(D).get(i),e.ponta)))return null;const id=e.monte.shift();if(id==null)return null;e.mao.push(id);e.compras++;for(let k=0;k<PC.compra;k++)caiC(e);return id}
return {PA,norm,sorte,mistura,N,MINIMO,doDia,jogou,clubes,vira,porId,peso,veterano,PECAS,SOBRAS,serveNaPedra,pedrasDe,jeitos,solucao,mesaA,mesaB,serveEm,zeAcha,inicioB,jogaB,zeJoga,PC,compraC,PB,passoC,mesaC,inicioC,emPe,caiC,jogaC}
})();
// Nestas fotos a camisa ou o fundo vermelho entregaria o clube. Durante o jogo fica o rosto recortado, sem fundo, ou um recorte mais fechado, que deixa a camisa de fora. Ninguém que tem foto fica com a silhueta (pedido do Marcos, 23/12/2026).
const RECORTADO=new Set([2381,2395,5398,2383,808,645,540,508,631,853,702,858,534,600]);
// número: [recorte do índice quando este foi escolhido, recorte fechado]. Se a foto mudar, o fechado não vale mais e fica o do índice.
const FECHADO={2412:['344,14,428',[372,20,355]],2545:['420,144,277',[436,150,236]],5491:['492,43,343',[500,82,232]]},fechado=id=>FECHADO[id]&&TEM_FOTOS&&FOTOS.h[id]?.slice(5).join()===FECHADO[id][0]?FECHADO[id][1]:undefined,rostoD=(id,tam='')=>RECORTADO.has(id)?'<i class="retrato tem so-rosto recorte '+tam+'" data-j="'+id+'"><img alt="" decoding="async" draggable="false" src="zz_claude_rostos/'+(typeof ROSTO_NOVO!=='undefined'&&ROSTO_NOVO[id]||id)+'.webp" onerror="semFoto(this)"></i>':foto(id,'jogo','h',tam,fechado(id));
// ---------- peças do Dominó de Boteco e do Efeito Dominó
const MDO=MotorDomino,pessoaD=id=>MDO.porId(D).get(id),nomeD=id=>pessoaD(id)[1],noD=c=>'no '+time(c);
const DIA1=20809; // 22/12/2026
const doCalendario=n=>D.dias[((n-DIA1)%D.dias.length+D.dias.length)%D.dias.length];
const comNome=(id,tam='')=>{const e=pessoaD(id);return rostoD(id,tam)+'<span>'+esc(e[1])+(e[2]?'<small>'+idadeDe(id,e[2])+'</small>':'')+'</span>'};
function fichaD(id,c){
 const e=pessoaD(id),aviso=c==null?'':'<p class="veredito">'+(MDO.jogou(e,c)?'Jogou ':'Sem nenhum registro ')+esc(noD(c))+'.</p>';
 // Na base do site, a ficha é a de sempre, com as fontes e os números de hoje. Nas outras, a dos dados do jogo.
 if(isHB&&byId[id]){profile(id);return modal.querySelector('.ficha-topo')?.insertAdjacentHTML('afterend',aviso)}
 openBox(esc(e[1]),fotoFicha(id,e[1],e[2]?idadeDe(id,e[2]):'','h')+aviso+e[3].map(([c,a,b,j])=>'<div class="row"><b>'+clube(c)+'</b><span>'+anos(a,b)+', '+plural(j,'jogo','jogos')+'</span></div>').join('')+'<p>Os jogos são o mínimo comprovado no banco. Conferir '+(e[4]?'no '+linkTM(e[4]):'na '+link(e[6],'Wikipedia'))+'.</p>')
}
const caixaDe=q=>{const n=typeof q==='string'?$(q):q;return n?.getBoundingClientRect()};
// Leva um elemento já no lugar novo desde o lugar antigo.
const vemDe=(el,r,ms=340,op={})=>{const n=caixaDe(el);if(el&&r&&n)return anima(el,[{transform:'translate('+(r.left+r.width/2-n.left-n.width/2)+'px,'+(r.top+r.height/2-n.top-n.height/2)+'px) scale('+Math.min(1.6,r.width/n.width).toFixed(2)+')',zIndex:9},{transform:'none',zIndex:9}],ms,op)};
// Cópia da carta que vai até o alvo, bate e volta: é o erro acontecendo.
function bateEVolta(r,alvo,html,volta){
 const a=caixaDe(alvo);if(!r||!a||calmo())return;const f=document.createElement('div');f.className='novos fantasma'+(atual()?.classe==='dv-c'?' de-c':'');f.innerHTML=html;f.setAttribute('aria-hidden','true');
 Object.assign(f.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});document.body.append(f);
 const d=(x,y,z='')=>'translate('+x+'px,'+y+'px) '+z,x=a.left+a.width/2-r.left-r.width/2,y=a.top+a.height/2-r.top-r.height/2,v=volta?[volta.left-r.left,volta.top-r.top]:[0,0];
 f.animate([{transform:d(0,0)},{transform:d(x,y),offset:.32},{transform:d(x-9,y,'rotate(-5deg)'),offset:.42},{transform:d(x+9,y,'rotate(5deg)'),offset:.52},{transform:d(x,y),offset:.62},{transform:d(v[0],v[1])}],{duration:900,easing:'ease-in-out'}).finished.then(()=>f.remove(),()=>f.remove())
}
const cartaD=(id,i,extra='',cls='')=>'<button class="na-mao '+cls+'" data-a="'+(s.done?'ver':'naMao')+'" data-v="'+(s.done?id:i)+'" data-id="'+id+'" '+extra+'><b>'+comNome(id)+'</b></button>';

// ---------- 10. Dominó de Boteco, contra o Seu Zé
const domino={id:'domino-de-boteco',classe:'dv-b',nome:'Dominó de Boteco',versao:4,unidade:6,
 chamada:'Encaixe quem jogou no clube da ponta.',
 regra:'Encaixe quem jogou no clube de uma das pontas. Errou, recebe uma pedra do Seu Zé.',
 passos:['Escolha um jogador da sua mão e uma das duas pontas. Se ele jogou no clube da ponta, a pedra encaixa.','A pedra vira e mostra outro clube dele, que passa a ser a ponta nova: entre os oito clubes do dia, o que ele mais defendeu.','Errou? Você recebe uma pedra do Seu Zé e perde a vez. Para ele vale igual.','Não tem ninguém? Toque em Não tenho. Se tinha, recebe uma pedra também.','A mão do Seu Zé fica aberta. Pense na ponta que você deixa: se ele não souber fechar, erra e pega uma pedra sua.','Ganha quem ficar sem pedra. Se ninguém tiver o que jogar, ganha quem tem menos. No empate, a vitória é sua.'],
 fonte:'Só entram jogadores com carreira sem lacuna conhecida. O clube que a pedra mostra é passagem confirmada, com 10 jogos ou mais.',
 sortear:n=>{if(mode==='dia')return doCalendario(n);for(let t=0;;t++){const x=MDO.mesaB(D,MDO.sorte('treinoB',n,t));if(x)return x}},
 inicio(){s.e=MDO.inicioB(g);s.mao=null;s.log=[];s.fala='Pode começar, freguês. Hoje eu jogo de mão aberta.';s.humor='ri'},
 // corrente: distribui as pedras em fileiras que vão e voltam, no maior tamanho que couber
 arruma(){
  const m=$('.corrente');if(!m)return;const W=m.clientWidth,H=m.clientHeight,l=[...m.children],n=l.length;let h=estreita()?40:74,w,cols,lin,rot;
  for(;h>14;h--){rot=h>=30?15:h>=24?13:0;w=h*2+4;cols=Math.max(1,Math.floor((W+6)/(w+6)));lin=Math.ceil(n/cols);if(lin*(h+rot+7)-7<=H)break}
  cols=Math.min(cols,n);const x0=(W-cols*(w+6)+6)/2,y0=Math.max(0,(H-lin*(h+rot+7)+7)/2);m.style.setProperty('--h',h+'px');m.classList.toggle('sem-nome',!rot);
  l.forEach((p,i)=>{const r=Math.floor(i/cols),c=i%cols,v=r%2;p.style.left=x0+(v?cols-1-c:c)*(w+6)+'px';p.style.top=y0+r*(h+rot+7)+'px';p.style.width=w+'px';p.classList.toggle('volta',!!v)})
 },
 tela(){
  const e=s.e,minha=!s.done&&e.vez===0,sel=s.mao;
  const pontas=[0,1].map(p=>'<button class="ponta lado'+p+(sel!=null?' chama':'')+'" data-a="naPonta" data-v="'+p+'" '+(minha?'':'disabled')+' aria-label="Ponta '+(p?'direita':'esquerda')+': '+esc(time(e.pontas[p]))+'">'+escudo(e.pontas[p])+'<b>'+esc(time(e.pontas[p]))+'</b></button>');
  const corrente='<div class="corrente" aria-label="Mesa">'+e.corrente.map(([id,a,b,q],i)=>'<button class="pd'+(q===1?' dele':q===0?' minha':'')+(i===0?' ini':'')+(i===e.corrente.length-1?' ult':'')+'" data-a="ver" data-v="'+id+'" data-k="'+id+'" aria-label="'+esc(nomeD(id)+': '+time(a)+' e '+time(b))+'"><span class="metades">'+escudo(a)+escudo(b)+'</span><small>'+esc(nomeD(id))+bandeiras(id)+'</small></button>').join('')+'</div>';
  const dele='<div class="mao-dele" aria-label="Mão do Seu Zé">'+e.dele.map(id=>{const x=pessoaD(id);return (s.done?'<button data-a="ver" data-v="'+id+'"':'<span')+' class="ficha-ze" data-id="'+id+'">'+rostoD(id)+'<i>'+esc(x[1])+(x[2]?' <small>'+idadeDe(id,x[2])+'</small>':'')+'</i></'+(s.done?'button':'span')+'>'}).join('')+'</div>';
  const mao='<div class="mao m'+Math.min(e.mao.length,12)+'">'+e.mao.map((id,i)=>cartaD(id,i,'aria-pressed="'+(sel===id)+'"'+(minha||s.done?'':' disabled'),e.erradas.some(x=>x[0]===id&&e.pontas.every(c=>e.erradas.some(y=>y[0]===id&&y[1]===c)))?'riscada':'')).join('')+'</div>';
  const hoje='<div class="hoje-na-mesa"><span>Clubes de hoje</span>'+g.clubes.map(c=>escudo(c)).join('')+'</div>';
  const placar='<div class="disputa"><div class="'+(minha?'vez':'')+'"><b>Você</b><span class="placa">'+e.mao.length+'</span></div><small>pedras</small><div class="'+(!s.done&&!minha?'vez':'')+'"><b>Seu Zé</b><span class="placa">'+e.dele.length+'</span></div></div>';
  return [placar+(s.done?'<p class="legenda">Toque em uma pedra para ver as passagens e a fonte.</p>':'<p class="fala" role="status">'+this.dica()+'</p>'+botao('naoTenho','Não tenho','light',minha?'':'disabled')),
   '<div class="mesa-ze"><div class="ze"><canvas width="48" height="48" data-ze="'+s.humor+'" aria-hidden="true"></canvas><div class="canto-ze"><p class="balao-ze" role="status">'+esc(s.fala)+'</p>'+dele+'</div></div><div class="tampo">'+pontas[0]+corrente+pontas[1]+hoje+'</div>'+mao+'</div>']
 },
 dica(){const e=s.e;if(e.vez)return 'Vez do Seu Zé';if(s.mao!=null)return 'Em qual ponta '+esc(nomeD(s.mao))+' encaixa?';return s.aviso?esc(s.aviso):'Quem jogou '+esc(noD(e.pontas[0]))+' ou '+esc(noD(e.pontas[1]))+'?'},
 ver(id){fichaD(id)},
 depois(){
  desenharZe();this.arruma();if(!this.ouve){this.ouve=1;addEventListener('resize',()=>{if(k>=PRIMEIRO&&atual()===this)this.arruma()})}
  if(s.done)return;
  if(s.e.vez===0)cadaUm('.na-mao',b=>arrastavel(b,b,n=>n.closest('.ponta'),c=>this.joga(+b.dataset.id,+c.dataset.v)));
  else espera(()=>this.zeVez(),1500)
 },
 naMao(i){const id=s.e.mao[i];s.mao=s.mao===id?null:id;s.aviso='';salva('.na-mao[data-v="'+i+'"]')},
 naPonta(p){if(s.mao==null)return toast('Escolha antes um jogador da sua mão.');this.joga(s.mao,p)},
 naoTenho(){this.faz(0,null,null)},
 joga(id,p){
  const c=s.e.pontas[p];if(s.e.erradas.some(x=>x[0]===id&&x[1]===c)){s.mao=null;redesenhar();return toast(nomeD(id)+' não jogou '+noD(c)+'. Você já tentou.','erro')}
  this.faz(0,id,p)
 },
 // Uma jogada, de quem for: muda o estado, grava, e só então mostra o movimento.
 faz(q,id,p){
  const e=s.e;if(s.done||e.vez!==q)return;
  const onde=x=>caixaDe('.na-mao[data-id="'+x+'"]')||caixaDe('.ficha-ze[data-id="'+x+'"]'),antes=new Map([...e.mao,...e.dele].map(x=>[x,onde(x)])),pedras=new Map([...document.querySelectorAll('.pd')].map(n=>[n.dataset.k,caixaDe(n)])),carta=id!=null&&$('[data-id="'+id+'"]')?.outerHTML;
  const o=MDO.jogaB(D,e,q,id,p),N=id!=null?nomeD(id):'',R=o.recebeu!=null?nomeD(o.recebeu):'';s.mao=null;s.log.push(q?({encaixou:'z',errou:'x',tinha:'x',passou:'-'})[o.tipo]:({encaixou:'e',errou:'r',tinha:'r',passou:'p'})[o.tipo]);
  const porta=o.tinha!=null?e.pontas.find(c=>MDO.jogou(pessoaD(o.tinha),c)):null,fr=l=>l[(g.ze+e.t)%l.length];
  if(q===0){
   s.humor=o.tipo==='encaixou'?'normal':o.tipo==='passou'?'pensa':'ri';
   s.fala=o.tipo==='encaixou'?fr(['Essa eu conhecia.','Boa. Deixa comigo.','Hum. Encaixou.','Tá sabendo, hein?'])+(e.mao.length===1?' Só falta uma sua!':''):o.tipo==='errou'?N+' não jogou '+noD(o.clube)+'! Leva '+R+' de presente.':o.tipo==='tinha'?'Tinha sim! '+nomeD(o.tinha)+' jogou '+noD(porta)+'. Leva '+R+'.':'É, não tinha mesmo. Passou limpo.';
   s.aviso=''
  }else{
   s.humor=o.tipo==='encaixou'?e.dele.length<=1?'grita':'ri':'triste';
   s.fala=o.tipo==='encaixou'?N+' jogou '+noD(o.clube)+'. '+(e.dele.length===1?'Só falta uma!':'Agora é '+time(o.novo)+'.'):o.tipo==='errou'?'Jurava que '+N+' tinha jogado '+noD(o.clube)+'. Fico com '+R+'.':o.tipo==='tinha'?'Não tenho… Opa, '+nomeD(o.tinha)+' jogou '+noD(porta)+'! Fico com '+R+'.':'Não tenho ninguém. Passo.';
   s.aviso=''
  }
  if(e.fim!=null){s.fechou=e.mao.length&&e.dele.length?(e.passes>=2?'travou':'limite'):'bateu';save();return terminar(e.fim===0)}
  salva();estouro();
  // a corrente anda, a pedra nova sai da mão, encaixa e vira a metade nova
  cadaUm('.pd',n=>{const r=pedras.get(n.dataset.k);if(r)vemDe(n,r,360)});
  if(o.tipo==='encaixou'){const n=$('.pd[data-k="'+id+'"]');vemDe(n,antes.get(id),420,{easing:'cubic-bezier(.3,1.25,.5,1)'});const m=n?.querySelectorAll('.so-escudo')[p?1:0];anima(m,[{transform:'rotateY(180deg)',filter:'brightness(0) opacity(.25)'},{transform:'rotateY(90deg)',filter:'brightness(0) opacity(.25)',offset:.5},{transform:'none',filter:'none'}],420,{delay:380});anima($('.ponta.lado'+p),[{scale:'1'},{scale:'1.09'},{scale:'1'}],260,{delay:760})}
  if(o.tipo==='errou')bateEVolta(antes.get(id),$('.ponta.lado'+p),carta,onde(id));
  if(o.recebeu!=null)vemDe($('[data-id="'+o.recebeu+'"]'),antes.get(o.recebeu),520,{delay:o.tipo==='errou'?760:200})
 },
 zeVez(){if(s.done||s.e.vez!==1)return;const [id,p]=MDO.zeJoga(D,g,s.e);this.faz(1,id,p)},
 tecla(e){const n=+e.key;if(s.e.vez)return;if(n>=1&&n<=9)app.querySelectorAll('.na-mao')[n-1]?.click();else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.naPonta(+(e.key==='ArrowRight'))}else if(e.key.toLowerCase()==='n')this.naoTenho()},
 pontos:()=>Math.max(0,6-s.e.mao.length),quase:()=>s.e.mao.length<=2,letreiro:()=>s.e.mao.length+' x '+s.e.dele.length,
 resultado(){
  const a=s.e.mao.length,b=s.e.dele.length;
  if(s.desistiu)return ['O Seu Zé levou essa','Você saiu com '+plural(a,'pedra','pedras')+' na mão, e ele com '+b+'.'];
  if(s.fechou==='bateu')return s.win?['O Seu Zé paga a rodada!','Você ficou sem pedra, e ele com '+b+'.']:['O Seu Zé bateu primeiro','Ele ficou sem pedra, e você com '+a+'.'];
  return [s.win?'O Seu Zé paga a rodada!':'O Seu Zé levou essa',(s.fechou==='travou'?'A mesa travou: ninguém tinha o que jogar. ':'Acabaram as jogadas. ')+'Você com '+a+', ele com '+b+(a===b?'. Empate é seu.':'.')]
 },
 partilha(){return '🍻 '+(s.win?'Ganhei do Seu Zé':'O Seu Zé ganhou')+', '+s.e.mao.length+' x '+s.e.dele.length+' pedras\n'+s.log.filter(x=>'erp'.includes(x)).map(x=>({e:'🟢',r:'🔴',p:'⚪'}[x])).join('')}
};


// ---------- Efeito Dominó
// Desde 24/12/2026 no dia, e já no treino, a pedido do Marcos: além da fila que cai, há um tempo total. Zerou, perdeu.
const LIMITE_EFEITO=75000,semLimite=()=>mode==='dia'&&key.slice(0,10)<'2026-12-24';
const efeito={id:'efeito-domino',classe:'dv-c',nome:'Efeito Dominó',versao:1,unidade:10,
 chamada:'Ponha pedra na frente antes que a fila te alcance.',
 regra:'A fila está caindo. Toque em quem jogou no clube da ponta e ponha 10 pedras em <b>75 segundos</b>, antes que ela te alcance.',
 passos:['Toque em alguém que jogou no clube da ponta. A pedra fica de pé na frente da fila.','A pedra mostra outro clube dele, que é a ponta nova: entre os seis clubes do dia, o que ele mais defendeu.','Atrás, a fila cai de tempo em tempo, cada vez mais depressa. Errar derruba duas pedras.','Não conhece ninguém? Compre outra pedra. Não derruba nada, mas o tempo corre.','Com 10 pedras a fila chega ao balcão e você ganha. Se todas caírem, ou se passarem 75 segundos, acabou.'],
 fonte:'Só entram jogadores com carreira sem lacuna conhecida. O clube que a pedra mostra é passagem confirmada, com 10 jogos ou mais.',
 sortear:n=>{efeito.vivo=false;if(mode==='dia')return doCalendario(n);for(let t=0;;t++){const x=MDO.mesaC(D,MDO.sorte('treinoC',n,t));if(x)return x}},
 inicio(){s.e=MDO.inicioC(g);s.anda=false;s.resta=MDO.passoC(0,s.e.k);s.gasto=0;s.log=[]},
 fila(){
  const e=s.e,F=MDO.PC.folga,T=F+MDO.PC.meta;let h='';
  for(let i=0;i<T;i++){const p=e.postas[i-F],caiu=i<e.caidas,tem=i<F||p;
   h+='<span class="dm '+(caiu?'caiu':tem?'pe':'vaga')+(i===e.caidas&&tem?' prox':'')+(i===F+e.postas.length-1?' frente':'')+'" data-n="'+i+'">'+(tem?p?escudo(p[2]):'<i></i>':'')+'</span>'}
  return '<div class="fila-c" role="img" aria-label="'+e.postas.length+' de '+MDO.PC.meta+' pedras postas, '+MDO.emPe(e)+' de pé">'+h+'<span class="balcao-c"><b>Balcão</b></span></div>'
 },
 tela(){
  const e=s.e,serve=id=>MDO.jogou(pessoaD(id),e.ponta),oculta=!s.done&&!s.anda;
  const mao='<div class="mao m'+e.mao.length+'">'+e.mao.map((id,i)=>oculta?'<span class="na-mao verso" aria-hidden="true"></span>':cartaD(id,i,'',s.done?serve(id)?'servia':'':e.erradas.some(x=>x[0]===id)?'riscada':'')).join('')+'</div>';
  const alvoC='<div class="ponta-c">'+(oculta?'<b>'+(e.postas.length||e.caidas?'Jogo parado':'A fila começa a cair quando você começar')+'</b>'+botao('comecar',e.postas.length||e.caidas?'Continuar':'Começar','primary'):escudo(e.ponta)+'<b>'+(s.done?'A última ponta era '+esc(time(e.ponta)):'Quem jogou '+esc(noD(e.ponta))+'?')+'</b>')+'</div>';
  const hoje='<div class="hoje-na-mesa"><span>Clubes de hoje</span>'+g.clubes.map(c=>escudo(c)).join('')+'</div>';
  if(s.done)return ['<p class="legenda">Toque em um nome para ver as passagens e a fonte.</p>','<div class="efeito">'+this.fila()+'<div class="postas">'+e.postas.map(([id,a,b])=>'<button data-a="ver" data-v="'+id+'">'+escudo(a)+'<b>'+esc(nomeD(id))+bandeiras(id)+'</b>'+escudo(b)+'</button>').join('')+'</div>'+(e.mao.length&&!s.win?'<h3>Na ponta '+esc(time(e.ponta))+(e.mao.some(serve)?', serviam os verdes':', ninguém da mão servia')+'</h3>':'')+mao+'</div>'];
  const cheia=e.mao.length>=MDO.PC.cabe&&e.mao.some(serve);
  return ['<div class="tempo" aria-hidden="true"><i id="corre"></i><span>'+(oculta?'Parado':'Próxima queda')+'</span></div>'+(semLimite()?'':'<div class="total-c"><span class="placa" id="falta-c">'+this.faltam()+'</span><span class="longa"> segundos</span><span class="curta">s</span></div>')+'<div class="erros"><span class="placa" id="gasto">'+e.postas.length+'</span> de '+MDO.PC.meta+'</div>'+botao('comprar',cheia?'Alguém aí serve':'Comprar pedra','light',oculta||cheia||!e.monte.length?'disabled':''),
   '<div class="efeito">'+this.fila()+alvoC+hoje+mao+'</div>']
 },
 ver(id){fichaD(id)},
 depois(){
  if(s.done)return;
  if(!this.ouve){this.ouve=1;const parou=()=>{if(k>=PRIMEIRO&&atual()===this&&s&&!s.done&&s.anda&&(document.hidden||modal.open)){s.anda=false;salva()}};document.addEventListener('visibilitychange',parou);}
  // Recarregou no meio: o jogo volta parado, com a mão virada para baixo.
  if(s.anda&&!this.vivo){s.anda=false;save();return redesenhar()}
  if(!s.anda)return;
  cadaUm('.na-mao',b=>arrastavel(b,b,n=>n.closest('.ponta-c'),()=>this.poe(+b.dataset.id)));
  let ant=performance.now(),grava=0;const id=setInterval(()=>{
   if(s.done||!s.anda)return;if(modal.open){s.anda=false;return salva()}const t=performance.now(),d=Math.min(400,t-ant);ant=t;s.resta-=d;s.gasto+=d;grava+=d;if(!semLimite()&&s.gasto>=LIMITE_EFEITO){s.gasto=LIMITE_EFEITO;s.zerou=1;save();return terminar(false)}this.barra();if(grava>900){grava=0;save()}
   if(s.resta<=0){MDO.caiC(s.e);s.resta=MDO.passoC(s.e.postas.length,s.e.k);const n=s.e.caidas-1;if(s.e.fim!=null){save();return terminar(false)}this.tomba([n])}
  },80);relogios.push(id);this.barra()
 },
 faltam:()=>Math.max(0,Math.ceil((LIMITE_EFEITO-(s.gasto||0))/1000)),
 barra(){const q=$('#falta-c'),f=''+this.faltam();if(q&&q.textContent!==f){q.textContent=f;q.classList.toggle('acaba',+f<=10)}const T=MDO.passoC(s.e.postas.length,s.e.k),p=Math.max(0,s.resta/T),b=$('#corre'),n=$('.dm.prox');if(b){b.style.width=p*100+'%';b.classList.toggle('fim',MDO.emPe(s.e)<=2)}if(n)n.style.rotate=p<.45?(Math.sin(performance.now()/60)*4*(1-p)).toFixed(1)+'deg':''},
 // Só troca as pedras que caíram, sem refazer a tela: a carta que a pessoa ia tocar não sai do lugar.
 tomba(l){save();const f=$('.fila-c');if(!f)return;f.outerHTML=this.fila();l.forEach((n,i)=>anima($('.dm[data-n="'+n+'"]'),[{transform:'rotate(0)'},{transform:'rotate(66deg)'}],280,{delay:i*130,easing:'cubic-bezier(.6,0,1,.7)'}));anima($('.dm.prox'),[{transform:'rotate(0)'},{transform:'rotate(5deg)'},{transform:'rotate(0)'}],240,{delay:240})},
 comecar(){this.vivo=true;s.anda=true;salva('.na-mao');cadaUm('.na-mao',(b,i)=>virar(b,i*50))},
 naMao(i){this.poe(s.e.mao[i])},
 poe(id){
  const e=s.e;if(!s.anda||s.done||!e.mao.includes(id))return;const c=e.ponta;
  if(e.erradas.some(x=>x[0]===id)){redesenhar();return toast(nomeD(id)+' não jogou '+noD(c)+'. Você já tentou.','erro')}
  const de=caixaDe('.na-mao[data-id="'+id+'"]'),carta=$('.na-mao[data-id="'+id+'"]')?.outerHTML,cai=e.caidas,o=MDO.jogaC(D,e,id);
  if(o.tipo==='errou'){
   s.log.push('r');s.porque=nomeD(id)+' não jogou '+noD(c);
   if(e.fim!=null){save();return terminar(false)}
   salva();toast(s.porque+'. Caíram duas pedras.','erro');bateEVolta(de,$('.ponta-c'),carta);this.tomba([cai,cai+1].filter(n=>n<e.caidas));return
  }
  s.log.push('e');s.resta=Math.min(s.resta,MDO.passoC(e.postas.length,e.k));clearNotice();
  if(e.fim!=null){save();return terminar(true)}
  salva('.na-mao');const n=$('.dm.frente');vemDe(n,de,340,{easing:'cubic-bezier(.3,1.25,.5,1)'});anima($('.ponta-c .so-escudo'),[{transform:'rotateY(180deg)',filter:'brightness(0) opacity(.25)'},{transform:'rotateY(90deg)',filter:'brightness(0) opacity(.25)',offset:.5},{transform:'none',filter:'none'}],320);
  if(o.comprou!=null)virar($('.na-mao[data-id="'+o.comprou+'"]'),120)
 },
 comprar(){const id=MDO.compraC(D,s.e);if(id==null)return;s.log.push('c');salva('[data-a="comprar"]');virar($('.na-mao[data-id="'+id+'"]'))},
 tecla(e){const n=+e.key;if(!s.anda){if(e.key==='Enter'&&document.activeElement.tagName!=='BUTTON')this.comecar();return}if(n>=1&&n<=9)app.querySelectorAll('.na-mao')[n-1]?.click();else if(e.key.toLowerCase()==='c')this.comprar()},
 pontos:()=>s.e.postas.length,quase:()=>s.e.postas.length>=7,letreiro:()=>s.e.postas.length+' de 10',
 resultado(){const n=s.e.postas.length,t=Math.round((s.gasto||0)/1000),r=s.log.filter(x=>x==='r').length;return s.win?[r?'Chegou ao balcão!':'Chegou sem errar!','Dez pedras em '+t+' segundos, com '+plural(r,'erro','erros')+' e '+plural(MDO.emPe(s.e),'pedra','pedras')+' de folga.']:[s.desistiu?'A fila ficou no meio':s.zerou?'O tempo acabou':'A fila te alcançou',n+' de 10 pedras em '+t+' segundos'+(s.log.at(-1)==='r'&&s.porque&&!s.desistiu?'. No fim, '+s.porque:'')+'.']},
 partilha(){return '🍺 '+(s.win?'Cheguei ao balcão em '+Math.round(s.gasto/1000)+' s':'A fila me alcançou na '+(s.e.postas.length+1)+'ª')+'\n'+s.log.map(x=>({e:'🟢',r:'🔴',c:'⚪'}[x])).join('')}
};
// ---------- 10. Dominó de Boteco, a regra antiga: só reabre o resultado de quem já tinha terminado
const dominoAntigo={id:'domino-de-boteco',nome:'Dominó de Boteco',versao:3,unidade:6,
 chamada:'Seis pedras, nove jogadores. Quem serve onde?',
 regra:'Ponha em cada pedra alguém que jogou nos dois clubes. Três jogadores sobram.',
 passos:['Cada pedra tem dois clubes. Arraste o jogador até a pedra, ou toque nele e depois nela.','Cuidado: tem jogador que serve em mais de uma pedra, e só um arranjo fecha as seis.','Mexa à vontade. Arraste de uma pedra para outra para trocar os dois, ou de volta para a mão.','Com as seis cheias, bata na mesa. Verde serve, vermelho não. Mas uma verde pode estar ocupando o lugar de outro.','São três batidas.'],
 fonte:'Só entram os 12 grandes e jogadores com carreira sem lacuna conhecida no banco.',
 sortear:n=>Motores.domino(D,n),
 inicio(){Object.assign(s,{postos:[null,null,null,null,null,null],marca:{},nao:{},hist:[],mao:null,pedra:null})},
 livres:()=>g.mao.map((_,i)=>i).filter(i=>!s.postos.includes(i)),
 rotulo:e=>rosto(e[0])+'<span>'+esc(e[1])+(e[2]?'<small>'+idadeDe(e[0],e[2])+'</small>':'')+'</span>',
 serve:(j,i)=>Motores.serveNaPedra(Motores.mascara(g.mao[j]),g.fila,i),
 cheia:()=>s.postos.every(x=>x!=null),
 tela(){
  const f=g.fila;
  const mesa='<div class="mesa">'+[0,1,2,3,4,5].map(i=>{
   const j=s.done?g.lugar.indexOf(i):s.postos[i],m=s.marca[i],acertou=s.done&&s.hist.length&&s.fim[i]===j;
   return '<button class="pedra '+(s.done?acertou?'posta':'faltou':j==null?s.pedra===i?'nova vazia':'vazia':m===1?'posta':m===0?'errada':'cheia')+'" data-a="'+(s.done?'ver':'naPedra')+'" data-v="'+(s.done?j:i)+'" data-p="'+i+'" aria-label="'+esc(time(f[i])+' e '+time(f[i+1])+(j!=null?', '+g.mao[j][1]+(s.done?'':m===1?', serve':m===0?', não serve':''):', vazia'))+'">'+escudo(f[i])+'<b>'+(j!=null?this.rotulo(g.mao[j]):'?')+'</b>'+escudo(f[i+1])+'</button>'}).join('')+'</div>';
  const cartas=l=>'<div class="mao">'+l.map(i=>'<button class="na-mao" data-a="'+(s.done?'ver':'naMao')+'" data-v="'+i+'" aria-pressed="'+(s.mao===i)+'"><b>'+this.rotulo(g.mao[i])+'</b></button>').join('')+'</div>';
  if(s.done)return ['<p class="legenda">Toque em qualquer um para ver as passagens e a fonte.</p>','<div class="boteco">'+mesa+'<div><h3>Sobravam</h3>'+cartas(g.mao.map((_,i)=>i).filter(i=>g.lugar[i]<0))+'</div></div>'];
  const faltam=s.postos.filter(x=>x==null).length,igual=s.hist.length&&this.cheia()&&s.hist.at(-1).join()===s.postos.join();
  return ['<p class="fala" role="status">'+this.fala(faltam,igual)+'</p>'+botao('bater',faltam?'Faltam '+plural(faltam,'pedra','pedras'):igual?'Mexa em alguma pedra':'Bater na mesa','primary','id="bater" '+(faltam||igual?'disabled':''))+'<div class="erros"><span class="placa" id="gasto">'+s.hist.length+'</span> de 3 batidas</div>',
   '<div class="boteco">'+mesa+cartas(this.livres())+'</div>']
 },
 fala(faltam,igual){
  if(s.pedra!=null)return 'Quem jogou no '+esc(time(g.fila[s.pedra]))+' e no '+esc(time(g.fila[s.pedra+1]))+'?';
  if(s.mao!=null)return 'Onde entra '+esc(g.mao[s.mao][1])+'?';
  if(igual)return s.postos.filter((j,i)=>this.serve(j,i)).length+' de 6 servem. Às vezes uma verde também muda';
  return faltam?'Arraste cada jogador até uma pedra':'Tudo no lugar? Então bata'
 },
 ver(j){ficha(g.mao[j])},
 depois(){
  if(s.done)return;
  const pedra=(n,b)=>{const c=n.closest('.pedra');return c!==b&&c};
  cadaUm('.na-mao',b=>arrastavel(b,b,n=>pedra(n),c=>this.encaixa(+b.dataset.v,+c.dataset.p)));
  cadaUm('.pedra',b=>{const i=+b.dataset.p;if(s.postos[i]!=null)arrastavel(b,b.querySelector('b'),n=>pedra(n,b)||n.closest('.mao'),c=>this.muda(i,c.dataset.p===undefined?null:+c.dataset.p))})
 },
 // Tira o jogador da pedra: vai para a mão ou para outra pedra. Se lá já tinha alguém, os dois trocam.
 muda(de,para){
  const j=s.postos[de],o=para==null?null:s.postos[para];
  if(para!=null&&s.nao[j+'-'+para]){redesenhar();return toast(g.mao[j][1]+' já deu errado nessa pedra.','erro')}
  delete s.marca[de];s.mao=s.pedra=null;s.postos[de]=o!=null&&!s.nao[o+'-'+de]?o:null;
  if(para!=null){delete s.marca[para];s.postos[para]=j}
  salva(para==null?'.na-mao[data-v="'+j+'"]':'[data-p="'+para+'"]')
 },
 naMao(i){s.mao=s.mao===i?null:i;if(s.mao!=null&&s.pedra!=null)return this.encaixa(i,s.pedra);salva()},
 naPedra(i){
  if(s.mao!=null)return this.encaixa(s.mao,i);
  if(s.postos[i]!=null){s.mao=s.postos[i];s.postos[i]=null;delete s.marca[i];s.pedra=null}else s.pedra=s.pedra===i?null:i;
  salva('[data-p="'+i+'"]')
 },
 encaixa(j,i){
  const p='[data-p="'+i+'"]',de=$('.na-mao[data-v="'+j+'"]')?.getBoundingClientRect();s.mao=s.pedra=null;
  if(s.nao[j+'-'+i]){salva(p);return toast(g.mao[j][1]+' já deu errado nessa pedra.','erro')}
  s.postos[i]=j;delete s.marca[i];salva(p);
  // O jogador sai da mão e cai no meio da pedra.
  const b=$(p+' b'),n=b?.getBoundingClientRect();if(de&&n)anima(b,[{transform:'translate('+(de.left-n.left)+'px,'+(de.top-n.top)+'px)'},{transform:'none'}],200)
 },
 bater(){
  if(!this.cheia()||s.done)return;
  s.hist.push(s.postos.slice());s.mao=s.pedra=null;let n=0;
  s.postos.forEach((j,i)=>{const ok=this.serve(j,i);n+=ok;s.marca[i]=+ok;if(!ok)s.nao[j+'-'+i]=1});
  s.fim=s.postos.slice();
  if(n===6||s.hist.length===3)return terminar(n===6);
  salva();
  // A mesa salta com a batida e as pedras viram uma a uma.
  anima($('.mesa'),[{transform:'none'},{transform:'translateY(-7px)'},{transform:'none'}],160,{easing:'ease-out'});cadaUm('.pedra',(p,i)=>virar(p,120+i*40))
 },
 tecla(e){const n=+e.key;if(n>=1&&n<=9)app.querySelectorAll('.na-mao')[n-1]?.click();else if(e.key==='Enter'&&document.activeElement.tagName!=='BUTTON')this.bater()},
 certas(){return s.hist.length?(s.fim||s.hist.at(-1)).filter((j,i)=>this.serve(j,i)).length:0},
 pontos(){return this.certas()},quase(){return this.certas()>=4},letreiro(){return this.certas()+' de 6'},
 resultado(){
  const n=s.hist.length;s.fim=s.fim||[];
  return [s.win?n===1?'Bateu de primeira!':n===2?'Bateu bonito!':'Bateu no sufoco!':'Travou a mesa',s.win?'Seis pedras fechadas na '+n+'ª batida.':this.certas()+' de 6 pedras serviam. O arranjo certo está na mesa.']
 },
 partilha(){return '🍻 '+(s.win?'Bati na '+s.hist.length+'ª de 3':'Travei a mesa')+'\n'+s.hist.map(h=>{const n=h.filter((j,i)=>this.serve(j,i)).length;return '🟢'.repeat(n)+'🔴'.repeat(6-n)}).join('\n')}
};

// ---------- 12. Passa o Bastão
const bastao={id:'passa-o-bastao',nome:'Passa o Bastão',versao:2,unidade:3,
 chamada:'O clube não pode ficar um ano sem dono.',
 regra:'Diga jogadores que, somados, passaram por todos os anos pedidos no clube. Quanto menos nomes, melhor.',
 passos:['Sai um clube e um período.','Digite um jogador. Ele pinta os anos em que esteve no clube.','Cubra todos os anos com o menor número de nomes. O jogo diz qual é o mínimo possível.','Nome que o banco não encontra no clube não conta.','Travou? O roupeiro sopra um nome, mas ele vale por dois na conta.'],
 fonte:'Conta do primeiro ao último ano com jogo registrado em cada passagem.',
 sortear:n=>Motores.bastao(D,n),
 inicio(){Object.assign(s,{lista:[],soprados:0})},
 total:()=>s.lista.length+s.soprados,
 limite:()=>g.par+4,
 cobertos(){const c=new Set();s.lista.forEach(x=>x.f.forEach(([a,b])=>{for(let y=Math.max(a,g.de);y<=Math.min(b,g.ate);y++)c.add(y)}));return c},
 regua(lista,tem){
  const N=g.ate-g.de+1,pc=y=>(y-g.de)/N*100,marca=(y,i)=>y%5===0||!i&&y%5<4||i===N-1&&y%5>1;
  return '<div class="regua"><div class="regua-anos" style="--n:'+N+'">'+Array.from({length:N},(_,i)=>{const y=g.de+i;return '<span class="'+(tem&&!tem.has(y)?'falta':'ok')+'" data-y="'+y+'"><i>'+(marca(y,i)?y:'')+'</i></span>'}).join('')+'</div>'+
  lista.map((x,n)=>'<div class="corredor">'+rosto(x.id)+'<b><span>'+esc(x.nome)+'</span>'+(x.sopro?'<small>soprado, vale 2</small>':'')+'</b><div class="pista">'+x.f.filter(([a,b])=>b>=g.de&&a<=g.ate).map(([a,b])=>{const i=Math.max(a,g.de),f=Math.min(b,g.ate);return '<i class="c'+n%6+'" style="left:'+pc(i)+'%;width:'+(f-i+1)/N*100+'%"><span>'+(f-i>=2?String(a%100).padStart(2,'0')+'–'+String(b%100).padStart(2,'0'):'')+'</span></i>'}).join('')+'</div></div>').join('')+'</div>'
 },
 tela(){
  const c=this.cobertos(),N=g.ate-g.de+1,topo=alvo(g.clube,esc(time(g.clube))+', de '+g.de+' a '+g.ate,'<small>Dá para cobrir com '+g.par+'</small>');
  if(s.done){
   const m=Motores.minimo(D,g.clube,g.de,g.ate),fonte=l=>'<p class="legenda">Conferir no Transfermarkt: '+l.map(([n,id])=>linkTM(id,n)).join(', ')+'.</p>',meus=s.lista.map(x=>[x.nome,(D.nomes.find(p=>p[0]===x.id)||[])[12]]);
   const curta=s.win&&this.total()<=g.par,ve=curta?0:s.ve??(s.lista.length?0:1),quadro=(t,n,r,f)=>'<section class="quadro-regua'+(ve===n?' na-vez':'')+'"><h3>'+t+'</h3>'+r+f+'</section>';
   return [topo+(curta?'':'<div class="lados so-estreita" role="group" aria-label="Qual pista ver">'+botao('trocaPista','A sua','lado','aria-pressed="'+(ve===0)+'"',0)+botao('trocaPista','Dava com '+g.par,'lado','aria-pressed="'+(ve===1)+'"',1)+'</div>'),
    '<div class="reguas">'+quadro('A sua pista',0,this.regua(s.lista,c),meus.length?fonte(meus):'')+(curta?'':quadro('Dava com '+g.par,1,this.regua(m[2].map(f=>({id:f[2][0],nome:f[2][1],f:[[f[0],f[1]]]})),null),fonte(m[2].map(f=>[f[2][1],f[2][12]]))))+'</div>']
  }
  return [topo+campoPalpite(s.lista.length?'Cobertos '+c.size+' de '+N+' anos':'Comece por qualquer ano','Nome ou apelido')+gasto(this.total(),this.limite()+' na conta')+botao('soprar','Pedir ao roupeiro (vale 2)','text',this.total()+2>this.limite()?'disabled':''),
   this.regua(s.lista,c)]
 },
 trocaPista(n){s.ve=+n;pintar()},
 faixas(p){const x=(p[11]||[]).find(f=>f[0]===g.clube),r=[];if(x)for(let i=1;i<x.length;i+=2)r.push([x[i],x[i+1]]);return r},
 disse(r){
  const no=time(g.clube),c=this.cobertos();
  // Vale quem foi escolhido. Se ele não cobre nada, tenta os homônimos: fica o que mais ajuda a cobrir.
  const op=r.ps.map(p=>({id:p[0],nome:p[1],f:this.faixas(p)})).filter(x=>x.f.length).map(x=>{let n=0,d=0;x.f.forEach(([a,b])=>{for(let y=Math.max(a,g.de);y<=Math.min(b,g.ate);y++){d++;if(!c.has(y))n++}});return {...x,n,d}}).sort((a,b)=>!!b.n-!!a.n||r.eles.some(p=>p[0]===b.id)-r.eles.some(p=>p[0]===a.id)||b.n-a.n);
  if(!op.length)return avisar('Não encontrei jogo de '+r.nome+' pelo '+no+'. Não entra na conta.');
  const x=op[0];
  if(s.lista.some(l=>l.id===x.id))return avisar(r.nome+' já está na pista.');
  if(!x.d)return avisar(r.nome+' jogou no '+no+' em outra época: '+x.f.map(([a,b])=>anos(a,b)).join(', ')+'. Não entra na conta.');
  if(!x.n)return avisar('Os anos de '+r.nome+' já têm dono. Não entra na conta.');
  this.entra(x)
 },
 entra(x){
  const antes=this.cobertos();
  s.lista.push({id:x.id,nome:x.nome,f:x.f,...(x.sopro?{sopro:1}:{})});save();
  if(this.cobertos().size===g.ate-g.de+1)return terminar(this.total()<=g.par+2);
  if(this.total()>=this.limite())return terminar(false);
  redesenhar();
  // A faixa corre da esquerda para a direita e acende os anos por onde passa.
  const ult=[...app.querySelectorAll('.corredor')].at(-1);ult?.querySelectorAll('.pista i').forEach(i=>anima(i,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],360,{easing:'linear'}));
  let n=0;cadaUm('.regua-anos .ok',el=>{if(!antes.has(+el.dataset.y))virar(el,Math.min(300,n++*25))})
 },
 soprar(){
  const c=this.cobertos();let y=g.de;while(c.has(y))y++;
  const m=Motores.minimo(D,g.clube,y,g.ate),f=m&&m[2][0];if(!f)return;
  s.soprados++;this.entra({id:f[2][0],nome:f[2][1],f:this.faixas(f[2]),sopro:1});if(!s.done)avisar('O roupeiro lembrou de '+f[2][1]+'.',true)
 },
 completo(){return this.cobertos().size===g.ate-g.de+1},
 // Três pontos no mínimo, menos um por nome a mais.
 pontos(){return s.win?Math.max(1,3-(this.total()-g.par)):0},quase(){return this.completo()||this.cobertos().size/(g.ate-g.de+1)>=.8},letreiro(){return 'Com '+this.total()},
 resultado(){const t=this.total(),d=t-g.par,ok=this.completo();return [!ok?'O bastão caiu':d<=0?'No mínimo! Perfeito.':d===1?'Quase no mínimo!':'Clube coberto!',ok?'Cobriu '+(g.ate-g.de+1)+' anos com '+t+'. O mínimo era '+g.par+'.':'Cobriu '+this.cobertos().size+' de '+(g.ate-g.de+1)+' anos.']},
 partilha(){const ok=this.completo();return '🏃 '+time(g.clube)+', '+g.de+' a '+g.ate+'\n'+(ok?'Cobri com '+this.total()+' (mínimo '+g.par+')':'Cobri '+this.cobertos().size+' de '+(g.ate-g.de+1)+' anos')}
};

// ---------- Seu Zé, com o balão. Ele aparece em Duvido! e no Truco.
const ze=(t,humor='normal')=>'<div class="ze"><canvas width="48" height="48" data-ze="'+humor+'" aria-hidden="true"></canvas><p class="balao-ze" role="status">'+t+'</p></div>';
const desenharZe=humor=>cadaUm('[data-ze]',c=>seuZe(c,humor||c.dataset.ze));
const estouro=()=>anima($('.balao-ze'),[{transform:'scale(.6)'},{transform:'scale(1.04)',offset:.6},{transform:'none'}],200,{easing:'ease-out'});

// ---------- 11. Duvido!, com o quadro de doze nomes
const MD=MotoresDuvido,cd=id=>MD.carta(D,id);
const acaso=(...v)=>Motores.sorte('jogo',s.seed,...v); // a mesma jogada, no mesmo dia, dá sempre a mesma resposta
const jogos1=n=>plural(n,'jogo','jogos'),noPais=p=>({'Estados Unidos':'nos Estados Unidos',Portugal:'em Portugal'}[p]||(['Japão','México','Uruguai'].includes(p)?'no ':'na ')+p);
const periodos=(a,b,l)=>(l||[[a,b]]).map(([x,y])=>anos(x,y)).join(', ').replace(/, ([^,]*)$/,' e $1');
const epocaDe=(a,b,l)=>'<span class="ep">'+periodos(a,b,l)+'</span>';
// Por que serve, ou por que não: a passagem, com anos e jogos.
function prova(t,id){
 const c=cd(id),[k,a,b]=t,cl=x=>{const y=c[5].find(z=>z[0]===x);return y&&'no '+esc(time(x))+' ('+epocaDe(y[1],y[2],y[4])+', '+jogos1(y[3])+')'},nada=x=>x+', nenhum registro.';
 if(k==='2c'){const A=cl(a),B=cl(b);return A&&B?'Jogou '+A+' e '+B+'.':'Jogou '+(A||B)+'. '+nada('No '+esc(time(A?b:a)))}
 if(k==='cp'){const A=cl(a),y=c[6].find(z=>z[0]===b),P=y&&noPais(D.paises[b])+' ('+esc(y[1])+', '+epocaDe(y[2],y[3],y[5])+', '+jogos1(y[4])+')';return A&&P?'Jogou '+A+' e '+P+'.':A?'Jogou '+A+'. '+nada(noPais(D.paises[b]).replace(/^n/,'N').replace(/^em/,'Em')):'Jogou '+P+'. '+nada('No '+esc(time(a)))}
 if(k==='cg'){const A=cl(a),o=c[5].slice().sort((x,y)=>y[3]-x[3])[0];return A?'Estrangeiro ('+esc(c[7])+'), jogou '+A+'.':'Estrangeiro ('+esc(c[7])+'), mas jogou '+cl(o[0])+'. '+nada('No '+esc(time(a)))}
 const l=(k==='rj'?[0,1,2,3]:[4,5,6,7]).map(cl).filter(Boolean);return (l.length>2?'Jogou ':'Só dois: ')+l.slice(0,-1).join(', ')+' e '+l.at(-1)+'.'
}
const fonteDe=id=>linkTM(cd(id)[4],'Conferir no Transfermarkt');
const nomeCarta=id=>{const c=cd(id);return esc(c[1])+(c[2]?' <small class="ano">('+idadeDe(id,c[2])+')</small>':'')};
function abrirFicha(id,t,ok){
 const c=cd(id);
 openBox(nomeCarta(id),'<div class="ficha-topo">'+rosto(id,'grande')+'<div><p class="veredito-ficha '+(ok?'sim':'nao')+'">'+(ok?'Serve no tema':'Não serve no tema')+'</p><p>'+prova(t,id)+'</p></div></div><h3>Passagens confirmadas</h3>'+c[5].map(([x,a,b,n,l])=>'<div class="row"><b>'+clube(x)+'</b><span>'+periodos(a,b,l)+', '+jogos1(n)+'</span></div>').join('')+c[6].map(([x,n,a,b,q,l])=>'<div class="row"><b>'+esc(n)+' ('+esc(D.paises[x])+')</b><span>'+periodos(a,b,l)+', '+jogos1(q)+'</span></div>').join('')+'<p>Aparecem os 22 clubes destes jogos e o clube principal em cada país dos temas. Os jogos são o mínimo comprovado no banco. '+fonteDe(id)+'.</p>')
}
// Falas do Seu Zé. dizer() varia e não repete a última do mesmo assunto.
function dizer(lista,...v){const i=Math.floor(acaso('fala',lista.length,...v)()*lista.length);let t=lista[i];if(s.ultima===t)t=lista[(i+1)%lista.length];s.ultima=t;return t}
const bocao=(t,humor)=>ze(t,humor);
const FALA={
 sobe:['Só isso? Eu falo X!','Moleza. X!','X, e de olho fechado!','Eu vou de X. Anota aí.','X! E ainda sobra.','Tá fraco, freguês. X.','X! Essa eu vi do alambrado.','Bota X na minha conta.','X. Pergunta pra minha patroa.'],
 pula:['Não tenho paciência: X!','Vou logo pra X.','X de uma vez, que o chope tá esquentando.'],
 abre:['Começo com X. Sobe se tiver coragem.','Pra abrir: X!','X, só pra esquentar.','Eu abro. X nomes.'],
 duvida:['Duvido! Pode falar os X.','X? Du-vi-do!','Duvido! Cadê os X?','Essa não me engana. Duvido dos X!'],
 cedo:['Duvido! Você piscou.','X? Com essa cara? Duvido!','Já ouvi essa história. Duvido!'],
 depoisDePego:['De novo, X? Já te peguei uma vez. Duvido!','Você mentiu agora há pouco. Duvido!'],
 cumpriu:['Paga a conta, freguês!','Falei que sabia!','Quarenta anos de balcão, meu filho.','Anota no caderninho.'],
 blefou:['É… o… aquele lá… deu branco!','Tá bom, me pegou. Eu inventei.','O resto eu ia lembrar amanhã.','Foi o chope que falou por mim.'],
 perdeuDuvida:['Rapaz, você sabia mesmo.','Tá certo. Respeito.','Tinha cola nessa manga aí.','Essa eu não esperava.'],
 pegouVoce:['Sabia! Bigode não se engana.','Mentira tem perna curta e joga na zaga.','Hoje não, freguês!','Aqui é balcão, não é conversa de elevador.'],
 pensa:['Hum… deixa eu pensar.','Peraí, tô contando nos dedos.','Deixa eu puxar da memória…','Calma que o bigode ajuda.']
};
const comX=(t,x)=>t.replace(/X/g,x);
const lados=()=>mode==='treino'&&!duelo?'<div class="lados" role="group" aria-label="Adversário">'+botao('adversario','Contra o Seu Zé','lado','aria-pressed="'+!s.dois+'"',0)+botao('adversario','Dois na mesa','lado','aria-pressed="'+!!s.dois+'"',1)+'</div>':'';
// Trocar de adversário abre um treino novo.
function trocarAdversario(j,d){
 if(!!d===!!s.dois||mode!=='treino'||duelo)return;parar();
 s={v:versao(k),seed:Math.floor(Math.random()*1900000)+1,picks:{},tries:[],off:0,errors:0,comecou:1};g=j.sortear(s.seed);j.zerar(!!d);save();render()
}
const placarDe=(j,vez,meio,peca)=>'<div class="disputa">'+[0,1].map(q=>'<div class="'+(vez===q?'vez':'')+'"><b>'+j.gente(q)+'</b>'+peca(q)+'</div>').join('<small>'+meio+'</small>')+'</div>';
// O tema leva os escudos e, quando fala de um país, a bandeira.
const marcasDoTema=([k,a,b])=>k==='2c'||k==='cp'||k==='cg'?'<span class="marcas-tema">'+clube(a,'')+(k==='2c'?clube(b,''):k==='cp'?comEmblema('pais',D.paises[b],''):'')+'</span>':'';
const temaDe=t=>'<div class="tema com-marcas">'+marcasDoTema(t)+'<b>'+esc(Motores.textoTema(D,t)).replace(/\S+-\S+/g,'<span class="inteiro">$&</span>')+'</b></div>';
// ---------- C. Quadro
const FALA_C={
 forte:['Esse tema é a minha praia.','Ih, freguês, nesse eu sou professor.','Podia ser mais difícil, né?'],
 fraco:['Esse tema aí… eu tava viajando.','Nesse eu sou meio fraco.','Rapaz, essa época eu não acompanhei.'],
 sobe:['Eu aponto X!','X! E você?','Só isso? X.','Vejo X daqui, sem óculos.','X. Tá no papo.','Sobe pra X.','Conheço X desses pelo andar.'],
 abusa:['Você não duvida nunca? Então vai X!','Pelo jeito eu posso falar qualquer coisa. X!'],
 duvida:['Duvido! Aponta os X.','X? Du-vi-do! Mostra aí.','Quero ver esses X. Duvido!','Duvido! O quadro é seu.'],
 pulou:['Pulou pra X? Aí tem coisa. Duvido!','Opa, X de uma vez? Duvido!'],
 depoisDePego:['Você já mentiu hoje. Duvido dos X!','De novo essa conversa de X? Duvido!'],
 vai:['Olha e aprende.','Lá vou eu…','Deixa com o papai.']
};
const duvido={id:'duvido',nome:'Duvido!',versao:2,unidade:3,RODADAS:3,
 chamada:'Prometa quantos você aponta no quadro. A rodada vale a promessa.',
 regra:'Doze nomes no quadro, seis servem no tema. A promessa sobe até alguém gritar “duvido!”. Quem foi duvidado aponta os nomes e pode errar uma vez. A rodada vale a promessa. São <b>20 segundos</b> para responder e <b>10</b> para apontar cada nome.',
 passos:['No quadro há doze nomes. Seis servem no tema.','Suba a promessa ou grite “duvido!”. O Seu Zé também mente.','Quem foi duvidado toca nos nomes que prometeu. Pode errar um; no segundo erro, acabou.','Cumpriu, ganha os pontos da promessa. Não cumpriu, os pontos vão para o outro. São três rodadas.','De olho no Seu Zé: quando blefa, ele costuma coçar o bigode. Às vezes é teatro.','O relógio começa depois da sua primeira resposta: 20 segundos para subir ou duvidar, e 10 para apontar cada nome. Zerou na promessa, vale como “duvido!”. Zerou apontando, conta um erro.'],
 fonte:'Só serve quem tem passagem profissional confirmada, com 10 jogos ou mais. Só está errado quem tem a carreira sem lacuna no banco e nenhum vínculo com o clube ou o país.',
 // Treino cujo número cai na faixa do calendário refazia até 12 mil dias e travava a tela por segundos: um sorteio em cada 160. Agora ele cai fora da faixa.
 sortear:n=>MD.diaC(D,mode!=='dia'&&n>=MD.EPOCA&&n<MD.EPOCA+12000?n+2e6:n),
 certos:()=>s.toques.filter(i=>g.rodadas[s.i].cartas[i].ok).length,
 // Desde 24/12/2026 no dia, e já no treino, a pedido do Marcos. A primeira resposta da partida não tem relógio: dá para ler o quadro com calma.
 noRelogio(){return !semLimite()&&!s.done&&(s.dois||(s.fase==='leilao'?s.vez===0:s.dono===0))&&(s.fase==='aponta'||s.fase==='leilao'&&!!(s.i||s.lances))},
 cheio:()=>s.fase==='aponta'?10000:20000,
 relogio(){if(!this.noRelogio())return '';const de=[s.i,s.fase,s.lance,s.vez].join();if(s.de!==de){s.de=de;s.resta=this.cheio()}return '<div class="relogio-d"><b id="seg-d">'+Math.ceil(s.resta/1000)+'</b><span aria-hidden="true"><i style="transform:scaleX('+s.resta/this.cheio()+')"></i></span></div>'},
 contar(){
  let ant=performance.now(),grava=0;relogios.push(setInterval(()=>{
   const t=performance.now(),d=Math.min(400,t-ant);ant=t;if(!this.noRelogio()||modal.open||document.hidden)return;
   s.resta-=d;grava+=d;if(s.resta<=0)return this.zerouTempo();if(grava>900){grava=0;save()}
   const n=$('#seg-d'),b=$('.relogio-d i'),x=''+Math.ceil(s.resta/1000);if(n&&n.textContent!==x){n.textContent=x;n.classList.toggle('acaba',s.resta<=5000)}if(b)b.style.transform='scaleX('+s.resta/this.cheio()+')'
  },100))
 },
 zerouTempo(){
  if(s.fase==='leilao'){if(s.lance){this.duvidar();return toast('O tempo acabou: valeu como duvido.','erro')}s.oferta=1;this.prometer();return toast('O tempo acabou: ficou prometido 1.','erro')}
  s.erros++;s.resta=this.cheio();save();const r=$('.risco');if(r)r.textContent=s.erros>1?'Dois erros':'No próximo erro, acabou';toast(s.erros>1?'O tempo acabou de novo.':'O tempo acabou: conta um erro.','erro');
  if(s.erros>1){s.fase='fechando';save();app.querySelector('.quadro-c').classList.remove('vale');espera(()=>this.fecha(false),900)}
 },
 inicio(){this.zerar(false)},
 zerar(dois){Object.assign(s,{i:0,pts:[0,0],dois,fe:MD.FE_C,mole:0,pego:0,apontou:0,resumo:[]});this.novaRodada()},
 abreQuem:()=>(g.comeca+s.i)%2,
 novaRodada(){
  const q=this.abreQuem(),r=g.rodadas[s.i],z=q===1&&!s.dois;Object.assign(s,{fase:'leilao',lance:z?r.abre:0,dono:z?1:-1,vez:s.dois?q:0,oferta:null,toques:[],erros:0,fala:null,sinal:false,pulo:0,sub:0});
  // O comentário dele sobre o tema acerta em 7 de cada 10 vezes.
  const rn=acaso('tema',s.i),bom=r.forte===2?rn()<.7:r.forte===0?rn()>.7:rn()<.5;s.comenta=s.dois?'':dizer(bom?FALA_C.forte:FALA_C.fraco,s.i);
  if(z){s.sinal=MD.sinalC(r,s.lance,acaso('sinal',s.i,s.lance));s.fala=s.comenta+' Começo com '+s.lance+'.'}
 },
 gente:q=>s.dois?'Jogador '+(q+1):q?'Seu Zé':'Você',
 adversario(d){trocarAdversario(this,d)},
 falaZe(){return (s.sinal?'<i class="gesto">coça o bigode</i>':'')+esc(s.fala||(s.lance?'Eu aponto '+s.lance+'!':s.comenta+' Começa você.'))},
 quadro(r,ativo){
  return '<div class="quadro-c'+(ativo?' vale':'')+'">'+r.cartas.map((c,i)=>{const t=s.toques.includes(i),fim=s.fase==='placar'||s.done;
   return '<button class="nome-c '+(t?(c.ok?'certo':'errado'):fim?(c.ok?'era':'nao'):'')+(t&&fim?' foi':'')+'" data-a="'+(ativo?'apontar':'ficha')+'" data-v="'+i+'" '+(ativo&&t||!ativo&&!fim?'disabled':'')+'>'+rosto(c.id)+'<b>'+nomeCarta(c.id)+'</b></button>'}).join('')+'</div>'
 },
 tela(){
  if(s.done)return ['','<div class="listas">'+s.resumo.map(x=>this.resumoDe(x)).join('')+'</div>'];
  const r=g.rodadas[s.i],topo=placarDe(this,s.fase==='leilao'?s.vez:s.fase==='aponta'?s.dono:-1,s.i<this.RODADAS?'Rodada '+(s.i+1)+' de 3':'Desempate',q=>'<span class="placa">'+s.pts[q]+'</span>')+this.relogio(),tr=s.i||s.lances?'':lados();
  // O tema fica no campo, ao lado do Seu Zé, e não espremido na barra.
  const bal=(t,h)=>'<div class="alto-c">'+temaDe(r.tema)+'<div class="boca-c">'+(s.dois?'<div class="ze"><p class="balao-ze solto">'+t+'</p></div>':bocao(t,h))+'</div></div>';
  if(s.fase==='leilao'){
   if(!s.dois&&s.vez===1)return [topo+'<p class="fala">Você prometeu '+s.lance+'.</p>',tr+bal(dizer(FALA.pensa,s.i,s.lance),'pensa')+this.quadro(r)];
   const min=s.lance+1,of=s.oferta=Math.min(6,Math.max(min,s.oferta||min)),cheio=s.lance>=6;
   return [topo+(cheio?'':'<div class="oferta">'+botao('mexer','−','light','aria-label="Um a menos" '+(of<=min?'disabled':''),-1)+'<strong>'+of+'</strong>'+botao('mexer','+','light','aria-label="Um a mais" '+(of>=6?'disabled':''),1)+'</div>')+'<div class="controls dupla">'+(cheio?'':botao('prometer','Eu aponto '+of+'!','primary'))+(s.lance?botao('duvidar','Duvido!','desafio'):'')+'</div>',
    tr+bal(s.dois?(s.lance?this.gente(s.dono)+' prometeu '+s.lance+'. ':'')+'<b>'+this.gente(s.vez)+'</b>, sua vez.':this.falaZe(),s.sinal?'bigode':'normal')+this.quadro(r)]
  }
  if(s.fase==='aponta'||s.fase==='fechando'){const eu=s.dois||s.dono===0,ok=this.certos();
   return [topo+'<div class="erros conta-c"><span class="placa">'+ok+'</span> de '+s.lance+'<span class="risco">'+(s.erros?'No próximo erro, acabou':'Pode errar um')+'</span></div>',bal(eu?(s.dois?'<b>'+this.gente(s.dono)+'</b>, aponte '+s.lance+'.':esc(s.fala)):esc(s.fala),eu?'grita':'pensa')+this.quadro(r,eu&&s.fase==='aponta')]}
  const x=s.resumo.at(-1);
  return [topo+'<div class="veredito"><b>'+(s.dois?this.gente(x.q)+' leva '+x.l+'.':x.q?'Seu Zé leva '+x.l+'.':'Você leva '+x.l+'!')+'</b> '+esc(x.conta)+'</div>'+botao('seguir',this.acabou()?'Ver resultado':'Próxima rodada','primary'),bal(s.dois?'Toque num nome para ver as passagens.':esc(s.fala)+' <small>Toque num nome para ver as passagens.</small>',x.q?'ri':'triste')+this.quadro(r)]
 },
 mexer(d){s.oferta=Math.max(s.lance+1,Math.min(6,s.oferta+d));redesenhar()},
 prometer(){s.lances=1;if(s.lance)s.mole++;s.sub++;s.pulo=s.oferta-s.lance;s.lance=s.oferta;s.dono=s.vez;s.vez=1-s.vez;s.oferta=null;s.fala=null;s.sinal=false;salva()},
 duvidar(){s.lances=1;s.mole=0;s.fala=s.dois?null:dizer(FALA_C.vai,s.i);s.fase='aponta';s.sinal=false;salva()},
 depois(){desenharZe();if(s.done)return;if(s.fase==='fechando')return espera(()=>this.fecha(this.certos()>=s.lance),900);if(this.noRelogio())this.contar();if(s.dois)return;if(s.fase==='leilao'&&s.vez===1)espera(()=>this.zeResponde(),1100);if(s.fase==='aponta'&&s.dono===1)this.zeAponta()},
 zeResponde(){
  const r=g.rodadas[s.i],x=MD.zeC(r,s.lance,s.fe,acaso('c',s.i,s.lance),s.sub,s.mole);
  if(x.lance){s.lance=x.lance;s.dono=1;s.vez=0;s.oferta=null;s.sinal=MD.sinalC(r,s.lance,acaso('sinal',s.i,s.lance));s.fala=comX(dizer(s.mole>3?FALA_C.abusa:FALA_C.sobe,s.i,s.lance),s.lance);salva();return estouro()}
  s.fala=comX(dizer(s.pego?FALA_C.depoisDePego:s.pulo>1&&s.lance>2?FALA_C.pulou:FALA_C.duvida,s.i,s.lance),s.lance);s.fase='aponta';salva();estouro()
 },
 zeAponta(){
  const r=g.rodadas[s.i],l=MD.apontaC(r,acaso('aponta',s.i));let n=0;
  const passo=()=>{const i=l.filter(i=>!s.toques.includes(i))[0];if(i===undefined)return this.fecha(false);this.toca(i,passo)};espera(passo,900)
 },
 apontar(i){if(s.fase==='aponta'&&(s.dois||s.dono===0)&&!s.toques.includes(i))this.toca(i)},
 // Cada toque já mostra se serve. Dois erros encerram.
 toca(i,segue){
  const c=g.rodadas[s.i].cartas[i];s.toques.push(i);if(s.resta)s.resta=this.cheio();if(!c.ok)s.erros++;else if(!s.dois&&s.dono===0)s.apontou++;
  const ok=this.certos(),fim=ok>=s.lance?1:s.erros>1?0:null;save();
  const el=app.querySelector('.nome-c[data-v="'+i+'"]');el.classList.add(c.ok?'certo':'errado');el.disabled=true;c.ok?virar(el):tremer(el);
  $('.conta-c .placa').textContent=ok;if(!c.ok)$('.risco').textContent=s.erros>1?'Dois erros':'No próximo erro, acabou';
  if(!s.dois&&s.dono===1)$('.balao-ze').textContent=c.ok?cd(c.id)[1]+'!':cd(c.id)[1]+'… ih, não.';
  if(fim===null){if(segue)espera(segue,850);return}
  s.fase='fechando';save();app.querySelector('.quadro-c').classList.remove('vale');espera(()=>this.fecha(!!fim),900)
 },
 fecha(cumpriu){
  const r=g.rodadas[s.i],q=cumpriu?s.dono:1-s.dono,l=s.lance;s.pts[q]+=l;let conta;
  const [v]=MD.sabeC(r);
  if(s.dois)conta=this.gente(s.dono)+' prometeu '+l+' e '+(cumpriu?'cumpriu.':'não cumpriu.');
  else if(s.dono===1)conta=cumpriu?(v>=l?'Ele prometeu '+l+' e sabia mesmo.':'Ele só sabia '+v+', mas chutou bem.'):'Era blefe: ele prometeu '+l+' e só sabia '+v+'.';
  else{conta='Você prometeu '+l+' e '+(cumpriu?'cumpriu.':'não cumpriu.')+' Ele sabia '+v+'.';s.fe=MD.feC(s.fe,cumpriu,l);if(!cumpriu)s.pego++}
  s.resumo.push({i:s.i,q,l,conta,toques:s.toques});s.fala=s.dois?'':dizer(s.dono===1?(cumpriu?FALA.cumpriu:FALA.blefou):cumpriu?FALA.perdeuDuvida:FALA.pegouVoce,s.i,'fim');
  s.fase='placar';salva();pendurar(app.querySelectorAll('.disputa .placa')[q])
 },
 acabou(){return s.i>=this.RODADAS-1&&s.pts[0]!==s.pts[1]||s.i===g.rodadas.length-1},
 seguir(){if(this.acabou())return terminar(s.pts[0]>=s.pts[1]);s.i++;this.novaRodada();salva()},
 ficha(i){const x=i>=100?Math.floor(i/100)-1:s.i,c=g.rodadas[x].cartas[i%100];abrirFicha(c.id,g.rodadas[x].tema,c.ok)},
 resumoDe(x){
  const r=g.rodadas[x.i],l=r.cartas.map((c,i)=>[c,i]).sort((a,b)=>b[0].ok-a[0].ok);
  return '<section class="lista-tema"><h3>'+esc(Motores.textoTema(D,r.tema))+'</h3><p>'+esc(x.conta)+' '+(x.q?(s.dois?this.gente(1):'Seu Zé'):this.gente(0))+' levou '+x.l+'.</p><div class="provas">'+l.map(([c,i])=>'<button class="linha-prova '+(c.ok?'sim':'nao')+'" data-a="ficha" data-v="'+((x.i+1)*100+i)+'">'+rosto(c.id)+'<span><b>'+nomeCarta(c.id)+'</b> <em>'+(c.ok?'serve':'não serve')+(x.toques.includes(i)?', apontado':'')+'</em><small>'+prova(r.tema,c.id)+'</small></span></button>').join('')+'</div></section>'
 },
 tecla(e){if(s.fase==='leilao'&&(s.dois||s.vez===0)){if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();this.mexer(e.key==='ArrowUp'?1:-1)}else if(e.key.toLowerCase()==='d'&&s.lance)this.duvidar()}},
 // Na entrada valem as rodadas vencidas, de 3: em pontos de promessa daria para passar do total.
 pontos:()=>Math.min(3,s.resumo.filter(x=>!x.q).length),quase:()=>s.pts[1]-s.pts[0]<=3,letreiro:()=>s.pts.join(' a '),
 resultado(){return s.dois?['Deu '+this.gente(s.win?0:1)+'!',s.pts.join(' a ')+' na mesa.']:[s.win?'O Seu Zé paga a rodada!':'O Seu Zé levou essa.',s.pts.join(' a ')+'. '+(s.pego?'Ele pegou '+plural(s.pego,'blefe seu','blefes seus')+'.':'Ele não pegou nenhum blefe seu.')]},
 partilha(){return s.dois?'🗣️ '+s.pts.join(' × ')+' na mesa':'🗣️ Eu '+s.pts.join(' × ')+' Seu Zé\n'+s.resumo.map(x=>(x.q?'🟥':'🟨')+' '+x.l).join('  ')}
};
// Versão antiga, de nomes digitados contra o relógio. Só reabre o resultado de quem terminou antes da troca (ver ANTIGOS).
const duvidoAntigo={id:'duvido',nome:'Duvido!',versao:1,unidade:2,
 chamada:'Prometa quantos nomes você fala. E segure a promessa.',
 regra:'Sai um tema e a promessa vai subindo. Quando alguém gritar “duvido!”, o outro tem que falar os nomes. Melhor de três contra o Seu Zé.',
 passos:['Sai um tema, como “jogou no Vasco e no Corinthians”.','Suba a promessa ou grite “duvido!”.','Quem foi duvidado tem que falar os nomes que prometeu, contra o relógio.','Cumpriu, leva a rodada. Não cumpriu, a rodada é do outro. Quem fizer duas vence.','No treino, também dá para jogar a dois, passando o aparelho.'],
 fonte:'O jogo aceita qualquer passagem com pelo menos um jogo registrado no banco. Nome sem registro suficiente não conta e não pune.',
 sortear:n=>Motores.duvido(D,n),
 inicio(){Object.assign(s,{i:0,placar:[0,0],falados:0,dois:false});this.novaRodada()},
 novaRodada(){const abreZe=s.i%2===0;Object.assign(s,{fase:'leilao',lance:abreZe&&!s.dois?g.rodadas[s.i].abre:0,dono:abreZe&&!s.dois?1:-1,vez:s.dois?s.i%2:0,oferta:null,ditos:[],resta:null,fala:null,ganhou:null})},
 gente(q){return s.dois?'Jogador '+(q+1):q?'Seu Zé':'Você'},
 correndo:()=>s.fase==='fala',
 tela(){
  const r=g.rodadas[s.i],T=esc(Motores.textoTema(D,r.tema));
  if(s.done)return ['','<div class="listas">'+g.rodadas.slice(0,s.i+1).map((x,n)=>this.lista(x.tema,n)).join('')+'</div>'];
  const pl=q=>'<div class="'+(s.fase==='leilao'&&s.vez===q?'vez':'')+'"><b>'+this.gente(q)+'</b><span class="placa">'+s.placar[q]+'</span></div>',
   rival=mode==='treino'&&!duelo?'<div class="lados" role="group" aria-label="Adversário">'+botao('adversario','Contra o Seu Zé','lado','aria-pressed="'+!s.dois+'"',0)+botao('adversario','Dois na mesa','lado','aria-pressed="'+!!s.dois+'"',1)+'</div>':'',
   topo='<div class="disputa">'+pl(0)+'<small>Rodada '+(s.i+1)+' de 3</small>'+pl(1)+'</div><div class="tema">'+this.marcas(r.tema)+'<b>'+T+'</b></div>',
   fichas='<div class="ditos" id="ditos">'+this.fichas()+'</div>';
  if(s.fase==='leilao'){
   const min=s.lance+1,of=Math.max(min,s.oferta||min);s.oferta=of;
   if(!s.dois&&s.vez===1)return [topo,rival+ze(s.fala||'Hum… deixa eu pensar.','pensa')];
   return [topo+'<div class="oferta">'+botao('mexer','−','light','aria-label="Um a menos" '+(of<=min?'disabled':''),-1)+'<strong>'+of+'</strong>'+botao('mexer','+','light','aria-label="Um a mais" '+(of>=20?'disabled':''),1)+'</div><div class="controls dupla">'+botao('prometer','Eu falo '+of+'!','primary')+(s.lance?botao('duvidar','Duvido!','desafio'):'')+'</div>',
    rival+(s.dois?'<div class="ze"><p class="balao-ze solto">'+(s.lance?this.gente(s.dono)+' prometeu '+s.lance+'. ':'')+'<b>'+this.gente(s.vez)+'</b>, sua vez.</p></div>':ze(s.fala||(s.lance?'Eu falo '+s.lance+'!':'Começa você. Quantos você fala?')))]
  }
  if(s.fase==='fala')return [topo+'<div class="tempo"><i id="tempo"></i><span id="seg"></span></div>'+campoPalpite((s.dois?this.gente(s.dono)+', f':'F')+'ale '+plural(s.lance,'nome','nomes'),'Nome ou apelido'),'<div class="erros" id="cont">'+this.contagem()+'</div>'+fichas];
  if(s.fase==='ze')return [topo,ze('Olha só: prometi '+s.lance+'.','pensa')+fichas];
  const meu=s.ganhou===0&&!s.dois;
  return [topo+'<div class="veredito"><b>'+(meu?'Rodada sua!':s.dois?'Rodada: '+this.gente(s.ganhou)+'.':'Rodada do Seu Zé.')+'</b> '+esc(s.fala)+'</div>'+botao('seguir',this.acabou()?'Ver resultado':'Próxima rodada','primary'),(s.ditos.length?fichas:'')+this.lista(r.tema,s.i)]
 },
 contagem:()=>'<span class="placa">'+s.ditos.length+'</span> de '+s.lance+' nomes',
 fichas:()=>s.ditos.map(n=>'<span>'+esc(n)+'</span>').join(''),
 conhecidos(t){const l=Motores.respostas(D,t);return '<p>O banco tem '+l.length+' nomes. Os mais conhecidos: '+l.slice(0,14).map(p=>linkTM(p[12],p[1])).join(', ')+'.</p>'},
 lista(t,n){return '<section class="lista-tema"><h3>'+this.marcas(t)+esc(Motores.textoTema(D,t))+'</h3>'+this.conhecidos(t)+botao('verNomes','Ver quem servia','primary so-estreita','',n)+'</section>'},
 // O tema está escrito na tela desde o começo da rodada, então o escudo e a bandeira podem acompanhar.
 marcas([k,a,b]){return k!=='2c'&&k!=='cp'?'':'<span class="marcas-tema">'+clube(a,'')+(k==='2c'?clube(b,''):comEmblema('pais',D.paises[b],''))+'</span>'},
 verNomes(n){const t=g.rodadas[n].tema;openBox(this.marcas(t)+esc(Motores.textoTema(D,t)),this.conhecidos(t))},
 acabou:()=>s.placar[0]===2||s.placar[1]===2||s.i===2,
 depois(){
  desenharZe();if(s.done)return;
  if(s.fase==='leilao'&&s.vez===1&&!s.dois)espera(()=>this.zeResponde(),950);
  if(s.fase==='fala'){this.relogio();$('#query').focus({preventScroll:true});if(innerWidth<=760)$('.tempo').scrollIntoView({block:'start',behavior:calmo()?'auto':'smooth'})}
  if(s.fase==='ze')this.zeFala()
 },
 // "Dois na mesa" só existe no treino. Trocar de adversário abre um treino novo.
 adversario(d){
  if(!!d===!!s.dois||mode!=='treino'||duelo)return;parar();
  s={v:versao(k),seed:Math.floor(Math.random()*1900000)+1,picks:{},tries:[],off:0,errors:0,comecou:1};g=this.sortear(s.seed);Object.assign(s,{i:0,placar:[0,0],falados:0,dois:!!d});this.novaRodada();save();render()
 },
 mexer(d){s.oferta=Math.max(s.lance+1,Math.min(20,s.oferta+d));redesenhar()},
 prometer(){s.lance=s.oferta;s.dono=s.vez;s.vez=1-s.vez;s.oferta=null;s.fala=null;salva()},
 duvidar(){s.fala=null;if(s.dois||s.vez===1)return this.vaiFalar();s.fase='ze';salva()},
 vaiFalar(){s.fase='fala';s.ditos=[];s.resta=15+s.lance*11;salva()},
 // O Seu Zé sabe um número fixo de nomes por tema e às vezes blefa.
 zeResponde(){
  const r=g.rodadas[s.i],teto=r.sabe+r.blefe;
  if(s.lance<teto){const sobe=s.lance+1<=r.sabe-3?2:1;s.lance+=sobe;s.dono=1;s.vez=0;s.oferta=null;s.fala=['Só isso? Eu falo '+s.lance+'!','Moleza. '+s.lance+'!','Falo '+s.lance+' de olho fechado!'][s.lance%3];salva();return estouro()}
  s.fala='Duvido!';$('.balao-ze').textContent='Duvido! Pode falar os '+s.lance+'.';estouro();desenharZe('grita');espera(()=>this.vaiFalar(),1300)
 },
 zeFala(){
  const r=g.rodadas[s.i],l=Motores.mistura(Motores.respostas(D,r.tema).slice(0,r.sabe+5),Motores.sorte('nomes',s.seed,s.i)),q=Math.min(r.sabe,s.lance);
  s.ditos=[];
  for(let n=0;n<q;n++)espera(()=>{s.ditos.push(l[n][1]);$('#ditos').innerHTML=this.fichas();pendurar($('#ditos').lastChild);$('.balao-ze').textContent=s.ditos.length+'… '+l[n][1]+'!'},700+n*750);
  espera(()=>{const ok=q>=s.lance;$('.balao-ze').textContent=ok?'Paga a conta, freguês!':'É… o… aquele lá… deu branco!';estouro();desenharZe(ok?'ri':'triste');espera(()=>this.fecha(ok?1:0,ok?'Ele prometeu '+s.lance+' e cumpriu.':'Era blefe: ele só sabia '+q+'.'),1500)},900+q*750)
 },
 relogio(){
  const tot=15+s.lance*11,dono=s;let ult=Date.now();
  const pinta=()=>{const e=$('#tempo');if(!e)return;e.style.width=Math.max(0,s.resta/tot*100)+'%';e.className=s.resta<10?'fim':'';$('#seg').textContent=Math.max(0,Math.ceil(s.resta))+' s'};
  pinta();relogios.push(setInterval(()=>{if(s!==dono||k<PRIMEIRO)return parar();const a=Date.now();if(!document.hidden)s.resta-=(a-ult)/1000;ult=a;pinta();const seg=Math.ceil(s.resta);if(seg!==this.seg){this.seg=seg;save()}if(s.resta<=0){parar();this.fecha(1-s.dono,'O tempo acabou com '+s.ditos.length+' de '+s.lance+'.')}},200))
 },
 disse(r){
  const t=g.rodadas[s.i].tema,ok=r.ps.find(p=>Motores.serve(p,t));
  if(ok){
   if(s.ditos.includes(r.nome))return avisar(r.nome+' já foi.');
   s.ditos.push(r.nome);if(!s.dois||s.dono===0)s.falados++;save();$('#ditos').innerHTML=this.fichas();pendurar($('#ditos').lastChild);$('#cont').innerHTML=this.contagem();pendurar($('#cont .placa'));avisar('Boa! '+r.nome+' vale.',true);
   if(s.ditos.length>=s.lance){parar();this.fecha(s.dono,'Prometeu '+s.lance+' e cumpriu.')}return
  }
  if(r.ps.every(p=>Motores.certezaQueNao(p,t))){s.resta-=5;tremer($('#query'));return avisar(r.nome+' não. Menos 5 segundos.')}
  avisar('Não achei registro suficiente de '+r.nome+'. Não conta nem pune.')
 },
 fecha(q,fala){parar();s.placar[q]++;s.ganhou=q;s.fala=fala;s.fase='placar';salva();pendurar(app.querySelectorAll('.disputa .placa')[q])},
 seguir(){if(this.acabou())return terminar(s.placar[0]>s.placar[1]);s.i++;this.novaRodada();salva();scrollTo(0,0)},
 tecla(e){if(s.fase==='leilao'&&(s.dois||s.vez===0)){if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();this.mexer(e.key==='ArrowUp'?1:-1)}else if(e.key.toLowerCase()==='d'&&s.lance)this.duvidar()}},
 pontos:()=>s.placar[0],quase:()=>s.placar[0]===1,letreiro:()=>s.placar.join(' a '),
 resultado(){return s.dois?['Deu '+this.gente(s.win?0:1)+'!',s.placar.join(' a ')+' na mesa.']:[s.win?'O Seu Zé paga a rodada!':'O Seu Zé levou essa',s.placar.join(' a ')+' para '+(s.win?'você':'ele')+'. Você acertou '+plural(s.falados,'nome','nomes')+'.']},
 partilha(){return s.dois?'🗣️ '+s.placar.join(' × ')+' na mesa':'🗣️ Eu '+s.placar.join(' × ')+' Seu Zé\n'+plural(s.falados,'nome falado','nomes falados')}
};

// ---------- 13. Truco do Boleiro
const truco={id:'truco-do-boleiro',nome:'Truco do Boleiro',versao:1,ALVO:6,unidade:6,
 chamada:'Truco contra o Seu Zé. Quem jogou no clube da vira é manilha.',
 regra:'A força da carta são os gols do jogador naquele clube. Quem também jogou no clube da vira é manilha. Vence quem fizer 6 pontos.',
 passos:['Cada um recebe três cartas. Você vê o jogador, o clube e os jogos, mas não os gols.','A vira mostra um escudo. Quem já jogou nesse clube é manilha e ganha de qualquer carta comum. Entre manilhas, valem os gols.','Quem ganha duas das três quedas leva a mão, que vale 1 ponto.','Peça truco para valer 3. O outro aceita, corre ou aumenta para 6.','O garçom conta quais das suas cartas são manilha. Ele ajuda duas vezes por partida.'],
 fonte:'Gols e jogos são os totais do Transfermarkt para passagens encerradas desde 2003.',
 sortear:n=>({n}),
 inicio(){Object.assign(s,{placar:[0,0],mao:0,garcom:2,trucos:0,correu:0});this.darCartas()},
 cartas(){const c=s.seed+'.'+s.mao;if(this._k!==c){this._k=c;this._c=Motores.maoTruco(D,s.seed,s.mao)}return this._c},
 darCartas(){Object.assign(s,{valor:1,ultimo:null,quedas:[],lider:s.mao%2,mesa:[null,null],usadas:[[],[]],vistas:false,pedido:null,fala:null,venceu:null,fase:s.mao%2?'ze':'eu',fim:null})},
 forca(f){return Motores.valorCarta(f,this.cartas().vira)},
 rnd(...x){return Motores.sorte('ze',s.seed,s.mao,...x)()},
 // O Seu Zé também se engana: erra um pouco os gols das próprias cartas e às vezes esquece uma manilha.
 acha(f){const r=Motores.sorte('acha',s.seed,s.mao,f[0]);return (f[9].includes(this.cartas().vira)&&r()<.72?1000:0)+f[5]*(.6+r()*.8)},
 // Quanto o Seu Zé acha que a mão dele vale, de 0 a 1.
 confianca(){
  const c=this.cartas(),pool=this._p??=D.firmes.filter(f=>f[12]>=300&&f[5]>=6&&f[3]<20),q='pct'+c.vira;
  const lista=this[q]??=pool.map(f=>Motores.valorCarta(f,c.vira)).sort((a,b)=>a-b);
  const pct=v=>{let i=0;while(i<lista.length&&lista[i]<v)i++;return i/lista.length};
  const m=c.dele.map((f,i)=>i).filter(i=>!s.usadas[1].includes(i)).map(i=>pct(this.acha(c.dele[i]))).sort((a,b)=>b-a);
  const g1=s.quedas.filter(x=>x===1).length,g0=s.quedas.filter(x=>x===0).length;
  let w;
  if(s.mesa[0]!=null&&s.mesa[1]==null){const v=this.forca(c.minha[s.mesa[0]]),vence=c.dele.some((f,i)=>!s.usadas[1].includes(i)&&this.acha(f)>v);w=g0?(vence?.45+.5*(m[1]??1):0):g1?(vence?1:.5*(m[0]||0)):(vence?.45+.45*(m[1]||0):.55*(m[0]||0)*(m[1]||0))}
  else if(s.mesa[1]!=null){const v=pct(this.acha(c.dele[s.mesa[1]]));w=g1?1-(1-v)*(1-(m[0]||0)):g0?v*(m[0]??1):.55*v+.45*(m[0]||0)}
  else w=g1&&g0?m[0]||0:g1?1-(1-(m[0]||0))*(1-(m[1]||0)):g0?(m[0]||0)*(m[1]||0):.55*(m[0]||0)+.35*(m[1]||0)+.1*(m[2]||0);
  return w
 },
 proximo:()=>s.valor===1?3:6,
 nomeValor:v=>v===3?'Truco':'Seis',
 carta(f,{lado='minha',i=0,aberta=false,manilha=false}={}){
  const v=aberta,mn=f[9].includes(this.cartas().vira),tag=lado==='mao'?'button':'div';
  return '<'+tag+' class="carta '+(v?'aberta ':'')+((v||manilha)&&mn?'manilha':'')+'"'+(lado==='mao'?' data-a="jogar" data-v="'+i+'"':'')+'><span class="canto">'+escudo(f[3])+'</span>'+rosto(f[0])+'<b>'+(lado==='fim'?linkTM(f[11],f[1]):esc(f[1]))+'</b><small>'+(v?plural(f[4],'jogo','jogos'):f[4]+' jogos no '+esc(time(f[3])))+'</small>'+(v?'<strong>'+f[5]+'<i>gols</i></strong>':'<strong class="oculto">?</strong>')+((v||manilha)?(mn?'<em>Manilha</em>':manilha&&!v?'<em class="nao">comum</em>':''):'')+'</'+tag+'>'
 },
 tela(){
  const c=this.cartas();
  const placar='<div class="disputa"><div><b>Você</b><span class="placa">'+s.placar[0]+'</span></div><small>'+(s.valor>1?'Vale '+s.valor:'Mão '+(s.mao+1))+'<br>Vai a 6</small><div><b>Seu Zé</b><span class="placa">'+s.placar[1]+'</span></div></div>';
  if(s.done)return [placar,'<div class="ultima-mao"><section><h3>Suas cartas na última mão</h3><div class="leque">'+c.minha.map(f=>this.carta(f,{aberta:true,lado:'fim'})).join('')+'</div></section><section><h3>As do Seu Zé, com vira do '+esc(time(c.vira))+'</h3><div class="leque">'+c.dele.map(f=>this.carta(f,{aberta:true,lado:'fim'})).join('')+'</div></section><p class="legenda">Toque no nome para conferir os gols no Transfermarkt.</p></div>'];
  const minhas=c.minha.map((_,i)=>i).filter(i=>!s.usadas[0].includes(i)),dele=3-s.usadas[1].length;
  const humor=s.fase==='pedido'?'grita':s.fase==='ze'?'pensa':s.fim?(s.fim.q?'ri':'triste'):'normal';
  const acao=s.fase==='pedido'?'<div class="controls dupla">'+botao('responder','Aceito','primary','',1)+(s.pedido===3?botao('responder','Seis!','desafio','',2):'')+botao('responder','Corro','light','',0)+'</div>':
   s.fase==='fim'?'<div class="veredito"><b>'+(s.fim.q?'Mão do Seu Zé.':'Mão sua!')+'</b> '+esc(s.fim.t)+'</div>'+botao('outraMao',Math.max(...s.placar)>=this.ALVO?'Ver resultado':'Próxima mão','primary'):
   '<div class="controls dupla">'+botao('pedir',this.nomeValor(this.proximo())+'!','desafio',s.fase!=='eu'||s.valor===6||s.ultimo===0?'disabled':'')+botao('perguntar','Garçom, qual é manilha? ('+s.garcom+')','text',!s.garcom||s.vistas||s.fase!=='eu'?'disabled':'')+'</div>'+(s.vistas?'<p class="legenda" role="status">'+esc(s.cochicho||'')+'</p>':'');
  const lugar=(q,lista,nome)=>'<div class="lugar '+(s.venceu===q?'ganhou':'')+'">'+(s.mesa[q]!=null?this.carta(lista[s.mesa[q]],{aberta:true}):'<span>'+nome+'</span>')+'</div>';
  return [placar+acao,'<div class="feltro"><div class="ze"><canvas width="48" height="48" data-ze="'+humor+'" aria-hidden="true"></canvas><p class="balao-ze" role="status">'+esc(s.fala||(s.fase==='ze'?'Deixa eu ver…':'Sua vez, freguês.'))+'</p><span class="versos" role="img" aria-label="'+plural(Math.max(0,dele),'carta','cartas')+' na mão dele">'+'<i></i>'.repeat(Math.max(0,dele))+'</span></div>'+
   '<div class="mesa-truco"><div class="vira"><small>Vira</small>'+escudo(c.vira)+'<b>'+esc(time(c.vira))+'</b><div class="quedas" role="img" aria-label="Quedas: você '+s.quedas.filter(x=>x===0).length+', Seu Zé '+s.quedas.filter(x=>x===1).length+'">'+[0,1,2].map(i=>'<i class="'+(s.quedas[i]===0?'eu':s.quedas[i]===1?'ele':'')+'"></i>').join('')+'</div></div><div class="jogadas">'+lugar(0,c.minha,'Você')+lugar(1,c.dele,'Seu Zé')+'</div></div>'+
   (s.fase==='fim'?'':'<h3>'+(s.fase==='eu'?'Sua vez: toque em uma carta':'Suas cartas')+'</h3><div class="leque '+(s.fase==='eu'?'':'parado')+'">'+minhas.map(i=>this.carta(c.minha[i],{lado:'mao',i,manilha:s.vistas})).join('')+'</div>')+'</div>']
 },
 depois(){desenharZe();if(s.done)return;if(s.fase==='ze')espera(()=>this.zeJoga(),1000);if(s.fase==='queda')espera(()=>this.recolhe(),1900)},
 vai(){const antes=this.dito;salva();this.dito=s.fala;if(s.fala&&s.fala!==antes)estouro()},
 // A carta voa da mão até a mesa e vira no ar.
 voa(q,de){const el=app.querySelectorAll('.lugar')[q]?.firstElementChild;if(!el||!de)return;const n=el.getBoundingClientRect();anima(el,[{transform:'translate('+(de.left-n.left)+'px,'+(de.top-n.top)+'px) rotate(-6deg)'},{transform:'none'}],240,{easing:'cubic-bezier(.2,.9,.3,1)'})},
 jogar(i){
  if(s.fase!=='eu')return;const de=$('.leque [data-v="'+i+'"]')?.getBoundingClientRect();
  s.fala=null;s.mesa[0]=i;s.usadas[0].push(i);if(s.mesa[1]==null)s.fase='ze';else this.compara();this.vai();this.voa(0,de)
 },
 compara(){
  const c=this.cartas(),a=c.minha[s.mesa[0]],b=c.dele[s.mesa[1]],v=this.forca(a)>this.forca(b)?0:1,w=v?b:a,l=v?a:b,mn=w[9].includes(c.vira);
  s.venceu=v;s.fase='queda';s.fala=mn?w[1]+' é manilha: jogou no '+time(c.vira)+'!'+(v?' Toma!':' Essa eu não lembrava.'):v?w[5]+' a '+l[5]+' em gols. É minha!':'Boa, '+w[5]+' a '+l[5]+'.'
 },
 recolhe(){
  s.quedas.push(s.venceu);s.lider=s.venceu;s.venceu=null;s.mesa=[null,null];s.fala=null;
  const a=s.quedas.filter(x=>x===0).length,b=s.quedas.length-a;
  if(a===2||b===2)this.fecha(a===2?0:1,s.valor,'Vale '+plural(s.valor,'ponto','pontos')+'.');else s.fase=s.lider?'ze':'eu';
  this.vai()
 },
 fecha(q,pts,t){s.placar[q]=Math.min(this.ALVO,s.placar[q]+pts);s.fase='fim';s.fim={q,t};s.mesa=[null,null];s.fala=q?['Pode anotar aí!','Aqui é boteco raiz!','Traz mais uma pra ele!'][s.mao%3]:['Sorte de principiante.','Tá roubando, hein?','Essa eu deixei.'][s.mao%3]},
 zeJoga(){
  const c=this.cartas(),etapa=s.usadas[1].length,w=this.confianca();
  // Pedir truco: mão boa, ou blefe de vez em quando.
  if(s.valor<6&&s.ultimo!==1&&!s['p'+etapa+s.mao]&&s.placar[1]<6){
   const r=this.rnd('pede',etapa,s.valor,s.quedas.join());s['p'+etapa+s.mao]=1;
   const lim=s.valor===1?.72:.86;
   if(w>lim&&r<.75||w<.34&&r<(s.valor===1?.13:.03)){s.pedido=this.proximo();s.fase='pedido';s.fala=this.nomeValor(s.pedido).toUpperCase()+(s.pedido===3?', LADRÃO!':'! AGORA QUERO VER!');this.vai();return tremer($('.feltro'))}
  }
  const livres=c.dele.map((_,i)=>i).filter(i=>!s.usadas[1].includes(i)).sort((a,b)=>this.acha(c.dele[a])-this.acha(c.dele[b]));
  let i;
  if(s.mesa[0]!=null){const v=this.forca(c.minha[s.mesa[0]]);i=livres.find(n=>this.acha(c.dele[n])>v)??livres[0]}
  else i=s.quedas.length===0?livres[Math.min(1,livres.length-1)]:livres.at(-1);
  const de=$('.versos')?.getBoundingClientRect();
  s.mesa[1]=i;s.usadas[1].push(i);
  if(s.mesa[0]!=null)this.compara();else{s.fase='eu';s.fala='Quero ver ganhar dessa.'}
  this.vai();this.voa(1,de)
 },
 pedir(){
  if(s.fase!=='eu'||s.valor===6||s.ultimo===0)return;
  const v=this.proximo(),w=this.confianca(),r=this.rnd('resp',v,s.usadas[0].length,s.quedas.join());s.trucos++;
  const corre=v===3?.42:.55;
  if(v===3&&(w>.82&&r<.7||w<.2&&r<.05)){s.valor=3;s.ultimo=1;s.pedido=6;s.fase='pedido';s.fala='SEIS! Tá pensando o quê?';s.trucoMeu=1;return this.vai()}
  if(w>corre||r<.12){s.valor=v;s.ultimo=0;s.fala=v===3?'Cai, papudo! Tá valendo 3.':'Vale tudo! Mostra a carta.';return this.vai()}
  s.fala=null;s.correuZe=(s.correuZe||0)+1;this.fecha(0,s.valor,'O Seu Zé correu.');s.fala='Tô fora. Essa mão tá fria.';this.vai()
 },
 responder(x){
  if(s.fase!=='pedido')return;
  if(x===0){s.correu++;this.fecha(1,s.pedido===6&&s.valor>=3?3:s.valor,'Você correu.');return this.vai()}
  if(x===2){
   const w=this.confianca();s.valor=3;s.trucos++;
   if(w>.5||this.rnd('seis',s.usadas[1].length)<.12){s.valor=6;s.ultimo=0;s.pedido=null;s.fala='Seis, então. Segura!'}
   else{this.fecha(0,3,'O Seu Zé correu do seis.');s.fala='Aí não. Corri.';return this.vai()}
  }else{s.valor=s.pedido;s.ultimo=1;s.pedido=null;s.fala='Aceitou? Agora aguenta.'}
  // Volta para quem estava na vez de jogar.
  s.fase=s.mesa[1]==null&&(s.mesa[0]!=null||s.lider===1)?'ze':'eu';this.vai()
 },
 perguntar(){if(!s.garcom||s.vistas)return;s.garcom--;s.vistas=true;const c=this.cartas(),m=c.minha.filter((f,i)=>!s.usadas[0].includes(i)&&f[9].includes(c.vira));s.cochicho=m.length?'O garçom cochicha: '+m.map(f=>f[1]).join(' e ')+' '+(m.length>1?'jogaram':'jogou')+' no '+time(c.vira)+'.':'O garçom cochicha: nenhuma manilha na sua mão.';this.vai()},
 outraMao(){if(Math.max(...s.placar)>=this.ALVO)return terminar(s.placar[0]>s.placar[1]);Object.keys(s).filter(x=>/^p\d/.test(x)).forEach(x=>delete s[x]);s.mao++;this.darCartas();this.vai()},
 tecla(e){if(s.fase==='eu'){if(+e.key>=1&&+e.key<=3)app.querySelectorAll('.leque button')[+e.key-1]?.click();else if(e.key.toLowerCase()==='t')this.pedir()}},
 pontos:()=>s.placar[0],quase:()=>s.placar[0]>=4,letreiro:()=>s.placar.join(' a '),
 resultado(){return [s.win?'Você venceu o Seu Zé!':'O Seu Zé venceu',s.placar.join(' a ')+' em '+plural(s.mao+1,'mão','mãos')+(s.trucos?'. Você pediu truco '+plural(s.trucos,'vez','vezes')+'.':'. Você não pediu truco.')]},
 partilha(){return '🃏 Eu '+s.placar.join(' × ')+' Seu Zé, em '+plural(s.mao+1,'mão','mãos')+'\n'+(s.trucos?plural(s.trucos,'truco pedido','trucos pedidos'):'Sem pedir truco')+(s.correuZe?', e ele correu '+plural(s.correuZe,'vez','vezes'):'')}
};

const ANTIGOS={'campo-minado':{v:'n1',jogo:campoMinadoAntigo,arquivos:['campo-minado-v1']},duvido:{v:'n1',jogo:duvidoAntigo,arquivos:['duvido','nomes']},'domino-de-boteco':{v:'n3',jogo:dominoAntigo,arquivos:['domino-de-boteco-v1']}};
const LISTA=[campoMinado,gangorra,domino,duvido,bastao,truco],IDS=LISTA.map(j=>j.id);

// ---------- desenhos dos cartões e do Seu Zé, em pixels
function arte(canvas,i){
const type=IDS[i-PRIMEIRO],W=canvas.width=100,H=canvas.height=76,c=canvas.getContext('2d');let seed=9563;
const rnd=()=>((seed=seed*16807%2147483647)/2147483647),r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},l=(x,y,a,b,k,t=1)=>{let n=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let j=0;j<=n;j++)r(x+(a-x)*j/n,y+(b-y)*j/n,t,t,k)},e=(x,y,a,b,k)=>{for(let j=-b;j<=b;j++){let u=Math.round(a*Math.sqrt(1-j*j/b/b));r(x-u,y+j,u*2+1,1,k)}},p=(v,k)=>{for(let y=0;y<H;y++){let z=[];for(let a=0;a<v.length;a++){let [x1,y1]=v[a],[x2,y2]=v[(a+1)%v.length];if((y1>y)!=(y2>y))z.push(x1+(x2-x1)*(y-y1)/(y2-y1))}z.sort((a,b)=>a-b);for(let i=1;i<z.length;i+=2)r(z[i-1],y,Math.max(1,z[i]-z[i-1]),1,k)}};
const ink='#10243a',wh='#fffdec',gold='#ffce30',mint='#50e6ac';
function star(x,y,a,k){r(x-a,y,2*a+1,1,k);r(x,y-a,1,2*a+1,k);r(x-1,y-1,3,3,k)}
function ball(x,y,a=9){e(x,y,a+1,a+1,ink);e(x,y,a,a,'#aec7dc');e(x-1,y-2,a-1,a-2,wh);for(let j=0;j<5;j++){let t=j*Math.PI*2/5-1.55,u=Math.cos(t),v=Math.sin(t);l(x,y,x+u*a,y+v*a,ink);e(Math.round(x+u*(a-1)),Math.round(y+v*(a-1)),Math.floor(a*.24),Math.floor(a*.21),ink)}e(x,y,Math.round(a*.36),Math.round(a*.32),ink)}
function pin(x,y,k){p([[x-9,y+3],[x+10,y+3],[x,y+19]],ink);e(x,y,10,10,ink);e(x,y,8,8,k);p([[x-7,y+3],[x+8,y+3],[x,y+15]],k);e(x,y,4,4,ink);e(x,y,2,2,wh)}
e(50,66,31,3,'rgba(16,36,58,.20)');
function craque(x,y,cor,pele,cabelo){
 e(x,y+9,11,8,ink);r(x-11,y+8,23,8,ink);e(x,y+10,9,7,cor);r(x-9,y+10,19,4,cor);
 r(x-6,y+7,2,7,wh);r(x+5,y+7,2,7,wh);r(x-3,y+2,7,5,ink);r(x-2,y+3,5,3,pele);
 e(x,y-4,9,10,ink);e(x,y-4,7,8,pele);r(x-6,y-11,13,4,cabelo);r(x-7,y-9,3,5,cabelo);r(x+5,y-9,3,4,cabelo);
 r(x-4,y-4,2,2,ink);r(x+3,y-4,2,2,ink);r(x-1,y,3,1,ink)
}
function pergunta(x,y){
 r(x-5,y-8,10,3,wh);r(x-7,y-6,4,5,wh);r(x+4,y-6,4,7,wh);r(x,y-1,6,4,wh);r(x-2,y+1,4,5,wh);r(x-2,y+8,4,4,gold)
}
function mini(x,y,n){ // pontos de dominó
 const q={1:[[0,0]],2:[[-4,-4],[4,4]],3:[[-4,-4],[0,0],[4,4]],4:[[-4,-4],[4,-4],[-4,4],[4,4]],5:[[-4,-4],[4,-4],[0,0],[-4,4],[4,4]],6:[[-4,-5],[4,-5],[-4,0],[4,0],[-4,5],[4,5]]}[n];
 for(const [a,b] of q)r(x+a-1,y+b-1,3,3,ink)
}
function digito(x,y,t,k,z=2){const F={1:'010110010010111',2:'111001111100111',3:'111001111001111',6:'111100111101111','!':'010010010000010'}[t];for(let i=0;i<15;i++)if(F[i]==='1')r(x+i%3*z,y+Math.floor(i/3)*z,z,z,k)}
if(type==='campo-minado'){
 for(let i=0;i<9;i++){const x=20+i%3*21,y=5+Math.floor(i/3)*21,ab=[0,2,5,6].includes(i);r(x,y,20,20,ink);r(x+1,y+1,18,18,ab?'#d8f6c4':i%2?'#35a35f':'#43b56d');r(x+1,y+1,18,2,ab?wh:'#8ee3a4');r(x+1,y+17,18,2,ab?'#a9d695':'#1f7d48')}
 digito(27,11,'2','#d5573b');digito(69,11,'1','#0b6fb3');digito(69,32,'3','#d5573b');digito(27,53,'1','#0b6fb3');
 e(51,38,10,10,ink);e(51,38,8,8,'#2b4563');e(48,35,2,2,wh);r(56,26,4,4,ink);l(59,26,64,21,'#8a5a2c',2);star(66,19,4,gold);r(66,18,2,2,'#ff645b');
 l(72,54,72,67,wh,2);p([[74,53],[84,57],[74,61]],'#ff645b');star(11,20,3,wh);star(90,56,3,gold)
}
if(type==='gangorra'){
 r(4,72,92,4,'#0b8567');p([[50,49],[63,73],[37,73]],ink);p([[50,53],[60,71],[40,71]],'#ff6b57');
 p([[5,59],[95,35],[95,42],[5,66]],ink);p([[7,60],[93,37],[93,40],[7,63]],'#c07a48');
 const cam=(x,y,k)=>{p([[x-9,y-7],[x-4,y-9],[x+4,y-9],[x+9,y-7],[x+12,y-1],[x+7,y+1],[x+7,y+10],[x-7,y+10],[x-7,y+1],[x-12,y-1]],ink);p([[x-8,y-6],[x-4,y-7],[x+4,y-7],[x+8,y-6],[x+10,y-1],[x+5,y-1],[x+5,y+8],[x-5,y+8],[x-5,y-1],[x-10,y-1]],k);r(x-2,y-8,4,2,wh)};
 ball(20,45,12);cam(78,27,'#3186ff');star(48,20,4,wh);star(92,14,3,wh);star(8,18,3,gold)
}
if(type==='domino-de-boteco'){
 p([[2,52],[98,46],[98,76],[2,76]],'#8a4b2a');l(2,52,98,46,'#c07a48',2);l(2,62,98,57,'#6f3a20');
 const ped=(x,y,a,b)=>{r(x-21,y-11,42,23,ink);r(x-19,y-9,38,18,wh);r(x-19,y+7,38,2,'#cfd9c8');r(x-1,y-8,2,15,'#8aa');e(x,y,2,2,gold);mini(x-10,y-1,a);mini(x+10,y-1,b)};
 ped(33,18,6,3);ped(66,40,3,5);ped(28,56,5,1);star(80,14,4,wh);star(9,36,3,gold);
 r(80,54,11,17,ink);r(82,58,7,11,gold);r(82,55,7,4,wh);r(91,58,4,2,ink);r(94,60,2,7,ink);r(91,66,4,2,ink)
}
if(type==='duvido'){
 const bal=(x,y,a,b,k,lado)=>{e(x,y,a+2,b+2,ink);p(lado?[[x+4,y+b-4],[x+14,y+b-5],[x+17,y+b+11]]:[[x-14,y+b-5],[x-4,y+b-4],[x-17,y+b+11]],ink);e(x,y,a,b,k);p(lado?[[x+6,y+b-5],[x+12,y+b-6],[x+15,y+b+7]]:[[x-12,y+b-6],[x-6,y+b-5],[x-15,y+b+7]],k)};
 bal(34,24,23,16,wh,0);bal(68,45,24,17,'#ff645b',1);digito(28,15,'6',ink,4);r(66,33,6,14,wh);r(66,50,6,6,wh);star(66,12,4,gold);star(12,54,3,wh)
}
if(type==='passa-o-bastao'){
 for(let i=0;i<4;i++){const y=12+i*15,x=[8,24,43,60][i],w=[31,34,32,33][i],k=['#ff645b',gold,mint,'#3186ff'][i];r(6,y+4,88,2,'rgba(16,36,58,.25)');r(x-1,y-1,w+2,12,ink);r(x,y,w,10,k);r(x,y,w,2,wh)}
 l(27,62,66,14,ink,9);l(28,62,66,15,'#e9861e',6);l(29,61,65,16,gold,3);l(28,63,33,57,wh,6);l(61,20,66,14,wh,6);star(83,12,4,wh);star(13,66,3,wh)
}
if(type==='truco-do-boleiro'){
 const ct=(x,y,inc,k)=>{const q=[[-13+inc,-19],[13+inc,-19+inc/3],[13-inc,19+inc/3],[-13-inc,19]];p(q.map(([a,b])=>[x+a,y+b]),ink);p(q.map(([a,b])=>[x+a*.86,y+b*.9]),wh);p([[x+inc*.2,y-9],[x+8,y],[x-inc*.2,y+9],[x-8,y]],k)};
 ct(29,38,-5,'#ff645b');ct(71,38,5,'#0b6fb3');ct(50,33,0,gold);ball(50,33,8);star(13,16,4,wh);star(88,60,3,wh);r(41,59,19,9,ink);digito(47,60,'!',gold,1);r(43,61,3,5,gold);r(54,61,3,5,gold)
}
}
// Seu Zé, dono do boteco. Personagem original, desenhado em pixels.
function seuZe(cv,humor){
 const c=cv.getContext('2d'),r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)},ink='#10243a',pele='#d99a6c',s='#b97648';
 c.clearRect(0,0,48,48);
 r(6,36,36,12,ink);r(8,37,32,11,'#fff8e6');r(15,37,18,11,'#0c8f5c');r(17,37,3,4,'#0c8f5c');r(20,36,8,5,s);            // ombros, avental, pescoço
 r(12,10,24,27,ink);r(14,12,20,23,pele);r(14,30,20,5,s);r(9,19,4,9,ink);r(10,20,3,7,pele);r(35,19,4,9,ink);r(35,20,3,7,pele);  // cabeça e orelhas
 r(11,5,26,9,ink);r(13,6,22,7,'#ffce30');r(13,6,22,2,'#fff0a8');r(20,8,8,4,'#d5573b');r(33,11,10,4,ink);r(34,12,8,2,'#e9861e');  // boné
 const o=humor==='pensa'?1:0,b=humor==='grita'?-1:humor==='triste'?1:0;
 r(17,18+(b<0?2:0),6,2,ink);r(26,18+(b<0?2:0),6,2,ink);if(b>0){r(17,18,2,2,pele);r(17,20,2,2,ink);r(30,18,2,2,pele);r(30,20,2,2,ink)}if(b<0){r(17,20,2,2,pele);r(17,18,2,2,ink);r(30,20,2,2,pele);r(30,18,2,2,ink)}
 if(humor==='ri'){r(18,23,5,2,ink);r(26,23,5,2,ink)}else{r(18,21,5,4,'#fff');r(26,21,5,4,'#fff');r(20+o,21,2,4,ink);r(28+o,21,2,4,ink)}
 r(22,24,5,4,s);r(15,28,19,3,ink);r(14,29,3,4,ink);r(32,29,3,4,ink);                                                   // bigode
 if(humor==='grita'){r(19,31,11,5,ink);r(21,32,7,3,'#d5573b')}else if(humor==='ri'){r(19,31,11,4,ink);r(20,31,9,2,'#fff')}else if(humor==='triste'){r(21,33,7,2,ink);r(20,34,2,1,ink);r(27,34,2,1,ink)}else r(21,32,7,2,'#7a3b22');
 // Coçando o bigode: o sinal de que talvez seja blefe, no Duvido!.
 if(humor==='bigode'){r(27,27,10,8,ink);r(28,28,8,6,pele);r(25,27,4,3,ink);r(26,28,3,1,pele);r(25,30,4,3,ink);r(26,31,3,1,pele);r(33,34,9,14,ink);r(34,34,7,14,pele)}
}

// ---------- ligação com o site
// Abre o jogo k. Se os dados ainda não chegaram, avisa, baixa e tenta de novo.
function abrir(fresh){
 const st=fresh?null:partida(key,k),a=antesDe(k);antigo=st&&!(mode==='treino'&&st.done)?a&&st.v===a.v?a:null:emVigor(k);
 const j=atual(),n=k,m=mode;D=dadosDe(j.id);
 if(D)return true;
 s={seed:0,picks:{},tries:[],espera:1};g=null;
 app.innerHTML='<section class="panel"><h1>'+j.nome+'</h1><p role="status">Carregando os jogadores…</p></section>';
 Promise.all(ARQUIVOS(j.id).map(baixar)).then(()=>{if(k===n&&mode===m&&s?.espera)start(fresh)},()=>{
  if(k!==n||!s?.espera)return;
  app.innerHTML='<section class="panel falha" role="alert"><h1>Os jogadores não chegaram</h1><p>Confira a internet e tente de novo. Seu progresso continua guardado.</p><button class="primary" onclick="start('+(fresh?'true':'')+')">Tentar de novo</button></section>'
 });
 return false
}
document.addEventListener('click',e=>{
 if(k<0||!nv||!s||s.espera||arrastou)return;const b=e.target.closest?.('[data-a]');if(!b||b.disabled||!app.contains(b))return;
 const a=b.dataset.a,v=b.dataset.v===undefined?undefined:+b.dataset.v;a==='escolher'?escolher(v):atual()[a]?.(v)
});
document.addEventListener('keydown',e=>{if(k<0||!nv||!s||s.espera||s.done||modal.open||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;atual().tecla?.(e)});
const cartao=j=>[j.nome,j.chamada,j.passos.join(' ')],cartoes=LISTA.map(cartao),unidades=LISTA.map(j=>j.unidade),jogo=i=>i<PRIMEIRO?TROCADOS[i]:LISTA[i-PRIMEIRO],outrasFontes=[];
// Outros arquivos põem jogos no fim da lista: os índices de quem já está aqui não mudam. Tem de ser antes do zz_claude_placar.js e do site.js.
function juntar(jogos,fonte){for(const j of jogos){LISTA.push(j);IDS.push(j.id);cartoes.push(cartao(j));unidades.push(j.unidade)}if(fonte)outrasFontes.push(fonte)}
return {
 Motores,Nucleo,MotoresDuvido,MotorDomino,efeito,classe:()=>atual().classe?' '+atual().classe:'',PRIMEIRO,LISTA,IDS,arte,abrir,parar,buscar,juntar,trocar,cartoes,unidades,versao:i=>(emVigor(i)?.jogo||jogo(i)).versao,noMeio,antes:(id,a)=>a?ANTIGOS[id]=a:ANTIGOS[id],
 // Resultado de versão anterior: quanto ela valia.
 // medida pode ser uma função da partida: 1 jogada, 2 jogadas.
 medida:(i,st)=>{const m=i>=PRIMEIRO&&(deAntes(i,st)?.jogo||jogo(i)).medida;return typeof m==='function'?m(st):m||' pontos'},
 unidadeDe:(i,st)=>deAntes(i,st)?.jogo.unidade??jogo(i).unidadeDe?.(st)??jogo(i).unidade,
 chamada:i=>daVez(i).chamada,resumo:i=>daVez(i).passos.join(' '),
 // Quem já venceu e quer parar vê outra pergunta, e a vitória fica.
 fimAntes:()=>atual().fimAntes?.()||'',
 // Os jogos dos outros arquivos usam estas peças.
 pecas:{seuZe,calmo,plural,botao,gasto,espera,parar,redesenhar,salva,terminar,virar,tremer,anima,pendurar,cadaUm,arrastavel,linkTM,arrastou:()=>arrastou,relogio:r=>(relogios.push(r),r)},
 // níveis: Normal no dia, e Normal ou Difícil no treino. grupo: jogo de roda, fora do dia, das estatísticas e da conta de jogados.
 // modos: no lugar de Normal e Difícil, os nomes que o jogo der (Seu Zé e Dois no celular). Como os níveis, só no treino.
 // No 1x1 ao vivo, os dados chegam durante a contagem.
 preparar:i=>Promise.all(ARQUIVOS(jogo(i).id).map(baixar)).catch(()=>{}),
 niveis:i=>!!(jogo(i)?.niveis||jogo(i)?.modos),modos:i=>jogo(i)?.modos,grupo:i=>!!jogo(i)?.grupo,
 regras:i=>{const j=daVez(i);return '<ol class="passos">'+j.passos.map(p=>'<li>'+p+'</li>').join('')+'</ol>'+(j.niveis?'<p>'+j.niveis+'</p>':'')+(j.teclado?'<p>'+j.teclado+'</p>':'')+'<p>'+(typeof j.fonte==='function'?j.fonte():j.fonte)+'</p>'},
 sortear:n=>atual().sortear(n),iniciar(){atual().inicio();s.comecou=1},tela:()=>atual().tela(),depois:()=>atual().depois?.(),
 // A regra inteira aparece até a primeira jogada; depois fica só a chamada.
 regra:()=>'<span class="longa">'+(typeof atual().regra==='function'?atual().regra():atual().regra)+'</span><span class="curta">'+atual().chamada+'</span>',
 // partilha: o resultado em texto. Sem uso desde 23/12/2026, quando o botão de mandar no grupo saiu de todos os jogos.
 pontos:()=>atual().pontos(),quase:()=>atual().quase(),letreiro:()=>atual().letreiro(),resultado:()=>atual().resultado(),partilha:()=>atual().partilha(),
 fontes:()=>'<h3>Campo Minado, Gangorra, Dominó, Duvido!, Bastão e Truco</h3><p>Estes seis usam sempre os próprios dados, tirados da base histórica. No Campo Minado, casa segura é quem tem pelo menos 10 jogos confirmados no clube ou no país da pergunta, e bomba é quem tem a carreira sem lacuna conhecida e nenhum registro lá. Os gols e jogos da Gangorra e do Truco são o total do Transfermarkt em todas as competições, em passagens encerradas desde 2003, e nunca ficam abaixo da Wikipedia. No Duvido!, só serve quem tem passagem profissional confirmada com 10 jogos ou mais, e só está errado quem tem a carreira sem lacuna e nenhum vínculo com o clube ou o país do tema. No Passa o Bastão, nome digitado que a base não confirma não conta e não pune. O Seu Zé é um personagem inventado.</p><p>O Dominó de Boteco e o Efeito Dominó usam 374 jogadores e 20 clubes da base histórica. Só entra quem tem carreira sem lacuna conhecida e nenhum vínculo duvidoso com esses clubes. O clube que a pedra mostra é passagem confirmada, com 10 jogos ou mais.</p>'+outrasFontes.join('')
}
})();
