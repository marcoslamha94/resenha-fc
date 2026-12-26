// Os sete jogos do Infiltrado (índices 14 a 20): Quantos são?, Agente duplo, Tema secreto, Escalação adulterada, Portaria, Coletiva de imprensa e Modo resenha.
// Sorteios e provas são os dos protótipos, sem mudança: motores-infiltrado.js e infiltrados.js, na pasta zz_claude_novos, só baixam quando um dos sete é aberto.
// Aqui ficam a tela e a partida. Cada tela devolve duas partes: a barra de cima e a cena.
(()=>{
const {calmo,plural,botao,espera,redesenhar,salva,terminar,virar,tremer,anima,cadaUm,arrastavel}=Novos.pecas;
const ARQUIVOS=['infiltrados','motores-infiltrado'];
const NIVEIS='No Normal, o infiltrado tem posição ou época parecida com a dos outros. No Difícil, que fica no treino, ele tem as duas e passou por clube rival, do mesmo estado ou do mesmo país.';
const FONTE='Os temas vêm da lista de Conexões, e as carreiras, da base histórica de 21/12/2026. Se há dúvida sobre um jogador, ele não entra na rodada daquele tema. Asterisco na prova quer dizer que só uma fonte traz a passagem.';
let M=null;
const motor=()=>{M=window.DADOS_NOVOS['motores-infiltrado'];M.preparar(window.DADOS_NOVOS.infiltrados);return M};
const nv=()=>nivel==='dificil'?1:0,P=id=>M.P[id],nome=id=>esc(P(id).n),ficha=id=>M.ficha(P(id)).replace(/nasc\. (\d+)/,(_,a)=>idadeDe(id,a)),fichinha=id=>e(ficha(id));
// Durante a partida: só o rosto, em cor, sempre no mesmo fundo. A camisa e o cenário entregariam o clube. Quem não tem foto em cor fica com a silhueta.
// Estes recortes são quase sem cor.
const PALIDOS=new Set([2545,5821,6061]);
const rosto=id=>P(id)?.ft&&numeroFoto(id,'h')&&!PALIDOS.has(id)?'<i class="retrato tem recorte"><img alt="" decoding="async" draggable="false" src="zz_claude_rostos/'+(typeof ROSTO_NOVO!=='undefined'&&ROSTO_NOVO[id]||id)+'.webp" onerror="semFoto(this)"></i>':'<i class="retrato"></i>';
const aberta=id=>foto(id,'aberta','h'),cara=(id,abre)=>abre?aberta(id):rosto(id);
// Escudo pelo clube certo, nunca por um xará: ou o nome está na lista já conferida, ou vale o código do clube na base.
const escudoDe=n=>window.DADOS_NOVOS.infiltrados.comEscudo.includes(n)?'<span class="so-escudo" role="img" aria-label="'+esc(n)+'">'+clubeComEscudo(n,'')+'</span>':'';
const escudoId=c=>escudoDe(M.clube(c))||(isHB&&clubs['c'+c]?'<span class="so-escudo" role="img" aria-label="'+esc(M.clube(c))+'">'+clubeComEscudo('c'+c,'')+'</span>':'');
// Escalação adulterada: os times das finais, em que o xará não cabe (o Estudiantes é o de La Plata). Os 37 nomes estão conferidos com o país no zz_claude_testar-escudos-fora.cjs.
const escudoFinal=n=>{const h=clubeComEscudo(n,'');return escudoDe(n)||(h.includes('<img')?'<span class="so-escudo" role="img" aria-label="'+esc(n)+'">'+h+'</span>':'')};
const maiuscula=t=>t.charAt(0).toUpperCase()+t.slice(1),e=t=>esc(t);
// No dia, as rodadas são as mesmas para todo mundo. No treino, a semente é sorteada e o motor usa o caminho das rodadas soltas (da quarta em diante).
function rodada(jogo,n,i,usados=[]){const k=mode==='dia'?i:i+3;return M[jogo](n,k,nv(),new Set(usados))||M[jogo](n,k,nv(),new Set())}
function tres(jogo,qual,n){const us=[],r=[];for(let i=0;i<3;i++){const x=rodada(jogo,n,i,us);r.push(x);us.push(...M.usadosDe[qual](x))}return {r}}
// A espera antes da resposta: o jogo não aceita toque, e recarregar no meio volta para antes dela.
let pensando=null;
function suspense(dono,ms,f,foco){pensando=s;dono.f='suspense';redesenhar(foco);espera(()=>{pensando=null;f()},ms)}
const emSuspense=dono=>{if(dono.f==='suspense'&&pensando!==s)dono.f='jogo';return dono.f==='suspense'};
// A prova de cada um: na tela larga ela aparece junto do nome; em qualquer tela, um toque abre a ficha, com a foto e o crédito.
let provas={};
const provar=(id,selo,cor,txt)=>{provas[id]=[selo,cor,txt];return '<small class="prova">'+e(txt)+'</small>'};
function verProva(id){
 const [selo,cor,txt]=provas[id]||['','',''];
 openBox(nome(id),fotoFicha(id,P(id).n,e(maiuscula(ficha(id))),'h')+(selo?'<p><span class="selo-inf '+cor+'">'+selo+'</span></p>':'')+'<p>'+e(txt).replace(/([^.])$/,'$1.')+'</p>'+(txt.includes('*')?'<p>* Passagem com uma fonte só.</p>':'')+(isHB&&byId[id]?'<p><button class="text" onclick="profile('+id+')">Ver a carreira inteira</button></p>':''))
}
const LEGENDA='<p class="legenda">Toque em um jogador para ver a prova.</p>';
const marcasDe=(l,vez)=>'<div class="marcas" role="img" aria-label="Rodada '+(Math.min(vez,2)+1)+' de 3">'+[0,1,2].map(i=>'<i class="'+(l[i]===undefined?i===vez?'agora':'':l[i]?'pego':'errou')+'"></i>').join('')+'</div>';
const abas=(ve,l)=>'<div class="lados" role="group" aria-label="Qual rodada ver">'+[0,1,2].map(i=>botao('verRodada',(i+1)+'ª '+(l[i]?'certa':'errada'),'lado','aria-pressed="'+(ve===i)+'"',i)).join('')+'</div>';
// O que os sete têm em comum.
const jogo=o=>({versao:1,unidade:0,arquivos:ARQUIVOS,niveis:NIVEIS,fonte:FONTE,prova:verProva,quase:()=>false,...o});

// ---------- 14. Quantos são?, regra antiga: um campo só. Serve ao dia em que a regra nova foi instalada, às partidas que ficaram pela metade e aos resultados guardados (ver Novos.antes, no fim deste arquivo).
const VALE=[100,200,300,400],pote=n=>VALE.slice(0,n).reduce((a,b)=>a+b,0);
const quantosAntigo=jogo({id:'quantos-sao',nome:'Quantos são?',
 chamada:'Expulse os infiltrados e pare na hora certa.',
 regra:'Há de 1 a 4 infiltrados, e ninguém diz quantos. Expulsão certa aumenta o pote. Um inocente expulso zera tudo.',
 passos:['O tema está no alto. Toque em quem não se encaixa e mostre o cartão, ou arraste o cartão até ele.','O 1º infiltrado vale 100 pontos, o 2º vale 200, o 3º vale 300 e o 4º vale 400. Um inocente expulso zera o pote.','Você pode guardar o pote quando quiser. Se não sobrou nenhum infiltrado em campo, o pote dobra.'],
 sortear:n=>(motor(),rodada('quantos',n,0)),
 inicio(){Object.assign(s,{f:'jogo',sel:0,ex:[],erro:0,pts:0})},
 tema:()=>M.TEMAS[g.t],
 tela(){
  const t=this.tema(),n=s.ex.length,fim=s.done,ocupado=emSuspense(s),c=escudosDoTema(t);provas={};
  const ordem=fim?[...g.ids].sort((a,b)=>g.x.includes(b)-g.x.includes(a)):g.ids;
  const nove=ordem.map(id=>{
   const inf=g.x.includes(id),fora=s.ex.includes(id);
   if(!fim)return '<button class="suspeito'+(fora?' expulso':'')+(ocupado&&s.sel===id?' julgado':'')+'" data-a="mirar" data-v="'+id+'" '+(fora||ocupado?'disabled':'aria-pressed="'+(s.sel===id)+'"')+'>'+rosto(id)+'<b>'+nome(id)+'</b><small>'+(fora?'Expulso':fichinha(id))+'</small></button>';
   const selo=inf?fora?'Expulso':'Escapou':s.erro===id?'Inocente':'',cor=inf?fora?'certo':'errado':s.erro===id?'errado':'';
   return '<button class="suspeito '+(inf?'era':'')+' '+cor+'" data-a="prova" data-v="'+id+'">'+aberta(id)+'<span><b>'+nome(id)+'</b>'+(selo?'<em class="selo-inf '+cor+'">'+selo+'</em>':'')+provar(id,selo||'É do tema',cor,inf?M.contraprova(t,P(id)):M.prova(t,P(id)))+'</span></button>'
  }).join('');
  const lampadas='<div class="lampadas" role="img" aria-label="'+(n?plural(n,'infiltrado expulso','infiltrados expulsos'):'Ninguém expulso')+'">'+VALE.map((v,i)=>'<i class="'+(i<n?s.erro?'apagou':'acesa':'')+'">'+v+'</i>').join('')+'</div>';
  return ['<div class="tema-inf">'+c+'<b>'+e(t.r)+'</b></div>'+(fim?LEGENDA:lampadas+'<div class="mao-do-juiz"><button class="cartao-na-mao" data-a="expulsar" id="cartao" '+(s.sel&&!ocupado?'':'aria-disabled="true"')+'><i class="cartao-v" aria-hidden="true"></i><span>'+(ocupado?'Conferindo…':s.sel?'Expulsar '+nome(s.sel):'Escolha alguém')+'</span></button>'+botao('guardar',n?'Guardar '+pote(n):'Pote vazio','light','id="guardar" '+(n&&!ocupado?'':'disabled'))+'</div>'),
   '<div class="noite'+(ocupado?' apagada':'')+'"><div class="nove">'+nove+'</div></div>']
 },
 depois(){
  if(s.done)return;const c=$('#cartao');
  if(c&&s.f==='jogo')arrastavel(c,c.querySelector('.cartao-v'),n=>{const x=n.closest('.suspeito');return x&&!x.disabled&&x},x=>{s.sel=+x.dataset.v;this.expulsar()})
 },
 mirar(id){if(s.f!=='jogo'||s.ex.includes(id))return;s.sel=s.sel===id?0:id;salva()},
 expulsar(){
  if(s.f!=='jogo')return;if(!s.sel)return toast('Escolha um jogador antes de mostrar o cartão.');
  const id=s.sel;save();suspense(s,900,()=>{
   s.sel=0;s.f='jogo';
   if(!g.x.includes(id)){s.erro=id;s.pts=0;return terminar(false)}
   s.ex.push(id);s.pts=pote(s.ex.length);if(s.ex.length===4)return this.acabou();
   salva('#guardar');virar($('.lampadas .acesa:nth-child('+s.ex.length+')'));virar($('.suspeito[data-v="'+id+'"]'))
  },'#cartao')
 },
 guardar(){if(s.f==='jogo'&&s.ex.length)this.acabou()},
 acabou(){const todos=g.x.every(x=>s.ex.includes(x));s.pts=pote(s.ex.length)*(todos?2:1);terminar(todos)},
 pontos:()=>s.pts,quase:()=>s.pts>0,letreiro:()=>s.pts?s.pts+' pontos':'Zerou',
 resultado(){
  const f=g.x.filter(x=>!s.ex.includes(x)),havia=(g.x.length===1?'Havia um infiltrado: ':'Eram '+g.x.length+' infiltrados: ')+M.junta(g.x.map(x=>P(x).n))+'.';
  if(s.win)return ['Campo limpo.','Você expulsou '+(g.x.length===1?'o único infiltrado':'os '+g.x.length+' infiltrados')+', e o pote de '+s.pts/2+' dobrou.'];
  if(s.erro)return [s.ex.length?'Pote zerado.':'Cartão errado.',P(s.erro).n+' é inocente. '+havia];
  if(s.desistiu)return ['Você desistiu.',havia];
  return ['Pote guardado.','Você levou '+s.pts+' pontos, mas '+(f.length===1?'um escapou: ':f.length+' escaparam: ')+M.junta(f.map(x=>P(x).n))+'.']
 },
 // Sem números: a quantidade de infiltrados é parte da resposta.
 partilha:()=>s.win?'🟥 Campo limpo, pote dobrado':s.erro?'🟥 Expulsei um inocente':s.pts?'💰 Guardei o pote, mas alguém escapou':'🏳️ Desisti'
});

// ---------- 14. Quantos são?, regra nova: listas até 1.000 pontos. Pedido do Marcos em 23/12/2026, no lugar da versão C ("Entra outro"), que não chegou a valer.
// Cada lista é uma rodada do motor de sempre: nove jogadores, um tema e de um a quatro infiltrados. Infiltrado expulso vale 100, inocente tira 100, e guardar com o campo limpo dá mais 100.
// No dia, vale desta data em diante; no treino, já. Não mude depois de publicar: quem já jogou perderia a partida.
const QUANTOS_NOVO='2026-12-24',META=1000,VALOR=100;
const milhar=n=>n.toLocaleString('pt-BR'),sinal=n=>(n>0?'+':n<0?'−':'')+milhar(Math.abs(n)),nomes=l=>M.junta(l.map(x=>P(x).n));
const escudosDoTema=t=>t.c&&['clube','dois','atual','final','golclube','argclube'].includes(t.k)?t.c.map(escudoId).join(''):t.c&&t.k==='clubex'?escudoId(t.c[0]):paisesDoTema(t).map(p=>'<span class="so-pais" aria-hidden="true">'+comEmblema('pais',p,'')+'</span>').join('')+(t.k==='copa'?'<span class="so-pais" aria-hidden="true">'+comEmblema('liga','copa'+t.y,'')+'</span>':'');
// Tema de país: a bandeira do lugar. O futebol inglês e o escocês são um tema só, com as duas bandeiras.
const paisesDoTema=t=>t.k==='pais'?t.p==='GB'?['gb-eng','gb-sct']:[t.p.toLowerCase()]:t.k==='nac'?[{Argentinos:'ar',Uruguaios:'uy'}[t.r]].filter(Boolean):t.k==='copa'?['br']:[];
let ato=null;   // o que está na tela enquanto o cartão é julgado ou a lista é trocada: nunca é gravado
const emAto=()=>ato&&ato.s===s?ato:(ato=null);
const VER=700,TROCA=2000;
const placarQ=l=>'<div class="placar-q">'+l.map(([a,b,c=''])=>'<span class="'+c+'">'+a+' <b>'+b+'</b></span>').join('')+'</div>';
const suspeito=(id,{fora,inocente,julgado,ocupado,revelado,inf,marcado})=>'<button class="suspeito'+(P(id).n.length>16?' longo':'')+(fora?' expulso':'')+(inocente?' inocente':'')+(julgado?' julgado':'')+(revelado?inf?' foi-inf':' foi-tema':'')+'" data-a="'+(revelado?'segue':'mirar')+'" data-v="'+id+'" '+(!revelado&&(fora||inocente||ocupado)?'disabled':revelado?'':'aria-pressed="'+marcado+'"')+'>'+rosto(id)+'<b>'+nome(id)+'</b><small>'+(inocente?'Inocente':fora?'Expulso':revelado&&inf?'Escapou':fichinha(id))+'</small></button>';
const fichaFim=(id,t,inf,fora,inocente)=>{
 const selo=inf?fora?'Expulso':'Escapou':inocente?'Inocente':'',cor=inf?fora?'certo':'errado':inocente?'errado':'';
 return '<button class="suspeito '+(inf?'era':'')+' '+cor+'" data-a="prova" data-v="'+id+'">'+aberta(id)+'<span><b>'+nome(id)+'</b>'+(selo?'<em class="selo-inf '+cor+'">'+selo+'</em>':'')+provar(id,selo||'É do tema',cor,inf?M.contraprova(t,P(id)):M.prova(t,P(id)))+'</span></button>'
};
const quantos=jogo({id:'quantos-sao',nome:'Quantos são?',versao:3,classe:'qs-c',
 chamada:'Chegue a 1.000 pontos no menor número de listas.',
 regra:'Marque quem não é do tema e expulse todos juntos. Infiltrado vale 100 pontos, inocente tira 100. Guarde quando quiser: entram outra lista e outro tema.',
 passos:['Em cada lista há nove jogadores, um tema e de 1 a 4 infiltrados. Ninguém diz quantos são.','Marque um ou mais que não são do tema e mostre o cartão: saem todos de uma vez. Cada infiltrado vale 100 pontos. Cada inocente tira 100, e o jogo continua.','Guardar soma os pontos da lista ao total e traz outra lista, com outro tema. Se não sobrou nenhum infiltrado, são mais 100 de bônus.','Você vence quando o total chega a 1.000. Quanto menos listas, melhor.'],
 // As listas saem do motor uma a uma, sempre as mesmas para o mesmo número. Tema não se repete na partida, e jogador só volta depois de quatro listas.
 sortear:n=>(motor(),{n,l:[]}),
 lista(k){
  while(g.l.length<=k){
   const i=g.l.length+(mode==='dia'?0:3),temas=new Set(g.l.map(x=>x.t)),us=new Set(g.l.slice(-4).flatMap(x=>x.ids));let r=null;
   for(let v=0;v<12&&!r;v++){const x=M.quantos(g.n,i+v*100,nv(),v<9?us:new Set());if(x&&(!temas.has(x.t)||v>9))r=x}
   g.l.push(r||M.quantos(g.n,i,nv(),new Set()))
  }
  return g.l[k]
 },
 inicio(){Object.assign(s,{sel:[],log:[[]],ver:0})},
 // Uma lista, refeita a partir do registro. Lista fechada é a que já tem outra depois dela.
 conta(k){const {ids,x}=this.lista(k),l=s.log[k],ac=l.filter(i=>x.includes(i)),er=l.filter(i=>!x.includes(i)),foge=x.filter(i=>!l.includes(i)),fim=k<s.log.length-1||!!s.fechou;return {ids,x,l,ac,er,foge,fim,limpo:!foge.length,pt:VALOR*(ac.length-er.length)+(fim&&!foge.length?VALOR:0)}},
 atual(){return s.log.length-1},fechadas(){return s.log.length-(s.fechou?0:1)},
 // O total nunca fica abaixo de zero.
 total(ate=this.fechadas()){let t=0;for(let k=0;k<ate;k++)t=Math.max(0,t+this.conta(k).pt);return t},
 frase(k){const c=this.conta(k);return (k+1)+'ª lista: '+sinal(c.pt)+'. '+(c.limpo?'Campo limpo, com 100 de bônus.':(c.foge.length>1?'Escaparam ':'Escapou ')+nomes(c.foge)+'.')},
 linha(k,c,a){
  if(a?.troca)return this.frase(k);if(!c.l.length)return k?this.frase(k-1):'Quem não é do tema? Marque um ou mais.';
  const u=c.l.slice(-(s.ult||1)),ac=u.filter(i=>c.x.includes(i)),er=u.filter(i=>!c.x.includes(i));
  return (ac.length?nomes(ac)+(ac.length>1?' eram infiltrados. ':' era infiltrado. '):'')+(er.length?nomes(er)+(er.length>1?' são inocentes. ':' é inocente. '):'')+(c.ac.length===4?'Não há mais nenhum: são no máximo quatro.':'Será que tem mais?')
 },
 tela(){
  provas={};const a=emAto();if(s.done)return this.telaFim();
  const troca=!!a?.troca,k=troca?a.k:this.atual(),c=this.conta(k),t=M.TEMAS[this.lista(k).t],ocupado=!!a,total=this.total(),n=s.sel.length,mais=Math.min(c.pt,META-total);
  return ['<div class="mesa-q">'+placarQ([['Lista',k+1],['Nesta lista',sinal(c.pt),c.pt<0?'menos':''],['Total',milhar(total)+' de '+milhar(META),'banco']])+'<div class="meta-q" aria-hidden="true"><i style="transform:scaleX('+total/META+')"></i>'+(!troca&&mais>0?'<i class="falta-guardar" style="left:'+total/META*100+'%;width:'+mais/META*100+'%"></i>':'')+'</div></div><div class="mao-do-juiz">'+
   (troca?botao('segue','Próxima lista','primary segue-q','id="segue"'):'<button class="cartao-na-mao" data-a="expulsar" id="cartao" '+(n&&!ocupado?'':'aria-disabled="true"')+'><i class="cartao-v" aria-hidden="true"></i><span>'+(ocupado?'Conferindo…':n>1?'Expulsar os '+n:n?'Expulsar '+nome(s.sel[0]):'Marque quem sai')+'</span></button>'+botao('guardar',c.pt>0?'Guardar '+milhar(c.pt):c.pt<0?'Trocar e perder '+milhar(-c.pt):'Trocar de lista','light','id="guardar" '+(ocupado?'disabled':'')))+'</div>',
   '<div class="noite'+(a?.julga?' apagada':'')+(troca?' revelada':'')+'">'+this.quadro(t)+'<p class="linha-q" role="status">'+(a?.julga?'&nbsp;':e(this.linha(k,c,a)))+'</p><div class="nove">'+c.ids.map(id=>suspeito(id,{fora:c.ac.includes(id),inocente:c.er.includes(id),julgado:a?.julga?.includes(id),ocupado,revelado:troca,inf:c.foge.includes(id),marcado:s.sel.includes(id)})).join('')+'</div></div>']
 },
 // O tema no alto do campo, como a faixa do estádio: com os escudos ou a bandeira, e a letra do tamanho que couber.
 quadro:t=>'<h2 class="quadro-q'+(t.r.length>44?' comprido':t.r.length>28?' medio':'')+'">'+escudosDoTema(t)+'<b>'+e(t.r)+'</b></h2>',
 verLista(k){s.ver=k;salva()},
 telaFim(){
  const n=s.log.length,k=Math.min(s.ver||0,n-1),c=this.conta(k),t=M.TEMAS[this.lista(k).t],l=[...c.ids].sort((a,b)=>c.x.includes(b)-c.x.includes(a));
  return ['<div class="lados listas-q" role="group" aria-label="Qual lista ver">'+s.log.map((_,j)=>botao('verLista',(j+1)+'ª: '+(this.conta(j).fim?sinal(this.conta(j).pt):'aberta'),'lado','aria-pressed="'+(k===j)+'"',j)).join('')+'</div>'+LEGENDA,'<div class="noite">'+this.quadro(t)+'<div class="nove">'+l.map(id=>fichaFim(id,t,c.x.includes(id),c.ac.includes(id),c.er.includes(id))).join('')+'</div></div>']
 },
 resultado(){
  const n=this.fechadas(),l=Array.from({length:n},(_,k)=>this.conta(k)),q=f=>l.reduce((a,c)=>a+c[f].length,0);
  const conta=plural(q('ac'),'infiltrado expulso','infiltrados expulsos')+', '+plural(q('er'),'inocente','inocentes')+' e '+plural(q('foge'),'que escapou','que escaparam')+'.';
  return s.win?['Mil pontos em '+plural(n,'lista','listas')+'.',conta]:['Você parou em '+milhar(this.total())+'.',n?plural(n,'lista jogada','listas jogadas')+': '+conta:'Nenhuma lista guardada.']
 },
 partilha(){return Array.from({length:this.fechadas()},(_,k)=>{const c=this.conta(k);return c.limpo&&!c.er.length?'🟩':c.pt>0?'🟨':'🟥'}).join('')},
 teclado:'No teclado: setas para andar, Enter para marcar, C para o cartão e G para guardar.',
 depois(){
  const aba=$('.listas-q [aria-pressed="true"]');if(aba){const f=aba.parentElement;f.scrollLeft=aba.offsetLeft-f.offsetLeft-(f.clientWidth-aba.offsetWidth)/2}
  if(s.done)return;
  const c=$('#cartao');
  if(c&&!emAto())arrastavel(c,c.querySelector('.cartao-v'),n=>{const x=n.closest('.suspeito');return x&&!x.disabled&&x.dataset.a==='mirar'&&x},x=>{const v=+x.dataset.v;if(!s.sel.includes(v))s.sel.push(v);this.expulsar()})
 },
 mirar(id){if(emAto()||s.log.at(-1).includes(id))return;s.sel=s.sel.includes(id)?s.sel.filter(x=>x!==id):[...s.sel,id];salva()},
 // O cartão é gravado antes de a resposta aparecer: recarregar nunca desfaz uma expulsão.
 expulsar(){
  if(emAto())return;if(!s.sel.length)return toast('Marque pelo menos um jogador antes de mostrar o cartão.');
  const v=s.sel,k=this.atual();s.sel=[];ato={s,julga:v,k};redesenhar('#cartao');s.log[k].push(...v);s.ult=v.length;save();
  espera(()=>{ato=null;redesenhar('#guardar');const x=this.lista(k).x;v.forEach(id=>(x.includes(id)?virar:tremer)($('.suspeito[data-v="'+id+'"]')))},VER)
 },
 guardar(){
  if(emAto())return;const k=this.atual();s.sel=[];s.log.push([]);
  if(this.total(k+1)>=META){s.log.pop();s.fechou=1;s.ver=0;return terminar(true)}
  save();ato={s,troca:1,k};redesenhar('#segue');virar($('.placar-q .banco'));espera(()=>this.segue(),this.conta(k).limpo?TROCA*.7:TROCA,true)
 },
 segue(){if(!emAto()?.troca)return;ato=null;redesenhar('.suspeito');cadaUm('.nove .suspeito',(b,i)=>virar(b,i*18))},
 larga(){if(!s.done&&s.log&&!emAto())redesenhar()},
 tecla(ev){
  const q=ev.key.toLowerCase();if(emAto())return;
  if(q==='c')return this.expulsar();if(q==='g')return this.guardar();
  if(!q.startsWith('arrow'))return;ev.preventDefault();
  const l=[...app.querySelectorAll('.nove .suspeito:enabled')],a=document.activeElement?.closest?.('.suspeito');if(!l.length)return;if(!a)return l[0].focus();
  const c=b=>{const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},[x,y]=c(a),[dx,dy]={arrowright:[1,0],arrowleft:[-1,0],arrowdown:[0,1],arrowup:[0,-1]}[q];
  l.map(b=>{const [u,v]=c(b),f=(u-x)*dx+(v-y)*dy,d=Math.abs((u-x)*dy)+Math.abs((v-y)*dx);return [f,f+d*2.5,b]}).filter(z=>z[0]>8).sort((a,b)=>a[1]-b[1])[0]?.[2].focus()
 },
 // Quem venceu é medido em listas; quem parou, nos pontos que tinha.
 pontos(){return s.win?this.fechadas():this.total()},medida:st=>st.win?st.points===1?' lista':' listas':' pontos',
 quase(){return this.total()>=META/2},letreiro(){return s.win?plural(this.fechadas(),'lista','listas'):milhar(this.total())}
});

// ---------- 15. Agente duplo: o vestiário dividido em dois
const LUGARES='abdx',VAGAS={a:3,b:3,d:1,x:1};
const POSICAO={gol:'goleiro',lat:'lateral',zag:'zagueiro',mei:'meio',ata:'atacante'};
const PARTE={'nos ':'','no ':'','na ':''};
const agente=jogo({id:'agente-duplo',nome:'Agente duplo',unidade:200,
 chamada:'Um é dos dois lados. Outro, de nenhum.',
 regra:'Três são só de um lado, três só do outro, um é dos dois e um não é de nenhum. Ponha cada um no seu lugar.',
 passos:['Arraste cada jogador até o lugar dele no vestiário. Também dá para tocar nele e depois no lugar.','O agente duplo fica no meio: ele é dos dois lados. O infiltrado vai para a saída: não é de nenhum.','Você tem duas conferências. Se errar a primeira, quem está no lugar certo fica verde e preso, e você arruma os outros. Acertar tudo de primeira vale 200 pontos; de segunda, 120.'],
 sortear:n=>(motor(),rodada('agente',n,0)),
 inicio(){Object.assign(s,{f:'jogo',sel:0,z:{},t:0,ant:0,pts:0})},
 A:()=>M.TEMAS[g.a],B:()=>M.TEMAS[g.b],
 certa:id=>g.so[0].includes(id)?'a':g.so[1].includes(id)?'b':id===g.d?'d':'x',
 curto:t=>t.k==='copa'?'Copa de '+t.y:t.k==='pais'?maiuscula(M.PAIS[t.p].replace(/^(nos|no|na) /,'').replace(' ou na ',' ou ')):M.clube(t.c[0]),
 acertos(){return g.ids.filter(id=>s.z[id]===this.certa(id)).length},
 // Quem a primeira conferência confirmou. Fica verde e não sai mais do lugar.
 preso:id=>!!s.viu?.includes(id),
 provaDe(id){
  const a=this.A(),b=this.B(),p=P(id),z=this.certa(id),onde=t=>t.k==='pais'?M.PAIS[t.p]:M.em(t.c[0]),so=t=>t.k==='copa'?'Não foi à de '+t.y:'Nunca jogou '+onde(t);
  if(z==='a')return M.prova(a,p)+'. '+so(b);if(z==='b')return M.prova(b,p)+'. '+so(a);
  if(z==='d')return a.k==='copa'?'Foi às duas: '+a.y+' e '+b.y:M.prova(a,p)+' e '+M.prova(b,p);
  return a.k==='copa'?'Não foi em '+a.y+' nem em '+b.y+(p.cp?'. Foi à Copa de '+M.junta(p.cp):''):'Nunca jogou '+onde(a)+' nem '+onde(b)+'. Passou por '+M.junta(M.maiores(p,c=>a.k==='clube'?M.uf(c)==='BR':M.uf(c)!=='BR',3).map(c=>M.noClube(p,c,false)))
 },
 tela(){
  const fim=s.done,ocupado=emSuspense(s),livre=g.ids.filter(id=>!s.z[id]),a=this.A(),b=this.B();provas={};
  const peca=id=>{
   if(!fim&&this.preso(id))return '<button class="peca preso'+(/\S{10}/.test(P(id).n)?' largo':'')+'" data-a="certinho" data-v="'+id+'" aria-label="'+nome(id)+', no lugar certo"'+(ocupado?' disabled':'')+'>'+rosto(id)+'<span><b>'+nome(id)+'</b><small>No lugar certo</small></span></button>';
   if(!fim)return '<button class="peca'+(/\S{10}/.test(P(id).n)?' largo':'')+'" data-a="pegar" data-v="'+id+'" '+(ocupado?'disabled':'aria-pressed="'+(s.sel===id)+'"')+'>'+rosto(id)+'<span><b>'+nome(id)+'</b><small>'+(P(id).p?POSICAO[P(id).p]+', ':'')+idadeDe(id,P(id).a)+'</small></span></button>';
   const certo=s.z[id]===this.certa(id);return '<button class="peca '+(certo?'certo':'errado')+'" data-a="prova" data-v="'+id+'">'+aberta(id)+'<span><b>'+nome(id)+'</b>'+provar(id,certo?'No lugar certo':s.z[id]?'Você pôs em outro lugar':'Ficou no banco',certo?'certo':'errado',this.provaDe(id))+'</span></button>'
  };
  const lugar=(z,tit,sub)=>{
   const l=g.ids.filter(id=>(fim?this.certa(id):s.z[id])===z),v=VAGAS[z]-l.length;
   return '<section class="armario arm-'+z+'" data-z="'+z+'"><header>'+tit+'<small>'+sub+'</small></header><div class="ganchos">'+l.map(peca).join('')+(fim?'':Array.from({length:v},()=>'<button class="gancho" data-a="por" data-v="'+LUGARES.indexOf(z)+'" '+(ocupado?'disabled':'')+' aria-label="Pôr aqui: '+{a:'só '+e(this.curto(a)),b:'só '+e(this.curto(b)),d:'dos dois',x:'de nenhum'}[z]+'"></button>').join(''))+'</div></section>'
  };
  const cab=t=>(t.c?escudoId(t.c[0]):'')+'<b>'+e(this.curto(t))+'</b>';
  const fala=ocupado?'Fazendo a chamada…':s.sel?'Onde entra '+nome(s.sel)+'?':livre.length?s.t?this.conta()+' Arrume os outros e confira de novo.':'Arraste cada um para o seu lugar':s.t?this.conta()+' Troque os outros.':'Todos no lugar. Quer conferir?';
  return [fim?LEGENDA:'<p class="fala" role="status">'+fala+'</p>'+botao('conferir',livre.length?'Faltam '+livre.length:s.t?'Última conferência':'Conferir','primary','id="conferir" '+(livre.length||ocupado?'disabled':''))+'<div class="erros"><span class="placa" id="gasto">'+s.t+'</span> de 2 conferências</div>',
   '<div class="vestiario'+(ocupado?' apagado':'')+(s.sel&&!fim?' escolhendo':'')+(fim?' aberto':'')+'">'+(fim?'':'<div class="banco-inf" data-z="banco">'+livre.map(peca).join('')+'</div>')+lugar('a',cab(a),'só daqui')+'<div class="meio">'+lugar('d','<b>Os dois</b>','agente duplo')+lugar('x','<b>Saída</b>','de nenhum')+'</div>'+lugar('b',cab(b),'só daqui')+'</div>']
 },
 conta:()=>s.ant?s.ant+' de 8 '+(s.ant===1?'estava certo':'estavam certos')+(s.viu?', em verde.':'.'):'Ninguém estava no lugar certo.',
 certinho(){toast('Este já está no lugar certo.')},
 depois(){
  if(s.done||s.f!=='jogo')return;
  cadaUm('.peca:not(.preso)',b=>arrastavel(b,b,n=>{const p=n.closest('.peca');if(p===b)return null;return p&&s.z[+p.dataset.v]?p:n.closest('.armario,.banco-inf')},c=>c.matches('.peca')?this.troca(+b.dataset.v,+c.dataset.v):c.dataset.z==='banco'?this.tira(+b.dataset.v):this.poe(c.dataset.z,+b.dataset.v)))
 },
 pegar(id){
  if(s.f!=='jogo')return;
  if(this.preso(id))return this.certinho();
  if(s.sel&&s.sel!==id&&s.z[id])return this.troca(s.sel,id);
  if(s.sel===id&&s.z[id])return this.tira(id);
  s.sel=s.sel===id?0:id;salva()
 },
 troca(a,b){if(this.preso(a)||this.preso(b)){redesenhar();return this.certinho()}const za=s.z[a],zb=s.z[b];s.z[a]=zb;if(za)s.z[b]=za;else delete s.z[b];s.sel=0;salva('[data-v="'+a+'"]')},
 tira(id){if(this.preso(id))return;delete s.z[id];s.sel=0;salva('[data-v="'+id+'"]')},
 por(i){if(!s.sel)return toast('Toque primeiro em um jogador.');this.poe(LUGARES[i],s.sel)},
 poe(z,id){
  if(s.f!=='jogo'||this.preso(id))return;const l=g.ids.filter(x=>s.z[x]===z&&x!==id);
  if(l.length>=VAGAS[z]){if(VAGAS[z]===1)return this.troca(id,l[0]);redesenhar();return toast('Não cabe mais ninguém aí. Solte em cima de quem você quer trocar.')}
  s.z[id]=z;s.sel=0;salva('[data-v="'+id+'"]')
 },
 conferir(){
  if(s.f!=='jogo'||g.ids.some(id=>!s.z[id]))return;s.sel=0;save();
  suspense(s,1000,()=>{
   const n=this.acertos();s.f='jogo';s.t++;s.ant=n;
   if(n===8||s.t>=2){s.pts=n===8?s.t===1?200:120:n*10;return terminar(n===8)}
   s.viu=g.ids.filter(id=>s.z[id]===this.certa(id));
   salva('#conferir');tremer($('.vestiario'))
  })
 },
 pontos:()=>s.pts,quase(){return this.acertos()>=6},letreiro(){return s.win?'De '+(s.t===1?'primeira':'segunda'):this.acertos()+' de 8'},
 resultado(){const quem='Agente duplo: '+P(g.d).n+'. Infiltrado: '+P(g.x).n+'.';return s.win?[s.t===1?'De primeira!':'Vestiário em ordem.',quem+' '+s.pts+' pontos.']:[s.desistiu?'Você desistiu.':this.acertos()+' de 8 no lugar.',quem]},
 partilha(){return s.win?'🕵️ Vestiário em ordem de '+(s.t===1?'primeira':'segunda'):'🕵️ '+this.acertos()+' de 8 no lugar'}
});

// ---------- 16. Tema secreto: o mural da investigação
const PTS={achar:100,dica:30,tema:50};
const tema=jogo({id:'tema-secreto',nome:'Tema secreto',unidade:450,
 chamada:'Cinco têm algo em comum. O mural não diz o quê.',
 regra:'Cinco destes jogadores têm algo em comum, e o mural não diz o quê. Ache o único que sobra. São três rodadas.',
 passos:['Toque em quem não combina com os outros e confirme em Acusar. Só vale uma acusação por rodada.','Acertou? São 100 pontos. Escolha qual era o tema entre quatro opções e ganhe mais 50.','A dica do tema custa 30 pontos.'],
 sortear:n=>(motor(),tres('temaSecreto','tema',n)),
 inicio(){Object.assign(s,{r:0,rs:[0,1,2].map(()=>({f:'jogo',sel:0,dica:0,pts:0}))})},
 // Rodada na tela: a que está valendo ou, no fim, a que a pessoa escolheu ver.
 vez(){return s.done?s.ve??0:s.r},certos:()=>s.rs.map(x=>x.f==='fim'?!!x.ok:undefined),
 tela(){
  const i=this.vez(),q=g.r[i],x=s.rs[i],t=M.TEMAS[q.t],ocupado=emSuspense(x),abriu=x.f==='fim'||s.done;provas={};
  const fotos=q.ids.map((id,n)=>{
   const inf=id===q.x,mostra=abriu||x.f==='tema';
   return '<button class="polaroide p'+n+(mostra&&inf?' culpado':'')+(ocupado&&x.sel===id?' julgado':'')+'" data-a="'+(abriu?'prova':'marcar')+'" data-v="'+id+'" '+(ocupado||x.f==='tema'?'disabled':abriu?'':'aria-pressed="'+(x.sel===id)+'"')+'><i class="alfinete"></i>'+cara(id,abriu)+'<b>'+nome(id)+'</b>'+(abriu?provar(id,inf?'Infiltrado':'É do tema',inf?'errado':'certo',inf?M.contraprova(t,P(id)):M.prova(t,P(id))):'<small>'+fichinha(id)+'</small>')+
    (mostra&&inf?'<em class="carimbo-inf">Infiltrado</em>':abriu&&x.ac===id?'<em class="carimbo-inf inocente">Inocente</em>':'')+'</button>'}).join('');
  const papel='<div class="papel-do-caso"><span>O que liga os cinco?</span>'+(abriu?'<b class="com-marca">'+escudosDoTema(t)+e(t.r)+'</b>':x.dica?'<b class="dica-inf">'+e(q.dica)+'</b>':'<b class="tarja" role="img" aria-label="Tema escondido"><i></i><i></i><i></i></b>')+'</div>';
  const tiras=x.f==='tema'?'<div class="tiras"><h3>Achou! E qual era o tema?</h3>'+q.op.map(o=>botao('palpite',escudosDoTema(M.TEMAS[o])+e(M.TEMAS[o].r),'tira','',o)).join('')+'</div>':abriu&&x.pal!==undefined?'<div class="tiras vistas">'+q.op.map(o=>'<span class="tira '+(o===q.t?'certa':o===x.pal?'errada':'')+'">'+e(M.TEMAS[o].r)+'</span>').join('')+'</div>':'';
  const barra=s.done?abas(i,this.certos()):marcasDe(this.certos(),s.r)+(x.f==='fim'?'<p class="veredito">'+this.frase(i)+'</p>'+botao('proxima',s.r<2?'Próxima rodada':'Ver o resultado','primary','id="proxima"'):x.f==='tema'?'<p class="fala">Mais 50 pontos se acertar o tema</p>':
   '<p class="fala" role="status">'+(ocupado?'Conferindo as provas…':x.sel?'Acusar '+nome(x.sel)+'?':'Quem não combina?')+'</p>'+botao('acusar','Acusar','primary','id="acusar" '+(x.sel&&!ocupado?'':'disabled'))+botao('dica',x.dica?'Dica usada':'Dica do tema (−30)','text',x.dica||ocupado?'disabled':''));
  return [barra,'<div class="mural'+(ocupado?' apagado':'')+(abriu?' resolvido':'')+'">'+papel+'<div class="fotos-do-caso">'+fotos+'</div>'+tiras+'<svg class="barbante" aria-hidden="true"></svg></div>']
 },
 frase(i){const x=s.rs[i],q=g.r[i];return x.ok?x.pal===q.t?'<b>Caso encerrado.</b> '+x.pts+' pontos.':'<b>Achou o infiltrado.</b> Mas o tema era outro. '+x.pts+' pontos.':'<b>'+(x.ac?'Acusou o errado.':'Ficou em aberto.')+'</b> O infiltrado era '+nome(q.x)+'.'},
 depois(){if(this.vez()!==undefined&&(s.done||s.rs[s.r].f==='fim'))requestAnimationFrame(()=>this.barbante())},
 larga(){if(s.done||s.rs[s.r].f==='fim')this.barbante()},
 marcar(id){const x=s.rs[s.r];if(x.f!=='jogo')return;x.sel=x.sel===id?0:id;salva()},
 dica(){const x=s.rs[s.r];if(x.f!=='jogo'||x.dica)return;x.dica=1;salva('#acusar');virar($('.papel-do-caso b'))},
 acusar(){
  const x=s.rs[s.r],q=g.r[s.r];if(x.f!=='jogo'||!x.sel)return;save();
  suspense(x,1000,()=>{
   x.ac=x.sel;x.ok=x.ac===q.x;
   if(x.ok){x.f='tema';x.pts=PTS.achar-(x.dica?PTS.dica:0);salva('.tira')}else{x.f='fim';salva('#proxima')}
   const c=$('.carimbo-inf');if(c)anima(c,[{transform:'translate(-50%,-50%) rotate(-14deg) scale(1.9)',opacity:0},{transform:'translate(-50%,-50%) rotate(-14deg) scale(1)',opacity:1}],200,{easing:'ease-in'})
  })
 },
 palpite(t){const x=s.rs[s.r],q=g.r[s.r];if(x.f!=='tema')return;x.pal=t;x.f='fim';if(t===q.t)x.pts+=PTS.tema;salva('#proxima')},
 proxima(){if(s.rs[s.r].f!=='fim')return;if(s.r===2)return terminar(s.rs.every(x=>x.ok));s.r++;salva('.polaroide')},
 verRodada(i){s.ve=i;redesenhar('[data-a="verRodada"][data-v="'+i+'"]')},
 // Um barbante sai de cada um dos cinco e chega no papel do tema. O do infiltrado fica solto.
 barbante(){
  const c=$('.mural'),v=$('.barbante');if(!c||!v)return;const r=c.getBoundingClientRect(),X=x=>x-r.left,Y=y=>y-r.top,q=el=>el.getBoundingClientRect(),x=g.r[this.vez()].x;
  v.setAttribute('viewBox','0 0 '+c.clientWidth+' '+c.clientHeight);
  const f=q($('.papel-do-caso')),fim=[X(f.left+f.width/2),Y(f.bottom)-5],cards=[...app.querySelectorAll('.polaroide')],emDuas=q(cards[5]).top>q(cards[0]).bottom-20,vao=emDuas?[0,1].map(i=>(X(q(cards[i]).right)+X(q(cards[i+1]).left))/2):[];
  const cheio=[0,0],fios=[],pinos=[];
  g.r[this.vez()].ids.forEach((id,i)=>{
   if(id===x)return;const a=q(cards[i].querySelector('.alfinete')),p=[X(a.left+a.width/2),Y(a.top+a.height/2)];pinos.push(p);
   if(!emDuas||i<3)return fios.push([p,fim]);
   const k=i===3?0:i===5?1:cheio[0]<=cheio[1]?0:1,x0=vao[k]+(cheio[k]++?4:0)-2;fios.push([p,[x0,p[1]-3],[x0,Y(q(cards[0]).top)-3],fim])
  });
  const d=l=>'M'+l.map(p=>p.map(n=>n.toFixed(1))).join('L');
  v.innerHTML=fios.map((l,i)=>'<path class="fio" pathLength="1" style="animation-delay:'+(i*.09).toFixed(2)+'s" d="'+d(l)+'"/>').join('')+[...pinos,fim].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="6"/>').join('');
  const ch=key+this.vez();if(v.parentElement.dataset.feito||this.feito===ch||calmo())v.classList.add('parado');this.feito=ch
 },
 pontos:()=>s.rs.reduce((t,x)=>t+x.pts,0),quase:()=>s.rs.filter(x=>x.ok).length===2,letreiro:()=>s.rs.filter(x=>x.ok).length+' de 3',
 resultado(){const n=s.rs.filter(x=>x.ok).length,t=s.rs.filter((x,i)=>x.pal===g.r[i].t).length;return [['Hoje não deu.','Um caso resolvido.','Dois casos resolvidos.','Três casos encerrados.'][n],n?this.pontos()+' pontos de 450. '+(t?'Você descobriu '+plural(t,'tema','temas')+'.':'Nenhum tema descoberto.'):'Veja no mural quem era cada infiltrado.']},
 partilha(){return '🔎 '+s.rs.map((x,i)=>x.ok?x.pal===g.r[i].t?'🟩':'🟨':'🟥').join('')+'\n'+this.pontos()+' pontos de 450'}
});

// ---------- 17. Escalação adulterada: a página de jornal com erro
const FAIXA={gol:0,lat:1,zag:1,mei:2,ata:3};
const partidaDe=()=>window.DADOS_NOVOS.infiltrados.partidas[g.m];
const adulterada=jogo({id:'escalacao-adulterada',nome:'Escalação adulterada',
 chamada:'O jornal errou o time. Ache os intrusos.',
 regra:()=>nv()?'O jornal trocou de 1 a 3 titulares por gente do mesmo elenco. Ache os intrusos.':'O jornal trocou '+(g.tr.length===1?'um titular':g.tr.length+' titulares')+' por gente do mesmo elenco. Ache '+(g.tr.length===1?'o intruso.':'os intrusos.'),
 passos:['Toque nos nomes que não começaram aquele jogo e mande corrigir. No Normal, o jornal diz quantos são. No Difícil, não.','Cada intruso achado vale 50 pontos. Cada titular riscado por engano tira 25.','Para cada intruso achado, diga quem era o titular de verdade e ganhe mais 25.'],
 fonte:'As escalações são as mesmas do jogo Escalação, e cada uma leva à página de onde saiu. O intruso é sempre do elenco daquele ano, segundo a base histórica de 21/12/2026, e não começou aquela partida.',
 sortear(n){
  motor();const B=window.DADOS_NOVOS.infiltrados;let x=rodada('escalacao',n,0);
  // No mesmo dia, nunca a mesma partida do jogo Escalação: ele mostraria a resposta.
  if(mode==='dia'){const d=diaFixo(key.slice(0,10))?.[1],[,data,,time]=d?d.split('|'):(l=>[,l.d,,l.t])(puzzle(1,n));for(let i=1;i<9;i++){const m=B.partidas[x.m];if(m.d!==data||m.m!==time&&m.v!==time)break;x=rodada('escalacao',n,i)}}
  return x
 },
 inicio(){Object.assign(s,{f:'jogo',sel:[],bon:{},pts:0})},
 titular:v=>{const x=partidaDe().x[v];return x[2]>0&&P(x[2])?P(x[2]).n:x[1]},naPagina:v=>g.ids[v]>0&&P(g.ids[v])?P(g.ids[v]).n:partidaDe().x[v][1],
 achados:()=>g.tr.filter(t=>s.sel.includes(t.v)),pendente(){return this.achados().find(t=>s.bon[t.v]===undefined)},
 // As linhas do time, na ordem da ficha. Meio-campo com mais de quatro vira duas.
 linhas(){
  const l=[[],[],[],[]],X=partidaDe().x;X.forEach((x,v)=>l[FAIXA[M.LINHA[x[0]]]].push(v));
  const ord={LD:0,LAT:1,ZAG:2,DEF:2,LE:9};l[1].sort((a,b)=>(ord[X[a][0]]??5)-(ord[X[b][0]]??5));
  const corta=a=>a.length>4?[a.slice(0,Math.ceil(a.length/2)),a.slice(Math.ceil(a.length/2))]:[a];
  return [...corta(l[3]).reverse(),...corta(l[2]).reverse(),...corta(l[1]).reverse(),l[0]].filter(a=>a.length)
 },
 tela(){
  const m=partidaDe(),fim=s.done,ocupado=emSuspense(s),rev=fim||s.f==='bonus',pend=rev&&!fim?this.pendente():null,q=g.tr.length,n=s.sel.length;provas={};
  const clubeId=Object.keys(window.DADOS_NOVOS.infiltrados.clubes).find(c=>M.clube(c)===m.t&&M.uf(c)==='BR'),jogo=m.m+' '+m.p[0]+'×'+m.p[1]+' '+m.v+', '+M.dataBR(m.d);
  const homem=v=>{
   const t=g.tr.find(t=>t.v===v),sel=s.sel.includes(v),id=g.ids[v];
   const cl=!rev?'':t?sel?' intruso':fim?' intruso escapou':'':sel?' engano':'';
   if(fim&&id>0&&P(id))provar(id,t?'Intruso':sel?'Riscado por engano':'Titular',t?'errado':'certo',t?'Era do elenco, '+M.noClube(P(id),+clubeId)+', mas não começou este jogo':'Titular em '+jogo);
   if(fim&&t)provar(t.de,'O titular','certo','Titular em '+jogo);
   return '<button class="homem'+cl+(pend?.v===v?' agora':'')+'" data-a="'+(fim?'provaDe':'riscar')+'" data-v="'+v+'" '+(!fim&&(rev||ocupado)?'disabled':fim?'':'aria-pressed="'+sel+'"')+'><span'+(id>0&&P(id)?' data-j="'+id+'"':'')+'>'+e(this.naPagina(v))+'</span>'+(!rev&&sel?'<svg class="volta" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M56 4C22 2 3 12 4 26c1 15 26 21 50 20 28-1 43-11 42-23C95 10 74 3 40 6"/></svg>':'')+(t&&(fim||s.bon[v]!==undefined)?'<em'+(m.x[v][2]>0&&P(m.x[v][2])?' data-j="'+m.x[v][2]+'"':'')+'>'+e(this.titular(v))+'</em>':'')+'</button>'
  };
  const data=new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}).format(new Date(m.d+'T12:00:00Z'));
  const folha='<div class="folha"><div class="cabeco"><strong>Diário da Resenha</strong><span>'+(fim?'Edição corrigida':'Edição com erro')+'</span></div><h2 class="manchete"><span>'+escudoFinal(m.m)+e(m.m)+'</span><b>'+m.p[0]+' x '+m.p[1]+'</b><span>'+escudoFinal(m.v)+e(m.v)+'</span></h2><p class="linha-fina">'+e(M.COMP[m.c]+', '+m.f.charAt(0).toLowerCase()+m.f.slice(1))+', '+data+(m.pen?'. Nos pênaltis: '+m.pen.join(' × '):'')+'<span class="longe">'+(m.e?'. '+e(m.e):'')+'</span></p><h3>O time d'+artigo(m.t)+' '+e(m.t)+'</h3>'+
   (fim?'<div class="errata-final">'+g.tr.map(t=>'<p><b>'+nome(t.para)+'</b> entrou no lugar de <b>'+nome(t.de)+'</b>.</p>').join('')+'<p class="fonte-inf">Escalação: '+link(m.s[1],m.s[0])+'.</p></div>':'')+'</div>';
  const barra=fim?LEGENDA:pend?'<div class="errata"><h3>'+nome(pend.para)+' é intruso. Quem era o titular?</h3><div>'+pend.op.map(id=>botao('dizer',rosto(id)+'<span>'+nome(id)+'</span>','quem-era','',id)).join('')+'</div></div>':
   '<p class="fala" role="status">'+(ocupado?'Conferindo a súmula…':nv()?n?plural(n,'nome riscado','nomes riscados'):'Risque quem não começou o jogo':n===q?'É isso? Mande corrigir':'Risque '+plural(q,'nome','nomes')+(n?'. Falta '+(q-n):''))+'</p>'+botao('corrigir','Corrigir a edição','primary','id="corrigir" '+(!n||ocupado||!nv()&&n!==q?'disabled':''));
  return [barra,'<div class="jornal'+(ocupado?' apagado':'')+'">'+folha+'<div class="campinho">'+this.linhas().map(l=>'<div class="fila">'+l.map(homem).join('')+'</div>').join('')+'</div></div>']
 },
 // No fim, o toque no intruso mostra os dois: quem o jornal pôs e quem jogou.
 provaDe(v){const id=g.ids[v];if(id>0&&P(id))verProva(id);else toast(this.naPagina(v)+' começou o jogo, mas não tem ficha na base.')},
 riscar(v){
  if(s.f!=='jogo')return;const i=s.sel.indexOf(v),max=nv()?3:g.tr.length;
  if(i>=0)s.sel.splice(i,1);else if(s.sel.length<max)s.sel.push(v);else if(max===1)s.sel=[v];else return toast('No máximo '+max+' nomes. Toque em um riscado para soltar.');salva()
 },
 corrigir(){
  if(s.f!=='jogo'||!s.sel.length||!nv()&&s.sel.length!==g.tr.length)return;save();
  suspense(s,1000,()=>{if(this.achados().length){s.f='bonus';salva('.quem-era')}else this.fechar()})
 },
 dizer(id){const t=this.pendente();if(s.f!=='bonus'||!t)return;s.bon[t.v]=id;toast(id===t.de?'Isso! '+P(t.de).n+' era o titular.':'Era '+P(t.de).n+'.',id===t.de?'ok':'erro');if(this.pendente())salva('.quem-era');else this.fechar()},
 fechar(){const a=this.achados().length,er=s.sel.length-a,b=g.tr.filter(t=>s.bon[t.v]===t.de).length;s.f='jogo';s.pts=Math.max(0,a*50-er*25)+b*25;terminar(a===g.tr.length&&!er)},
 pontos:()=>s.pts,quase(){return this.achados().length>0},letreiro(){return this.achados().length+' de '+g.tr.length},
 resultado(){
  const a=this.achados().length,q=g.tr.length,er=s.sel.length-a,b=g.tr.filter(t=>s.bon[t.v]===t.de).length;
  return [s.desistiu?'Você desistiu.':s.win?b===a?'Errata perfeita.':q>1?'Achou todos.':'Achou o intruso.':a?'Achou '+a+' de '+q+'.':'O erro continua lá.',(s.win||a?s.pts+' pontos. ':'')+(er?plural(er,'titular riscado','titulares riscados')+' por engano. ':'')+'Intruso'+(q>1?'s':'')+': '+M.junta(g.tr.map(t=>P(t.para).n))+'.']
 },
 // No Difícil, o número de intrusos é parte da resposta: não vai no texto copiado.
 partilha(){const a=this.achados().length;return '📰 '+(s.win?'Errata publicada':a?nv()?'Achei parte dos intrusos':'Achei '+a+' de '+g.tr.length+' intrusos':'O erro foi para a banca')+(nv()?'':'\n'+s.pts+' pontos')}
});

