/* Regras dos doze jogos no modo clube (Fluminense). Junta o que estava em motores-doze.js, motores-doze-2.js e motor-bola-2.js, só com as regras que valem hoje.
   Todo número é pelo Flu: jogos, gols, temporadas, idade na estreia. h é o dia da partida (dias desde 1970), usado só na Paciência.
   J[id]=[nome,nascimento,jogos pelo Flu,gols pelo Flu,anos no Flu,endereço no DataFlu,temporadas em que jogou,idade na estreia pelo Flu,posição,ano de nascimento se houver xará,linha 1990-2026,ordem de fama,tem foto]
   linha: A ainda não estreou, F jogou naquele ano, E entre um ano e outro, P já fez o último jogo. */
(window.DADOS_NOVOS??={})["motores-doze"]=dados=>{
'use strict';
const {J,fora}=dados['doze-jogadores'],CERA=()=>dados.cera.escalacoes;
const semente=t=>{let h=2166136261;for(const c of t){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
const sorte=t=>{let a=typeof t==='number'?t:semente(t);const f=()=>{a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};f.i=n=>Math.floor(f()*n);f.um=l=>l[f.i(l.length)];f.mistura=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const k=f.i(i+1);[l[i],l[k]]=[l[k],l[i]]}return l};f.tira=(l,k)=>{const o=l.slice(),s=[];while(s.length<k&&o.length)s.push(o.splice(f.i(o.length),1)[0]);return s};return f};
const nome=i=>J[i][0],jogos=i=>J[i][2],gols=i=>J[i][3],periodo=i=>J[i][4],temporadas=i=>J[i][6],estreia=i=>J[i][7],linha=i=>J[i][10];
const dia=h=>new Date(h*864e5).toISOString().slice(0,10),idade=(i,h)=>{const n=J[i][1],d=dia(h);return d.slice(0,4)-n.slice(0,4)-(d.slice(5)<n.slice(5)?1:0)};
const chave=i=>nome(i).normalize('NFD').replace(/[^a-zA-Z]/g,'').toLowerCase();
// Tira n da lista, sem dois de mesmo nome.
const tira=(r,l,n,de=x=>x)=>{const v=new Set(),s=[];for(const x of r.mistura(l)){if(s.length===n)break;const c=chave(de(x));if(!v.has(c)){v.add(c);s.push(x)}}return s};
const IDS=Object.keys(J).map(Number).filter(i=>J[i][12]).sort((a,b)=>J[a][11]-J[b][11]),ate=f=>IDS.filter(i=>J[i][11]<f);
const BASE={jogos:ate(290).filter(i=>jogos(i)>=20),bola:ate(290),gols:ate(290).filter(i=>gols(i)>0),resta:ate(290),ano:ate(240),idade:ate(290).filter(i=>!fora.includes(i))};
const G={};

/* 1. Bola da Vez */
{
const W=340,H=470,R=20,CA=[[0,0],[W,0],[-5,H/2],[W+5,H/2],[0,H],[W,H]],RC=[33,33,30,30,33,33];
const livre=(b,x,y,f)=>b.every((o,i)=>i===f||!o.on||Math.hypot(o.x-x,o.y-y)>=2*R+1);
const passo=b=>{                             // um passo da física; devolve [caíram], e guarda o primeiro toque da branca em b.toque
 const caiu=[];
 for(let k=0;k<4;k++){
  for(const o of b)if(o.on){o.x+=o.vx/4;o.y+=o.vy/4}
  for(let i=0;i<b.length;i++)if(b[i].on)for(let j=i+1;j<b.length;j++)if(b[j].on){
   const p=b[i],q=b[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d>=2*R||!d)continue;
   if(i===0&&b.toque==null)b.toque=q.id;
   const nx=dx/d,ny=dy/d,s=(2*R-d)/2;p.x-=nx*s;p.y-=ny*s;q.x+=nx*s;q.y+=ny*s;
   const v=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny;if(v>0){const u=v*.97;p.vx-=u*nx;p.vy-=u*ny;q.vx+=u*nx;q.vy+=u*ny}}
  for(let i=0;i<b.length;i++){const o=b[i];if(!o.on)continue;
   if(CA.some((c,n)=>Math.hypot(o.x-c[0],o.y-c[1])<RC[n])){o.on=0;o.vx=o.vy=0;caiu.push(i);continue}
   if(o.x<R){o.x=R;o.vx=Math.abs(o.vx)*.8}if(o.x>W-R){o.x=W-R;o.vx=-Math.abs(o.vx)*.8}if(o.y<R){o.y=R;o.vy=Math.abs(o.vy)*.8}if(o.y>H-R){o.y=H-R;o.vy=-Math.abs(o.vy)*.8}}
 }
 for(const o of b){o.vx*=.985;o.vy*=.985;if(Math.hypot(o.vx,o.vy)<.09)o.vx=o.vy=0}
 return caiu};
const parada=b=>b.every(o=>!o.on||!o.vx&&!o.vy);
G['bola-da-vez']={W,H,R,CA,RC,passo,parada,faltas:5,
 // Quem tem mais gols pelo Flu é a bola da vez. Entre um e o seguinte há pelo menos 15% e 4 gols: um erro pequeno na conta não troca a ordem.
 separados:l=>l.every((x,i)=>!i||l[i-1]-x>=Math.max(4,.15*l[i-1])),
 // Com pouca gente, tirar sete ao acaso quase nunca dá gols bem separados: depois de 300 tentativas, escolhe um a um, só quem cabe entre os outros.
 aos(r){const l=[];for(const x of r.mistura(BASE.bola)){if(l.length===7)break;const c=[...l,x].sort((a,b)=>gols(b)-gols(a));if(!l.some(y=>chave(y)===chave(x))&&this.separados(c.map(gols)))l.push(x)}return l.length===7?l:null},
 gera(r){for(let n=0;globalThis.VIGIA?.()??1;n++){const t=n<300?tira(r,BASE.bola,7):this.aos(r);if(!t)continue;const l=t.sort((a,b)=>gols(b)-gols(a));if(!this.separados(l.map(gols))||gols(l[0])<25)continue;
  const b=[{id:0,x:W/2,y:H-90}];for(const id of r.mistura(l)){let x,y;do{x=42+r()*(W-84);y=44+r()*(H-240)}while((globalThis.VIGIA?.()??1)&&b.some(o=>Math.hypot(o.x-x,o.y-y)<54||Math.abs(o.x-x)<88&&Math.abs(o.y-y)<40));b.push({id,x:Math.round(x),y:Math.round(y)})}
  return{b:b.map(o=>[o.id,o.x,o.y])}}},
 ini:d=>({b:d.b.map(o=>({id:o[0],x:o[1],y:o[2],vx:0,vy:0,on:1})),faltas:0,tac:0,caidas:[],hist:'',nao:[],fim:''}),
 vez:s=>s.b.filter(o=>o.id&&o.on).sort((a,b)=>gols(b.id)-gols(a.id))[0],
 bate(s,a,f){s.vez=this.vez(s).id;s.b.toque=null;s.caiu=[];s.b[0].vx=Math.cos(a)*f;s.b[0].vy=Math.sin(a)*f},
 fecha(d,s){const branca=s.caiu.includes(0),t=s.b.toque,falta=t==null||t!==s.vez||branca,vez=s.vez;s.tac++;
  const poe=(i,x,y)=>{const o=s.b[i];for(let n=0;!livre(s.b,x,y,i);n++){const a=n*2.4,q=6+n*2.2;x=Math.min(W-R-2,Math.max(R+2,x+Math.cos(a)*q));y=Math.min(H-R-2,Math.max(R+2,y+Math.sin(a)*q))}o.x=x;o.y=y;o.on=1;o.vx=o.vy=0};
  let ev;if(falta){s.faltas++;s.hist+='🔴';for(const i of s.caiu)if(i)poe(i,d.b[i][1],d.b[i][2]);if(t!=null&&t!==vez&&!s.nao.includes(t))s.nao.push(t);ev={tipo:branca&&t===vez?'branca':t==null?'nada':'errada',id:t}}
  else{const l=s.caiu.filter(i=>i).map(i=>s.b[i].id);s.caidas.push(...l);s.hist+=l.length?'🟢'.repeat(l.length):'⚪';if(l.length)s.nao=[];ev={tipo:l.length?'caiu':'toque',ids:l,id:t}}
  if(!s.b[0].on)poe(0,W/2,H-90);delete s.vez;s.caiu=[];s.b.toque=null;
  if(s.b.every(o=>!o.id||!o.on))s.fim='ganhou';else if(s.faltas>=5)s.fim='perdeu';return ev},
 joga(d,s,m){this.bate(s,m[0],m[1]);for(let n=0;n<3000&&!parada(s.b);n++)s.caiu.push(...passo(s.b));for(const o of s.b)o.vx=o.vy=0;return this.fecha(d,s)},
 texto:(d,s)=>(s.fim==='ganhou'?'Mesa limpa em '+s.tac+' tacadas, '+s.faltas+(s.faltas===1?' falta':' faltas'):s.caidas.length+' de 7 bolas')+'\n'+s.hist};
}

/* 2. Cera */
G.cera={
 gera(r,_,n){const c=CERA()[n==null?r.i(CERA().length):n%CERA().length],l=tira(r,c[10].filter(x=>x[1]>=18),5,x=>x[0]);if(l.length<5)return this.gera(r,null,n==null?null:n+1);
  return{jogo:c.slice(0,10),t:l,meta:Math.ceil(.8*l.reduce((a,x)=>a+x[1]-16,0))}},
 ini:()=>({v:[null,null,null,null,null],am:0,tot:0,fim:''}),
 joga(d,s,[i,ate]){                          // ate = idade em que soltou; passar da idade é amarelo
  if(s.v[i])return null;const id=d.t[i][1],ok=ate<=id,g=ok?Math.max(0,ate-16):0;s.v[i]=[ate,ok?1:0,g];s.tot+=g;if(!ok)s.am++;
  const resta=d.t.reduce((a,x,k)=>a+(s.v[k]?0:x[1]-16),0);
  if(s.tot>=d.meta)s.fim='ganhou';else if(s.am>=2){s.fim='perdeu';s.mot='expulso'}else if(s.v.every(x=>x)||s.tot+resta<d.meta){s.fim='perdeu';s.mot='pouco'}
  return{ok,g,idade:id}},
 texto:(d,s)=>s.tot+' de '+d.meta+' de cera'+(s.am?', '+s.am+(s.am>1?' amarelos':' amarelo'):'')+'\n'+s.v.map((x,i)=>!x?'⬜':!x[1]?'🟨':d.t[i][1]-x[0]<=2?'🟩':'🟦').join('')};

/* 3. Resta Um do Rodado: 3 fileiras de 4 */
{
const V=[];for(let i=0;i<12;i++){const y=i>>2,x=i&3;for(const[a,b]of[[0,1],[1,0],[0,-1],[-1,0]])if(y+2*a>=0&&y+2*a<3&&x+2*b>=0&&x+2*b<4)V.push([i,(y+a)*4+x+b,(y+2*a)*4+x+2*b])}
const forma=(t,v)=>V.filter(([a,m,c])=>t[a]&&t[m]&&!t[c]&&v(t[a])>v(t[m]));
const melhor=(t,v,lim=4000)=>{const memo=new Map();const f=t=>{const k=t.join();if(memo.has(k))return memo.get(k);let b=[t.filter(x=>x).length,null];if(memo.size<lim)for(const m of forma(t,v)){const u=t.slice();u[m[2]]=u[m[0]];u[m[0]]=u[m[1]]=0;const w=f(u);if(w[0]<b[0])b=[w[0],m];if(b[0]===1)break}memo.set(k,b);return b};return f(t)};
G['resta-um']={V,melhor,meta:3,erros:1,
 gera(r){for(let n=0;globalThis.VIGIA?.()??1;n++){const q={},qa={},l=n<60?tira(r,BASE.resta,11):tira(r,r.mistura(BASE.resta).filter(i=>(qa[temporadas(i)]=(qa[temporadas(i)]||0)+1)<=3),11);if(l.length<11||l.some(i=>(q[temporadas(i)]=(q[temporadas(i)]||0)+1)>3))continue;const t=l.slice();t.splice(r.i(12),0,0);if(melhor(t,temporadas,2500)[0]<=2)return{t}}},
 ini:d=>({t:d.t.slice(),er:0,vistos:[],hist:'',fim:''}),
 pulos:s=>V.filter(([a,m,c])=>s.t[a]&&s.t[m]&&!s.t[c]),
 certos:s=>forma(s.t,temporadas),
 joga(d,s,[a,c]){const p=V.find(v=>v[0]===a&&v[2]===c);if(!p||!s.t[a]||!s.t[p[1]]||s.t[c])return null;
  const x=s.t[a],y=s.t[p[1]],ok=temporadas(x)>temporadas(y);for(const z of[x,y])if(!s.vistos.includes(z))s.vistos.push(z);
  if(ok){s.t[c]=x;s.t[a]=s.t[p[1]]=0;s.hist+='🟢'}else{s.er++;s.hist+='🔴'}
  const n=s.t.filter(z=>z).length;s.n=n;if(s.er>1)s.fim='perdeu';else if(n===1||!forma(s.t,temporadas).length)s.fim=n<=3?'ganhou':'perdeu';return{ok,x,y}},
 para(d,s){const n=s.t.filter(z=>z).length;s.n=n;s.fim=n<=3?'ganhou':'desistiu'},
 texto:(d,s)=>'Sobraram '+s.t.filter(z=>z).length+', '+s.er+(s.er===1?' erro':' erros')+'\n'+s.hist};
}

/* Cerca-Lourenço: cada coluna é um critério (anos, técnico, título, companheiro...), e o defensor só fica na coluna de um critério que cumpre.
   D: cerca-lourenco.js. k[c]=[nome do critério, tipo]; tem[id] e duv[id]: critérios provados e em dúvida. Quem tem dúvida em alguma coluna do campo não entra na partida. */
{
const H=8,W=5,CONES=4,D=()=>dados['cerca-lourenco'];
const rota=(p,B)=>{const D={[p]:0},pai={},Q=[p];while(Q.length){const c=Q.shift(),y=Math.floor(c/W),x=c%W;if(y===H-1){let q=c;while(pai[q]!=null&&pai[q]!==p)q=pai[q];return[D[c],q]}for(const[a,b]of[[1,0],[0,-1],[0,1],[-1,0]]){const Y=y+a,X=x+b,n=Y*W+X;if(Y<0||Y>=H||X<0||X>=W||B.has(n)||D[n]!=null)continue;D[n]=D[c]+1;pai[n]=c;Q.push(n)}}return[99,null]};
const no=(i,c)=>D().tem[i]?.includes(c),serve=(d,i,x)=>!!no(i,d.k[x]),cols=(d,i)=>[0,1,2,3,4].filter(x=>serve(d,i,x));
const melhorJ=(p,B,mao,cs)=>{let b=null;for(const j of mao)for(const x of cs(j))for(let y=0;y<H;y++){const c=y*W+x;if(B.has(c)||c===p)continue;B.add(c);const d=rota(p,B)[0];B.delete(c);const s=d*10-Math.abs(y-Math.floor(p/W)-1)*.5;if(!b||s>b[0])b=[s,j,c]}return b};
// Cinco critérios que não se repetem: no máximo dois anos e um de cada outro tipo, e nenhum quase todo dentro de outro (Flu de 2012 e Anos 2010).
const MAXTIPO={ano:2},campo=r=>{const k=[],q={};for(const c of r.mistura(D().k.map((_,n)=>n))){const t=D().k[c][1];if((q[t]||0)>=(MAXTIPO[t]||1))continue;const a=D().quem[c];
  if(k.some(x=>{const b=D().quem[x];return a.filter(i=>b.includes(i)).length>.6*Math.min(a.length,b.length)}))continue;k.push(c);q[t]=(q[t]||0)+1;if(k.length===W)return k}return null};
G['cerca-lourenco']={H,W,rota,melhorJ,serve,cols,no,criterio:c=>D().k[c][0],
 gera(r){for(;globalThis.VIGIA?.()??1;){const k=campo(r);if(!k)continue;const certos=Object.keys(D().tem).map(Number).filter(i=>!D().duv[i]?.some(c=>k.includes(c))),by=k.map(c=>certos.filter(i=>no(i,c)));if(by.some(l=>l.length<8))continue;
  const B=new Set();while(B.size<CONES)B.add((2+r.i(5))*W+r.i(W));
  const m=[],nomes=new Set();for(let t=0;m.length<22&&t<400;t++){const l=by[r.i(W)].filter(i=>!nomes.has(chave(i)));if(l.length){const i=r.um(l);m.push(i);nomes.add(chave(i))}}if(m.length<22)continue;
  const d={p:r.i(W),k,B:[...B],m};if(new Set(m.slice(0,3).map(i=>cols(d,i)[0])).size<2)continue;const s=this.ini(d);while(!s.fim){const b=melhorJ(s.p,new Set(s.B),s.mao,i=>cols(d,i));if(!b)break;this.joga(d,s,[b[1],b[2]])}
  if(s.fim==='ganhou'&&s.n>=4)return d}},
 ini:d=>({p:d.p,B:d.B.slice(),mao:d.m.slice(0,3),prox:3,gente:{},n:0,hist:'',fim:'',cam:[d.p]}),
 joga(d,s,[j,c]){if(!s.mao.includes(j)||s.B.includes(c)||c===s.p)return null;const ok=serve(d,j,c%W);s.n++;s.hist+=ok?'🟩':'🟥';if(ok){s.B.push(c);s.gente[c]=j}
  const k=s.mao.indexOf(j);if(s.prox<d.m.length)s.mao[k]=d.m[s.prox++];else s.mao.splice(k,1);
  const[q,n]=rota(s.p,new Set(s.B));if(q===99)s.fim='ganhou';else{s.p=n;s.cam.push(n);if(Math.floor(n/W)===H-1)s.fim='perdeu';else if(!s.mao.length)s.fim='perdeu'}
  return{ok,j,c}},
 texto:(d,s)=>(s.fim==='ganhou'?'Lourenço preso em '+s.n+' jogadas':'Lourenço passou')+'\n'+s.hist};
}

/* Onde a Coruja Dorme: sete lugares marcados no gol, catorze jogadores, e só um cai em cada lugar */
{
const LP=typeof TIME!=='undefined'&&TIME.fim-TIME.ini<11?[25,50,75,100]:[50,100,150,200],LI=[20,23,26,30];
const casa=i=>LP.filter(x=>jogos(i)>=x).length*5+LI.filter(x=>estreia(i)>=x).length;
// Quem está a um ou dois jogos da divisa fica fora: um erro pequeno na conta não troca o lugar.
const POCO=BASE.jogos.filter(i=>!LP.some(x=>Math.abs(jogos(i)-x+.5)<(LP[0]<50?.1:2)));
G.coruja={casa,LUGARES:7,ERROS:5,colunas:['até 19','20 a 22','23 a 25','26 a 29','30 ou +'],linhas:['até '+(LP[0]-1),...[0,1,2].map(i=>LP[i]+' a '+(LP[i+1]-1)),LP[3]+' ou +'],
 gera(r){for(;globalThis.VIGIA?.()??1;){const by={};for(const i of POCO)(by[casa(i)]??=[]).push(i);
  const N=r.tira(Object.keys(by).map(Number),7).sort((a,b)=>b-a);if(new Set(N.map(c=>c%5)).size<4||new Set(N.map(c=>Math.floor(c/5))).size<4)continue;
  const m=N.map(c=>r.um(by[c])),resto=r.mistura(Object.keys(by).map(Number).filter(c=>!N.includes(c)));let v=0;while(m.length<14&&v<40){const i=r.um(by[resto[v++%resto.length]]);if(!m.some(x=>chave(x)===chave(i)))m.push(i)}
  if(m.length===14&&new Set(m.map(chave)).size===14)return{N,m:r.mistura(m)}}},
 ini:d=>({ok:{},er:0,vis:[],alvo:d.N[0],n:0,hist:'',fim:''}),
 livres:(d,s)=>d.N.filter(c=>!s.ok[c]),
 joga(d,s,[i,c]){if(!d.N.includes(c)||s.ok[c]||!d.m.includes(i)||Object.values(s.ok).includes(i))return null;const ok=casa(i)===c;s.n++;s.hist+=ok?'🦉':'⬜';
  if(ok){s.ok[c]=i;const l=this.livres(d,s);if(!l.length)s.fim='ganhou';else s.alvo=l[0]}else{s.er++;if(!s.vis.includes(i))s.vis.push(i);if(s.er>=this.ERROS)s.fim='perdeu'}
  return{ok,i,c,certo:casa(i)}},
 texto:(d,s)=>Object.keys(s.ok).length+' de 7 corujas, com '+s.er+(s.er===1?' erro':' erros')+'\n'+s.hist};
}

/* 6. Que Ano É Hoje? */
{
const FALA={A:'Ainda não estreei pelo Flu.',F:'Este ano eu joguei pelo Flu.',E:'Já joguei pelo Flu, este ano não, e ainda volto.',P:'Já fiz meu último jogo pelo Flu.'};
const st=(i,y)=>linha(i)[y-1990],cabe=(l,y0)=>{const o=[];for(let y=TIME.ini;y<=TIME.fim;y++)if(l.every(i=>st(i,y)===st(i,y0)))o.push(y);return o};
G['que-ano']={FALA,st,cabe,perguntas:3,
 // No desafio do dia (n), o ano segue uma fila embaralhada: só volta depois de passarem todos os outros.
 gera(r,_,n){for(let t=0;globalThis.VIGIA?.()??1;t++){const N=TIME.fim-TIME.ini+1,m=Math.max(N-6,N-2*Math.min(3,Math.floor(N/5))),y=TIME.ini+Math.min(3,Math.floor(N/5))+(n==null||t>2000?r.i(m):sorte('fila dos anos').mistura([...Array(m).keys()])[n%m]),l=tira(r,BASE.ano,8);if(l.length<8||new Set(l.map(i=>st(i,y))).size<3)continue;if(cabe(l,y).length>3)continue;
  let ok=0;for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)for(let c=b+1;c<8;c++)if(cabe([l[a],l[b],l[c]],y).every(z=>Math.abs(z-y)<=1))ok++;if(ok>=2&&ok<=30)return{y,l}}},
 ini:()=>({p:[],ch:null,fim:''}),
 joga(d,s,m){if(m[0]==='p'){if(s.p.length>=3||s.p.includes(m[1]))return null;s.p.push(m[1]);return{fala:st(m[1],d.y)}}s.ch=m[1];s.fim=Math.abs(m[1]-d.y)<=1?'ganhou':'perdeu';return{}},
 texto:(d,s)=>{const e=s.ch==null?null:Math.abs(s.ch-d.y);return(e===0?'Na mosca':e===1?'Errei por um ano, valeu':e==null?'Fui embora sem saber':'Errei por '+e+' anos')+', '+s.p.length+(s.p.length===1?' pergunta':' perguntas')+'\n'+'🍺'.repeat(s.p.length)+(e==null?'❔':e<=1?'🎯':'❌')}};
}

