// Quem Jogou Comigo? com a base histórica (1990 até hoje). Os desafios vêm de companheiros.js, gerado por companheiros.py.
// Normal: cinco companheiros verdadeiros. Difícil: seis cartas, e uma é de quem nunca foi companheiro dele.
const DIA_DA_TROCA='2026-12-23'; // primeiro dia do jogo novo. Até a véspera, vale o antigo (zz_claude_companheiros_antigo.js).
const NIVEL_DO_DIA='normal',ESCOLHER_NIVEL=true; // o nível que conta nas estatísticas; false esconde os botões Normal e Difícil.
const DIA_ZERO=Date.parse('2026-12-22')/864e5;
let nivel=NIVEL_DO_DIA;
const colegasValendo=dia=>(dia??dayNum())>=Date.parse(DIA_DA_TROCA)/864e5;
const noTreino=()=>typeof mode!=='undefined'&&mode==='treino';
// A partida do nível que não é o do dia fica guardada à parte e não entra nas estatísticas.
const chaveNivel=()=>nivel===NIVEL_DO_DIA?'':'.'+nivel,rotaNivel=()=>nivel===NIVEL_DO_DIA?'':'/'+nivel;
const niveisDaqui=()=>k>=8&&Novos.modos(k)||[['normal','Normal'],['dificil','Difícil']];
function escolherNivel(n){nivel=ESCOLHER_NIVEL&&niveisDaqui().some(x=>x[0]===n)?n:NIVEL_DO_DIA}

// O desafio completo vai junto na partida salva: atualizar a base no meio do dia não troca as cartas de quem já começou.
function desafioColegas(seed){
 const D=COMPANHEIROS,lista=D[nivel],n=lista.length,i=((seed-DIA_ZERO)%n+n)%n;
 return montarColegas(noTreino()?lista[daVez(n,seed,6151)]:lista[i],nivel)
}
function montarColegas([alvo,cartas],nivel){
 const D=COMPANHEIROS,ficha=x=>{const [de,ate,jogos,p,resto]=D.fichas[x];return [de,ate,jogos,D.prefixos[p]+resto]};
 const clues=cartas.map(([id,tipo,...r])=>tipo===0?{id,tipo,clubes:r[0].map(([e,ele,ela])=>[D.equipes[e],ele.map(ficha),ela.map(ficha)])}
  :tipo===5?{id,tipo,equipe:D.equipes[r[0]],de:r[1],ate:r[2],anos:r[3],prova:[r[4].map(ficha),r[5].map(ficha)]}
  :{id,tipo,equipe:D.equipes[r[0]],de:r[1],ate:r[2],prova:tipo===1?D.jogos[r[3]]:tipo===4?[r[3].map(ficha),r[4].map(ficha)]:r.slice(3)});
 return {nova:1,nivel,target:alvo,clues,falso:clues.find(c=>!c.tipo)?.id||0,gente:Object.fromEntries([alvo,...clues.map(c=>c.id)].map(id=>[id,D.gente[id]]))}
}
// Forma curta, para o arquivo dos dias (zz_claude_dias.js): nível, craque e cartas. Se a lista nova não tiver mais esse desafio, sai outro.
const congelarColegas=g=>[g.nivel,g.target,g.clues.map(c=>c.id)];
function hidratarColegas([nv,alvo,ids]){const d=COMPANHEIROS[nv]?.find(x=>x[0]===alvo&&x[1].length===ids.length&&x[1].every((c,i)=>c[0]===ids[i]));if(!d)throw 0;return montarColegas(d,nv)}
// O arquivo dos dias guarda só o nível do dia. Um dia ainda no formato antigo não segura a troca.
function fixoColegas(dia){const d=dia?.[7];if(!d)return;const novo=typeof d[0]==='string';return novo===colegasValendo()&&nivel===NIVEL_DO_DIA&&(!novo||d[0]===nivel)?d:undefined}
const pontosColegas=()=>g.nova?g.clues.length+(g.falso?1:0):5;
const placarColegas=()=>s.win?g.clues.length-s.tries.length:0;

