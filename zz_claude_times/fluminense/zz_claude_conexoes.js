// Conexões: temas dos grupos. Cada desafio junta quatro temas de tipos diferentes, e cada jogador só serve para o próprio grupo.
// Um tema tem: tipo, d (dificuldade de 1 a 4), t (título), c (clubes que ganham escudo), ok(p) e sabe(p).
// "sabe" diz se a base tem o dado para julgar aquele jogador. Sem o dado, ele não entra no desafio.
const ESTADO=/(^|\s)(paulista|baiano|bahia|gaúcho|carioca|mineiro|pernambuco|pernambucano|paraíba|paraibano|capixaba|goiano|paraense|cearense|ceará|maranhão|alagoano|sergipano|potiguar|catarina|paraná|piauí|acreano|amazonas|brasília)(\s|$)/i;
let listaTemas=null;
// Um tema por critério do clube (zz_claude_temas.js, gerado) e os temas de nome, que saem do que está escrito na ficha.
function montarTemas(){
 if(listaTemas)return listaTemas;
 const simples=p=>p.keys[0],conhecidos=typeof CAMINHO_CONHECIDOS==='undefined'?players.map(p=>p.id):CAMINHO_CONHECIDOS,T=[];
 // Quem tem xará no clube fica de fora: na peça não daria para saber quem é.
 const vezes=new Map();for(const p of players)vezes.set(simples(p),(vezes.get(simples(p))||0)+1);
 const bons=conhecidos.map(id=>byId[id]).filter(p=>p&&vezes.get(simples(p))===1&&p.n.length<=22),novo=(tipo,d,t,ok,{c=[],sabe=()=>true}={})=>{const ids=bons.filter(p=>sabe(p)&&ok(p)).map(p=>p.id);if(ids.length>=6)T.push({tipo,d,t,c,ok,sabe,ids})};
 for(const x of TEMAS_BASE){const s=new Set(x.sim),v=new Set(x.duv);novo(x.tipo,x.d,x.t,p=>s.has(p.id),{c:[x.c],sabe:p=>!v.has(p.id)})}
 const fim=(p,x)=>p.n.toLowerCase().split(' ').some(w=>w.length>x.length+1&&w.endsWith(x));
 novo('nome',2,'Têm um apelido ou nome em -inho',p=>fim(p,'inho'));
 novo('nome',2,'Têm um nome que termina em -ão',p=>fim(p,'ão'));
 novo('nome',2,'Levam um estado ou sua gente no nome',p=>ESTADO.test(p.n));
 novo('nome',3,'Nome de até quatro letras',p=>/^\S{2,4}$/.test(p.n));
 novo('nome',2,'Têm Júnior no nome',p=>/(^|\s)j[uú]nior(\s|$)/i.test(p.n));
 const batismo=p=>p.full.trim().split(' ')[0],temBatismo=p=>p.full!==p.n&&p.full.includes(' '),conta={};
 for(const p of bons){const b=norm(batismo(p));if(temBatismo(p)&&!simples(p).includes(b))(conta[b]??=[]).push(batismo(p))}
 for(const [x,l] of Object.entries(conta))if(l.length>=6&&x.length>3)novo('batismo',4,'O nome de batismo começa com '+l[0],p=>temBatismo(p)&&norm(batismo(p))===x&&!simples(p).includes(x),{sabe:temBatismo});
 return listaTemas=T
}
// Peso de cada tipo no sorteio. Tipo com poucos temas pesa menos, para não se repetir todo dia.
const PESO_TEMA={ano:4,companheiro:4,titulo:4,tecnico:2,decada:1.5,clube:3,posicao:2,marca:2,origem:1.5,nome:2,batismo:1};
// fora: quem já saiu em O Infiltrado no mesmo dia, para um jogo não entregar o outro.
// Só entra quem mostra o rosto durante a partida, a pedido do Marcos em 24/12/2026. Sem o índice das fotos, não há como saber, e ninguém sai.
function temRosto(id){
 if(typeof numeroFoto!=='function'||!TEM_FOTOS)return true;
 const h=numeroFoto(id);return !!h&&!ROSTO_SEM_COR.has(h)&&FOTOS.h[h].length>=8
}
function conexoesNovas(rand,fora=new Set()){
 const T=montarTemas(),porTipo={};for(const t of T)(porTipo[t.tipo]??=[]).push(t);
 const pesos=Object.entries(porTipo).map(([t,l])=>[t,PESO_TEMA[t]]),total=pesos.reduce((n,x)=>n+x[1],0),facil=t=>t.d<=2;
 const sorteia=()=>{let r=rand()*total;for(const [t,p] of pesos)if((r-=p)<0)return t;return pesos[0][0]};
 for(let i=0;i<4000;i++){
  const tipos=[sorteia(),sorteia(),sorteia(),sorteia()];
  // Só ano e companheiro podem aparecer duas vezes no mesmo desafio.
  if(tipos.some((t,n)=>tipos.indexOf(t)!==n&&(!['ano','companheiro'].includes(t)||tipos.filter(x=>x===t).length>2)))continue;
  const escolha=l=>l[Math.floor(rand()*l.length)],ts=tipos.map(t=>escolha(porTipo[t]));
  if(!ts.every(Boolean))continue;
  const dif=ts.reduce((n,t)=>n+t.d,0);
  if(new Set(ts).size<4||!ts.some(facil)||dif>11||dif<6)continue;
  // Dois temas com o mesmo clube confundem sem graça.
  const cs=ts.flatMap(t=>t.c);if(new Set(cs).size<cs.length)continue;
  const usados=new Set(),grupos=[];
  for(const t of ts){
   const serve=t.ids.filter(id=>{const p=byId[id];return !usados.has(id)&&!fora.has(id)&&temRosto(id)&&ts.every(o=>o===t||o.sabe(p)&&!o.ok(p))});
   if(serve.length<4)break;
   // Os mais conhecidos primeiro, com algum sorteio entre eles.
   const quatro=mix(serve.slice(0,Math.max(8,Math.ceil(serve.length*.4))),rand).slice(0,4);
   quatro.forEach(id=>usados.add(id));grupos.push({t:t.t,c:t.c,d:t.d,tipo:t.tipo,ids:quatro})
  }
  if(grupos.length<4)continue;
  grupos.sort((a,b)=>a.d-b.d);
  return {groups:grupos,ids:mix(grupos.flatMap(x=>x.ids),rand)}
 }
 throw Error('Sem conexões')
}
// Os quatro têm em comum um tema fechado (até 90 nomes), mesmo fora do gabarito? Aí não conta como erro. "2010-2019" ou "100 jogos" são largos demais para isso.
function temaEmComum(ids){const ps=ids.map(id=>byId[id]);return montarTemas().find(t=>t.ids.length<=90&&ps.every(p=>t.sabe(p)&&t.ok(p)))}