/* 7. Da Geral ao Camarote */
G.camarote={meta:5,
 gera(r){for(;globalThis.VIGIA?.()??1;){const l=tira(r,BASE.jogos,8),o=l.map(jogos).sort((a,b)=>a-b);if(l.length===8&&o.every((v,i)=>!i||v>=1.1*o[i-1]))return{l}}},
 ini:()=>({c:Array(8).fill(0),k:0,bar:[],hist:[],fim:''}),
 cabe:(s,i,k)=>!s.c[k]&&s.c.every((o,n)=>!o||(n<k?jogos(o)<jogos(i):jogos(o)>jogos(i))),
 joga(d,s,k){const i=d.l[s.k];if(k>=0&&s.c[k])return null;const ok=k>=0&&this.cabe(s,i,k);if(ok)s.c[k]=i;else s.bar.push(i);s.k++;const n=8-s.bar.length;
  if(s.k===8)s.fim=n>=5?'ganhou':'perdeu';else if(n<5)s.fim='perdeu';return{ok,i,k}},
 texto:(d,s)=>s.c.filter(x=>x).length+' de 8 sentados\n'+s.c.map(x=>x?'🪑':'⬛').join('')};

/* 8. Olha o Passarinho: 0-2 no fundo, 6-8 na frente */
{
const E=[];for(let y=0;y<3;y++)for(let x=0;x<3;x++){if(x<2)E.push([y*3+x,y*3+x+1,0]);if(y<2)E.push([y*3+x,y*3+x+3,1])}
const ok=(t,[a,b,q])=>q?jogos(t[a])>=jogos(t[b]):J[t[a]][1]<=J[t[b]][1];
G.passarinho={E,ok,fotos:4,tol:1,ruins:t=>E.map((e,i)=>ok(t,e)?-1:i).filter(i=>i>=0),
 gera(r){const dia=i=>Date.parse(J[i][1])/864e5;for(;globalThis.VIGIA?.()??1;){const l=tira(r,BASE.jogos,9);if(l.length<9)continue;let bom=1;for(let a=0;a<9&&bom;a++)for(let b=0;b<a;b++)if(Math.abs(dia(l[a])-dia(l[b]))<45||Math.max(jogos(l[a]),jogos(l[b]))<1.15*Math.min(jogos(l[a]),jogos(l[b]))){bom=0;break}if(bom&&this.ruins(l).length>=5)return{t:l}}},
 ini:d=>({t:d.t.slice(),f:[],marca:[],fim:''}),
 joga(d,s,m){if(m[0]==='t'){const[,a,b]=m;[s.t[a],s.t[b]]=[s.t[b],s.t[a]];s.marca=s.marca.filter(([e])=>![a,b].some(z=>E[e][0]===z||E[e][1]===z));return{}}
  const v=this.ruins(s.t);s.f.push(v.length);s.marca=E.map((e,i)=>[i,v.includes(i)?0:1]);if(v.length<=1)s.fim='ganhou';else if(s.f.length>=4)s.fim='perdeu';return{ruins:v}},
 solucao:l=>{const o=l.slice().sort((a,b)=>jogos(b)-jogos(a));return[0,3,6].flatMap(k=>o.slice(k,k+3).sort((a,b)=>J[a][1]<J[b][1]?-1:1))},
 texto:(d,s)=>(s.fim==='ganhou'?'Saiu na '+s.f.length+'ª foto':'Ninguém saiu bem na foto')+'\n'+s.f.map(n=>'📸'+n).join(' ')};
}