// ---------- nomes: quem tem xará na base aparece com o nome completo, a posição ou o ano de nascimento
const nomeColega=id=>esc(g.gente[id]?.[0]||s.nomes?.[id]||'');
function xara(id){const [,completo,pos,ano,repete]=g.gente[id];return repete?esc(completo||pos&&roles[pos]||ano&&idadeDe(id,ano)||''):''}
const nomeESub=id=>'<b>'+nomeColega(id)+'</b>'+(xara(id)?'<small>'+xara(id)+'</small>':'');

// ---------- busca: todas as épocas, um cadastro por linha, os conhecidos primeiro
let indiceColegas=null;
function montarIndice(){
 if(indiceColegas)return indiceColegas;
 const fama=new Map(COMPANHEIROS.conhecidos.map((id,i)=>[id,i]));
 return indiceColegas=NOMES.filter(n=>n[0]>0).map(([id,nome,completo,ano,...outros])=>{
  const visto=COMPANHEIROS.nomes[id]||nome,formas=[visto,nome,completo,...outros].filter(Boolean);
  return {id,nome:visto,completo:completo||norm(nome)!==norm(visto)&&nome||'',ano,formas,chaves:formas.map(norm),fama:fama.get(id)??1e6}
 })
}
function acharColegas(q){
 const t=norm(q);if(t.length<2)return [];
 const nota=p=>p.chaves[0]===t?0:p.chaves.includes(t)?1:p.chaves[0].startsWith(t)?2:p.chaves.some(c=>c.startsWith(t))?3:4;
 return montarIndice().filter(p=>p.chaves.some(c=>c.includes(t))).map(p=>[p.fama<1e6?0:1,nota(p),p]).sort((a,b)=>(a[1]>>1)-(b[1]>>1)||a[0]-b[0]||a[2].fama-b[2].fama||a[1]-b[1]||a[2].nome.localeCompare(b[2].nome,'pt-BR')).map(x=>x[2])
}
function buscarColega(q){
 if(norm(q).length<2)return mostrarLista('');
 if(typeof NOMES==='undefined'){mostrarLista('<p class="carregando">Carregando jogadores…</p>');return void carregarNomes().then(()=>$('#query')&&buscarColega($('#query').value)).catch(()=>mostrarLista('<p>A lista de jogadores não carregou.</p><p><button class="light" onclick="results()">Tentar de novo</button></p>'))}
 // Duas fichas que ninguém separa pela tela (mesmo nome, completo e ano) viram uma linha só; se uma delas é a resposta, vale a resposta.
 const vistas=new Map();for(const p of acharColegas(q)){const c=[p.nome,p.completo||'',p.ano||''].join('|');if(!vistas.has(c)||p.id===g.target)vistas.set(c,p)}
 const t=norm(q),ps=[...vistas.values()],cartas=g.clues.slice(0,s.tries.length+1).map(c=>c.id);
 const linha=p=>{
  const pos=isHB&&byId[p.id]?.pos[0],achou=norm(p.nome).includes(t)||norm(p.completo||'').includes(t)?'':p.formas.find(f=>norm(f).includes(t));
  const extra=[p.completo&&norm(p.completo)!==norm(p.nome)?p.completo:pos&&roles[pos],p.ano&&idadeDe(p.id,p.ano),achou&&'também '+achou].filter(Boolean).join(', ');
  const aviso=cartas.includes(p.id)?'Já é uma carta':s.tries.includes(p.id)?'Já tentou':'';
  return '<button class="row" data-id="'+p.id+'" onclick="palpiteColega('+p.id+')" '+(aviso?'disabled':'')+'>'+pessoa(p.id,'<b>'+esc(p.nome)+'</b><small>'+esc(extra)+'</small>','jogo','h')+'<span>'+aviso+'</span></button>'
 };
 mostrarLista(ps.length?ps.slice(0,35).map(linha).join('')+(ps.length>35?'<p>Digite mais letras para refinar.</p>':''):'<p>Nenhum jogador com esse nome na base. Tente outro.</p>')
}