// ---------- 18. Portaria: 60 segundos na catraca
const TOTAL=60,POR=5,ERROS=3;
const portaria=jogo({id:'portaria',nome:'Portaria',
 chamada:'Quem é do tema entra. Quem não é fica fora.',
 regra:'Você tem 60 segundos. Quem é do tema entra, quem não é fica fora. O tema muda a cada 5 jogadores, e 3 erros fecham o portão.',
 passos:['Deslize a foto para a direita para deixar entrar e para a esquerda para barrar. Também valem os botões e as setas do teclado.','Cada acerto vale 10 pontos. A cada 3 acertos seguidos, o multiplicador sobe, até 5 vezes.','O relógio para enquanto o tema muda. Recarregar a página não devolve tempo.'],
 sortear:n=>(motor(),rodada('portaria',n,0)),
 inicio(){Object.assign(s,{f:'pronto',n:0,ms:TOTAL*1000,pts:0,seq:0,max:0,er:0,l:[]})},
 bloco:()=>g.blocos[Math.min(g.blocos.length-1,Math.floor(s.n/POR))],
 atual(){const b=this.bloco(),id=b.ids[s.n%POR];return {id,inf:b.x.includes(id),t:M.TEMAS[b.t]}},
 mult:()=>Math.min(5,1+Math.floor(s.seq/3)),
 quem:t=>({copa:'foi à Copa de '+t.y+' pelo Brasil',atual:'está '+(t.c?M.em(t.c[0]):'')+' em 2026',artilheiro:'foi artilheiro do Brasileirão, de 1990 em diante',venda:'foi vendido ao exterior por € 20 milhões ou mais',premio:t.r.startsWith('Bola')?'ganhou a Bola de Ouro da Placar, de 1990 em diante':'ganhou o prêmio de craque do Brasileirão da CBF',dois:t.c?'jogou '+M.em(t.c[0])+' e '+M.em(t.c[1]):''})[t.k]||t.r.charAt(0).toLowerCase()+t.r.slice(1),
 tela(){
  provas={};
  if(s.done){
   const l=s.l.map(([id,ok,bt])=>{const b=g.blocos.find(b=>b.t===bt),inf=b.x.includes(id),t=M.TEMAS[bt];return {id,ok,t,selo:ok?inf?'Barrado certo':'Entrou certo':inf?'Era infiltrado':'Podia entrar',txt:t.r+': '+(inf?M.contraprova(t,P(id)):M.prova(t,P(id)))}}),er=l.filter(x=>!x.ok),ok=l.filter(x=>x.ok);
   const numero=(n,t)=>'<div><strong class="placa">'+n+'</strong>'+t+'</div>';
   return ['','<div class="porta-fechada"><div class="numeros-porta">'+numero(ok.length,ok.length===1?'acerto':'acertos')+numero(er.length,er.length===1?'erro':'erros')+numero(s.max,'seguidos')+'</div>'+(er.length?'<div class="erros-porta">'+er.map(x=>'<button class="barrado" data-a="prova" data-v="'+x.id+'">'+aberta(x.id)+'<span><b>'+nome(x.id)+'</b><em class="selo-inf errado">'+x.selo+'</em>'+provar(x.id,x.selo,'errado',x.txt)+'</span></button>').join('')+'</div>':'')+(ok.length?'<h3>Os que você acertou. Toque para ver a prova.</h3><div class="fila-porta" style="--n:'+ok.length+'">'+ok.map(x=>{provar(x.id,x.selo,'certo',x.txt);return '<button data-a="prova" data-v="'+x.id+'" aria-label="'+nome(x.id)+', '+x.selo+'">'+aberta(x.id)+'</button>'}).join('')+'</div>':'')+'</div>']
  }
  // Quem saiu ou recarregou no meio volta com o relógio parado, do ponto em que estava.
  if(['jogo','troca','sai'].includes(s.f)&&this.vivo!==s)s.f='pausa';
  const a=this.atual(),parado=s.f==='pronto'||s.f==='pausa',c=parado?'':escudosDoTema(a.t);
  return ['<div class="letreiro-porta"><small>'+(parado?'Portaria':'Só entra quem')+'</small><b>'+(parado?s.f==='pausa'?'O portão está fechado':'O portão vai abrir':c+'<span>'+e(this.quem(a.t))+'</span>')+'</b></div><div class="painel-porta"><span class="placa" id="tempo">'+Math.ceil(s.ms/1000)+'</span><span>segundos</span><span class="mult'+(this.mult()>1?' quente':'')+'">x'+this.mult()+'</span><span><b id="pts">'+s.pts+'</b> pontos</span><span class="amarelos" role="img" aria-label="'+plural(s.er,'erro','erros')+' de 3">'+[0,1,2].map(i=>'<i class="'+(i<s.er?'levou':'')+'"></i>').join('')+'</span></div>',
   '<div class="portao'+(parado?' parado':'')+'"><div class="fio-tempo"><i id="barra" style="transform:scaleX('+s.ms/TOTAL/1000+')"></i></div><div class="corredor-porta"><i class="torre torre-e"></i><i class="torre torre-d"></i><i class="bracos" id="bracos"></i>'+
   (parado?botao('abrirPortao',s.f==='pausa'?'Continuar':'Abrir o portão','primary','id="abrir"'):'<div class="torcedor" id="torcedor">'+rosto(a.id)+'<b>'+nome(a.id)+'</b><small>'+fichinha(a.id)+'</small><em class="diz-entra">Entra</em><em class="diz-barra">Barrado</em></div>')+
   '</div><div class="botoes-porta">'+botao('barrar','<kbd>←</kbd> Barrar','barrar','id="barrar" '+(parado?'disabled':''))+botao('entrar','Deixar entrar <kbd>→</kbd>','deixar','id="entrar" '+(parado?'disabled':''))+'</div></div>']
 },
 depois(){if(!s.done&&(s.f==='jogo'||s.f==='troca'))this.deslizar()},
 abrirPortao(){if(!['pronto','pausa'].includes(s.f))return;if(s.er>=ERROS)return this.fechar('Três erros: portão fechado.');if(s.n>=g.blocos.length*POR)return this.fechar('A fila acabou!');this.vivo=s;this.anunciar()},
 // Mostra o tema novo com o relógio parado.
 anunciar(){s.f='troca';salva();$('.portao').classList.add('troca');virar($('.letreiro-porta b'));espera(()=>{if(s.f!=='troca')return;s.f='jogo';$('.portao')?.classList.remove('troca');save();this.correr()},1400,true)},
 correr(){
  const dono=s;let ult=performance.now(),seg=Math.ceil(s.ms/1000);
  const passo=t=>{
   if(s!==dono||s.f!=='jogo'||!$('#barra'))return;
   s.ms-=Math.min(250,t-ult);ult=t;const b=$('#barra');b.style.transform='scaleX('+Math.max(0,s.ms/TOTAL/1000)+')';b.classList.toggle('pouco',s.ms<10000);
   const n=Math.max(0,Math.ceil(s.ms/1000));if(n!==seg){seg=n;$('#tempo').textContent=n;save()}
   if(s.ms<=0){s.ms=0;return this.fechar('O tempo acabou.')}
   requestAnimationFrame(passo)
  };requestAnimationFrame(passo)
 },
 barrar(){this.decidir(false)},entrar(){this.decidir(true)},
 decidir(entra){
  if(s.f!=='jogo')return;const a=this.atual(),ok=entra!==a.inf;s.f='sai';s.l.push([a.id,ok?1:0,this.bloco().t]);
  if(ok){s.pts+=10*this.mult();s.seq++;s.max=Math.max(s.max,s.seq)}else{s.er++;s.seq=0}
  const el=$('#torcedor');el.style.transform='';el.classList.add(entra?'passou':'voltou',ok?'certo':'errado');$('.portao').classList.add(ok?'luz-ok':'luz-erro');if(entra)$('#bracos').classList.add('gira');$('#pts').textContent=s.pts;
  const muda=(s.n+1)%POR===0;s.n++;save();
  espera(()=>{if(s.f!=='sai')return;if(s.er>=ERROS)return this.fechar('Três erros: portão fechado.');if(s.n>=g.blocos.length*POR)return this.fechar('A fila acabou!');if(muda)return this.anunciar();s.f='jogo';redesenhar();this.correr()},ok?230:520)
 },
 fechar(por){s.f='fim';s.por=por;this.vivo=null;terminar(s.er<ERROS&&s.pts>0)},
 deslizar(){
  const el=$('#torcedor');if(!el)return;let x0=null,dx=0;
  el.onpointerdown=v=>{if(s.f!=='jogo')return;x0=v.clientX;dx=0;try{el.setPointerCapture(v.pointerId)}catch{}el.classList.add('puxando')};
  el.onpointermove=v=>{if(x0===null)return;dx=v.clientX-x0;el.style.transform='translateX('+dx+'px) rotate('+dx/18+'deg)';el.style.setProperty('--e',Math.max(0,Math.min(1,dx/80)));el.style.setProperty('--b',Math.max(0,Math.min(1,-dx/80)))};
  el.onpointerup=el.onpointercancel=v=>{if(x0===null)return;x0=null;el.classList.remove('puxando');el.style.setProperty('--e',0);el.style.setProperty('--b',0);if(v.type==='pointerup'&&Math.abs(dx)>64)this.decidir(dx>0);else el.style.transform=''}
 },
 tecla(v){if(v.repeat)return;if(v.key==='ArrowRight'){v.preventDefault();this.decidir(true)}if(v.key==='ArrowLeft'){v.preventDefault();this.decidir(false)}},
 escondeu(){if(['jogo','troca','sai'].includes(s.f)){s.f='pausa';this.vivo=null;Novos.parar();salva()}},
 pontos:()=>s.pts,quase:()=>s.l.filter(x=>x[1]).length>=10,letreiro:()=>s.pts+' pontos',
 resultado(){const ac=s.l.filter(x=>x[1]).length;return [s.desistiu?'Você desistiu.':s.por,plural(ac,'acerto','acertos')+' e '+plural(s.er,'erro','erros')+'. Maior sequência: '+s.max+'.'+(s.win||s.desistiu?'':' Restavam '+Math.ceil(s.ms/1000)+' segundos.')]},
 partilha(){return '🚪 '+s.pts+' pontos na portaria\n'+s.l.map(x=>x[1]?'🟩':'🟥').join('').replace(/((?:🟩|🟥){10})/gu,'$1\n').trim()}
});