/* 9. Par ou Ímpar: melhor de três filas de oito */
{
const memo=new Map(),best=t=>{if(!t.length)return 0;const k=t.join();if(memo.has(k))return memo.get(k);const v=Math.max(t[0]-best(t.slice(1)),t[t.length-1]-best(t.slice(0,-1)));if(memo.size>2e5)memo.clear();memo.set(k,v);return v};
const lado=t=>t[0]-best(t.slice(1))>=t[t.length-1]-best(t.slice(0,-1))?0:1;
const guloso=t=>{t=t.slice();let a=0,b=0;while(t.length){a+=t[0]>=t[t.length-1]?t.shift():t.pop();b+=lado(t)?t.pop():t.shift()}return a-b};
G['par-ou-impar']={best,lado,dois:1,
 gera(r){const F=[];const us=new Set();let n=0;while(F.length<3&&(globalThis.VIGIA?.()??1)){const l=tira(r,BASE.jogos.filter(i=>!us.has(i)),8),t=l.map(jogos);n++;if(l.length<8||new Set(t).size<8||best(t)<10)continue;if(F.length<2&&guloso(t)>0&&n<400)continue;F.push(l);l.forEach(i=>us.add(i))}return{F}},
 ini:(d,m)=>({m:m||'ze',r:0,f:d.F[0].slice(),a:[],b:[],vez:0,res:[],fim:''}),
 joga(d,s,k){const i=k?s.f.pop():s.f.shift();(s.vez?s.b:s.a).push(i);const q=s.vez;s.vez=1-s.vez;if(!s.f.length){const x=l=>l.reduce((a,j)=>a+jogos(j),0),A=x(s.a),B=x(s.b);s.res.push([A,B,s.a,s.b]);const va=s.res.filter(z=>z[0]>z[1]).length,vb=s.res.filter(z=>z[1]>z[0]).length;if(va===2||vb===2||s.res.length===3)s.fim=va>vb?'ganhou':va<vb?'perdeu':'perdeu';else s.pausa=1}return{i,q}},
 segue(d,s){s.pausa=0;s.r++;s.f=d.F[s.r].slice();s.a=[];s.b=[];s.vez=s.m==='dois'?s.r%2:0},
 ze:s=>lado(s.f.map(jogos)),
 texto:(d,s)=>(s.res.filter(z=>z[0]>z[1]).length)+' x '+(s.res.filter(z=>z[1]>z[0]).length)+(s.m==='dois'?' no duelo':' contra o Seu Zé')+'\n'+s.res.map(z=>z[0]+' x '+z[1]).join(' · ')};
}

