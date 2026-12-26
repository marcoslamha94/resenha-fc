/* Motores dos sete do Infiltrado no modo clube: sorteio e provas em funções puras. A mesma semente dá sempre a mesma rodada. Fonte: ger/b/motor.js. */
(window.DADOS_NOVOS??={})["motores-infiltrado"]=(()=>{
// Estado de um jogador em um tema: 2 = a base confirma, 1 = a base não sabe (dúvida), 0 = a base diz que não.
const Fatos=Novos.fatos;
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const rnd=semente=>{let a=hash(String(semente));return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mistura=(l,r)=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
const sorteia=(l,peso,r)=>{let t=0;const w=l.map(x=>{const p=Math.max(0,peso(x));t+=p;return p});if(!t)return null;let k=r()*t;for(let i=0;i<l.length;i++){k-=w[i];if(k<=0&&w[i])return l[i]}return l[l.length-1]};
const um=(r,l)=>l[Math.floor(r()*l.length)];
const mediana=l=>{l=l.slice().sort((a,b)=>a-b);return l[l.length>>1]};
const simples=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]/g,'');
const POS={gol:'goleiro',lat:'lateral',zag:'zagueiro',mei:'meio-campo',ata:'atacante'};
let B=null,P={},TODOS=[],POOL=[],TEMAS=[];
// P[id]: {id, n nome, a nascimento, p posição, j jogos pelo Flu, g gols, f fama, k conhecido, ft tem foto}. TEMAS: um por critério. so = só para conferir se há outra resposta.
function preparar(base){
 if(B===base)return;B=base;const d=Fatos.dados();P={};
 for(const id in d.gente){const x=d.gente[id];P[id]={id:+id,n:x.n,s:simples(x.n),a:x.a,p:x.p,j:x.j,g:x.g,f:x.f,k:x.v<2?1:0,ft:x.ft,x:x.x}}
 TODOS=Object.values(P);POOL=TODOS.filter(p=>p.ft&&p.a);
 TEMAS=base.temas.map((t,i)=>({...t,i,S:d.sim[t.ch],s2:new Set(d.sim[t.ch]),s1:new Set(d.duv[t.ch]||[]),ch:t.ch==='estrangeiro'||t.ch==='rj'?'país de origem':t.ch,chave:t.ch}))
}
const est=(t,p)=>t.s2.has(p.id)?2:t.s1.has(p.id)?1:0;
/** O "não" está provado? Só estes podem ser infiltrados no tema. */
const nega=(t,p)=>!t.so&&est(t,p)===0;
const longe=(t,p)=>Fatos.longe(p.id,t.chave);
/** Quanto o infiltrado combina com o tema: 2 = quase da mesma época no Flu; 1 = combina pouco; 0 = nada a ver. */
const vinculo=(t,p)=>{const d=longe(t,p);return d<=2?2:d<=5?1:0};
/** Jogos que ligam o jogador ao tema: evita que a rodada dependa de quem fez uma partida só. */
const laco=(t,p)=>t.k==='ano'?Fatos.p(p.id).y[t.chave.slice(1)]?.[0]||0:p.j;
const minimo=dif=>dif?5:12;
/** Posição ou época parecida com a do grupo, mais o vínculo. No Difícil, tudo junto. */
function parecido(p,grupo,dificil,v){
 const de=Math.abs(p.a-mediana(grupo.map(x=>x.a))),mesma=p.p?grupo.filter(x=>x.p===p.p).length:0;
 if(p.p==='gol'&&!grupo.some(x=>x.p==='gol'))return false;
 return dificil?de<=6&&mesma>=1&&v===2:v>=1&&(de<=6||mesma>=1&&de<=9)
}
// Ninguém fica com cara de sobra por ser de outra época que não o infiltrado.
function epocaJusta(ps,xi){
 const med=mediana(ps.map(p=>p.a)),d=ps.map(p=>Math.abs(p.a-med));
 return !d.some((v,i)=>i!==xi&&v>9&&d.every((w,k)=>k===i||w<=v-5))
}
const peso=(p,dif)=>(p.k?1:.1)*Math.pow(p.f+30,dif?.2:.5);
const semXara=(l,p)=>!l.some(x=>x.s===p.s);
/** Escolhe n nomes do tema, com época próxima entre si. */
function inocentes(t,n,r,dif,usados,extra){
 const min=minimo(dif);let l=[];
 for(const id of t.S){const p=P[id];if(p.ft&&p.a&&!usados.has(id)&&laco(t,p)>=min&&(!extra||extra(p)))l.push(p)}
 if(l.length<n)return null;
 const ancora=sorteia(l,p=>peso(p,dif),r),s=[ancora];l=l.filter(p=>p!==ancora);
 while(s.length<n){const p=sorteia(l.filter(p=>semXara(s,p)),p=>peso(p,dif)*Math.exp(-Math.pow((p.a-ancora.a)/6,2)),r);if(!p||Math.abs(p.a-ancora.a)>15)return null;s.push(p);l=l.filter(x=>x!==p)}
 return s
}
function infiltrado(t,grupo,r,dif,usados,extra){
 const l=[];
 for(const p of POOL)if(p.j>=(dif?5:10)&&!usados.has(p.id)&&semXara(grupo,p)&&nega(t,p)&&(!extra||extra(p))){const v=vinculo(t,p);if(parecido(p,grupo,dif,v))l.push([p,v])}
 if(!l.length)return null;
 return sorteia(l,([p,v])=>peso(p,dif)*(v===2?4:1),r)[0]
}
const conhecidos=ps=>ps.filter(p=>p.k).length;
// ---------- resposta única
/** Procura outro critério que junte todos menos um e deixe de fora alguém que não é o infiltrado. A dúvida conta como "pode ser". */
function outraResposta(ps,xi){
 const ruim=(f,nome)=>{const e=ps.map(f);if(e.filter(v=>v===2).length<4)return null;for(let i=0;i<ps.length;i++)if(i!==xi&&e[i]<2&&e.every((v,k)=>k===i||v>0))return {tema:nome,sobra:ps[i].id,f};return null};
 for(const t of TEMAS){const x=ruim(p=>est(t,p),t.r);if(x)return x}
 const T=k=>TEMAS.find(t=>t.chave===k),geral=[['Jogador de linha',p=>p.p==='gol'?0:p.p?2:1],['Brasileiro',p=>2-est(T('estrangeiro'),p)],['Uma passagem só',p=>2-est(T('voltou'),p)],['Fez gol',p=>2-est(T('g0'),p)]];
 for(const [n,f] of geral){const x=ruim(f,n);if(x)return x}
 return null
}
// ---------- ordem dos temas: sem repetir, sem sequência previsível
const PESOS={
 tema:[{ano:3,titulo:2.6,companheiro:3,tecnico:1.6,clube:2,marca:1.4,decada:.8,origem:.8},{ano:3,titulo:2.6,companheiro:3,tecnico:2.4,clube:2.4,marca:1.4,origem:.8}],
 quantos:[{ano:3.4,titulo:2.4,companheiro:3,tecnico:1.6,clube:2,marca:1.2,decada:1,origem:.7},{ano:3.4,titulo:2.4,companheiro:3,tecnico:2.4,clube:2.4,marca:1.2,origem:.7}],
 portaria:[{ano:3.4,titulo:2.4,companheiro:3,tecnico:1.4,clube:2,marca:1.2,decada:1.4},{ano:3.4,titulo:2.6,companheiro:3,tecnico:2.2,clube:2.4,marca:1.2,decada:.6}]};
const seqs={};
function temaDaVez(jogo,dif,k,min){
 const ch=jogo+dif+min;let q=seqs[ch];
 if(!q||q.B!==B){const por={};for(const t of TEMAS)if(!t.so&&PESOS[jogo][dif][t.k]){const n=t.S.filter(id=>P[id].ft&&(P[id].k||dif)&&laco(t,P[id])>=minimo(dif)).length;if(n>=min)(por[t.k]??=[]).push(t)}
  q=seqs[ch]={B,por,r:rnd('ordem'+ch),l:[],fila:{},ult:[]}}
 while(q.l.length<=k){const tipos=Object.keys(q.por).filter(x=>!q.ult.includes(x)),t=sorteia(tipos,x=>Math.min(PESOS[jogo][dif][x],q.por[x].length*.4),q.r);q.ult=[...q.ult,t].slice(-2);if(!q.fila[t]?.length)q.fila[t]=mistura(q.por[t],q.r);q.l.push(q.fila[t].pop())}
 return q.l[k]
}
// ---------- 1. Tema secreto
function temaSecreto(dia,i,nivel,usados){
 const dif=nivel?1:0,r=rnd('tema'+nivel+'|'+dia+'|'+i),min=minimo(dif),vistos=new Set();
 for(let k=0;k<60;k++){
  const t=temaDaVez('tema',dif,Math.floor(r()*2400),8);if(vistos.has(t.i))continue;vistos.add(t.i);
  const livre=t.S.map(id=>P[id]).filter(p=>p.ft&&p.a&&!usados.has(p.id)&&laco(t,p)>=min);
  for(let z=0;z<4;z++){
   let g=inocentes(t,5,r,dif,usados);if(!g)break;const med=mediana(g.map(p=>p.a));
   let x=infiltrado(t,g,r,dif,usados);
   // conserta em vez de sortear tudo de novo: troca quem permite a outra resposta
   for(let c=0;c<45;c++){
    if(!x){x=infiltrado(t,g,r,dif,usados);if(!x)break}
    const ps=[...g,x],o=outraResposta(ps,5);
    if(!o&&conhecidos(ps)>=(dif?3:5)&&epocaJusta(ps,5)&&semXara(g,x)&&parecido(x,g,dif,vinculo(t,x))){const op=opcoes(t,g,x,r);if(op){const q=mistura(ps,r);return {ids:q.map(p=>p.id),x:x.id,t:t.i,op,dica:dicaTema(t),tent:k*1000+z*100+c}}}
    if(o&&o.f(x)>0&&r()<.25){x=infiltrado(t,g,r,dif,usados,p=>o.f(p)===0);continue}
    const sai=o?g.filter(p=>o.f(p)>0&&(p.id!==o.sobra||r()<.4)):g,v=um(r,sai.length?sai:g),resto=g.filter(p=>p!==v);
    const l=livre.filter(p=>!g.includes(p)&&p!==x&&semXara(resto,p)&&Math.abs(p.a-med)<=9&&(!o||o.f(p)===0||o.f(p)===2&&r()<.1)),n=sorteia(l.length?l:livre.filter(p=>!g.includes(p)&&p!==x&&semXara(resto,p)&&Math.abs(p.a-med)<=11),p=>peso(p,dif)*Math.exp(-Math.pow((p.a-med)/6,2)),r);
    if(!n)break;g=g.map(p=>p===v?n:p)
   }
  }
 }
 return null
}
function opcoes(t,g,x,r){
 const l=[];
 for(const u of TEMAS){
  if(u.so||u===t)continue;const e=g.map(p=>est(u,p)),s=e.filter(v=>v===2).length;
  if(!e.includes(0)||s<1)continue;            // opção errada: tem de estar provado que pelo menos um dos cinco não serve
  l.push([u,s,(u.k===t.k?3:1)*Math.pow(3,Math.min(s,3))])
 }
 const s=[];while(s.length<3&&(globalThis.VIGIA?.()??1)){const u=sorteia(l.filter(a=>!s.includes(a)&&s.filter(b=>b[0].k===a[0].k).length<2),a=>a[2],r);if(!u)return null;s.push(u)}
 return mistura([t.i,...s.map(a=>a[0].i)],r)
}
const DICAS={ano:'Tem a ver com um ano só do Flu.',decada:'Tem a ver com a época deles no Flu.',titulo:'Tem a ver com uma conquista.',tecnico:'Tem a ver com quem comandava o time.',companheiro:'Tem a ver com um companheiro de time.',clube:'Tem a ver com outro clube da carreira.',marca:'Tem a ver com números pelo Flu.',origem:'Tem a ver com a história de cada um, não com o time.'};
const dicaTema=t=>DICAS[t.k];
// ---------- 2. Quantos são?
function quantos(dia,i,nivel,usados){
 const dif=nivel?1:0,r=rnd('quantos'+nivel+'|'+dia+'|'+i),n=1+Math.floor(r()*4);
 for(let k=0;k<80;k++){
  const t=temaDaVez('quantos',dif,Math.floor(r()*2400),11);
  for(let z=0;z<10;z++){
   const g=inocentes(t,9-n,r,dif,usados);if(!g)break;const xs=[];
   while(xs.length<n){const x=infiltrado(t,[...g,...xs],r,dif,new Set([...usados,...xs.map(p=>p.id)]));if(!x)break;xs.push(x)}
   if(xs.length<n)continue;const ps=mistura([...g,...xs],r);if(conhecidos(ps)<(dif?5:7))continue;
   return {ids:ps.map(p=>p.id),x:xs.map(p=>p.id),t:t.i}
  }
 }
 return null
}
// ---------- 4. Agente duplo: dois lados do mesmo tipo (dois anos, dois títulos, dois técnicos, dois clubes)
let pares=null,paresDe=null;
function listaPares(){
 if(paresDe===B)return pares;paresDe=B;pares=[[],[]];
 const PESO={ano:1.6,titulo:3,tecnico:.7,clube:1},T=TEMAS.filter(t=>!t.so&&PESO[t.k]);
 T.forEach((a,i)=>T.slice(i+1).forEach(b=>{
  if(a.k!==b.k||a.k==='ano'&&Math.abs(a.chave.slice(1)-b.chave.slice(1))>4)return;
  for(const d of [0,1]){const m=minimo(d),ok=t=>id=>{const p=P[id];return p.ft&&(p.k||d)&&laco(t,p)>=m},A=a.S.filter(ok(a)).filter(id=>nega(b,P[id])).length,C=b.S.filter(ok(b)).filter(id=>nega(a,P[id])).length,D=a.S.filter(ok(a)).filter(id=>b.s2.has(id)&&laco(b,P[id])>=m).length;
   if(A>=5&&C>=5&&D>=2)pares[d].push({a:a.i,b:b.i,w:PESO[a.k]*(a.k==='tecnico'&&!a.S.some(id=>b.s2.has(id))?0:1)})}}));
 return pares
}
function agente(dia,i,nivel,usados){
 const dif=nivel?1:0,r=rnd('agente'+nivel+'|'+dia+'|'+i),L=listaPares()[dif];
 for(let k=0;k<120;k++){
  const pr=sorteia(L,p=>p.w,r),a=TEMAS[pr.a],b=TEMAS[pr.b],m=minimo(dif);
  for(let z=0;z<12;z++){
   const g=inocentes(a,3,r,dif,usados,p=>nega(b,p));if(!g)break;
   const us=new Set([...usados,...g.map(p=>p.id)]),perto=p=>Math.abs(p.a-mediana(g.map(x=>x.a)))<=(dif?8:11)&&semXara(g,p);
   const h=inocentes(b,3,r,dif,us,p=>nega(a,p)&&perto(p));if(!h)continue;h.forEach(p=>us.add(p.id));
   const du=a.S.map(id=>P[id]).filter(p=>p.ft&&p.a&&b.s2.has(p.id)&&!us.has(p.id)&&laco(a,p)>=m&&laco(b,p)>=m&&perto(p)&&semXara(h,p));
   const d=du.length&&sorteia(du,p=>peso(p,dif),r);if(!d)continue;us.add(d.id);
   const gr=[...g,...h,d],x=infiltrado(a,gr,r,dif,us,p=>nega(b,p)&&vinculo(b,p)>=1);if(!x)continue;
   const ps=mistura([...gr,x],r);if(conhecidos(ps)<(dif?5:7))continue;
   return {ids:ps.map(p=>p.id),a:a.i,b:b.i,so:[g.map(p=>p.id),h.map(p=>p.id)],d:d.id,x:x.id}
  }
 }
 return null
}
// ---------- 3. Coletiva de imprensa: cada um fala do próprio tempo de Flu
const val=(p,k)=>Fatos.vale(p.id,k),fala1={titulo:t=>'Joguei na conquista '+(/^(Série|Copa|Primeira|Libertadores|Recopa)/.test(t.r)?'da ':'do ')+t.r.replace(/ (\d{4})$/,' de $1')+'.',ano:t=>'Joguei pelo Flu em '+t.chave.slice(1)+'.',companheiro:t=>'Joguei com '+t.r.slice(4)+' no Flu.',tecnico:t=>'Joguei no Flu com o técnico '+t.r+'.',clube:t=>'Também joguei no '+t.r+'.'};
const doTipo=k=>TEMAS.filter(t=>t.k===k&&!t.so);
/** Tema em que ele está (v) ou em que quase esteve, com o "não" provado. */
function deTema(tipo){return (p,v,r,dif)=>{
 const l=doTipo(tipo).filter(t=>v?t.s2.has(p.id)&&laco(t,p)>=(dif?1:5):nega(t,p)&&(tipo==='clube'?true:longe(t,p)<=(dif?2:4)));if(!l.length)return null;
 const t=um(r,l);return {txt:fala1[tipo](t),pv:v?prova(t,p):contraprova(t,p),t:t.i}}}
const FALA={
 ano:deTema('ano'),titulo:deTema('titulo'),companheiro:deTema('companheiro'),tecnico:deTema('tecnico'),clube:deTema('clube'),
 nunca(p,v,r){const l=doTipo('clube').filter(t=>v?nega(t,p):t.s2.has(p.id));if(!l.length)return null;const t=um(r,l);return {txt:'Nunca joguei no '+t.r+'.',pv:v?contraprova(t,p):prova(t,p),t:t.i}},
 classico(p,v,r){
  const f=Fatos.p(p.id).dv,l=['Flamengo','Vasco','Botafogo'].filter(c=>f[c]&&f[c][0]>=3);if(!l.length||p.p==='gol')return null;const c=um(r,l),fez=f[c][1]>0,diz=v===fez,k={Flamengo:'gcflamengo',Vasco:'gcvasco',Botafogo:'gcbotafogo'}[c];
  return {txt:(diz?'Fiz gol':'Nunca fiz gol')+(c==='Flamengo'?' em Fla-Flu.':' no '+c+'.'),pv:Fatos.prova(p.id,k)}},
 jogos(p,v,r){const L=[50,100,200],l=L.filter(n=>v?p.j>n&&p.j<n*2.2:p.j<n&&p.j>=n*.5);if(!l.length)return null;const n=um(r,l);return {txt:'Fiz mais de '+n+' jogos pelo Flu.',pv:Fatos.prova(p.id,'j50')}},
 gols(p,v,r){if(p.p==='gol')return null;const L=[10,20,30,50],l=L.filter(n=>v?p.g>n&&p.g<n*3:p.g<n&&p.g>=n*.4);if(!l.length)return null;const n=um(r,l);return {txt:'Fiz mais de '+n+' gols pelo Flu.',pv:Fatos.prova(p.id,'g10')}},
 nasci(p,v,r){const f=Fatos.p(p.id);if(f.pa!=='Brasil'||!f.uf)return null;const pv=Fatos.prova(p.id,'rj');if(v)return {txt:pv.replace('Nasceu','Nasci')+'.',pv};const o=[...new Set(POOL.map(x=>Fatos.p(x.id)).filter(x=>x.pa==='Brasil'&&x.uf&&x.uf!==f.uf).map(x=>x.uf))],q=POOL.find(x=>Fatos.p(x.id).uf===um(r,o));return q?{txt:Fatos.prova(q.id,'rj').replace('Nasceu','Nasci')+'.',pv}:null},
 passagem(p,v){const vai=val(p,'voltou')===1,diz=vai===v;return {txt:diz?'Saí do Flu e voltei mais tarde.':'Só tive uma passagem pelo Flu.',pv:vai?Fatos.prova(p.id,'voltou'):Fatos.contra(p.id,'voltou')}}
};
const PESO_FALA={ano:2.4,titulo:3,companheiro:3,tecnico:1.8,clube:2,nunca:1.4,classico:2,jogos:1.4,gols:1.6,nasci:1.2,passagem:1},JANELA=[7,5];
function coletiva(dia,i,nivel,usados){
 const dif=nivel?1:0,r=rnd('coletiva'+nivel+'|'+dia+'|'+i),K=Object.keys(PESO_FALA);
 for(let z=0;z<600;z++){
  const ks=[];while(ks.length<5&&(globalThis.VIGIA?.()??1))ks.push(sorteia(K.filter(k=>ks.filter(x=>x===k).length<1||ks.length>=4&&ks.filter(x=>x===k).length<2),k=>PESO_FALA[k],r));
  const m=Math.floor(r()*5),anc=sorteia(POOL.filter(p=>p.k&&!usados.has(p.id)),p=>peso(p,dif),r),fr=[],ps=[];
  const perto=POOL.filter(p=>!usados.has(p.id)&&p.j>=(dif?8:20)&&(p.k||dif)&&Math.abs(p.a-anc.a)<=JANELA[dif]);
  for(let n=0;n<5;n++){let f=null;
   for(let u=0;u<60&&!f;u++){const p=sorteia(perto.filter(p=>!ps.includes(p)&&semXara(ps,p)),p=>peso(p,dif),r);if(!p)break;const x=FALA[ks[n]](p,n!==m,r,dif);if(x&&x.pv){f={j:p.id,k:ks[n],txt:x.txt,pv:x.pv+'.'};ps.push(p)}}
   if(!f)break;fr.push(f)
  }
  if(fr.length<5||new Set(fr.map(f=>f.txt)).size<5||conhecidos(ps)<4)continue;
  // ninguém jura que jogou com quem está na mesa
  const x=ps[m];if(fr.some(f=>ps.some(p=>f.txt.includes('com '+p.n+' no Flu'))))continue;
  if(!parecido(x,ps.filter(p=>p!==x),dif,2)||!epocaJusta(ps,m))continue;
  return {fr:mistura([0,1,2,3,4],r).map(n=>fr[n]),x:x.id}
 }
 return null
}
// ---------- 5. Portaria
function portaria(dia,i,nivel,usados){
 const dif=nivel?1:0,r=rnd('portaria'+nivel+'|'+dia+'|'+i),us=new Set(usados),blocos=[],vistos=new Set();let ult='';
 for(let k=0;k<900&&blocos.length<12;k++){
  const t=temaDaVez('portaria',dif,Math.floor(r()*2400),9);if(vistos.has(t.i)||t.k===ult&&r()<.8)continue;
  const n=sorteia([0,1,2,3,4,5],x=>[.03,.17,.3,.28,.17,.05][x],r);
  let g=n<5?inocentes(t,5-n,r,dif,us):null;if(n<5&&!g)continue;
  const base=g||inocentes(t,2,r,dif,us);if(!base)continue;const xs=[],u2=new Set([...us,...(g||[]).map(p=>p.id)]);
  while(xs.length<n){const x=infiltrado(t,[...base,...xs],r,dif,u2);if(!x)break;xs.push(x);u2.add(x.id)}
  if(xs.length<n)continue;const ps=mistura([...(g||[]),...xs],r);if(conhecidos(ps)<(dif?3:4))continue;
  ps.forEach(p=>us.add(p.id));vistos.add(t.i);ult=t.k;blocos.push({t:t.i,ids:ps.map(p=>p.id),x:xs.map(p=>p.id)})
 }
 return blocos.length===12?{blocos}:null
}
// ---------- 6. Escalação adulterada
const LINHA={GOL:'gol',LD:'lat',LE:'lat',LAT:'lat',ZAG:'zag',DEF:'zag',VOL:'mei',MC:'mei',MEI:'mei',ATA:'ata'};
function escalacao(dia,i,nivel,usados){
 const dif=nivel?1:0,r=rnd('escalacao'+nivel+'|'+dia+'|'+i),n=1+Math.floor(r()*3);
 for(let k=0;k<300;k++){
  const m=B.partidas[Math.floor(r()*B.partidas.length)];
  const cand=m.sub.filter(s=>s[2]>=(dif?15:8)).map(s=>({p:P[s[0]],pos:s[1],j:s[2]}));
  const vagas=mistura(m.x.map((x,v)=>v),r),tr=[],foi=new Set();
  for(const v of vagas){
   if(tr.length===n)break;const [ps,,id]=m.x[v],o=P[id];
   const l=cand.filter(c=>!foi.has(c.p.id)&&c.pos===LINHA[ps]&&(!o.a||!c.p.a||Math.abs(c.p.a-o.a)<=(dif?7:12)));if(!l.length)continue;
   const s=sorteia(l,c=>(c.p.k?1:.4)*Math.pow(c.j+10,.3),r);if(!s)continue;foi.add(s.p.id);tr.push({v,de:id,para:s.p.id})
  }
  if(tr.length<n)continue;
  const mostra=m.x.map((x,v)=>tr.find(t=>t.v===v)?.para||x[2]);if(mostra.filter(id=>P[id].k).length<7)continue;
  // nomes do elenco daquele ano que também não começaram o jogo, para as opções do bônus
  for(const t of tr){const pos=LINHA[m.x[t.v][0]],viz={gol:['gol'],lat:['lat','zag'],zag:['zag','lat'],mei:['mei','ata'],ata:['ata','mei']}[pos],l=m.sub.filter(s=>!foi.has(s[0])&&viz.includes(s[1])).map(s=>[s[0],(s[1]===pos?100:0)+Math.min(s[2],60)*r()]).sort((a,b)=>b[1]-a[1]);const op=l.slice(0,3).map(s=>s[0]);if(op.length<(pos==='gol'?1:2)){t.op=null;break}t.op=mistura([t.de,...op],r)}
  if(tr.some(t=>!t.op))continue;
  tr.sort((a,b)=>a.v-b.v);
  return {m:B.partidas.indexOf(m),tr,ids:mostra}
 }
 return null
}
// ---------- 7. Modo resenha
function resenha(dia,i,nivel,usados){
 const r=rnd('resenha'+nivel+'|'+dia+'|'+i),l=POOL.filter(p=>p.k&&p.p&&p.f>=(nivel?70:150)&&(!nivel||p.f<260)&&!usados.has(p.id));if(!l.length)return null;
 const p=sorteia(l,p=>Math.pow(p.f,.3),r),ys=Object.keys(Fatos.p(p.id).y).map(Number),dec=[...new Set(ys.map(y=>Math.floor(y/10)*10))].map(a=>a+' a '+Math.min(a+9,TIME.fim)),dica=[POS[p.p][0].toUpperCase()+POS[p.p].slice(1),'Jogou no Flu no período de '+Fatos.lista(dec)];
 const ts=TEMAS.filter(t=>['titulo','companheiro','clube'].includes(t.k)&&!t.so&&t.s2.has(p.id)),t=nivel||!ts.length?null:um(r,ts);
 const bom=(x,d)=>x!==p&&x.k&&x.p===p.p&&x.s!==p.s&&Math.abs(x.a-p.a)<=d,par=POOL.filter(x=>bom(x,8)&&(!t||est(t,x)===2)),mais=POOL.filter(x=>bom(x,10)&&!par.includes(x)),op=[];
 for(const x of [...mistura(par,r),...mistura(mais,r),...mistura(POOL.filter(x=>x.k&&x.p===p.p&&x!==p),r)])if(op.length<3&&!op.includes(x)&&semXara([p,...op],x))op.push(x);
 return {j:p.id,op:mistura([p.id,...op.map(x=>x.id)],r),dica:[...dica,...(t?[(x=>x[0].toUpperCase()+x.slice(1))(TIME.frase(t.r))]:[])],sorte:Math.floor(r()*1e6)}
}
// ---------- textos e provas
const junta=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l[l.length-1];
const dataBR=d=>d.split('-').reverse().join('/');
const prova=(t,p)=>Fatos.prova(p.id,t.chave),contraprova=(t,p)=>Fatos.contra(p.id,t.chave);
const ficha=p=>(p.p?POS[p.p]+', ':'')+'nasc. '+p.a;
const usadosDe={tema:g=>g.ids,quantos:g=>g.ids,agente:g=>g.ids,portaria:g=>g.blocos.flatMap(b=>b.ids),coletiva:g=>g.fr.map(f=>f.j),resenha:g=>[g.j],escalacao:g=>[...g.ids,...g.tr.map(t=>t.de)]};
return {preparar,rnd,mistura,sorteia,mediana,hash,est,nega,vinculo,laco,parecido,outraResposta,epocaJusta,temaSecreto,quantos,agente,coletiva,portaria,escalacao,resenha,FALA,prova,contraprova,ficha,junta,peso,dataBR,listaPares,POS,LINHA,usadosDe,
 get P(){return P},get TEMAS(){return TEMAS},get POOL(){return POOL},get B(){return B}}
})();