// ---------- 19. Coletiva de imprensa: cinco na mesa, um mente
// Com o dedo na tela, a cena não se redesenha: o toque sumiria no meio.
let apertado=false;addEventListener('pointerdown',()=>{apertado=true},true);for(const v of['pointerup','pointercancel','blur'])addEventListener(v,()=>setTimeout(()=>{apertado=false}),true);
const coletiva=jogo({id:'coletiva',nome:'Coletiva de imprensa',unidade:450,niveis:'No Normal, os cinco têm posição ou época parecida, e as passagens são mais longas. No Difícil, que fica no treino, a posição e a época batem e as frases usam passagens curtas.',
 chamada:'Quatro dizem a verdade. Um mente.',
 regra:'Cada jogador conta algo da própria carreira. Quatro dizem a verdade e um mente. Ache o mentiroso. São três rodadas.',
 passos:['Ouça os cinco. As frases ficam anotadas no bloco.','Toque em quem você acha que mentiu e confirme. Só vale uma acusação por rodada.','Acertar vale 100 pontos. Se você acusar antes de todos falarem, vale 150.'],
 sortear:n=>(motor(),tres('coletiva','coletiva',n)),
 inicio(){Object.assign(s,{r:0,rs:[0,1,2].map(()=>({f:'fala',n:0,sel:0,pts:0}))})},
 vez(){return s.done?s.ve??0:s.r},certos:()=>s.rs.map(x=>x.f==='fim'?!!x.ok:undefined),
 tela(){
  const i=this.vez(),q=g.r[i],x=s.rs[i],ocupado=x.f==='suspense'&&pensando===s;if(x.f==='suspense'&&!ocupado)x.f=x.n<5?'fala':'jogo';provas={};
  const abriu=x.f==='fim'||s.done,ouvidas=abriu||x.f==='jogo'?5:x.n,at=abriu?q.fr.findIndex(f=>f.j===q.x):x.sel?q.fr.findIndex(f=>f.j===x.sel):x.f==='fala'?x.n-1:-1,f=q.fr[at],mente=j=>j===q.x;
  const mesa=q.fr.map((o,n)=>'<button class="orador'+(n===at?' falando':'')+(abriu&&mente(o.j)?' mentiu':'')+(n>=ouvidas?' calado':'')+'" data-a="'+(abriu?'prova':'suspeito')+'" data-v="'+o.j+'" '+(!abriu&&(n>=ouvidas||ocupado)?'disabled':abriu?'':'aria-pressed="'+(x.sel===o.j)+'"')+'>'+cara(o.j,abriu)+'<i class="microfone" aria-hidden="true"></i><b>'+nome(o.j)+'</b></button>').join('');
  const notas=q.fr.map((o,n)=>{
   if(n>=ouvidas)return '<li class="vazia"></li>';if(abriu)provar(o.j,mente(o.j)?'Mentiu':'Falou a verdade',mente(o.j)?'errado':'certo',o.txt+' '+(mente(o.j)?'O certo: ':'Confere: ')+o.pv);
   return '<li><button class="nota-inf'+(abriu?mente(o.j)?' mentira':' verdade':'')+(abriu&&x.ac===o.j&&!mente(o.j)?' errei':'')+'" data-a="'+(abriu?'prova':'suspeito')+'" data-v="'+o.j+'" '+(ocupado?'disabled':abriu?'':'aria-pressed="'+(x.sel===o.j)+'"')+'><b>'+nome(o.j)+'<small>'+fichinha(o.j)+'</small></b><span>'+e(o.txt)+(abriu?'<small class="prova'+(mente(o.j)?' sempre':'')+'">'+e(o.pv)+'</small>':'')+'</span></button></li>'}).join('');
  const barra=s.done?abas(i,this.certos()):marcasDe(this.certos(),s.r)+(abriu?'<p class="veredito">'+this.frase(i)+'</p>'+botao('proxima',s.r<2?'Próxima rodada':'Ver o resultado','primary','id="proxima"'):
   '<p class="fala" role="status">'+(ocupado?'Silêncio na sala…':x.sel?'É mentira de '+nome(x.sel)+'?':x.f==='fala'?x.n?'Ouvindo '+x.n+' de 5':'Vão começar a falar':'Quem mentiu?')+'</p>'+botao('acusar','É mentira','primary','id="mentira" '+(x.sel&&!ocupado?'':'disabled'))+(x.f==='fala'?botao('pular','Ouvir todos','text'):''));
  return [barra,'<div class="sala-imprensa'+(ocupado?' apagado':'')+(abriu?' ouvida':'')+'"><div class="painel-imprensa"><div class="balao-inf'+(abriu?' pega':'')+(f?'':' mudo')+'" style="--x:'+(f?at*20+10:50)+'%"><p>'+(f?e(f.txt):x.f==='jogo'?'Um dos cinco mentiu.':'Boa noite. Vamos às perguntas.')+'</p></div><div class="mesa-imprensa">'+mesa+'</div></div><ol class="bloco">'+notas+'</ol></div>']
 },
 frase(i){const x=s.rs[i],q=g.r[i],f=q.fr.find(f=>f.j===q.x);return x.ok?'<b>Pegou na mentira.</b> '+(x.cedo?'E nem esperou todos falarem. ':'')+x.pts+' pontos.':'<b>'+(x.ac?'Era verdade.':'Ficou sem resposta.')+'</b> Quem mentiu foi '+nome(q.x)+'.'},
 depois(){const x=s.rs[s.r];if(!s.done&&x.f==='fala')espera(()=>this.falar(),x.n?2300:700,true)},
 falar(){const x=s.rs[s.r];if(x.f!=='fala')return;if(apertado)return espera(()=>this.falar(),90);if(x.n>=5)x.f='jogo';else x.n++;save();redesenhar();if(x.f==='fala')anima($('.balao-inf'),[{transform:'scale(.82)'},{transform:'none'}],160,{easing:'ease-out'})},
 pular(){const x=s.rs[s.r];if(x.f!=='fala')return;x.n=5;x.f='jogo';salva('.nota-inf')},
 suspeito(j){const x=s.rs[s.r];if(x.f!=='fala'&&x.f!=='jogo')return;x.sel=x.sel===j?0:j;salva()},
 acusar(){
  const x=s.rs[s.r],q=g.r[s.r];if(!x.sel||x.f!=='fala'&&x.f!=='jogo')return;const cedo=x.f==='fala'&&x.n<5;Novos.parar();save();
  suspense(x,1100,()=>{x.ac=x.sel;x.ok=x.ac===q.x;x.cedo=cedo;x.pts=x.ok?cedo?150:100:0;x.f='fim';salva('#proxima');if(x.ok)virar($('.orador.mentiu'));else tremer($('.mesa-imprensa'))})
 },
 proxima(){if(s.rs[s.r].f!=='fim')return;if(s.r===2)return terminar(s.rs.every(x=>x.ok));s.r++;salva()},
 verRodada(i){s.ve=i;redesenhar('[data-a="verRodada"][data-v="'+i+'"]')},
 pontos:()=>s.rs.reduce((t,x)=>t+x.pts,0),quase:()=>s.rs.filter(x=>x.ok).length===2,letreiro:()=>s.rs.filter(x=>x.ok).length+' de 3',
 resultado(){const n=s.rs.filter(x=>x.ok).length;return [['Os três te enrolaram.','Pegou uma mentira.','Pegou duas mentiras.','Ninguém te engana.'][n],n?this.pontos()+' pontos de 450.':'Veja no bloco o que era verdade.']},
 partilha(){return '🎤 '+s.rs.map(x=>x.ok?x.cedo?'⚡':'🟩':'🟥').join('')+'\n'+this.pontos()+' pontos de 450'}
});