/* 10. Deixa que Eu Deixo */
{
const D=10,ganha=(v,l)=>l.some(z=>z>v&&z<=v+D&&!ganha(z,l));
G['deixa-que-eu-deixo']={MAX:D,ganha,dois:1,erros:2,
 gera(r){for(;globalThis.VIGIA?.()??1;){const p=BASE.gols,a=r.um(p),l=[a],f=r.mistura(p);let u=gols(a);if(u>30)continue;while(l.length<9&&(globalThis.VIGIA?.()??1)){const c=f.find(i=>gols(i)>u&&gols(i)<=u+(r()<.6?7:D)&&!l.some(x=>chave(x)===chave(i)));if(!c)break;l.push(c);u=gols(c);f.splice(f.indexOf(c),1)}if(l.length<9)continue;
  const y=l.map(gols),ab=y.filter(z=>z>y[0]&&z<=y[0]+D),bo=ab.filter(z=>!ganha(z,y));if(ab.length>=2&&bo.length&&bo.length<ab.length)return{a:l[0],l:r.mistura(l.slice(1)),z:r.i(1e9)}}},
 ini:(d,m)=>({m:m||'ze',c:[d.a],q:[-1],er:[0,0],nao:[],vez:0,fim:''}),
 pode(d,s){const u=gols(s.c[s.c.length-1]);return d.l.filter(i=>!s.c.includes(i)&&gols(i)>u&&gols(i)<=u+D)},
 joga(d,s,i){const q=s.vez,ok=this.pode(d,s).includes(i);if(!ok){s.er[q]++;if(!s.nao.includes(i))s.nao.push(i);if(s.er[q]>2){s.fim=q?'ganhou':'perdeu';s.mot='erros'}return{ok,i,q}}
  s.c.push(i);s.q.push(q);s.vez=1-q;if(!this.pode(d,s).length){s.fim=q?'perdeu':'ganhou';s.mot='sem'}return{ok,i,q}},
 ze(d,s){const l=this.pode(d,s),y=[d.a,...d.l].map(gols),b=l.filter(i=>!ganha(gols(i),y)),r=sorte(d.z+s.c.length*77);return b.length&&r()<.6?r.um(b):r.um(l)},
 texto:(d,s)=>(s.fim==='ganhou'?(s.m==='dois'?'Jogador 1 ganhou':'Deixei o Seu Zé na mão'):s.m==='dois'?'Jogador 2 ganhou':'Fiquei olhando a bola passar')+', '+s.er[0]+(s.er[0]===1?' erro':' erros')+'\n'+s.q.slice(1).map(x=>x?'🔴':'🔵').join('')};
}