// Equipe é [nome, código na base]. Pelo código, o clube do exterior também ganha escudo.
const escudoEquipe=([nome,codigo])=>nome.startsWith('Seleção: ')?emblema('selecao',nome.slice(9),{rotulo:nome,estilo:'club-badge'}):clubeComEscudo(isHB&&clubs[codigo]?codigo:nome);

// ---------- jogada
// Outra resposta também vale, se a base mostrar que ele dividiu equipe e ano com os cinco (no Difícil, com cinco das seis cartas).
function tambemServe(id){
 if(!isHB||!byId[id]||g.clues.some(c=>c.id===id))return false;
 const anos=p=>p.carreira.map(r=>[r.c,r.ini,r.s&4||r.fim<ANO_ATUAL?r.fim:r.ini]),meus=anos(byId[id]);
 const junto=x=>byId[x]&&anos(byId[x]).some(([c,a,b])=>meus.some(([d,i,f])=>c===d&&a<=f&&i<=b))||Object.values(COMPANHEIROS.copas).some(l=>l.includes(id)&&l.includes(x));
 return g.clues.filter(c=>junto(c.id)).length>=5
}
// Pode ter sido companheiro dos cinco, mas a base não confirma (clube em uma fonte só, período que encosta ou compatriota da mesma época): o palpite não gasta rodada.
function naDuvida(id){
 const p=byId[id];if(!p||g.clues.some(c=>c.id===id))return false;const DV=i=>DUVIDAS[i]||[],pais=i=>(NACIONALIDADES[i]||'').split(' ').filter(Boolean);
 const pode=x=>{const q=byId[x];if(!q)return false;
  if([...p.teams,...DV(id)].some(c=>(DV(id).includes(c)||DV(x).includes(c))&&(q.teams.includes(c)||DV(x).includes(c))))return true;
  if(p.carreira.some(a=>q.carreira.some(b=>a.c===b.c&&a.ini<=b.fim+1&&b.ini<=a.fim+1)))return true;
  return pais(id).some(c=>pais(x).includes(c))&&Math.abs(p.ano-q.ano)<=17||Object.values(COMPANHEIROS.copas).some(l=>l.includes(id)&&l.includes(x))};
 return g.clues.filter(c=>pode(c.id)).length>=5
}
function palpiteColega(id){
 const ultima=g.clues.length-1;
 if(s.done||id===null&&s.tries.length>=ultima)return;
 if(id!==null&&(s.tries.includes(id)||g.clues.slice(0,s.tries.length+1).some(c=>c.id===id)))return;
 if(id===null&&repetido('pista'))return;
 if(id!==null){focarCampo=true;(s.nomes??={})[id]=montarIndice().find(p=>p.id===id)?.nome||''}
 if(id===g.target||id!==null&&tambemServe(id)){s.resposta=id;return finish(true)}
 if(id!==null&&naDuvida(id))return recusar('Não consegui confirmar se '+(byId[id]?.n||'ele')+' jogou com os cinco. Nenhum palpite gasto.');
 s.tries.push(id);
 if(s.tries.length>ultima)return finish(false);
 // O aviso visual é a própria figurinha; esta linha é para leitores de tela.
 save();render();$('#feedback').innerHTML='<span class="so-leitor">'+(id===null?'':'Não é '+nomeColega(id)+'. ')+'Entrou '+nomeColega(g.clues[s.tries.length].id)+'.</span>'
}

