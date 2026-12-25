// Grid Brasil, versão "misturado" (A): clubes cruzados com nacionalidade, país, taça, prêmio e outros critérios. Só na base histórica.
// Vem de zz_claude_melhorias\grid-brasil. O índice (0) e o endereço são os do Grid de sempre; o site.js decide, pelo formato do desafio, qual dos dois abre.
// Até 23/12/2026 o desafio do dia guarda só clubes e abre no Grid antigo. De 24/12/2026 em diante guarda ['c:Clube' ou código do critério] e abre aqui.

// ---------- regras e sorteio, sem tela. O zz_claude_gerar_dias.cjs e os testes usam esta parte.
// Um item da grade é 'c:Clube' (jogou no clube) ou o código de um critério.
// Cada resposta tem três estados: 1 serve, 0 não serve, -1 a base não sabe (não gasta palpite).
function MotorGrid(BRUTO,gente){
 // gente: {ids, clubes:id=>[nomes], fama(id), nclubes(id), periodo(id,clube)}
 const abre=l=>typeof l==='string'?(()=>{let s=0;return l.slice(1).split(',').map(x=>s+=+x)})():l||[];
 // Os 20 clubes do Grid. A lista é só deste jogo: PRINCIPAIS_BR, do motor.js, também serve a O Infiltrado.
 const CL=['Flamengo','Vasco','Fluminense','Botafogo','Corinthians','Palmeiras','São Paulo','Santos','Grêmio','Internacional','Cruzeiro','Atlético-MG','Bahia','Vitória','Sport','Athletico-PR','Coritiba','Goiás','Fortaleza','Ceará'];
 const existe=new Set(gente.ids),LAC=new Set(abre(BRUTO.lacuna)),K={};
 for(const c of BRUTO.criterios){
  const x={...c};
  if(c.rel){x.por={};for(const n in c.clubes)x.por[n]={sim:new Map(c.clubes[n][0]),tal:new Set(abre(c.clubes[n][1]))}}
  else{const s=abre(c.sim);x.lista=s;x.simS=new Set(s);x.talS=new Set(abre(c.tal));x.provas=c.prova?new Map(s.map((id,i)=>[id,c.prova[i]])):null}
  delete x.sim;delete x.tal;delete x.prova;delete x.clubes;K[c.id]=x
 }
 // Fora do sorteio desde 24/12/2026, a pedido do Marcos: "12 clubes ou mais na carreira". As respostas ficam no arquivo só para terminar a grade que já estava aberta.
 const SAIU=new Set(['rodado']),CRIT=Object.keys(K).filter(i=>!SAIU.has(i)),doClube={},talvezClube={};for(const n of CL){doClube[n]=new Set;talvezClube[n]=new Set(abre(BRUTO.clubeTalvez[n]))}
 for(const id of gente.ids)for(const n of gente.clubes(id))doClube[n]?.add(id);
 const eClube=i=>i.startsWith('c:'),nomeC=i=>i.slice(2),fam=i=>eClube(i)?'clube':K[i].fam;
 // Estado de um lado só. outro: o item que cruza com ele, para "pelo clube da casa".
 function lado(id,i,outro){
  if(eClube(i)){const n=nomeC(i);return doClube[n].has(id)?1:talvezClube[n].has(id)||LAC.has(id)?-1:0}
  const x=K[i];
  if(x.rel){const p=x.por[nomeC(outro)];return p.sim.has(id)?1:p.tal.has(id)?-1:0}
  return x.simS.has(id)?1:x.talS.has(id)||x.lac&&LAC.has(id)?-1:0
 }
 function estado(id,a,b){const x=lado(id,a,b),y=lado(id,b,a);return !x||!y?0:x<0||y<0?-1:1}
 const guarda=new Map(),par=(a,b)=>a<b?a+'|'+b:b+'|'+a;
 function lista(a,b){
  const c=par(a,b);let l=guarda.get(c);if(l)return l;
  if(K[a]?.rel){[a,b]=[b,a]}
  const base=eClube(a)?[...doClube[nomeC(a)]]:K[a].lista;l=base.filter(id=>existe.has(id)&&lado(id,b,a)===1).sort((p,q)=>gente.fama(q)-gente.fama(p)||p-q);
  guarda.set(c,l);return l
 }
 const conhecidos=(a,b)=>lista(a,b).filter(id=>gente.fama(id)>=100).length;
 // Cruzamentos que não fazem sentido, seja qual for o número de respostas.
 const RUINS=new Set([['n_ar','p_arg'],['ouro','artilheiro'],['n_fora','copa'],['n_fora','penta']].flatMap(([a,b])=>[a+'|'+b,b+'|'+a]));
 const podeFam=(a,b)=>{
  if(a===b)return false;const x=fam(a),y=fam(b);
  if(K[a]?.rel||K[b]?.rel)return eClube(a)||eClube(b);
  if(RUINS.has(a+'|'+b))return false;
  return x!==y||x==='clube'||x==='onde'
 };
 // Casa boa: cinco respostas ou mais, três delas de gente conhecida.
 const MINR=5,MINC=3,boas=new Map();
 function boa(a,b){const c=par(a,b);let r=boas.get(c);if(r===undefined){r=podeFam(a,b)&&lista(a,b).length>=MINR&&conhecidos(a,b)>=MINC;boas.set(c,r)}return r}
 function rng(s){let v=Math.abs(s*48271%2147483646)+1;const f=()=>(v=v*16807%2147483647)/2147483647;f();f();return f}
 const mistura=(l,r)=>{const b=l.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
 // Nove jogadores diferentes, um por casa.
 function resolve(ls){
  const dono=new Map,poe=(i,v)=>{for(const id of ls[i]){if(v.has(id))continue;v.add(id);const p=dono.get(id);if(p===undefined||poe(p,v)){dono.set(id,i);return true}}return false};
  for(let i=0;i<ls.length;i++)if(!poe(i,new Set))return null;
  const r=[];dono.forEach((i,id)=>{r[i]=id});return r
 }
 const casas=g=>g.l.flatMap(a=>g.c.map(b=>[a,b]));
 // O dia não pode ter três países, dois prêmios nem dois títulos de copa.
 function variado(itens){
  const n={};for(const i of itens){const f=fam(i);n[f]=(n[f]||0)+1}
  if((n.onde||0)+(n.nac||0)>2)return false;
  for(const f of ['premio','nac','copa','taca','pos','rodado','venda','gol','jogos'])if(n[f]>1)return false;
  return (n.copa||0)+(n.taca||0)+(n.premio||0)<=3
 }
 // Quantos clubes em cada lado. Sorteia um desenho por grade.
 const FORMAS=[[3,1],[3,1],[3,0],[2,1],[2,1]];
 function sorteia(r){
  const forma=FORMAS[Math.floor(r()*FORMAS.length)];
  for(let t=0;t<1920;t++){
   const [cl,cc]=t<960?forma:FORMAS[0],clubes=mistura(CL.map(n=>'c:'+n),r),crit=mistura(CRIT,r),L=clubes.slice(0,cl),C=[];
   const serve=(x,lado)=>!L.includes(x)&&!C.includes(x)&&variado([...L,...C,x])&&(lado==='l'?C:L).every(y=>boa(x,y));
   for(const x of clubes.slice(cl)){if(C.length>=cc)break;if(serve(x,'c'))C.push(x)}
   if(C.length<cc)continue;
   for(const x of crit){if(C.length>=3)break;if(serve(x,'c'))C.push(x)}
   if(C.length<3)continue;
   for(const x of crit){if(L.length>=3)break;if(serve(x,'l'))L.push(x)}
   if(L.length<3)continue;
   let g={l:mistura(L,r),c:mistura(C,r)};if(r()<.5)g={l:g.c,c:g.l};
   if(resolve(casas(g).map(([a,b])=>lista(a,b).filter(id=>gente.fama(id)>=100))))return g
  }
  throw Error('sem grade')
 }
 // O do dia vem do ano já sorteado. Depois do último dia, sai do sorteio, com o número do dia.
 const treino=n=>{const g=sorteia(rng(n*31+97));return [g.l,g.c]},doDia=n=>BRUTO.dias[n-BRUTO.ini]||treino(n);
 // Por que não: a frase cita o lado que passou e o que falhou.
 function motivo(id,a,b){
  const t=(i,o)=>{const e=lado(id,i,o),c=eClube(i),pelo='pelo '+(eClube(o)?nomeC(o):'');return [e,c?'jogou no '+nomeC(i):K[i].sim_txt.replace('por ele',pelo),c?'não passou pelo '+nomeC(i):K[i].nao_txt.replace('por ele',pelo)]};
  const x=t(a,b),y=t(b,a),P='não passou pelo ';
  if(!x[0]&&!y[0])return K[a]?.rel?y[2]:K[b]?.rel?x[2]:x[2]+(x[2].startsWith(P)&&y[2].startsWith(P)?' nem pelo '+y[2].slice(P.length):' e '+y[2]);
  const [bom,mau]=x[0]?[x,y]:[y,x];
  return bom[0]===1?bom[1]+', mas '+mau[2]:mau[2]
 }
 // O que falta na base quando o estado é -1.
 const duvida=(id,a,b)=>[[a,b],[b,a]].filter(([i,o])=>lado(id,i,o)<0).map(([i,o])=>eClube(i)?'passagem pelo '+nomeC(i):K[i].rel?K[i].curto+' pelo '+nomeC(o):K[i].curto).join(' e ');
 function prova(id,i,outro){
  if(eClube(i)){const n=nomeC(i);return n+': '+gente.periodo(id,n)}
  const x=K[i];if(x.rel)return x.por[nomeC(outro)].sim.get(id)+(i==='g30'?' gols':' jogos')+' pelo '+nomeC(outro);
  return x.provas?.get(id)||(x.id==='rodado'?gente.nclubes(id)+' clubes na base':x.curto)
 }
 return {K,CL,CRIT,LAC,lado,estado,lista,conhecidos,boa,podeFam,par,rng,resolve,casas,variado,sorteia,treino,doDia,motivo,duvida,prova,eClube,nomeC,fam}
}

// ---------- a tela
const GridBrasil=(()=>{
const {plural,salva,terminar,tremer}=Novos.pecas,S=p=>'<svg viewBox="0 0 32 32" aria-hidden="true">'+p+'</svg>';
// Símbolos desenhados para este jogo. Prêmio não tem emblema oficial aqui: é só uma bola, prateada ou dourada.
const bola=(c,d)=>S('<circle cx="16" cy="16" r="13" fill="'+c+'" stroke="#1c1416" stroke-width="2"/><path d="m16 10 6 4.300-2.300 7h-7.400L10 14.300z" fill="'+d+'" stroke="#1c1416" stroke-width="1.500"/><path d="M16 10V3.500M22 14.300l6-2M19.700 21.300l4 5M12.300 21.300l-4 5M10 14.300l-6-2" stroke="#1c1416" stroke-width="1.500" fill="none"/>');
const SIMB={
 prata:bola('#e3e6ea','#9aa3ad'),ouro:bola('#ffd75a','#d99a12'),
 chuteira:S('<path d="M4 9h9l3 5 9 3q4 2 4 6H4z" fill="#c92a17" stroke="#1c1416" stroke-width="2" stroke-linejoin="round"/><path d="M7 23v4M13 23v4M19 23v4M25 23v4" stroke="#1c1416" stroke-width="2.500"/><path d="m14 15 3-2m0 4 3-2" stroke="#fff" stroke-width="1.800"/>'),
 rede:S('<path d="M3 27V6h26v21" fill="none" stroke="#1c1416" stroke-width="3"/><path d="M8 7v19M13 7v19M18 7v19M23 7v19M4 12h24M4 17h24M4 22h24" stroke="#66635c" stroke-width="1.200"/><circle cx="19" cy="20" r="5.500" fill="#ffc31f" stroke="#1c1416" stroke-width="2"/>'),
 camisa:S('<path d="m11 4-8 5 3 6 3-1.500V28h14V13.500l3 1.500 3-6-8-5q-5 5-10 0z" fill="#1f4e9e" stroke="#1c1416" stroke-width="2" stroke-linejoin="round"/><text x="16" y="22" font-size="8.500" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial">100</text>'),
 luva:S('<path d="M8 28V17L5 12q0-3 3-2l2 3V5q2-2 3 0v6-8q2-2 3.500 0v8-7q2-2 3.500 0v8-5q2-2 3.500 0v12l-3 5v4z" fill="#347c40" stroke="#1c1416" stroke-width="2" stroke-linejoin="round"/><path d="M8 23h14" stroke="#fff" stroke-width="2"/>'),
 mala:S('<path d="M11 9V5h10v4" fill="none" stroke="#1c1416" stroke-width="2.500"/><rect x="3" y="9" width="26" height="18" fill="#b97648" stroke="#1c1416" stroke-width="2"/><path d="M9 9v18M23 9v18" stroke="#1c1416" stroke-width="1.500"/><circle cx="16" cy="18" r="3.500" fill="#ffc31f" stroke="#1c1416" stroke-width="1.500"/>'),
 euro:S('<circle cx="16" cy="16" r="13" fill="#347c40" stroke="#1c1416" stroke-width="2"/><path d="M22 10.500a7 7 0 1 0 0 11M8 14.500h10M8 18h9" stroke="#fff" stroke-width="2.500" fill="none"/>'),
 estrela:S('<path d="m16 2 4.200 9.300 10 1-7.600 6.700 2.300 10L16 23.800 7.100 29l2.300-10L1.800 12.300l10-1z" fill="#ffc31f" stroke="#1c1416" stroke-width="2" stroke-linejoin="round"/>'),
 globo:S('<circle cx="16" cy="16" r="13" fill="#6fb6ec" stroke="#1c1416" stroke-width="2"/><ellipse cx="16" cy="16" rx="5.500" ry="13" fill="none" stroke="#1c1416" stroke-width="1.500"/><path d="M3 16h26M5 9.500h22M5 22.500h22" stroke="#1c1416" stroke-width="1.500"/>')
};
const BAND={gb:'gb-eng'},PAL=9;
let M=null,FAMA=null;const dados=()=>window.DADOS_NOVOS?.['grid-brasil'];
function motor(){
 if(M)return M;FAMA=new Map(players.map(p=>[p.id,fama(p)]));
 return M=MotorGrid(dados(),{ids:players.map(p=>p.id),clubes:id=>byId[id].teams.map(t=>clubs[t]),fama:id=>FAMA.get(id)||0,nclubes:id=>byId[id].teams.length,
  periodo:(id,n)=>byId[id].carreira.filter(r=>clubs[r.c]===n).map(r=>{const f=r.s&4?'hoje':r.fim;return r.ini===f?''+r.ini:r.ini+' a '+f}).join(', ')})
}
const item=i=>M.eClube(i)?null:M.K[i],nomeDe=i=>item(i)?.curto||M.nomeC(i);
function sinal(i){
 const x=item(i);if(!x)return clubeComEscudo(siglaDe(M.nomeC(i)),'');
 return '<span class="gb-simb">'+(x.tipo==='simb'?SIMB[x.simb]:comEmblema(x.tipo,x.liga||BAND[x.nac]||x.nac,''))+'</span>'
}
// O amarelo é só da linha e da coluna da casa escolhida.
const cab=(i,mira)=>{const x=item(i);return '<strong class="gb-cab'+(x?' gb-crit':'')+(mira?' gb-mira':'')+'">'+sinal(i)+'<b>'+(x?esc(x.curto):comHifen(esc(M.nomeC(i))))+'</b>'+(x?'<small>'+esc(x.sub)+'</small>':'')+'</strong>'};
// A pergunta da casa por extenso. É ela que tira a dúvida entre "ganhou pelo Botafogo" e "jogou lá e ganhou".
function frase(a,b){
 const de=(i,o)=>{const x=item(i);return x?x.sim_txt.replace('por ele','pelo '+M.nomeC(o))+(x.fam==='premio'||x.id==='artilheiro'?', por qualquer clube':''):'jogou no '+M.nomeC(i)};
 const t=item(a)?.rel?de(a,b):item(b)?.rel?de(b,a):item(a)&&!item(b)?de(b,a)+' e '+de(a,b):de(a,b)+' e '+de(b,a);
 return t[0].toUpperCase()+t.slice(1)
}
const casa=i=>[g.l[Math.floor(i/3)],g.c[i%3]],dica=i=>casa(i).map(nomeDe).join(' × ');
// ---------- busca: a do Grid de sempre. Só nome, nome completo e idade: clube, posição e bandeira entregariam a resposta.
let linhas=[];
function procurar(t){
 const m=new Map(),curto=norm(t).length<2,l=curto?[]:search(t).slice(0,200);
 for(const p of l){const r=p.keys[0]+'|'+p.keys[1]+'|'+(p.ano||'');m.has(r)?m.get(r).push(p):m.set(r,[p])}
 linhas=[...m.values()].slice(0,25);
 mostrarLista(curto?'':linhas.map((ps,i)=>{const p=ps[0],x=[p.full!==p.n&&esc(p.full),p.ano&&idadeDe(p.id,p.ano)].filter(Boolean).join(', ');return '<button class="row" data-a="dizer" data-v="'+i+'">'+pessoa(ps.length>1?0:p.id,'<b>'+esc(p.n)+'</b>'+(x||ps.length>1?'<small>'+(x||ps.length+' jogadores com esse nome, sem ficha completa na base')+'</small>':''),'jogo')+'<span></span></button>'}).join('')+(m.size>25?'<p>Digite mais letras para refinar.</p>':'')||'<p>Nenhum nome assim na base. Tente outro, sem gastar palpite.</p>')
}
const buscaAntes=Novos.buscar;Novos.buscar=q=>k===0?procurar(q):buscaAntes(q);
// A base começa em 1990. Quem parou antes e deixou o nome famoso não pode virar erro por causa de um xará.
const ANTIGOS=new Set(['zico','falcao','socrates','leao','nelinho','rivellino','figueroa','dirceu','jorgemendonca','dario','manga']);
// Confere um nome numa casa. ok: quem serve. livre: aviso que não gasta palpite. nao: o motivo da recusa.
function conferir(i,ps,usados){
 const [a,b]=casa(i),ids=ps.map(p=>p.id),ok=ids.filter(id=>M.estado(id,a,b)===1);
 if(ok.length){const l=ok.filter(id=>!usados.includes(id));return l.length?{ok:l}:{livre:'Esse nome já saiu. Cada jogador vale uma vez.'}}
 const d=ids.find(id=>M.estado(id,a,b)<0);if(d!=null)return {livre:'Não consegui confirmar: a base não tem o dado dele ('+M.duvida(d,a,b)+'). Nenhum palpite gasto.'};
 // O Monaco joga o campeonato francês, mas fica em outro país: não vale como França, e também não pune quem lembrou dele.
 const mc=[a,b].includes('p_fra')&&ids.find(id=>M.lado(id,a==="p_fra"?b:a,'p_fra')&&byId[id].carreira.some(r=>clubs[r.c]==='Monaco'));
 if(mc)return {livre:'Ele jogou no Monaco, que disputa o campeonato francês, mas fica em outro país. Nenhum palpite gasto.'};
 const nome=ps[0].keys[0],xara=players.find(p=>p.keys[0]===nome&&!ids.includes(p.id)&&M.estado(p.id,a,b)===1);
 if(xara)return {livre:'Esse '+ps[0].n+' não, mas outro com o mesmo nome serve. Confira a idade na lista. Nenhum palpite gasto.'};
 if(ANTIGOS.has(nome))return {livre:'Se você pensou no '+ps[0].n+' de antes de 1990, ele não está na base. Nenhum palpite gasto.'};
 const m=M.motivo(ids[0],a,b);return {nao:m[0].toUpperCase()+m.slice(1)+'.'}
}
// Saída possível para as casas que faltaram, sem repetir quem já está na grade.
function exemplo(){const presos=Object.values(s.picks);return M.resolve(g.ls.map((l,i)=>s.picks[i]?[s.picks[i]]:l.filter(id=>!presos.includes(id))))||M.resolve(g.ls)}
// Embaixo da grade, no fim: a prova de cada casa e quem mais servia.
function provas(quem){
 return '<section class="gb-provas"><h2>Casa por casa</h2>'+g.ls.map((l,i)=>{
  const [a,b]=casa(i),{id,classe}=quem[i],outros=l.filter(x=>x!==id),pv=item(a)?.rel?[M.prova(id,a,b)]:item(b)?.rel?[M.prova(id,b,a)]:[M.prova(id,a,b),M.prova(id,b,a)];
  return '<div class="gb-prova '+classe+'"><button data-a="ficha" data-v="'+id+'" aria-label="Ver as passagens de '+esc(byId[id].n)+'">'+foto(id)+'<span><em>'+esc(dica(i))+'</em><b>'+esc(byId[id].n)+'</b></span></button><p>'+pv.map(esc).join('. ')+'.</p><small>'+(outros.length?'Também '+(outros.length===1?'servia':'serviam')+': '+outros.slice(0,4).map(x=>esc(byId[x].n)).join(', ')+(outros.length>4?' e mais '+(outros.length-4):'')+'.':'')+'</small></div>'}).join('')+'</section>'
}
const jogo={id:'grid-brasil',nome:'Grid Brasil',versao:1,unidade:9,classe:'gb',arquivos:['grid-brasil'],chamada:'Clube, país, prêmio: um nome por casa.',
 regra:'Cada casa cruza a linha com a coluna. <b>Digite um jogador que cumpra as duas.</b> Nove palpites para nove casas.',
 passos:['Escolha uma casa. A pergunta dela aparece por extenso, em cima.','Digite um jogador que cumpra a linha e a coluna.','São nove palpites para nove casas, e nome errado gasta um. Cada jogador vale uma vez.'],
 fonte:()=>'<b>Onde a base não sabe, ela não recusa:</b> avisa e não gasta palpite. Prêmio vale por qualquer clube; gols e jogos, só pelo clube daquela casa. Nacionalidade é a principal: a da seleção que o jogador defendeu ou, sem seleção, a primeira da base.</p>'+(dados()?'<details class="credits"><summary>Regra e fonte de cada critério</summary><div class="gb-regras">'+motor().CRIT.map(i=>{const x=M.K[i];return '<p><b>'+esc(x.curto)+'</b> ('+esc(x.sub)+'). '+esc(x.regra)+' <small>Fonte: '+esc(x.fonte)+'.</small></p>'}).join('')+'</div></details>':'')+'<p>',
 // O desafio fica guardado na partida (s.d), no dia e no treino: uma mudança na base não troca a grade de quem está no meio.
 sortear(n){
  motor();const x=mode==='dia'?diaFixo(key.slice(0,10))?.[0]:null;
  s.d??=x&&!ANTIGA[0](x)?x:mode==='dia'?M.doDia(n):M.treino(n);const [l,c]=s.d;return {l,c,ls:M.casas({l,c}).map(([a,b])=>M.lista(a,b))}
 },
 inicio(){Object.assign(s,{picks:{},tries:[],errors:0,sel:0})},
 resta(){const n=PAL-nfilled()-s.errors;return n===1?'Resta 1 palpite':'Restam '+n+' palpites'},
 tela(){
  if(s.picks[s.sel])s.sel=g.ls.findIndex((_,i)=>!s.picks[i]);
  const ex=s.done?exemplo():null,linha=Math.floor(s.sel/3),coluna=s.sel%3,c=i=>{const id=s.picks[i],w=id||ex?.[i],[a,b]=casa(i),esta=!s.done&&i===s.sel;
   return '<button class="slot '+(id?'good':s.done?'alt':'')+(esta?' escolhida':'')+'" data-a="'+(w?'ficha':'casa')+'" data-v="'+(w||i)+'" aria-pressed="'+esta+'" aria-label="'+esc(frase(a,b)+(w?': '+byId[w].n:''))+'">'+(w?foto(w):'')+'<b>'+(w?esc(byId[w].n):'+')+'</b></button>'};
  return [s.done?'':campoPalpite('<span class="gb-frase">'+frase(...casa(s.sel))+'</span><span class="chances" id="restam">'+this.resta()+'</span>','Digite o jogador'),
   '<div class="chao-do-jogo"><div class="grid"><span></span>'+g.c.map((x,j)=>cab(x,!s.done&&j===coluna)).join('')+g.l.map((x,j)=>cab(x,!s.done&&j===linha)+[0,1,2].map(i=>c(j*3+i)).join('')).join('')+'</div></div>'+(s.done?provas(g.ls.map((_,i)=>s.picks[i]?{id:s.picks[i],classe:'minha'}:{id:ex[i],classe:'faltou'})):'')]
 },
 depois(){caberNomes();focarPalpite()},
 ficha(id){profile(id)},
 casa(i){if(s.done)return;s.sel=i;salva();$('#query')?.focus({preventScroll:true})},
 dizer(n){
  const ps=linhas[n],i=s.sel;if(!ps||s.done)return;focarCampo=true;const r=conferir(i,ps,Object.values(s.picks));
  if(r.livre)return recusar(r.livre);
  if(r.nao){
   const m=i+':'+ps[0].id;if(s.tries.includes(m))return recusar('Esse nome você já tentou nesta casa.');
   s.tries.push(m);s.errors++;save();if(nfilled()+s.errors>=PAL)return terminar(false);
   $('#restam').textContent=this.resta();tremer($('.slot.escolhida'));return recusar(r.nao+' '+this.resta()+'.')
  }
  const t=r.ok.map(id=>({...s.picks,[i]:id})).find(t=>M.resolve(g.ls.map((l,j)=>t[j]?[t[j]]:l)));
  if(!t)return recusar('Esse serve aqui, mas deixaria outra casa sem solução. Escolha outro. Nenhum palpite gasto.');
  s.picks=t;if(nfilled()===9)return terminar(true);if(nfilled()+s.errors>=PAL)return terminar(false);
  s.sel=g.ls.findIndex((_,j)=>!s.picks[j]);salva()
 },
 pontos:()=>nfilled(),quase:()=>nfilled()>=7,letreiro:()=>nfilled()+' de 9',
 resultado(){const e=s.errors?'com '+plural(s.errors,'erro','erros'):'sem erro';return s.win?['Quadro completo.','Nove de nove, '+e+'.']:[nfilled()>=7?'Faltou pouco.':'Hoje não deu.','Você fechou '+plural(nfilled(),'casa','casas')+' de 9, '+e+'. As placas cinza mostram uma saída possível.']},
 // Só o desenho da grade: quem recebe ainda vai jogar.
 partilha(){return nfilled()+' de 9, '+(s.errors?plural(s.errors,'erro','erros'):'sem erro')+'\n'+[0,3,6].map(a=>[0,1,2].map(b=>s.picks[a+b]?'🟨':'⬜').join('')).join('\n')}
};
Novos.juntar([],'<h3>Grid Brasil</h3><p>Na base histórica, a grade mistura clubes, nacionalidade, países, taças, prêmios e números da carreira. As respostas saem da base histórica, das escalações das finais, das listas de convocados e campeões da Wikipédia, da RSSSF Brasil, do Transfermarkt e da imprensa. A regra e a fonte de cada critério estão nas regras do jogo. Quando a base não tem o dado, o nome não é recusado e o palpite não é gasto. No Elencando e no caRtola, o Grid segue só com clubes.</p>');
Novos.trocar(0,jogo);
return {jogo,motor,frase,casa,conferir,linhas:()=>linhas}
})();