// ---------- 20. Modo resenha: um celular só, de mão em mão
const roda=jogo({id:'modo-resenha',nome:'Modo resenha',grupo:true,niveis:'No Normal, a dica do infiltrado traz a posição, a época e um clube. No Difícil, o jogador é menos falado e a dica não traz o clube.',
 chamada:'Jogo de roda: de 3 a 8, um celular.',
 regra:'De 3 a 8 pessoas com um celular só. Todos veem o mesmo jogador, menos o infiltrado, que recebe só uma dica e tem que disfarçar.',
 passos:['Passem o celular. Cada um segura o papel com o dedo para ler e solta para esconder.','Na roda, cada um diz uma pista curta sobre o jogador. Quem dá pista fácil ajuda o infiltrado.','O grupo vota em um suspeito. Se pegar o infiltrado, ele ainda pode virar o jogo acertando quem é o jogador.','Este jogo não conta nas estatísticas nem nos jogados do dia.'],
 sortear:n=>(motor(),rodada('resenha',n,0)),
 inicio(){let n=4;try{n=+localStorage.getItem('resenha.roda')||4}catch{}Object.assign(s,{f:'monta',np:Math.max(3,Math.min(8,n)),vez:1,viu:0,voto:0})},
 INF:()=>g.sorte%s.np+1,COMECA:()=>(g.sorte>>5)%s.np+1,
 turma(f,tag='i'){return '<div class="turma">'+Array.from({length:s.np},(_,i)=>f(i+1)).join('')+'</div>'},
 tela(){
  provas={};const c=h=>'<div class="roda">'+h+'</div>',bola=(n,cl='')=>'<i class="'+cl+'">'+n+'</i>';if(s.f==='suspense'&&pensando!==s)s.f='voto';
  if(s.done){const p=P(g.j);provar(g.j,'O jogador do papel','certo',maiuscula(ficha(g.j))+'. Passou por '+M.junta(M.maiores(p,()=>true,5).map(x=>M.noClube(p,x)))+(p.cp?'. Foi à Copa de '+M.junta(p.cp):''));
   return ['',c('<button class="papel-aberto" data-a="prova" data-v="'+g.j+'">'+aberta(g.j)+'<strong>'+nome(g.j)+'</strong><small>'+ficha(g.j)+'</small></button><div class="fim-roda"><p>O infiltrado era o jogador <b>'+this.INF()+'</b>.</p><p>A dica dele: '+e(g.dica.join('. '))+'.</p></div>')]}
  switch(s.f){
   case 'monta':return ['<p class="fala">Quantos vão jogar?</p>'+botao('comecar','Começar','primary','id="comecar"'),c('<div class="conta-inf"><button data-a="gente" data-v="-1" aria-label="Menos um" '+(s.np<=3?'disabled':'')+'>−</button><strong>'+s.np+'</strong><button data-a="gente" data-v="1" aria-label="Mais um" '+(s.np>=8?'disabled':'')+'>+</button></div>'+this.turma(n=>bola(n)))];
   case 'passa':return ['<p class="fala" role="status">Passe o celular para o jogador '+s.vez+'</p>'+botao('proximo',s.viu?s.vez===s.np?'Todos leram':'Já li, passar adiante':'Leia o papel primeiro','primary','id="proximo" '+(s.viu?'':'disabled')),c('<button class="papel-inf" id="papel" aria-label="Segure para ler o papel secreto"><span class="dobra"><b>Segure para abrir</b><small>Ninguém mais pode olhar</small></span><span class="dentro" id="dentro" aria-live="off"></span></button>'+this.turma(n=>bola(n,n<s.vez?'leu':n===s.vez?'agora':'')))];
   case 'conversa':return ['<p class="fala">Agora é na conversa</p>'+botao('votar','Hora de votar','primary','id="votar"'),c('<p class="conte">O jogador <b>'+this.COMECA()+'</b> começa. Cada um diz uma pista curta, sem falar o nome nem entregar demais. Façam uma ou duas voltas.</p>'+this.turma(n=>bola(n,n===this.COMECA()?'agora':'')))];
   case 'voto':case 'suspense':return ['<p class="fala" role="status">'+(s.f==='suspense'?'Abrindo os papéis…':s.voto?'Acusar o jogador '+s.voto+'?':'Quem é o infiltrado?')+'</p>'+botao('acusar','Acusar','primary','id="acusar" '+(s.voto&&s.f==='voto'?'':'disabled')),c('<p class="conte">Contem até três e apontem. Marque o mais votado.</p>'+this.turma(n=>'<button data-a="marcar" data-v="'+n+'" aria-label="Jogador '+n+'" aria-pressed="'+(s.voto===n)+'" '+(s.f==='suspense'?'disabled':'')+'>'+n+'</button>'))];
   default:return ['<p class="fala" role="status">Pegaram! Era o jogador '+this.INF()+'</p>',c('<p class="conte">Última chance do infiltrado: quem é o jogador do papel?</p><div class="ultima-chance">'+g.op.map(id=>'<button data-a="virada" data-v="'+id+'">'+rosto(id)+'<b>'+nome(id)+'</b></button>').join('')+'</div>')]
  }
 },
 depois(){if(s.f==='passa'&&!s.done)this.papel()},
 gente(d){s.np=Math.max(3,Math.min(8,s.np+d));try{localStorage.setItem('resenha.roda',s.np)}catch{}salva()},
 comecar(){Object.assign(s,{f:'passa',vez:1,viu:0});salva('#papel')},
 proximo(){if(!s.viu)return;if(s.vez>=s.np)s.f='conversa';else{s.vez++;s.viu=0}salva()},
 votar(){s.f='voto';salva()},marcar(n){if(s.f!=='voto')return;s.voto=s.voto===n?0:n;salva()},
 acusar(){if(s.f!=='voto'||!s.voto)return;save();suspense(s,1200,()=>{if(s.voto===this.INF()){s.f='virada';salva()}else{s.f='fim';s.quem='inf';terminar(false)}})},
 virada(id){if(s.f!=='virada')return;s.f='fim';s.quem=id===g.j?'virou':'grupo';terminar(id!==g.j)},
 // O conteúdo do papel só existe na tela enquanto o dedo (ou a tecla) segura.
 papel(){
  const el=$('#papel'),d=$('#dentro');let t=0;
  const abre=v=>{
   if(v.type==='keydown'&&(v.repeat||v.key!=='Enter'&&v.key!==' '))return;v.preventDefault();if(v.pointerId!==undefined)try{el.setPointerCapture(v.pointerId)}catch{}
   d.innerHTML=s.vez===this.INF()?'<em>Você é o infiltrado</em><span class="dicas-inf">'+g.dica.map(x=>'<span>'+e(x)+'</span>').join('')+'</span><small>Disfarce. Ninguém pode perceber.</small>':rosto(g.j)+'<strong>'+nome(g.j)+'</strong><small>Dê uma pista sem entregar.</small>';
   el.classList.add('aberto');t=Date.now()
  },fecha=()=>{
   if(!t)return;el.classList.remove('aberto');d.innerHTML='';const leu=Date.now()-t>350;t=0;
   if(leu&&!s.viu){s.viu=1;save();const b=$('#proximo');b.disabled=false;b.textContent=s.vez===s.np?'Todos leram':'Já li, passar adiante'}else if(!leu&&!s.viu)toast('Segure o papel com o dedo para ler.')
  };
  el.addEventListener('pointerdown',abre);['pointerup','pointercancel','lostpointercapture','blur'].forEach(x=>el.addEventListener(x,fecha));el.addEventListener('keydown',abre);el.addEventListener('keyup',fecha);el.addEventListener('contextmenu',v=>v.preventDefault());this.fecha=fecha
 },
 escondeu(){if(s.f==='passa')this.fecha?.()},
 pontos:()=>s.win?100:0,letreiro:()=>s.quem==='grupo'?'O grupo':'Infiltrado',
 resultado(){return s.quem==='grupo'?['O grupo venceu.','O jogador '+this.INF()+' foi pego e errou o palpite. Era '+P(g.j).n+'.']:s.quem==='virou'?['Virada do infiltrado.','Pegaram o jogador '+this.INF()+', mas ele acertou: era '+P(g.j).n+'.']:s.quem==='inf'?['O infiltrado venceu.','O jogador '+s.voto+' era inocente.']:['A roda acabou.','O jogador do papel era '+P(g.j).n+'.']},
 partilha:()=>s.quem==='grupo'?'🍻 O grupo pegou o infiltrado':'🕵️ O infiltrado levou a melhor'
});