/* 11. Paciência da Geração: 4 colunas de 3 e 15 no monte */
{
const D=3,resolve=(cur,cs,m,lim=1500)=>{const v=new Set(),P=[[cur,cs,0]];while(P.length){const[c,q,k]=P.pop();if(q.every(x=>!x.length))return true;const h=c+'|'+q.map(x=>x.length).join()+'|'+k;if(v.has(h))continue;v.add(h);if(v.size>lim)return false;if(k<m.length)P.push([m[k],q,k+1]);q.forEach((x,i)=>{const t=x[x.length-1];if(x.length&&Math.abs(t-c)<=D)P.push([t,q.map((z,n)=>n===i?z.slice(0,-1):z),k])})}return false};
G.paciencia={D,resolve,sobra:3,
 gera(r,h){const v=i=>idade(i,h);for(;globalThis.VIGIA?.()??1;){const l=tira(r,BASE.idade,27),cs=[0,1,2,3].map(i=>l.slice(i*3,i*3+3)),m=l.slice(12);if(resolve(v(m[0]),cs.map(c=>c.map(v)),m.slice(1).map(v)))return{h,cs,m}}},
 ini:d=>({cs:d.cs.map(c=>c.slice()),m:1,cur:d.m[0],pilha:[d.m[0]],q:0,er:0,vistos:[],hist:'',fim:''}),
 resta:s=>s.cs.reduce((a,c)=>a+c.length,0),
 monte:(d,s)=>d.m.length-s.m-s.q,
 abertas:s=>s.cs.map(c=>c[c.length-1]||0),
 joga(d,s,m){let ev;if(m==='monte'){if(this.monte(d,s)<=0)return null;s.cur=d.m[s.m++];s.pilha.push(s.cur);ev={vira:s.cur}}
  else{const i=s.cs[m][s.cs[m].length-1];if(!i)return null;const ok=Math.abs(idade(i,d.h)-idade(s.cur,d.h))<=D;if(ok){s.cs[m].pop();s.cur=i;s.pilha.push(i);s.hist+='🟩'}else{s.er++;s.hist+='🟥';if(!s.vistos.includes(i))s.vistos.push(i);if(this.monte(d,s)>0)s.q++;else s.fim='x'}ev={ok,i}}
  const n=this.resta(s),pode=this.abertas(s).some(i=>i&&Math.abs(idade(i,d.h)-idade(s.cur,d.h))<=D);if(!n||s.fim==='x'||(this.monte(d,s)<=0&&!pode))s.fim=n<=3?'ganhou':'perdeu';return ev},
 para(d,s){s.fim=this.resta(s)<=3?'ganhou':'desistiu'},
 texto(d,s){const n=this.resta(s);return(n?'Sobraram '+n+' na mesa':'Mesa limpa')+', '+s.er+(s.er===1?' erro':' erros')+'\n'+s.hist}};
}

