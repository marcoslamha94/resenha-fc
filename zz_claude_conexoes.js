// Conexões: temas dos grupos. Cada desafio junta quatro temas de tipos diferentes, e cada jogador só serve para o próprio grupo.
// Um tema tem: tipo, d (dificuldade de 1 a 4), t (título), c (clubes que ganham escudo), ok(p) e sabe(p).
// "sabe" diz se a base tem o dado para julgar aquele jogador. Sem o dado, ele não entra no desafio.
const CLASSICOS=[['Grêmio','Internacional','Gre-Nal'],['Flamengo','Fluminense','Fla-Flu'],['Flamengo','Vasco','Clássico dos Milhões'],['Botafogo','Fluminense','Clássico Vovô'],['Botafogo','Flamengo','Clássico da Rivalidade'],['Vasco','Fluminense','Clássico dos Gigantes'],['Vasco','Botafogo','Clássico da Amizade'],['Corinthians','Palmeiras','Derby Paulista'],['Corinthians','São Paulo','Majestoso'],['Palmeiras','São Paulo','Choque-Rei'],['Santos','Corinthians','Clássico Alvinegro'],['Santos','São Paulo','San-São'],['Santos','Palmeiras','Clássico da Saudade'],['Cruzeiro','Atlético-MG','Clássico Mineiro'],['Bahia','Vitória','Ba-Vi'],['Athletico-PR','Coritiba','Atletiba'],['Fortaleza','Ceará','Clássico-Rei'],['Sport','Náutico','Clássico dos Clássicos'],['Sport','Santa Cruz','Clássico das Multidões'],['Náutico','Santa Cruz','Clássico das Emoções'],['Goiás','Vila Nova','Derby do Cerrado'],['Guarani','Ponte Preta','Derby Campineiro'],['Avaí','Figueirense','Clássico de Florianópolis']];
const GRANDES=[['três dos quatro grandes do Rio',['Flamengo','Vasco','Fluminense','Botafogo']],['três dos quatro grandes de São Paulo',['Corinthians','Palmeiras','São Paulo','Santos']]];
const FUTEBOL={PT:'português',AR:'argentino',JP:'japonês',IT:'italiano',ES:'espanhol',UY:'uruguaio',CO:'colombiano',MX:'mexicano',CN:'chinês',KR:'sul-coreano',PY:'paraguaio',US:'dos Estados Unidos',CL:'chileno',TR:'turco',GR:'grego',SA:'da Arábia Saudita',GB:'britânico',FR:'francês',AE:'dos Emirados Árabes',DE:'alemão',EC:'equatoriano',RU:'russo',UA:'ucraniano',QA:'do Catar',NL:'holandês',BE:'belga',CH:'suíço',TH:'tailandês'};
const GENTIO={'Argentina':'Argentinos','Colômbia':'Colombianos','Uruguai':'Uruguaios','Chile':'Chilenos','Paraguai':'Paraguaios','Equador':'Equatorianos','Portugal':'Portugueses','Peru':'Peruanos','Venezuela':'Venezuelanos','Bolívia':'Bolivianos'};
const ESTADO=/(^|\s)(paulista|baiano|bahia|gaúcho|carioca|mineiro|pernambuco|pernambucano|paraíba|paraibano|capixaba|goiano|paraense|cearense|ceará|maranhão|alagoano|sergipano|potiguar|catarina|paraná|piauí|acreano|amazonas|brasília)(\s|$)/i;
let listaTemas=null,criarTema,indiceClube;
const temasPorAno={},anosTema=()=>isHB?[ANO_INICIAL,ANO_ATUAL]:isEl?[2026,2026]:[2018,2025];
// O elenco de um clube num ano. Só é montado quando sorteado, porque percorre a base inteira.
function temasDoAno(a){
 montarTemas();if(temasPorAno[a])return temasPorAno[a];
 const T=temasPorAno[a]=[];
 for(const t of elencoDoAno(a)){
  if(!GRADE_BR.includes(t.team))continue;const s=new Set(t.ids);
  const estava=p=>isHB?p.carreira.some(r=>r.c===t.team&&r.ini<=a&&r.fim>=a)||a===ANO_ATUAL&&p.atual.includes(t.team):p.history.some(h=>h[0]===t.team&&h[1]===a);
  criarTema('elenco',2,(artigo(clubs[t.team])==='a'?'Da ':'Do ')+clubs[t.team]+' de '+a,estava,{c:[t.team],sabe:p=>s.has(p.id)||!estava(p),de:indiceClube(t.team),em:T})
 }
 return T
}
function montarTemas(){
 if(listaTemas)return listaTemas;
 const sig=n=>siglaDe(n),fama=isHB?80:isEl?24:25,simples=p=>p.keys[0];
 // Quem tem o mesmo nome de outro jogador conhecido fica de fora: na peça não daria para saber quem é.
 const vezes=new Map();for(const p of players)if(p.count>=(isHB?30:0))vezes.set(simples(p),(vezes.get(simples(p))||0)+1);
 const bons=players.filter(p=>sorteavel(p)&&p.count>=fama&&vezes.get(simples(p))===1&&p.n.length<=22),T=[],conhecido=new Set(bons.map(p=>p.id));
 const novo=(tipo,d,t,ok,{c=[],sabe=()=>true,de=bons,em=T}={})=>{if(de.length<6)return;const ids=de.filter(p=>sabe(p)&&ok(p)).map(p=>p.id);if(ids.length>=6)em.push({tipo,d,t,c,ok,sabe,ids})};
 const no=n=>'n'+artigo(n)+' '+n,jogou=(p,c)=>p.teams.includes(c)||p.roster.includes(c);
 // Índice por clube: evita percorrer a base inteira para cada tema.
 const doClube={};for(const p of bons)for(const c of new Set([...p.teams,...p.roster]))(doClube[c]??=[]).push(p);const lista=c=>doClube[c]||[];
 const temPos=p=>posicoes(p).length>0,gol=p=>posicoes(p)[0]==='gol';
 for(const c of pool){
  const n=clubs[c],top=GRADE_BR.includes(c);
  novo('clube',top?1:2,'Jogaram '+no(n),p=>jogou(p,c),{c:[c],de:lista(c)});
  if(top)novo('goleiro',2,'Goleiros que jogaram '+no(n),p=>gol(p)&&jogou(p,c),{c:[c],sabe:temPos,de:lista(c)});
 }
 for(const [a,b,nome] of CLASSICOS){const x=sig(a),y=sig(b);if(x&&y)novo('rivais',2,'Jogaram nos dois lados: '+nome,p=>jogou(p,x)&&jogou(p,y),{c:[x,y],de:lista(x)})}
 for(const [t,ns] of GRANDES){const cs=ns.map(sig).filter(Boolean);novo('grandes',3,'Passaram por '+t,p=>cs.filter(c=>jogou(p,c)).length>=3,{c:cs})}
 // Nomes: o que está escrito na peça e o nome de batismo, que não está.
 const fim=(p,x)=>p.n.toLowerCase().split(' ').some(w=>w.length>x.length+1&&w.endsWith(x));
 novo('nome',2,'Têm um apelido ou nome em -inho',p=>fim(p,'inho'));
 novo('nome',2,'Têm um nome que termina em -ão',p=>fim(p,'ão'));
 novo('nome',2,'Levam um estado ou sua gente no nome',p=>ESTADO.test(p.n));
 novo('nome',3,'Apelido de sílaba dobrada',p=>/^([a-z]{2})\1$/.test(simples(p)));
 novo('nome',3,'Nome de até quatro letras',p=>/^\S{2,4}$/.test(p.n));
 novo('nome',2,'Têm Júnior no nome',p=>/(^|\s)j[uú]nior(\s|$)/i.test(p.n));
 const batismo=p=>p.full.trim().split(' ')[0],temBatismo=p=>p.full!==p.n&&p.full.includes(' '),semAcento=new Map(bons.map(p=>[p.id,norm(batismo(p))]));
 const conta={};for(const p of bons){const b=semAcento.get(p.id);if(temBatismo(p)&&!simples(p).includes(b))(conta[b]??=[]).push(batismo(p))}
 for(const [x,l] of Object.entries(conta))if(l.length>=6&&x.length>3)novo('batismo',4,'O nome de batismo começa com '+l[0],p=>(semAcento.get(p.id)??norm(batismo(p)))===x&&!simples(p).includes(x),{sabe:temBatismo});
 if(isHB){
  const pais={};for(const [iso,cs] of Object.entries(TEMAS_BASE.paises))for(const c of cs)pais[c]=iso;
  const paisesDe=new Map(bons.map(p=>[p.id,new Set(p.teams.map(c=>pais[c]).filter(Boolean))])),la=(p,iso)=>!!paisesDe.get(p.id)?.has(iso);
  for(const [iso,nome] of Object.entries(FUTEBOL)){
   novo('pais',2,'Jogaram no futebol '+nome,p=>la(p,iso));
   const de=bons.filter(p=>la(p,iso));
   for(const c of GRADE_BR)novo('dupla',4,'Jogaram '+no(clubs[c])+' e no futebol '+nome,p=>jogou(p,c)&&la(p,iso),{c:[c],de});
  }
  const sem=new Set(TEMAS_BASE.semNac),sabeNac=p=>!sem.has(p.id);
  for(const [n,nome] of Object.entries(GENTIO)){const s=new Set(TEMAS_BASE.nac[n]||[]);novo('nacao',2,nome+' que jogaram no Brasil',p=>s.has(p.id),{sabe:sabeNac})}
  for(const c of HB.clubes)if(c[2]&2&&!(c[2]&4))novo('exterior',3,'Passaram pelo mesmo clube do exterior: '+(NOME_SUL[c[1]]||c[1]),p=>jogou(p,c[0]),{c:[c[0]],de:lista(c[0])});
  // Titulares de uma final, somando os jogos de ida e volta.
  const finais={};for(const e of ESCALACOES)if(/^Final/.test(e.f)){const f=finais[e.c+e.y+e.t]??={e,ids:new Set()};e.x.forEach(v=>f.ids.add(v[2]))}
  for(const {e,ids} of Object.values(finais))novo('final',3,'Titulares '+(artigo(e.t)==='a'?'da ':'do ')+e.t+' na final: '+COPAS[e.c]+' de '+e.y,p=>ids.has(p.id),{c:[sig(e.t)].filter(Boolean),de:[...ids].map(i=>byId[i]).filter(p=>p&&conhecido.has(p.id)).sort((a,b)=>b.count-a.count)});
  for(let a=1968;a<=2004;a++)novo('ano',4,'Nasceram em '+a,p=>p.ano===a,{sabe:p=>p.ano>0});
  novo('rodado',3,'Jogaram em 15 clubes ou mais',p=>p.teams.length>=15,{sabe:p=>p.teams.length>=15||p.teams.length<=10});
 }
 criarTema=novo;indiceClube=lista;
 return listaTemas=T
}
// Peso de cada tipo no sorteio. Tipo com poucos temas pesa menos, para não se repetir todo dia.
const PESO_TEMA={clube:3,goleiro:2,rivais:4,grandes:2,nome:3,batismo:2,pais:4,dupla:2,nacao:3,exterior:3,final:3,ano:2,rodado:1,elenco:2};
// fora: quem já saiu em O Infiltrado no mesmo dia, para um jogo não entregar o outro.
// Só entra quem mostra o rosto durante a partida, a pedido do Marcos em 24/12/2026. Sem o índice das fotos, não há como saber, e ninguém sai.
function temRosto(id){
 if(typeof numeroFoto!=='function'||!TEM_FOTOS)return true;
 const h=numeroFoto(id);return !!h&&!ROSTO_SEM_COR.has(h)&&FOTOS.h[h].length>=8
}
function conexoesNovas(rand,fora=new Set()){
 const T=montarTemas(),porTipo={},[de,ate]=anosTema();for(const t of T)(porTipo[t.tipo]??=[]).push(t);
 const pesos=[...Object.entries(porTipo).map(([t,l])=>[t,Math.min(PESO_TEMA[t],l.length/4)]),['elenco',PESO_TEMA.elenco]],total=pesos.reduce((n,x)=>n+x[1],0),facil=t=>t.d<=2;
 const sorteia=()=>{let r=rand()*total;for(const [t,p] of pesos)if((r-=p)<0)return t;return pesos[0][0]};
 for(let i=0;i<4000;i++){
  const tipos=[sorteia(),sorteia(),sorteia(),sorteia()];
  // Só "jogou no clube" e "do elenco de" podem aparecer duas vezes no mesmo desafio.
  if(tipos.some((t,n)=>tipos.indexOf(t)!==n&&(!['clube','elenco'].includes(t)||tipos.filter(x=>x===t).length>(isHB?1:2))))continue;
  const escolha=l=>l[Math.floor(rand()*l.length)],ts=tipos.map(t=>escolha(t==='elenco'?temasDoAno(de+Math.floor(rand()*(ate-de+1))):porTipo[t]));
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
// Os quatro têm um tema de verdade em comum, mesmo fora do gabarito de hoje?
function temaEmComum(ids){const ps=ids.map(id=>byId[id]);return montarTemas().find(t=>ps.every(p=>t.sabe(p)&&t.ok(p)))}