// ---------- tela
const botoesNivel=()=>ESCOLHER_NIVEL&&!duelo?'<div class="lado-do-jogo"><div class="switch niveis" role="group" aria-label="Nível">'+niveisDaqui().map(([n,t])=>'<button aria-pressed="'+(nivel===n)+'" onclick="trocarNivel(\''+n+'\')">'+t+'</button>').join('')+'</div></div>':'';
function trocarNivel(n){if(n!==nivel)location.hash='#'+slugs[k]+'/'+mode+(n===NIVEL_DO_DIA?'':'/'+n)}
function colegas(){
 const total=g.clues.length,r=s.tries.length;
 if(s.done)return botoesNivel()+fimColegas();
 const c=g.clues[r],marcas=g.clues.map((_,i)=>'<i class="'+(i===r?'agora':i>r?'':s.tries[i]===null?'passou':'errou')+'"></i>').join('');
 const antes=s.tries.map((t,i)=>'<li>'+pessoa(g.clues[i].id,nomeESub(g.clues[i].id)+'<small>'+(i+1)+'ª rodada</small>','jogo','h')+'<span class="chute">'+(t===null?'Você passou':'Não é <b>'+nomeColega(t)+'</b>')+'</span></li>').reverse().join('');
 const titulo=!r?'Quem foi companheiro dele?':'Quem foi companheiro '+(g.falso?'deles':'dos '+['','dois','três','quatro','cinco'][r])+'?';
 return botoesNivel()+campoPalpite(titulo,'Seu chute da rodada',r<total-1?'<button class="light" onclick="palpiteColega(null)">Passar</button>':'')+
  '<div class="sala"><div class="tabelinha"><div class="tabelinha-topo"><span class="marcas" role="img" aria-label="Rodada '+(r+1)+' de '+total+'">'+marcas+'</span><span class="vale">'+(r===total-1?'Último chute, 1 ponto':'Vale '+(total-r)+' pontos')+'</span></div>'+
  (g.falso?'<p class="aviso-falso">Uma das seis cartas é falsa.</p>':'')+'<div class="dupla">'+
  figurinha('colega',foto(c.id,'jogo','h'),g.falso?'Diz que jogou com ele':'Companheiro dele',nomeColega(c.id)+(xara(c.id)?'<span class="xara">'+xara(c.id)+'</span>':''))+BOLA+
  figurinha('misterio','<span class="vulto" aria-hidden="true">?</span>','Jogador misterioso',r&&s.tries[r-1]!==null?nomeColega(s.tries[r-1])+'? Não!':'Quem sou eu?')+'</div></div>'+
  (antes?'<div class="antes"><h3 class="com-quem">Cartas que já saíram</h3><ol class="passadas">'+antes+'</ol></div>':'')+'</div>'
}
function fimColegas(){
 const r=s.tries.length,total=g.clues.length,chutes=s.tries.filter(id=>id!==null).map(nomeColega),outro=s.win&&s.resposta&&s.resposta!==g.target;
 const texto=outro?'Você respondeu '+nomeColega(s.resposta)+'. Não era o sorteado, mas pela base ele também foi companheiro dos cinco, então vale.':s.win?'Você acertou na '+(r+1)+'ª rodada.':r>=total?'Os '+(total===6?'seis':'cinco')+' chutes acabaram.':'Você parou na '+(r+1)+'ª rodada.';
 return '<div class="sala fim-sala"><div class="tabelinha revelado '+(s.win?'ganhou':'')+'">'+figurinha('craque',foto(g.target,'aberta','h'),'Companheiro dos cinco')+
  '<div class="quem"><small>Jogador misterioso</small><h2>'+nomeColega(g.target)+'</h2>'+(g.gente[g.target][1]?'<p>'+esc(g.gente[g.target][1])+'</p>':'')+'<p>'+texto+(chutes.length?' Antes, chutou '+emLista(chutes)+'.':'')+'</p></div></div><div id="depois">'+depoisColegas()+'</div></div>'
}
// No Difícil, primeiro a pessoa aponta o falso. Só depois aparecem clubes, anos e provas.
function depoisColegas(){
 if(g.falso&&s.falso===undefined&&!s.desistiu)return '<section class="apontar"><h3 class="com-quem">Quem é o falso?</h3><p>Um destes nunca foi companheiro de '+nomeColega(g.target)+'. Acertar vale 1 ponto de bônus.</p><div class="suspeitos">'+g.clues.map(c=>'<button class="connect" data-id="'+c.id+'" onclick="apontarFalso('+c.id+')">'+foto(c.id,'jogo','h')+'<span>'+nomeColega(c.id)+(xara(c.id)?'<small>'+xara(c.id)+'</small>':'')+'</span></button>').join('')+'</div><div class="controls"><button class="text" onclick="apontarFalso(0)">Ver sem apontar</button></div></section>';
 return (g.falso?falsoRevelado():'')+linhaDoTempo()
}
function apontarFalso(id){
 if(!s.done||!g.falso||s.falso!==undefined||repetido('falso'))return;
 s.falso=id;
 if(id===g.falso){s.points++;if(mode==='dia'&&contaNoDia()){const hist=get('hist')||{};hist[key]={win:s.win,points:s.points};set('hist',hist)}}
 save();
 $('#depois').innerHTML=depoisColegas();$('.summary .detalhe').textContent=frasesColegas()[1];
 if(id===g.falso&&s.win)mosaicoDoFim(s.points+' de '+units[7],'#c92a17')?.(1); // a torcida mostra o placar com o bônus
 const t=$('.falso .verdict');t.tabIndex=-1;t.focus({preventScroll:true});$('#depois').scrollIntoView({block:'nearest'})
}
const contaNoDia=()=>k!==7||nivel===NIVEL_DO_DIA;
// O que a tábua diz no fim. O Difícil conta também o bônus de apontar o falso.
function frasesColegas(){
 const nome=g.gente[g.target][0],bonus=g.falso&&s.falso===g.falso;
 return s.win?['Reconheceu na '+(s.tries.length+1)+'ª rodada.',nome+'. '+conta(s.points,'ponto','pontos')+' de '+units[7]+(bonus?', com o bônus do falso':'')+'.']:['Hoje não deu.','Era '+nome+'.'+(bonus?' Mas você achou o falso: '+conta(s.points,'ponto','pontos')+' de '+units[7]+'.':'')]
}
const anosDe=(a,b)=>a===b?String(a):b?a+'–'+b:'desde '+a;
const emLista=v=>new Intl.ListFormat('pt-BR').format(v);
// "Jogaram juntos" só quando há jogo ou rodada em comum. Nas outras provas, "companheiros de elenco".
function provaColega(c){
 const p=c.prova,passagem=(id,l)=>nomeColega(id)+': '+emLista(l.map(([de,ate,jogos,url])=>link(url,anosDe(de,ate))+(jogos==null?'':' ('+(jogos===1?'1 jogo':fmt(jogos)+' jogos')+' de liga)')));
 const temp=a=>a+'/'+String((a+1)%100).padStart(2,'0');
 if(c.tipo===5){const n=c.anos.length;const so=l=>l.map(([a,b,,u])=>[a,b,null,u]);return 'Companheiros de clube. Os dois jogaram '+esc(peloTime(c.equipe[0]))+' em '+(n>1?n+' temporadas, a primeira em ':'')+temp(c.anos[0])+'. '+passagem(c.id,so(p[1]))+'. '+passagem(g.target,so(p[0]))+'.'}
 if(c.tipo===1){const [comp,ano,fase,,m,v,[a,b],url]=p;return 'Jogaram juntos. Foram titulares '+'na '+comEmblema('liga',comp==='Copa do Mundo'?'copa'+ano:comp,'')+link(url,comp+' de '+ano+', '+fase.replace(/^Final/,'final').replace(/^Última/,'última')+': '+m+' '+a+' × '+b+' '+v)+'.'}
 return 'Foram companheiros de elenco. '+passagem(c.id,p[1])+'. '+passagem(g.target,p[0])+'.'
}
const GLOSSARIO='“Jogaram juntos”: os dois começaram a mesma partida. “Companheiros de clube”: os dois têm jogo pelo clube na mesma temporada. “Companheiros de elenco”: passagens confirmadas com dois anos ou mais em comum.';
// No celular, a prova de cada linha abre numa janela.
function abrirProva(i){const c=g.clues[i];openBox(nomeColega(c.id)+', '+anosDe(c.de,c.ate),'<div class="proof">'+escudoEquipe(c.equipe)+'</div><p>'+provaColega(c)+'</p><p>'+GLOSSARIO+'</p>')}
function linhaDoTempo(){
 const ordem=g.clues.map((c,i)=>[c,i]).filter(([c])=>c.tipo).sort(([a],[b])=>a.de-b.de||a.ate-b.ate);
 return '<h3 class="com-quem">Linha do tempo</h3><ol class="tempo">'+ordem.map(([c,i])=>'<li><span class="anos">'+anosDe(c.de,c.ate)+'</span><div class="partner open">'+pessoa(c.id,nomeESub(c.id)+'<small>'+(i+1)+'ª carta</small>','aberta','h')+'<div class="proof">'+escudoEquipe(c.equipe)+'</div><p class="prova">'+provaColega(c)+'</p><button class="text so-estreita" onclick="abrirProva('+i+')">Prova</button></div></li>').join('')+'</ol><p class="glossario">'+GLOSSARIO+'</p>'
}
// O falso cabe numa linha. As passagens dos dois, com as fontes, abrem numa janela.
function passagensDoFalso(){
 const c=g.clues.find(c=>!c.tipo),f=nomeColega(c.id),a=nomeColega(g.target);
 // Passagens emendadas viram uma só.
 const juntas=v=>v.reduce((t,[de,ate,,url])=>{const u=t.at(-1);u&&u[1]&&de<=u[1]?u[1]=ate&&Math.max(ate,u[1]):t.push([de,ate,url]);return t},[]);
 const periodos=v=>emLista(juntas(v).map(([de,ate,url])=>link(url,ate?de===ate?'em '+de:'de '+de+' a '+ate:'desde '+de)));
 return '<div class="desencontro">'+c.clubes.map(([clube,dele,do_falso])=>'<p>'+escudoEquipe(clube)+'<span>'+f+' '+periodos(do_falso)+'. '+a+' '+periodos(dele)+'.</span></p>').join('')+
  '<p class="motivo">Passaram pelo mesmo clube em épocas diferentes. A base não mostra nenhum ano em comum entre os dois, nem seleção.</p></div>'
}
const abrirFalso=()=>openBox('Por que '+nomeColega(g.falso)+' era o falso',passagensDoFalso());
function falsoRevelado(){
 const id=g.falso,achou=s.falso===id,veredito=achou?'Você achou o falso! Mais 1 ponto.':s.falso?'Não era '+nomeColega(s.falso)+'.':'O falso era '+nomeColega(id)+'.';
 return '<section class="falso"><div class="verdict '+(achou?'hit':'')+'"><b>'+veredito+'</b></div><div class="partner">'+pessoa(id,nomeESub(id)+'<small>O falso companheiro</small>','aberta','h')+'<button class="text" onclick="abrirFalso()">Por que era falso</button></div></section>'
}
function regrasColegas(){
 return 'Em cada rodada entra um companheiro do craque misterioso, de clube ou de seleção, de 1990 até hoje, e você tem um chute. Errou ou passou, entra o próximo e a vitória passa a valer um ponto a menos. As cartas vão da mais difícil para a mais fácil. No Normal são cinco rodadas e cinco companheiros verdadeiros. No Difícil são seis, e uma das cartas é falsa: ele passou por um clube do craque, mas em outra época. No fim, apontar o falso vale um ponto de bônus.'
}
