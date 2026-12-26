/* Motores do Infiltrado, modo Europeu. O código do clube é o do Wikidata sem o Q. */
(window.DADOS_NOVOS??={})["motores-infiltrado"]=(()=>{const module=undefined;
// Motores do Infiltrado: sorteio e provas em funções puras. A mesma semente dá sempre a mesma rodada.
// Estado de um jogador em um tema: 2 = a base confirma, 1 = a base não sabe (dúvida), 0 = a base diz que não.
const Motores=(()=>{
const HOJE=9999,ANO=2026;
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const rnd=semente=>{let a=hash(String(semente));return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mistura=(l,r)=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
const sorteia=(l,peso,r)=>{let t=0;const w=l.map(x=>{const p=Math.max(0,peso(x));t+=p;return p});if(!t)return null;let k=r()*t;for(let i=0;i<l.length;i++){k-=w[i];if(k<=0&&w[i])return l[i]}return l[l.length-1]};
const um=(r,l)=>l[Math.floor(r()*l.length)];
const simples=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const mediana=l=>{l=l.slice().sort((a,b)=>a-b);return l[l.length>>1]};
const PAIS={Inglaterra:'na Inglaterra',Espanha:'na Espanha','Itália':'na Itália',Alemanha:'na Alemanha','França':'na França',Portugal:'em Portugal',Holanda:'na Holanda',Turquia:'na Turquia','Escócia':'na Escócia','Bélgica':'na Bélgica','Grécia':'na Grécia','Rússia':'na Rússia','Suíça':'na Suíça',Brasil:'no Brasil',Argentina:'na Argentina','Estados Unidos':'nos Estados Unidos','Arábia Saudita':'na Arábia Saudita',Catar:'no Catar',China:'na China','Japão':'no Japão'};
// Ligas parecidas: a de um infiltrado e a dos países que mais se confundem com ela.
const PERTO=[['Inglaterra','Espanha','Itália','Alemanha','França'],['Portugal','Holanda','Bélgica','Turquia','Grécia','Escócia','Suíça','Rússia'],['Estados Unidos','China','Japão','Catar','Arábia Saudita'],['Brasil','Argentina']];
const NACOES=[['Brasil','Argentina','Uruguai','Colômbia','Chile'],['Holanda','Bélgica','Alemanha','Dinamarca','Suíça','Áustria'],['Espanha','Itália','Portugal','França'],['Inglaterra','Irlanda','Escócia','País de Gales','Estados Unidos'],['Croácia','Sérvia','República Tcheca','Polônia','Turquia'],['Suécia','Noruega','Dinamarca'],['Costa do Marfim','Nigéria','Camarões','Senegal','Gana','Marrocos']];
const COMP={cl:'Champions',copa:'Copa do Mundo',euro:'Eurocopa'},DAC={cl:'da Champions',copa:'da Copa do Mundo',euro:'da Eurocopa'};
const POS={gol:'goleiro',lat:'lateral',zag:'zagueiro',mei:'meio-campo',ata:'atacante'};
let B=null,P={},TODOS=[],POOL=[],TEMAS=[],G12=null,FINAIS=[];
function preparar(base){
 if(B===base)return;B=base;G12=new Set(B.g12);P={};
 for(const id in B.jog){const o={...B.jog[id],id:+id};o.F=new Set(o.c.filter(x=>x[5]).map(x=>x[0]));o.Z=new Set([...o.c.map(x=>x[0]),...(o.d||[])]);P[id]=o}
 TODOS=Object.values(P);POOL=TODOS.filter(p=>!p.e);
 TEMAS=B.temas.map((t,i)=>({...t,i,s2:new Set(t.S),s1:new Set(t.D),pri:new Set([...t.S].map(j=>simples(P[j]?.ns||P[j]?.n||'').split(' ')[0]))}));
 FINAIS=B.esc.map(e=>({y:e[1],t:e[7],s2:new Set(e[8]),c:e[9],certo:e[10]}))
}
const clube=c=>B.clubes[c]?.[0]||'clube';
const uf=c=>B.clubes[c]?.[1];
// ---------- estado, negativa provada e vínculo
const est=(t,p)=>t.s2.has(p.id)?2:t.s1.has(p.id)?1:0;
const doAno=(p,y)=>p.c.filter(x=>x[5]&&x[1]&&x[1]<=y&&(x[2]||x[1])>=y).sort((a,b)=>b[3]-a[3]);
const jogosEm=(p,c)=>p.c.reduce((s,x)=>s+(x[5]&&x[0]===c?x[3]:0),0);
const tit=(p,k)=>(p.tt||[]).filter(x=>x[0]===k).map(x=>x[1]);
/** O "não" está provado pela base? Só estes podem ser infiltrados no tema. */
function nega(t,p){
 if(t.so||est(t,p))return false;
 if(t.k!=='nome'&&!p.n.includes(' ')&&t.pri&&t.pri.has(simples(p.n)))return false;   // Marcelo não pode ser infiltrado onde está outro Marcelo
 const i=t.y-p.a;
 switch(t.k){
  case'atual':return p.c.some(x=>x[2]===HOJE&&x[5]&&x[0]!==t.c[0]);
  case'copa':case'euro':return i>=18&&i<=37;
  case'cl':case'final':return doAno(p,t.y).length>0&&i>=18&&i<=39;
  case'golclube':return p.p==='gol';
  case'argclube':return p.na===t.x;
  case'premio':return p.f>=330&&(p.p==='ata'||p.p==='mei')&&p.a>=1966;
  case'jcl':return p.jc>=15&&p.jc<=70;
  case'umso':return p.F.size>=2&&p.F.size<=5;
  case'andarilho':return p.F.size<=7&&p.F.size>=4;
  case'venda':return !!p.vq&&p.ve[0]>=10&&p.ve[0]<=45;
  default:return true
 }
}
/** Quanto o infiltrado combina com o tema: 2 = rival, mesmo estado, mesmo país ou quase lá; 1 = combina pouco; 0 = nada a ver. */
function vinculo(t,p){
 const jog=(l,n)=>(l||[]).some(c=>p.F.has(c)&&jogosEm(p,c)>=n),junto=(g,a,b)=>g.some(l=>l.includes(a)&&l.includes(b));
 switch(t.k){
  case'clube':case'golclube':case'argclube':case'atual':return t.k==='atual'&&p.F.has(t.c[0])?2:jog(B.viz[t.c[0]],25)?2:[...p.F].some(c=>B.viz[c])?1:0;
  case'dois':{const [a,b]=t.c;return p.F.has(a)&&jogosEm(p,a)>=20||p.F.has(b)&&jogosEm(p,b)>=20?2:jog([...(B.viz[a]||[]),...(B.viz[b]||[])],25)?1:0}
  case'pais':return [...p.F].some(c=>junto(PERTO,uf(c),t.p))?2:1;
  case'nac':return junto(NACOES,p.na,t.x)?2:1;
  case'copa':case'euro':return p.na===t.x||(p.tt||[]).some(x=>x[0]!=='cl'&&Math.abs(x[1]-t.y)<=8)?2:1;
  case'cl':{const n=doAno(p,t.y).map(x=>x[0]);return p.F.has(t.c[0])||n.some(c=>(B.viz[t.c[0]]||[]).includes(c))||tit(p,'cl').some(y=>Math.abs(y-t.y)<=4)?2:n.some(c=>G12.has(c)||B.viz[c])?1:0}
  case'final':{if(t.x)return p.na===t.x||(p.tt||[]).some(x=>x[0]!=='cl'&&Math.abs(x[1]-t.y)<=8)?2:1;const n=doAno(p,t.y).map(x=>x[0]);return p.F.has(t.c[0])||n.some(c=>(B.viz[t.c[0]]||[]).includes(c))?2:n.some(c=>G12.has(c)||B.viz[c])?1:0}
  case'premio':return p.f>=480?2:1;
  case'jcl':return p.jc>=45?2:1;
  case'umso':return p.F.size===2?2:1;
  case'andarilho':return p.F.size>=6?2:1;
  case'venda':return p.ve[0]>=25?2:1;
  default:return 2
 }
}
/** Jogos que ligam o jogador ao tema: evita que a rodada dependa de quem fez uma partida só pelo clube. */
function laco(t,p){
 if(['clube','golclube','argclube','dois'].includes(t.k))return Math.min(...t.c.map(c=>jogosEm(p,c)));
 if(t.k==='pais')return p.c.reduce((s,x)=>s+(x[5]&&uf(x[0])===t.p?x[3]:0),0);
 return 999
}
/** Posição ou época parecida com a do grupo, mais o vínculo. No Difícil, tudo junto. */
function parecido(p,grupo,dificil,v){
 const med=mediana(grupo.map(x=>x.a)),de=Math.abs(p.a-med),mesma=p.p?grupo.filter(x=>x.p===p.p).length:0;
 if(p.p==='gol'&&!grupo.some(x=>x.p==='gol'))return false;
 return dificil?de<=5&&mesma>=1&&v===2:v>=1&&(de<=5||mesma>=1&&de<=8)
}
// Ninguém fica com cara de sobra por ser de outra época que não o infiltrado.
function epocaJusta(ps,xi){
 const med=mediana(ps.map(p=>p.a)),d=ps.map(p=>Math.abs(p.a-med));
 return !d.some((v,i)=>i!==xi&&v>9&&d.every((w,k)=>k===i||w<=v-5))
}
// Descanso: em dias alternados o peso de cada jogador cai, para a mesma cara não voltar todo dia.
let DIA=0;const descansa=p=>(p.id*2654435761>>>7)+DIA&1?.12:1;
const peso=(p,dif)=>(p.k?1:.18)*Math.pow(p.f+40,dif?.15:.4)*descansa(p);
/** Escolhe n nomes do tema, com época próxima entre si. */
function inocentes(t,n,r,dif,usados,extra){
 const min=dif?8:20;let l=[];
 for(const id of t.S){const p=P[id];if(p&&p.ft&&!p.e&&!usados.has(id)&&laco(t,p)>=min&&(!extra||extra(p)))l.push(p)}
 if(l.length<n)return null;
 const ancora=sorteia(l,p=>peso(p,dif),r),s=[ancora];l=l.filter(p=>p!==ancora);
 while(s.length<n){const p=sorteia(l,p=>peso(p,dif)*Math.exp(-Math.pow((p.a-ancora.a)/5.5,2)),r);if(!p||Math.abs(p.a-ancora.a)>13&&!['nome','premio','umso','venda','andarilho','jcl'].includes(t.k))return null;s.push(p);l=l.filter(x=>x!==p)}
 return s
}
function infiltrado(t,grupo,r,dif,usados,extra){
 const l=[];
 for(const p of POOL)if(p.ft&&!usados.has(p.id)&&!grupo.includes(p)&&nega(t,p)&&(!extra||extra(p))){const v=vinculo(t,p);if(parecido(p,grupo,dif,v))l.push([p,v])}
 if(!l.length)return null;
 return sorteia(l,([p,v])=>peso(p,dif)*(v===2?5:1),r)[0]
}
const conhecidos=ps=>ps.filter(p=>p.k).length;
// ---------- resposta única
/** Procura outro tema que junte todos menos um e deixe de fora alguém que não é o infiltrado. A dúvida conta como "pode ser". */
function outraResposta(ps,xi){
 const ruim=(f,nome)=>{const e=ps.map(f);for(let i=0;i<ps.length;i++)if(i!==xi&&e[i]<2&&e.every((v,k)=>k===i||v>0))return {tema:nome,sobra:ps[i].id,f};return null};
 for(const t of TEMAS){const x=ruim(p=>est(t,p),t.r);if(x)return x}
 const cs=new Set();ps.forEach(p=>p.Z.forEach(c=>cs.add(c)));
 for(const c of cs){const x=ruim(p=>p.F.has(c)?2:p.Z.has(c)?1:0,'Jogou em: '+clube(c));if(x)return x}
 const ks=new Set();cs.forEach(c=>{if(uf(c))ks.add(uf(c))});
 for(const k of ks){const x=ruim(p=>[...p.F].some(c=>uf(c)===k)?2:p.u||[...p.Z].some(c=>uf(c)===k)?1:0,'País: '+k);if(x)return x}
 for(const k of new Set(ps.map(p=>p.na))){const x=ruim(p=>p.na===k?2:(p.nx||[]).includes(k)?1:0,'Nacionalidade: '+k);if(x)return x}
 for(const f of FINAIS){const x=ruim(p=>f.s2.has(p.id)?2:!f.certo&&f.c&&p.Z.has(f.c)&&p.c.some(z=>z[0]===f.c&&(z[1]||0)<=f.y&&(z[2]||HOJE)>=f.y-1)?1:0,'Final: '+f.t+' '+f.y);if(x)return x}
 const cont=p=>B.cont[p.na]||'da Europa',geral=[['Campeão do mundo',p=>tit(p,'copa').length?2:p.md?1:0],['Nunca campeão do mundo',p=>tit(p,'copa').length?0:p.md?1:2],['Ganhou a Champions',p=>tit(p,'cl').length?2:p.cd?1:0],['Nunca ganhou a Champions',p=>tit(p,'cl').length?0:p.cd?1:2],['Ganhou a Eurocopa',p=>tit(p,'euro').length?2:p.a<=1970?1:0],['Jogador de linha',p=>!p.p?1:p.p==='gol'?0:2],
  ['Ainda joga',p=>p.c.some(x=>x[2]===HOJE)?2:p.a>=1986?1:0],['Já parou',p=>p.c.some(x=>x[2]===HOJE)?0:2],
  ...['da Europa','da América do Sul','da África'].flatMap(c=>[['É '+c,p=>cont(p)===c?2:0],['Não é '+c,p=>cont(p)===c?0:2]]),
  ...Object.keys(POS).map(g=>['Posição '+g,p=>!p.p?1:p.p===g?2:0])];
 for(const [n,f] of geral){const x=ruim(f,n);if(x)return x}
 return null
}
// ---------- ordem dos temas: sem repetir, sem sequência previsível
const PESOS={
 tema:[{clube:3,dois:3,pais:1.6,copa:1.6,euro:1,cl:2,final:2,atual:1,premio:.7,nome:1.2,nac:1.4,venda:.6,argclube:1.2,jcl:.6,umso:.4},
       {clube:1,dois:3,pais:1.4,copa:1.2,euro:1,cl:2,final:3,nome:1,nac:1,andarilho:.6,umso:.5,venda:.7,argclube:2.4,golclube:.8,premio:.5,jcl:.7}],
 quantos:[{clube:4,dois:2,pais:2,copa:1.6,euro:1,cl:1.6,atual:1,nac:1.6,premio:.6,jcl:.5,argclube:.8},{clube:2,dois:3,pais:1.6,copa:1.4,euro:1,cl:2,atual:.7,nac:1,premio:.6,jcl:.6,umso:.5,venda:.6,argclube:1.6}],
 portaria:[{clube:5,pais:2,copa:1.6,euro:1,cl:1.4,atual:1.4,dois:.8,nac:2,jcl:.4},{clube:3,pais:2,copa:1.4,euro:1,cl:2,atual:1.2,dois:2,nac:1.4,venda:.5,premio:.6,jcl:.6,argclube:1}]};
const seqs={};
function temaDaVez(jogo,dif,k,min){
 const ch=jogo+dif+min;let q=seqs[ch];
 if(!q||q.B!==B){const por={};for(const t of TEMAS)if(!t.so&&PESOS[jogo][dif][t.k]){const n=t.S.filter(id=>P[id]&&P[id].ft&&laco(t,P[id])>=(dif?8:20)).length;if(n>=min)(por[t.k]??=[]).push(t)}
  q=seqs[ch]={B,por,r:rnd('ordem'+ch),l:[],fila:{},ult:[]}}
 while(q.l.length<=k){const tipos=Object.keys(q.por).filter(x=>!q.ult.includes(x)),t=sorteia(tipos,x=>Math.min(PESOS[jogo][dif][x],q.por[x].length*.25),q.r);q.ult=[...q.ult,t].slice(-2);if(!q.fila[t]?.length)q.fila[t]=mistura(q.por[t],q.r);q.l.push(q.fila[t].pop())}
 return q.l[k]
}
// ---------- 1. Tema secreto
// Assuntos de um tema só: entram na vez deles, nunca como reserva, para não voltar toda semana.
const UNICOS=new Set(['premio','venda','umso','andarilho','jcl']);
function temaSecreto(dia,i,nivel,usados){DIA=dia;
 const dif=nivel?1:0,r=rnd('tema'+nivel+'|'+dia+'|'+i),min=dif?8:20,vistos=new Set();
 for(let k=0;k<40;k++){
  const t=temaDaVez('tema',dif,i<3?dia%4000*3+i+k*97:Math.floor(r()*2400),7);if(vistos.has(t.i)||k&&UNICOS.has(t.k))continue;vistos.add(t.i);
  const livre=t.S.map(id=>P[id]).filter(p=>p&&p.ft&&!p.e&&!usados.has(p.id)&&laco(t,p)>=min);
  for(let z=0;z<5;z++){
   let g=inocentes(t,5,r,dif,usados);if(!g)break;const med=mediana(g.map(p=>p.a));
   let x=infiltrado(t,g,r,dif,usados);
   // conserta em vez de sortear tudo de novo: troca quem permite a outra resposta
   for(let c=0;c<45;c++){
    if(!x){x=infiltrado(t,g,r,dif,usados);if(!x)break}
    const ps=[...g,x],o=outraResposta(ps,5),lc=g.map(p=>laco(t,p));
    const fraco=!dif&&lc.filter(v=>v>=60).length<2||dif&&lc[0]!==999&&lc.filter(v=>v>=150).length>2;
    if(!o&&!fraco&&conhecidos(ps)>=4&&epocaJusta(ps,5)&&parecido(x,g,dif,vinculo(t,x))){const op=opcoes(t,g,x,r);if(op){const q=mistura(ps,r);return {ids:q.map(p=>p.id),x:x.id,t:t.i,op,dica:dicaTema(t),tent:k*1000+z*100+c}}}
    if(o&&o.f(x)>0&&r()<.25){x=infiltrado(t,g,r,dif,usados,p=>o.f(p)===0);continue}
    const sai=o?g.filter(p=>o.f(p)>0&&(p.id!==o.sobra||r()<.4)):g,v=um(r,sai.length?sai:g);
    const l=livre.filter(p=>!g.includes(p)&&p!==x&&Math.abs(p.a-med)<=9&&(!o||o.f(p)===0||o.f(p)===2&&r()<.1)),n=sorteia(l.length?l:livre.filter(p=>!g.includes(p)&&p!==x&&Math.abs(p.a-med)<=11),p=>peso(p,dif)*Math.exp(-Math.pow((p.a-med)/5.5,2)),r);
    if(!n)break;g=g.map(p=>p===v?n:p)
   }
  }
 }
 return null
}
const FAMILIA={clube:'c',dois:'c',golclube:'c',argclube:'c',atual:'c',umso:'c',andarilho:'c',pais:'e',nac:'e',venda:'e',copa:'t',euro:'t',cl:'t',final:'t',premio:'t',jcl:'t'};
function opcoes(t,g,x,r){
 const l=[];
 for(const u of TEMAS){
  if(u.so||u===t||u.r===t.r)continue;const e=g.map(p=>est(u,p)),s=e.filter(v=>v===2).length;
  if(e.every(v=>v>0)||s===5)continue;                                   // também serviria: não pode ser opção errada
  if(!g.some((p,i)=>e[i]===0))continue;                    // precisa estar provado que não serve
  if(s<1)continue;
  l.push([u,s,(FAMILIA[u.k]===FAMILIA[t.k]?3:1)*(u.k===t.k?2:1)*Math.pow(3,Math.min(s,3))])
 }
 const s=[];while(s.length<3){const u=sorteia(l.filter(a=>!s.includes(a)&&s.filter(b=>b[0].k===a[0].k).length<2),a=>a[2],r);if(!u)return null;s.push(u)}
 return mistura([t.i,...s.map(a=>a[0].i)],r)
}
const DICAS={clube:'Tem a ver com um clube.',dois:'Tem a ver com dois clubes, não com um só.',golclube:'Tem a ver com um clube e com a posição.',argclube:'Tem a ver com um clube e com o país deles.',atual:'Tem a ver com o ano de 2026.',umso:'Tem a ver com fidelidade.',andarilho:'Tem a ver com o tamanho da carreira.',pais:'Tem a ver com um país onde eles jogaram.',nac:'Tem a ver com a nacionalidade.',copa:'Tem a ver com seleção e taça.',euro:'Tem a ver com seleção e taça.',cl:'Tem a ver com uma taça.',final:'Tem a ver com uma decisão.',premio:'Tem a ver com um prêmio individual.',jcl:'Tem a ver com noites de Champions.',venda:'Tem a ver com dinheiro.',nome:'Olhe os nomes, não a carreira.'};
const dicaTema=t=>DICAS[t.k]||'Pense na carreira deles.';
// ---------- 2. Quantos são?
function quantos(dia,i,nivel,usados){DIA=dia;
 const dif=nivel?1:0,r=rnd('quantos'+nivel+'|'+dia+'|'+i),n=1+Math.floor(r()*4);
 for(let k=0;k<60;k++){
  const t=temaDaVez('quantos',dif,i<3?dia%4000*3+i+k*97:Math.floor(r()*2400),11);
  for(let z=0;z<10;z++){
   const g=inocentes(t,9-n,r,dif,usados);if(!g)break;const xs=[];
   while(xs.length<n){const x=infiltrado(t,g,r,dif,new Set([...usados,...xs.map(p=>p.id)]));if(!x)break;xs.push(x)}
   if(xs.length<n)continue;const ps=mistura([...g,...xs],r);if(conhecidos(ps)<6)continue;
   return {ids:ps.map(p=>p.id),x:xs.map(p=>p.id),t:t.i}
  }
 }
 return null
}
// ---------- 4. Agente duplo
let pares=null,paresDe=null;
function listaPares(){
 if(paresDe===B)return pares;paresDe=B;pares=[[],[]];
 const cl=TEMAS.filter(t=>t.k==='clube'),cp=TEMAS.filter(t=>['copa','euro','cl'].includes(t.k)),pa=TEMAS.filter(t=>t.k==='pais');
 const poe=(a,b,w)=>{for(const d of[0,1]){const m=d?8:20,ok=t=>id=>{const p=P[id];return p&&p.ft&&laco(t,p)>=m};
  const A=a.S.filter(ok(a)).filter(id=>nega(b,P[id])).length,C=b.S.filter(ok(b)).filter(id=>nega(a,P[id])).length,D=a.S.filter(ok(a)).filter(id=>b.s2.has(id)&&laco(b,P[id])>=m).length;
  if(A>=5&&C>=5&&D>=2)pares[d].push({a:a.i,b:b.i,w:w[d]})}};
 cl.forEach((a,i)=>cl.slice(i+1).forEach(b=>poe(a,b,(B.viz[a.c[0]]||[]).includes(b.c[0])?[6,5]:[1,1.6])));
 cp.forEach((a,i)=>cp.slice(i+1).forEach(b=>{if(a.k===b.k&&Math.abs(a.y-b.y)<=8)poe(a,b,[4,4])}));
 pa.forEach((a,i)=>pa.slice(i+1).forEach(b=>poe(a,b,[.7,1.2])));
 return pares
}
let seqP={};
function parDaVez(dif,k){
 let q=seqP[dif];if(!q||q.B!==B)q=seqP[dif]={B,r:rnd('pares'+dif),l:[],fila:[]};const L=listaPares()[dif];
 // cada volta usa todos os pares, os de rivais primeiro na chance
 while(q.l.length<=k){if(!q.fila.length){q.fila=L.map(p=>[Math.pow(q.r(),1/p.w),p]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]).slice(0,Math.min(L.length,60))}q.l.push(q.fila.shift())}
 return q.l[k]
}
function agente(dia,i,nivel,usados){DIA=dia;
 const dif=nivel?1:0,r=rnd('agente'+nivel+'|'+dia+'|'+i);
 for(let k=0;k<60;k++){
  const pr=parDaVez(dif,i<3?dia%4000*3+i+k*97:Math.floor(r()*900)),a=TEMAS[pr.a],b=TEMAS[pr.b],m=dif?8:20;
  for(let z=0;z<12;z++){
   const g=inocentes(a,3,r,dif,usados,p=>nega(b,p));if(!g)break;
   const us=new Set([...usados,...g.map(p=>p.id)]),perto=p=>Math.abs(p.a-mediana(g.map(x=>x.a)))<=(dif?6:9);
   const h=inocentes(b,3,r,dif,us,p=>nega(a,p)&&perto(p));if(!h)continue;h.forEach(p=>us.add(p.id));
   const du=a.S.map(id=>P[id]).filter(p=>p&&p.ft&&b.s2.has(p.id)&&!us.has(p.id)&&laco(a,p)>=m&&laco(b,p)>=m&&perto(p));
   const d=du.length&&sorteia(du,p=>peso(p,dif),r);if(!d)continue;us.add(d.id);
   const gr=[...g,...h,d],x=infiltrado(a,gr,r,dif,us,p=>nega(b,p)&&(!dif||vinculo(b,p)>=1));if(!x)continue;
   const ps=mistura([...gr,x],r);if(conhecidos(ps)<5)continue;
   return {ids:ps.map(p=>p.id),a:a.i,b:b.i,so:[g.map(p=>p.id),h.map(p=>p.id)],d:d.id,x:x.id}
  }
 }
 return null
}

// ---------- 3. Coletiva de imprensa
let porFinal=null,deCasa=null;
function apoioColetiva(){if(deCasa===B)return;deCasa=B;porFinal=TEMAS.filter(t=>t.k==='final')}
const falaveis=p=>[...p.F].filter(c=>B.viz[c]),NA=(k,y)=>({cl:'Champions',copa:'Copa do Mundo',euro:'Eurocopa'})[k]+' de '+y;
const taca=(p,k)=>tit(p,k).length?({cl:'Ganhou a Champions em ',copa:'Campeão do mundo em ',euro:'Campeão da Eurocopa em '})[k]+junta(tit(p,k)):({cl:'Nunca ganhou a Champions',copa:'Nunca foi campeão do mundo',euro:'Nunca ganhou a Eurocopa'})[k];
/** Uma frase verdadeira (verdade=true) ou falsa e provada como falsa. Devolve null se o jogador não serve para o assunto. */
const FALA={
 clube(p,v,r,dif){
  if(v){const m=dif?8:20,l=falaveis(p).map(c=>[c,jogosEm(p,c)]).filter(x=>x[1]>=m),top=Math.max(...[...p.F].map(c=>jogosEm(p,c)));const o=l.filter(x=>x[1]<top*(dif?.6:.9));const x=sorteia(o,x=>1/Math.sqrt(x[1]),r);if(!x)return null;const c=x[0];return {txt:um(r,['Joguei ','Já joguei ','Também joguei '])+em(c)+'.',pv:noClube(p,c),v:2,c}}
  const viz=new Set();p.F.forEach(c=>{if(jogosEm(p,c)>=20)(B.viz[c]||[]).forEach(x=>{if(!p.Z.has(x))viz.add(x)})});if(!viz.size)return null;const c=um(r,[...viz]);
  return {txt:um(r,['Joguei ','Já joguei ','Também joguei '])+em(c)+'.',pv:contraprova({k:'clube',c:[c]},p),v:2,c}},
 nunca(p,v,r,dif){
  if(v){const viz=new Set();p.F.forEach(c=>{if(jogosEm(p,c)>=20)(B.viz[c]||[]).forEach(x=>{if(!p.Z.has(x))viz.add(x)})});if(!viz.size)return null;const c=um(r,[...viz]);return {txt:'Nunca joguei '+em(c)+'.',pv:contraprova({k:'clube',c:[c]},p),v:2,c}}
  const top=Math.max(...[...p.F].map(c=>jogosEm(p,c))),l=falaveis(p).filter(c=>jogosEm(p,c)>=15&&jogosEm(p,c)<top*(dif?.5:.8));if(!l.length)return null;const c=um(r,l);return {txt:'Nunca joguei '+em(c)+'.',pv:'Jogou, sim: '+noClube(p,c),v:2,c}},
 pais(p,v,r,dif){
  const n=k=>p.c.reduce((s,x)=>s+(x[5]&&uf(x[0])===k?x[3]:0),0);
  if(v){const l=Object.keys(PAIS).filter(k=>k!==p.na&&n(k)>=(dif?8:20));if(!l.length)return null;const k=um(r,l);return {txt:'Joguei '+PAIS[k]+'.',pv:junta(maiores(p,c=>uf(c)===k).map(c=>noClube(p,c))),v:2}}
  if(p.u)return null;const l=PERTO.flatMap(g=>g.some(k=>k!==p.na&&n(k)>=8)?g.filter(k=>k!==p.na&&![...p.Z].some(c=>uf(c)===k)):[]).filter(k=>!TEMAS.some(t=>t.k==='pais'&&t.p===k&&est(t,p)));
  if(!l.length)return null;const k=um(r,l);return {txt:'Joguei '+PAIS[k]+'.',pv:'Nunca jogou '+PAIS[k]+'. Passou por '+junta(maiores(p,()=>true).map(c=>noClube(p,c,false))),v:2}},
 taca(p,v,r){
  const F={cl:y=>'Fui campeão da Champions de '+y+'.',copa:y=>'Fui campeão do mundo em '+y+'.',euro:y=>'Fui campeão da Eurocopa de '+y+'.'};
  if(v){const l=(p.tt||[]);if(l.length&&r()<.7){const [k,y]=um(r,l);return {txt:F[k](y),pv:taca(p,k),v:2}}
   const k=um(r,['cl','copa']);if(tit(p,k).length||(k==='cl'?p.cd:p.md)||p.f<330)return null;return {txt:k==='cl'?'Nunca ganhei a Champions.':'Nunca fui campeão do mundo.',pv:taca(p,k),v:2}}
  if(p.tt&&r()<.35){const k=um(r,p.tt)[0];if(k!=='euro')return {txt:k==='cl'?'Nunca ganhei a Champions.':'Nunca fui campeão do mundo.',pv:taca(p,k),v:2}}
  const l=TEMAS.filter(t=>['cl','copa','euro'].includes(t.k)&&nega(t,p)&&vinculo(t,p)===2&&(t.k==='cl'?p.F.has(t.c[0])||doAno(p,t.y).some(x=>G12.has(x[0])):p.na===t.x));if(!l.length)return null;const t=um(r,l);
  return {txt:F[t.k](t.y),pv:contraprova(t,p),v:2}},
 final(p,v,r){
  const frase=t=>'Fui titular na final '+DAC[B.esc[t.e[0]][0]]+' de '+t.y+', '+(t.x?'pela seleção ('+t.x+')':pelo(t.c[0]))+'.';
  const l=porFinal.filter(t=>v?t.s2.has(p.id):nega(t,p)&&(t.x?p.na===t.x:p.F.has(t.c[0])&&jogosEm(p,t.c[0])>=20));if(!l.length)return null;const t=um(r,l);
  return {txt:frase(t),pv:v?prova(t,p):contraprova(t,p),v:2,t:t.i}},
 gols(p,v,r){
  // número redondo longe do número de verdade: 20% de folga para cada lado
  const o=[];for(const [c,g] of p.gc||[])for(const n of [20,30,50,80,100,150])if(v?g>=n*1.15&&g<n*2.2:g<=n*.75&&g>=n*.3&&p.p!=='gol')o.push([c,g,n]);if(!o.length)return null;const [c,g,n]=um(r,o);
  return {txt:'Fiz mais de '+n+' gols de liga '+pelo(c)+'.',pv:'Fez '+g+(g===1?' gol':' gols')+' de liga '+pelo(c),v:2}},
 bola(p,v){const t=TEMAS.find(t=>t.k==='premio');return v?p.bo?{txt:'Já fiquei no pódio da Bola de Ouro.',pv:prova(t,p),v:2}:null:nega(t,p)&&p.f>=450&&p.a>=1971?{txt:'Já fiquei no pódio da Bola de Ouro.',pv:'Nunca ficou entre os três primeiros da Bola de Ouro',v:2}:null},
 jcl(p,v){const t=TEMAS.find(t=>t.k==='jcl');return v?t.s2.has(p.id)?{txt:'Fiz mais de '+(p.jc>=105?100:90)+' jogos de Champions.',pv:prova(t,p),v:2}:null:nega(t,p)&&p.jc>=30?{txt:'Fiz mais de 100 jogos de Champions.',pv:contraprova(t,p),v:2}:null},
 venda(p,v){const t=TEMAS.find(t=>t.k==='venda');return v?t.s2.has(p.id)&&p.ve[0]>60?{txt:'Já custei mais de € 60 milhões.',pv:prova(t,p),v:2}:null:nega(t,p)&&p.ve[0]>=18?{txt:'Já custei mais de € 60 milhões.',pv:contraprova(t,p),v:2}:null}
};
const PESO_FALA=[{clube:3,nunca:2,pais:2,taca:2.6,final:2.2,gols:1.8,bola:.8,jcl:.5,venda:.5},{clube:3,nunca:2.4,pais:2.2,taca:2.2,final:2.6,gols:2,bola:.7,jcl:.6,venda:.6}];
const JANELA=[6,4],SOBRA={venda:.55,bola:.3};
function coletiva(dia,i,nivel,usados){DIA=dia;
 apoioColetiva();const dif=nivel?1:0,r=rnd('coletiva'+nivel+'|'+dia+'|'+i),W=PESO_FALA[dif],K=Object.keys(W);
 for(let z=0;z<300;z++){
  const ks=[];while(ks.length<5)ks.push(sorteia(K.filter(k=>ks.filter(x=>x===k).length<1||ks.length>=4&&ks.filter(x=>x===k).length<2),k=>W[k],r));
  const m=Math.floor(r()*5);if(r()<(SOBRA[ks[m]]||0))continue;   // iguala: esses assuntos caíam mais na boca do mentiroso
  const anc=sorteia(POOL.filter(p=>p.ft&&p.k&&!usados.has(p.id)),p=>peso(p,dif),r),fr=[],foi=new Set();
  const perto=POOL.filter(p=>p.ft&&!usados.has(p.id)&&Math.abs(p.a-anc.a)<=JANELA[dif]&&(p.k||r()<.3));
  for(let n=0;n<5;n++){let f=null;
   for(let u=0;u<60&&!f;u++){const p=sorteia(perto.filter(p=>!foi.has(p.id)),p=>peso(p,dif),r);if(!p)break;const x=FALA[ks[n]](p,n!==m,r,dif);if(x&&(n!==m||x.v===2||!dif)&&x.pv){f={j:p.id,k:ks[n],txt:x.txt,pv:x.pv};foi.add(p.id)}}
   if(!f)break;fr.push(f)
  }
  if(fr.length<5||new Set(fr.map(f=>f.txt)).size<5)continue;
  const ps=fr.map(f=>P[f.j]),x=ps[m];if(conhecidos(ps)<4)continue;
  if(!parecido(x,ps.filter(p=>p!==x),dif,2)||!epocaJusta(ps,m))continue;
  const o=mistura([0,1,2,3,4],r);
  return {fr:o.map(n=>fr[n]),x:x.id}
 }
 return null
}
// ---------- 5. Portaria
function portaria(dia,i,nivel,usados){DIA=dia;
 const dif=nivel?1:0,r=rnd('portaria'+nivel+'|'+dia+'|'+i),us=new Set(usados),blocos=[],vistos=new Set();let ult='';
 for(let k=0;k<400&&blocos.length<12;k++){
  const t=temaDaVez('portaria',dif,i<3?(dia%4000*3+i)*13+k:Math.floor(r()*2400),9);
  if(vistos.has(t.i)||t.k===ult&&r()<.8||blocos.slice(-3).some(b=>TEMAS[b.t].c&&t.c&&TEMAS[b.t].c.some(c=>t.c.includes(c))))continue;
  const n=sorteia([0,1,2,3,4,5],x=>[.03,.17,.3,.28,.17,.05][x],r);
  let g=n<5?inocentes(t,5-n,r,dif,us):null;if(n<5&&!g)continue;
  const base=g||inocentes(t,2,r,dif,us);if(!base)continue;const xs=[],u2=new Set([...us,...(g||[]).map(p=>p.id)]);
  while(xs.length<n){const x=infiltrado(t,base,r,dif,u2);if(!x)break;xs.push(x);u2.add(x.id)}
  if(xs.length<n)continue;const ps=mistura([...(g||[]),...xs],r);if(conhecidos(ps)<3)continue;
  ps.forEach(p=>us.add(p.id));vistos.add(t.i);ult=t.k;blocos.push({t:t.i,ids:ps.map(p=>p.id),x:xs.map(p=>p.id)})
 }
 return blocos.length===12?{blocos}:null
}
// ---------- 6. Escalação adulterada
const LINHA={GOL:'gol',LD:'lat',LE:'lat',LAT:'lat',ZAG:'zag',DEF:'zag',VOL:'mei',MC:'mei',MEI:'mei',ATA:'ata'};
const seqE={};
function escalacao(dia,i,nivel,usados){DIA=dia;
 const dif=nivel?1:0,r=rnd('escalacao'+nivel+'|'+dia+'|'+i);let q=seqE[dif];if(!q||q.B!==B)q=seqE[dif]={B,r:rnd('partidas'+dif),l:[],fila:[]};
 const vez=k=>{while(q.l.length<=k){if(!q.fila.length){const f=mistura(B.partidas.map((_,n)=>n),q.r),u=q.l.slice(-30).map(n=>B.partidas[n].d+B.partidas[n].t);q.fila=[...f.filter(n=>!u.includes(B.partidas[n].d+B.partidas[n].t)),...f.filter(n=>u.includes(B.partidas[n].d+B.partidas[n].t))]}q.l.push(q.fila.shift())}return q.l[k]};
 const n=1+Math.floor(r()*3);
 for(let k=0;k<200;k++){
  const m=B.partidas[k===0&&i<3?vez(dia%4000*3+i):Math.floor(r()*B.partidas.length)];
  if(m.x.some(x=>usados.has(x[2])))continue;
  const cand=m.sub.filter(s=>!usados.has(s[0])&&s[2]>=(dif?30:10)&&P[s[0]]).map(s=>({p:P[s[0]],pos:s[1],j:s[2]}));
  const vagas=mistura(m.x.map((x,v)=>v).filter(v=>m.x[v][2]>0&&P[m.x[v][2]]),r),tr=[],foi=new Set();
  for(const v of vagas){
   if(tr.length===n)break;const [ps,,id]=m.x[v],o=P[id];
   const l=cand.filter(c=>!foi.has(c.p.id)&&c.pos===LINHA[ps]&&Math.abs(c.p.a-o.a)<=(dif?6:11));if(!l.length)continue;
   // três nomes de elenco que também não começaram o jogo, para as opções do bônus
   const s=sorteia(l,c=>(c.p.k?1:.4)*Math.pow(c.j+10,.3),r);if(!s)continue;foi.add(s.p.id);tr.push({v,de:id,para:s.p.id})
  }
  if(tr.length<n)continue;
  const mostra=m.x.map((x,v)=>tr.find(t=>t.v===v)?.para||x[2]);if(mostra.filter(id=>P[id]?.k).length<6)continue;
  for(const t of tr){const pos=LINHA[m.x[t.v][0]],viz={gol:['gol'],lat:['lat','zag'],zag:['zag','lat'],mei:['mei','ata'],ata:['ata','mei']}[pos],l=m.sub.filter(s=>!foi.has(s[0])&&P[s[0]]&&viz.includes(s[1])).map(s=>[s[0],(s[1]===pos?100:0)+Math.min(s[2],60)*r()]).sort((a,b)=>b[1]-a[1]);const op=l.slice(0,3).map(s=>s[0]);if(op.length<(pos==='gol'?1:2)){t.op=null;break}t.op=mistura([t.de,...op],r)}
  if(tr.some(t=>!t.op))continue;
  tr.sort((a,b)=>a.v-b.v);
  return {m:B.partidas.indexOf(m),tr,ids:mostra}
 }
 return null
}
// ---------- 7. Modo resenha
function resenha(dia,i,nivel,usados){DIA=dia;
 const r=rnd('resenha'+nivel+'|'+dia+'|'+i),l=POOL.filter(p=>p.ft&&p.k&&p.p&&p.f>=(nivel?330:430)&&p.q&&!usados.has(p.id)&&p.F.size>=2);if(!l.length)return null;
 const p=sorteia(l,p=>descansa(p)*Math.pow(p.f,.5),r),car=p.c.filter(x=>x[5]&&x[1]),ini=Math.min(...car.map(x=>x[1])),fim=Math.min(ANO,Math.max(...car.map(x=>x[2]||x[1]))),top=maiores(p,()=>true,1)[0],fora=maiores(p,()=>true,5).filter(c=>c!==top),out=fora.some(c=>B.viz[c])?fora.filter(c=>B.viz[c]):fora;
 const dec=a=>'anos '+(a>=2000?Math.floor(a/10)*10:String(Math.floor(a/10)*10).slice(2)),d1=dec(ini),d2=dec(fim),epoca=d1===d2?'Jogou nos '+d1:'Jogou dos '+d1+' aos '+d2.slice(5);
 const c=nivel?null:out.length?um(r,out):top;
 const par=POOL.filter(x=>x!==p&&x.ft&&x.k&&x.p===p.p&&x.f>=260&&Math.abs(x.a-p.a)<=5&&(!c||x.F.has(c))),mais=POOL.filter(x=>x!==p&&x.ft&&x.k&&x.p===p.p&&x.f>=260&&Math.abs(x.a-p.a)<=7&&!par.includes(x));
 const resto=POOL.filter(x=>x!==p&&x.ft&&x.p===p.p&&Math.abs(x.a-p.a)<=12&&!par.includes(x)&&!mais.includes(x)).sort((a,b)=>Math.abs(a.a-p.a)-Math.abs(b.a-p.a));
 const op=[...mistura(par,r),...mistura(mais,r),...resto].slice(0,3).map(x=>x.id);
 return {j:p.id,op:mistura([p.id,...op],r),dica:[POS[p.p][0].toUpperCase()+POS[p.p].slice(1),epoca,...(c?['Passou '+pelo(c)]:[])],sorte:Math.floor(r()*1e6)}
}
// ---------- textos e provas
const periodo=x=>{const [,a,b]=x;return !a?(b&&b!==HOJE?'até '+b:'ano não informado'):b===HOJE?'desde '+a:!b?'a partir de '+a:a===b?''+a:a+'–'+b};
const junta=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l[l.length-1];
function passagens(p,c){
 const l=p.c.filter(x=>x[0]===c&&x[5]).map(x=>x.slice()).sort((a,b)=>a[1]-b[1]),s=[];
 for(const x of l){const u=s[s.length-1];if(u&&x[1]&&u[2]&&x[1]<=u[2]+1&&u[2]!==HOJE){u[2]=x[2]?Math.max(u[2],x[2]):u[2];u[3]+=x[3];u[4]+=x[4];u[5]=u[5]===1||x[5]===1?1:2}else s.push(x)}
 return s
}
/** "Barcelona (2014–2020 e 2022, 191 jogos de liga)": o número só aparece quando as duas fontes concordam. */
function noClube(p,c,jogos=true){
 const l=passagens(p,c);if(!l.length)return clube(c);const n=l.reduce((s,x)=>s+x[4],0);
 return clube(c)+' ('+junta(l.map(periodo))+(jogos&&n?', '+n+(n===1?' jogo':' jogos')+' de liga':'')+')'+(l.every(x=>x[5]===2)?'*':'')
}
const maiores=(p,f,n=3)=>[...p.F].filter(f).map(c=>[c,jogosEm(p,c)]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]).sort((a,b)=>(passagens(p,a)[0]?.[1]||0)-(passagens(p,b)[0]?.[1]||0));
const dataBR=d=>d.split('-').reverse().join('/');
const placar=e=>e[4]+' '+e[6][0]+'×'+e[6][1]+' '+e[5];
/** Por que o jogador está no tema. */
function prova(t,p){
 switch(t.k){
  case'clube':case'golclube':case'atual':return noClube(p,t.c[0]);
  case'argclube':return p.na+'. '+noClube(p,t.c[0]);
  case'dois':return t.c.map(c=>noClube(p,c)).join(' e ');
  case'pais':return junta(maiores(p,c=>uf(c)===t.p).map(c=>noClube(p,c)));
  case'nac':return p.na;
  case'copa':case'euro':case'cl':return taca(p,t.k);
  case'final':{const j=t.e.map(n=>B.esc[n]);return 'Titular em '+j.map(e=>placar(e)+', '+dataBR(e[3])).join(' e em ')}
  case'premio':return 'Pódio da Bola de Ouro em '+junta(p.bo||[]);
  case'jcl':return p.jc+' jogos de Champions';
  case'venda':return milhoes(p)+', em '+p.ve[1];
  case'umso':return 'Só '+junta([...p.F].map(c=>noClube(p,c)));
  case'andarilho':return p.F.size+' clubes na carreira';
  case'nome':return p.fn||p.n;
  default:return ''
 }
}
const milhoes=p=>'€ '+String(p.ve[0]).replace('.',',')+(p.ve[0]<2?' milhão':' milhões')+', '+clube(p.ve[2])+' → '+clube(p.ve[3]);
/** O dado certo de quem não está no tema. */
function contraprova(t,p){
 const viz=c=>(B.viz[c]||[]).filter(x=>p.F.has(x)),car=(f=()=>true)=>junta(maiores(p,f).map(c=>noClube(p,c,false))),naquele=()=>junta([...new Set(doAno(p,t.y).map(x=>em(x[0])))].slice(0,2));
 switch(t.k){
  case'clube':case'golclube':case'argclube':{const v=viz(t.c[0]);return 'Nunca jogou '+em(t.c[0])+'. Passou por '+(v.length?junta(v.slice(0,3).map(c=>noClube(p,c,false))):car())}
  case'dois':{const s=t.c.filter(c=>p.F.has(c)),n=t.c.filter(c=>!p.F.has(c));return s.length?'Jogou '+em(s[0]).slice(0,3)+noClube(p,s[0])+', mas nunca '+em(n[0]):'Não jogou em nenhum dos dois. Passou por '+car()}
  case'pais':return 'Nunca jogou '+PAIS[t.p]+'. Passou por '+car();
  case'nac':return p.na;
  case'copa':case'euro':return (p.na===t.x?'Não estava no elenco de '+t.y:'Não é daquela seleção. Nacionalidade: '+p.na)+(tit(p,t.k).length?'. '+taca(p,t.k):'');
  case'cl':return 'Não ganhou a de '+t.y+(naquele()?'. Naquele ano jogava '+naquele():'')+(tit(p,'cl').length?'. '+taca(p,'cl'):'');
  case'final':return t.x?p.na===t.x?'Não começou aquela final':'Não é daquela seleção. Nacionalidade: '+p.na:'Em '+t.y+' jogava '+naquele()+(p.F.has(t.c[0])?'. '+em(t.c[0])[0].toUpperCase()+em(t.c[0]).slice(1,3)+noClube(p,t.c[0],false)+', não começou essa final':'');
  case'atual':{const x=p.c.filter(x=>x[2]===HOJE&&x[5])[0];return 'Hoje joga '+em(x[0])+', '+periodo(x)+(p.F.has(t.c[0])?'. Saiu '+de(t.c[0]).slice(0,3)+noClube(p,t.c[0],false):'')}
  case'premio':return 'Nunca ficou entre os três primeiros. Passou por '+car();
  case'jcl':return p.jc+' jogos de Champions';
  case'venda':return 'Compra mais cara: '+milhoes(p)+', em '+p.ve[1];
  case'umso':return 'Jogou em '+p.F.size+' clubes: '+car()+(p.F.size>3?' e outros':'');
  case'andarilho':return p.F.size+' clubes na carreira';
  case'nome':return p.fn||p.n;
  default:return car()
 }
}
const FEM=new Set(['Roma','Juventus','Fiorentina','Lazio','Sampdoria','Inter de Milão','Udinese','Atalanta','Real Sociedad','Reggina','Salernitana','Cremonese','Triestina','Pro Vercelli','Portuguesa','Ponte Preta','Chapecoense','Ferroviária','Académica','União de Leiria','Lucchese','Reggiana','SPAL','Ternana','Cavese','Pistoiese','Carrarese','Internazionale','Naval','Alessandria','Sambenedettese','Virtus Entella']);
const PAISDE={Brasil:'do Brasil',Portugal:'de Portugal','País de Gales':'do País de Gales','Países Baixos':'dos Países Baixos',Marrocos:'de Marrocos',Uruguai:'do Uruguai',Camarões:'de Camarões','Estados Unidos':'dos Estados Unidos'},daSelecao=n=>PAISDE[n]||'da '+n;
const em=c=>(FEM.has(clube(c))?'na ':'no ')+clube(c);
const pelo=c=>(FEM.has(clube(c))?'pela ':'pelo ')+clube(c);
const de=c=>(FEM.has(clube(c))?'da ':'do ')+clube(c);
const ficha=p=>(p.p?POS[p.p]+', ':'')+'nasc. '+p.a;
const usadosDe={tema:g=>g.ids,quantos:g=>g.ids,agente:g=>g.ids,portaria:g=>g.blocos.flatMap(b=>b.ids),coletiva:g=>g.fr.map(f=>f.j),resenha:g=>[g.j],escalacao:g=>[...g.ids.filter(x=>x>0),...g.tr.map(t=>t.de)]};
const api={FEM,daSelecao,DAC,tit,taca,preparar,rnd,mistura,sorteia,mediana,hash,est,nega,vinculo,laco,parecido,outraResposta,epocaJusta,temaSecreto,quantos,agente,coletiva,portaria,escalacao,resenha,FALA,prova,contraprova,ficha,clube,uf,em,de,noClube,periodo,junta,passagens,maiores,doAno,jogosEm,peso,placar,dataBR,listaPares,PAIS,COMP,POS,LINHA,HOJE,usadosDe,
 get P(){return P},get TEMAS(){return TEMAS},get POOL(){return POOL},get B(){return B},get G12(){return G12}};
return api
})();
if(typeof module!=='undefined')module.exports=Motores;

return Motores})();