/* Rouba-Monte: junta quem esteve em campo no mesmo jogo do Flu. Poucos pares no baralho, e o Seu Zé conhece bastante.
   D: rouba-monte.js. par["a-b"]=[jogos juntos, primeiro ano, último ano], provado por ficha de jogo; duv: jogaram no mesmo ano sem ficha que prove, e nunca entram no mesmo baralho. */
{
const CARTAS=28,D=()=>dados['rouba-monte'],k2=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);let DUV=null;
const comuns=(a,b)=>{const x=D().par[k2(a,b)];return x?[x]:[]},bate=(a,b)=>!!D().par[k2(a,b)],duvida=(a,b)=>(DUV??=new Set(D().duv)).has(k2(a,b));
G['rouba-monte']={sabe:.85,comuns,bate,duvida,
 gera(r){for(;globalThis.VIGIA?.()??1;){const POCO=D().gente,c=[r.um(POCO)],l=r.mistura(POCO);
  // Cada carta entra com um ou dois pares no baralho, e nenhuma passa de quatro: juntar por chute não resolve.
  for(const i of l){if(c.length===CARTAS)break;if(c.some(x=>chave(x)===chave(i)||duvida(i,x)))continue;const n=c.filter(x=>bate(i,x));if(!n.length||n.length>2)continue;if(n.some(x=>c.filter(y=>y!==x&&bate(x,y)).length>=4))continue;c.push(i)}
  if(c.length<CARTAS)continue;for(let t=0;t<30;t++){const b=r.mistura(c),m=b.slice(0,4);
   if(m.every((i,n)=>m.slice(0,n).every(j=>!bate(i,j)))&&b.slice(4,7).some(i=>m.some(j=>bate(i,j)))){const d={c:b,z:r.i(1e9)};if(this.chance(d,16)>=6)return d}}}},
 // Baralho em que nem quem sabe tudo costuma ganhar do Seu Zé fica de fora: de 16 partidas certas, seis vitórias no mínimo.
 chance(d,n){let v=0;for(let k=0;k<n;k++){const s=this.ini(d,'ze'),q=sorte(d.z+k*7919+5);while(!s.fim){const m=s.vez?this.ze(d,s):this.escolhe(s,0,bate,q);this.joga(d,s,m)}v+=s.fim==='ganhou'}return v},
 ini:d=>({mesa:d.c.slice(0,4),h:[d.c.slice(4,7),d.c.slice(7,10)],k:10,mt:[[],[]],vis:[],vez:0,n:0,rb:[0,0],log:[],fim:''}),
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
 texto:(d,s)=>s.mt[0].length+' x '+s.mt[1].length+' contra o Seu Zé\n'+'Roubei '+s.rb[0]+(s.rb[0]===1?' vez':' vezes')+', fui roubado '+s.rb[1]};
}
return {G,J,BASE,sorte,semente,tira,chave,nome,jogos,gols,periodo,temporadas,estreia,idade,linha}
};
