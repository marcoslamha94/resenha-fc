// Grid Brasil no modo clube: em vez de clubes, a grade cruza critérios do Flu (década, ano, título, técnico, companheiro, posição, marca, outro clube).
// Os critérios e quem cabe em cada um vêm do zz_claude_novos/grid-brasil.js, gerado por ger/g_a.cjs.

// ---------- regras e sorteio, sem tela. Os testes usam esta parte.
// Um item da grade é o rótulo do critério ('Anos 90'). Cada resposta tem três estados: 1 serve, 0 não serve, -1 a base não sabe (não gasta palpite).
function MotorGrid(BRUTO,tipoDe){
 const K={},peso=id=>BRUTO.peso[id]||0;
 for(const c of BRUTO.itens)K[c.n]={n:c.n,t:tipoDe(c.n),lista:c.sim,simS:new Set(c.sim),talS:new Set(c.duv),pr:c.pr?new Map(c.sim.map((id,i)=>[id,c.pr[i]])):null};
 const CRIT=Object.keys(K),fam=i=>K[i].t,lado=(id,i)=>K[i].simS.has(id)?1:K[i].talS.has(id)?-1:0;
 function estado(id,a,b){const x=lado(id,a),y=lado(id,b);return !x||!y?0:x<0||y<0?-1:1}
 const guarda=new Map(),par=(a,b)=>a<b?a+'|'+b:b+'|'+a;
 function lista(a,b){const c=par(a,b);let l=guarda.get(c);if(!l)guarda.set(c,l=K[a].lista.filter(id=>K[b].simS.has(id)).sort((p,q)=>peso(q)-peso(p)));return l}
 const conhecidos=(a,b)=>lista(a,b).filter(peso).length;
 // Casa boa: cinco respostas ou mais, três delas de gente conhecida. Um critério não pode entregar o outro (Flu de 2012 e Anos 2010):
 // se quase todo mundo de um lado também está no outro, o par não entra.
 const MINR=5,MINC=3,QUASE=.8,JUNTO=new Set(['ano','titulo','tecnico','companheiro','clube']),boas=new Map();
 function boa(a,b){
  const c=par(a,b);let r=boas.get(c);
  if(r===undefined){const n=a===b||fam(a)===fam(b)&&!JUNTO.has(fam(a))?0:lista(a,b).length;r=n>=MINR&&n<=QUASE*Math.min(K[a].lista.length,K[b].lista.length)&&conhecidos(a,b)>=MINC;boas.set(c,r)}
  return r
 }
 function rng(s){let v=Math.abs(s*48271%2147483646)+1;const f=()=>(v=v*16807%2147483647)/2147483647;f();f();return f}
 const mistura=(l,r)=>{const b=l.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
 // Nove jogadores diferentes, um por casa.
 function resolve(ls){
  const dono=new Map,poe=(i,v)=>{for(const id of ls[i]){if(v.has(id))continue;v.add(id);const p=dono.get(id);if(p===undefined||poe(p,v)){dono.set(id,i);return true}}return false};
  for(let i=0;i<ls.length;i++)if(!poe(i,new Set))return null;
  const r=[];dono.forEach((i,id)=>{r[i]=id});return r
 }
 const casas=g=>g.l.flatMap(a=>g.c.map(b=>[a,b]));
 // Quantos de cada tipo cabem na mesma grade, e o peso de cada tipo no sorteio.
 const TETO={decada:1,ano:2,titulo:2,tecnico:1,companheiro:2,clube:2,posicao:2,marca:1,origem:1},PESO={decada:2,ano:2,titulo:3,tecnico:2,companheiro:3,clube:3,posicao:3,marca:3,origem:2};
 const porTipo={};for(const i of CRIT)(porTipo[fam(i)]??=[]).push(i);
 const TIPOS=Object.keys(porTipo),TOTAL=TIPOS.reduce((n,t)=>n+PESO[t],0);
 const variado=l=>{const n={};return l.every(i=>(n[fam(i)]=(n[fam(i)]||0)+1)<=TETO[fam(i)])};
 function sorteia(r){
  const um=()=>{let x=r()*TOTAL;const t=TIPOS.find(t=>(x-=PESO[t])<0)||TIPOS[0];return porTipo[t][Math.floor(r()*porTipo[t].length)]};
  for(let t=0;t<4000;t++){
   const L=[],C=[];
   for(let i=0;i<120&&(L.length<3||C.length<3);i++){
    const x=um(),noL=L.length<=C.length&&L.length<3,meu=noL?L:C,outro=noL?C:L;
    if(!L.includes(x)&&!C.includes(x)&&variado([...L,...C,x])&&outro.every(y=>boa(x,y)))meu.push(x)
   }
   if(L.length<3||C.length<3)continue;
   const g={l:mistura(L,r),c:mistura(C,r)};if(resolve(casas(g).map(([a,b])=>lista(a,b).filter(peso))))return g
  }
  throw Error('sem grade')
 }
 const treino=n=>{const g=sorteia(rng(n*31+97));return [g.l,g.c]};
 return {K,CRIT,lado,estado,lista,conhecidos,boa,par,rng,resolve,casas,variado,sorteia,treino,fam}
}

// ---------- a tela
const GridBrasil=(()=>{
const {plural,salva,terminar,tremer}=Novos.pecas;
const PAL=9;
let M=null;const dados=()=>window.DADOS_NOVOS?.['grid-brasil'];
const motor=()=>M||=MotorGrid(dados(),n=>TIME.porNome.get(n)[4]);
const sinal=i=>clubeComEscudo(i,'').replace(/<span><\/span>/,'');
const nomeDe=i=>i,curtoDe=i=>i.replace('Paulo Henrique ','').replace('Carlos Alberto ','').replace('Fernando Henrique','F. Henrique').replace('Internacional','Interna\u00adcional').replace('Libertadores','Liberta\u00addores').replace('Brasileirão','Brasi\u00adleirão');
const SUB={decada:'jogou no Flu',ano:'jogou nesse ano',titulo:'jogou na conquista',tecnico:'foi técnico dele',companheiro:'no mesmo jogo do Flu',clube:'também jogou lá',posicao:'posição dele',marca:'pelo Flu',origem:'origem'},subDe=i=>i==='Foi e voltou'?'duas passagens ou mais':SUB[M.fam(i)];
// O amarelo é só da linha e da coluna da casa escolhida.
const cab=(i,mira)=>'<strong class="gb-cab gb-crit'+(mira?' gb-mira':'')+'"><span class="gb-simb">'+sinal(i)+'</span><b>'+esc(curtoDe(i))+'</b><small>'+esc(subDe(i))+'</small></strong>';
// A pergunta da casa por extenso.
function frase(a,b){const x=TIME.frase(a),y=TIME.frase(b),t=x+(y.startsWith('jogou ')&&x.startsWith('jogou ')?' e '+y.slice(6):' e '+y);return t[0].toUpperCase()+t.slice(1)}
// O que a base tem sobre ele naquele critério.
const vezes=(n,um,v)=>n+' '+(n===1?um:v);
function prova(id,i){
 const x=M.K[i],t=x.t,p=x.pr?.get(id),f=FLU.f[id],anos=f[3].filter(y=>t==='ano'?y[0]===+i.slice(-4):t==='decada'?Math.floor(y[0]/10)===Math.floor((+i.slice(0,4))/10):true),j=anos.reduce((n,y)=>n+y[1],0),gs=anos.reduce((n,y)=>n+y[2],0);
 if(t==='ano'||t==='decada')return i.replace('Flu de ','')+': '+vezes(j,'jogo','jogos')+(gs?' e '+vezes(gs,'gol','gols'):'');
 if(t==='titulo')return 'Campeão: '+i;
 if(t==='companheiro')return vezes(p[0],'jogo','jogos')+' '+i.replace('Com ','com ')+', o primeiro em '+p[1];
 if(t==='tecnico')return vezes(p[0],'ficha','fichas')+' com '+i+', a primeira em '+p[1];
 if(t==='clube')return i+': '+(byId[id].carreira.filter(r=>clubs[r.c]===i).map(r=>{const fim=r.s&4?'hoje':r.fim;return r.ini===fim?''+r.ini:r.ini+' a '+fim}).join(', ')||'passagem registrada');
 if(t==='posicao')return i;
 if(i.startsWith('Gol '))return vezes(p,'gol','gols')+(i==='Gol em Fla-Flu'?' em Fla-Flu':' contra o '+i.replace('Gol no ',''));
 if(t==='marca')return /gol/i.test(i)?vezes(f[2],'gol','gols')+' pelo Flu':vezes(f[1],'jogo','jogos')+' pelo Flu';
 return i==='Estrangeiro'?'Nasceu fora: '+p:i==='Foi e voltou'?'No Flu em '+periodosNoFlu(id):i
}
// Por que não: a frase cita o lado que passou e o que falhou.
function motivo(id,a,b){const x=M.lado(id,a),y=M.lado(id,b);return !x&&!y?TIME.frase(a,true)+' e '+TIME.frase(b,true):x?(x===1?TIME.frase(a)+', mas ':'')+TIME.frase(b,true):(y===1?TIME.frase(b)+', mas ':'')+TIME.frase(a,true)}
const duvida=(id,a,b)=>[a,b].filter(i=>M.lado(id,i)<0).join(' e ');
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
const ANTIGOS=new Set(['washington','assis','romerito','edinho','gerson','carlosalberto','deley']);
// Confere um nome numa casa. ok: quem serve. livre: aviso que não gasta palpite. nao: o motivo da recusa.
function conferir(i,ps,usados){
 const [a,b]=casa(i),ids=ps.map(p=>p.id),ok=ids.filter(id=>M.estado(id,a,b)===1);
 if(ok.length){const l=ok.filter(id=>!usados.includes(id));return l.length?{ok:l}:{livre:'Esse nome já saiu. Cada jogador vale uma vez.'}}
 const d=ids.find(id=>M.estado(id,a,b)<0);if(d!=null)return {livre:'Não consegui confirmar: a base não tem o dado dele ('+duvida(d,a,b)+'). Nenhum palpite gasto.'};
 const nome=ps[0].keys[0],xara=players.find(p=>p.keys[0]===nome&&!ids.includes(p.id)&&M.estado(p.id,a,b)===1);
 if(xara)return {livre:'Esse '+ps[0].n+' não, mas outro com o mesmo nome serve. Confira a idade na lista. Nenhum palpite gasto.'};
 if(ANTIGOS.has(nome))return {livre:'Se você pensou no '+ps[0].n+' dos anos 70 e 80, ele não está na base. Nenhum palpite gasto.'};
 const m=motivo(ids[0],a,b);return {nao:m[0].toUpperCase()+m.slice(1)+'.'}
}
// Saída possível para as casas que faltaram, sem repetir quem já está na grade.
function exemplo(){const presos=Object.values(s.picks);return M.resolve(g.ls.map((l,i)=>s.picks[i]?[s.picks[i]]:l.filter(id=>!presos.includes(id))))||M.resolve(g.ls)}
// Embaixo da grade, no fim: a prova de cada casa e quem mais servia.
function provas(quem){
 return '<section class="gb-provas"><h2>Casa por casa</h2>'+g.ls.map((l,i)=>{
  const [a,b]=casa(i),{id,classe}=quem[i],outros=l.filter(x=>x!==id),pv=[prova(id,a),prova(id,b)];
  return '<div class="gb-prova '+classe+'"><button data-a="ficha" data-v="'+id+'" aria-label="Ver as passagens de '+esc(byId[id].n)+'">'+foto(id)+'<span><em>'+esc(dica(i))+'</em><b>'+esc(byId[id].n)+'</b></span></button><p>'+pv.map(esc).join('. ')+'. '+link(urlFlu(id),'DataFlu')+'</p><small>'+(outros.length?'Também '+(outros.length===1?'servia':'serviam')+': '+outros.slice(0,4).map(x=>esc(byId[x].n)).join(', ')+(outros.length>4?' e mais '+(outros.length-4):'')+'.':'')+'</small></div>'}).join('')+'</section>'
}
const jogo={id:'grid-brasil',nome:'Grid do Flu',versao:1,unidade:9,classe:'gb',arquivos:['grid-brasil'],chamada:'Dois critérios, um jogador do Flu.',
 regra:'Cada casa cruza a linha com a coluna. <b>Digite um jogador do Flu que cumpra as duas.</b> Nove palpites para nove casas.',
 passos:['Escolha uma casa. A pergunta dela aparece por extenso, em cima.','Digite um jogador do Flu que cumpra a linha e a coluna.','São nove palpites para nove casas, e nome errado gasta um. Cada jogador vale uma vez.'],
 fonte:()=>'<b>Onde a base não sabe, ela não recusa:</b> avisa e não gasta palpite. "Com Fred" quer dizer que os dois estiveram em campo no mesmo jogo do Flu. Jogos e gols são só os do Flu. "Flamengo", "Santos" e os outros clubes valem para quem também jogou lá, em qualquer época. Fontes: DataFlu, RSSSF Brasil, súmulas da CBF e a base histórica.',
 // O desafio fica guardado na partida (s.d), no dia e no treino: uma mudança na base não troca a grade de quem está no meio.
 sortear(n){
  motor();s.d??=M.treino(n);const [l,c]=s.d;return {l,c,ls:M.casas({l,c}).map(([a,b])=>M.lista(a,b))}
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
Novos.juntar([],'<h3>Grid do Flu</h3><p>A grade cruza anos, décadas, títulos, técnicos, companheiros, posições, marcas e outros clubes de quem jogou no Fluminense de '+TIME.ini+' a '+TIME.fim+'. Quando a base não tem o dado, o nome não é recusado e o palpite não é gasto.</p>');
Novos.trocar(0,jogo);
return {jogo,motor,frase,casa,conferir,linhas:()=>linhas}
})();