const SETE=[quantos,agente,tema,adulterada,portaria,coletiva,roda];
Novos.juntar(SETE,'<h3>Os jogos do Infiltrado</h3><p>Quantos são?, Agente duplo, Tema secreto, Escalação adulterada, Portaria, Coletiva de imprensa e Modo resenha usam 366 temas da lista de Conexões e as carreiras da base histórica de 21/12/2026. Quem é infiltrado em um tema tem a carreira completa na base, e o “não” está provado. Dúvida não entra em rodada. As escalações são as do jogo Escalação, com a página de onde saíram.</p>');
// A regra antiga: vale antes de QUANTOS_NOVO e, depois, para quem já tinha terminado ou estava no meio de uma partida.
Novos.antes('quantos-sao',{v:'n1',ate:QUANTOS_NOVO,soNoDia:true,jogo:quantosAntigo,arquivos:ARQUIVOS,noMeio:x=>!!(x.mexeu||x.sel||x.ex?.length)});
// O site.js vem depois deste arquivo: até ele carregar, k e s ainda não existem.
const aberto=()=>typeof k!=='undefined'&&k>=0&&s&&!s.espera?SETE.find(j=>j.id===Novos.IDS[k-Novos.PRIMEIRO]):null,meu=()=>{const j=aberto();return j&&!s.done?j:null};
document.addEventListener('visibilitychange',()=>{if(document.hidden)meu()?.escondeu?.()});
addEventListener('pagehide',()=>{const j=meu();if(j)save()});
let larg=innerWidth;addEventListener('resize',()=>{if(innerWidth!==larg){larg=innerWidth;aberto()?.larga?.()}})
})();
