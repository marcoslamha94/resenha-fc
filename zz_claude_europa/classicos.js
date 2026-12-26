// Escalação (jogo 1) e Caminho da Taça (jogo 4) na regra antiga; a nova está no zz_claude_taca.js. Dados em jogos-dados.js; nomes para a busca em nomes.js.
const COPAS={ucl:'Champions League',copa:'Copa do Mundo',euro:'Eurocopa',uel:'Europa League',recopa:'Recopa Europeia',uecl:'Conference League'};
// Na Copa vale o emblema da edição. A Eurocopa não tem emblema aqui: sai só o nome.
const emblemaDaCopa=e=>comEmblema('liga',e.c==='copa'?'copa'+e.y:e.c,COPAS[e.c]);
// Clube pelo nome da base; na Copa e na Eurocopa, a seleção.
const timeDoJogo=(e,n)=>e.c==='ucl'?clubeComEscudo(siglaDe(n)||n):emblema('selecao',n,{rotulo:n,estilo:'club-badge'});
const CHANCES=6,JOGOS_ESC=ESCALACOES.filter(e=>!e.r);
const VAGAS={GOL:['Goleiro','GOL','gol'],LD:['Lateral-direito','LD','ld'],ZAG:['Zagueiro','ZAG','def'],LAT:['Lateral','LAT','def'],DEF:['Defensor','DEF','def'],LE:['Lateral-esquerdo','LE','le'],VOL:['Volante','VOL','meio'],MC:['Meio-campo','MEIO','meio'],MEI:['Meia','MEIA','meio'],ATA:['Atacante','ATA','ata']};
// Cada volta passa por todos os desafios, em ordem embaralhada e igual para todo mundo. As duas metades são fixas e só a ordem dentro
// delas muda: assim um desafio só volta depois de pelo menos meia volta.
function daVez(total,seed,sal){
 const volta=Math.floor(seed/total),meio=Math.ceil(total/2),todos=mix([...Array(total).keys()],random(sal));
 return [todos.slice(0,meio),todos.slice(meio)].flatMap((b,i)=>mix(b,random((volta*7907+i*3571+sal)%2147483646)))[seed%total]
}
function sorteioClassico(k,seed){return k===1?JOGOS_ESC[daVez(JOGOS_ESC.length,seed,4111)]:CAMPANHAS[daVez(CAMPANHAS.length,seed,7253)]}
const periodo=c=>{const y=CAMPANHAS.filter(t=>t.c===c).map(t=>t.year);return Math.min(...y)+' a '+Math.max(...y)};
const comPais=(n,p)=>clubeComEscudo(siglaDe(n)||CODIGO_NA_TACA[n]||n,n)+(p?' <small class="pais">'+comEmblema('pais',p,p)+'</small>':'');
// Campeão na lista de palpites: o país decide o escudo, mas não aparece.
const paisCampeao=n=>CAMPANHAS.find(x=>x.winner===n)?.pais,campeaoComEscudo=n=>comPais(n,paisCampeao(n)).replace(/ <small class="pais">.*<\/small>$/,'');

// ---------- busca: uma linha por jogador, com nome completo e ano. Só ficam juntos os homônimos que a base não sabe separar.
// Na Escalação vale o nome, como sempre valeu: escolher um homônimo do titular também acerta.
let listaNomes=null,pedidoNomes=null;
function carregarNomes(){
 if(listaNomes)return Promise.resolve();
 return pedidoNomes??=new Promise((ok,erro)=>{
  const pronto=()=>{
   const m=new Map();
   for(const [id,nome,completo,ano,...outros] of [...NOMES,...NOMES_SEM_FICHA]){
    const c=norm(nome)||nome,igual=c+'|'+norm(completo||'')+'|'+(ano||'');let r=m.get(igual);
    if(!r)m.set(igual,r={nome,c,ids:[],chaves:new Map([[c,0]]),completo,ano,fama:0});
    r.fama=Math.max(r.fama,isHB&&byId[id]?.count||0);
    r.ids.push(id);for(const x of [completo,...outros])if(x&&!r.chaves.has(norm(x)))r.chaves.set(norm(x),x===completo?0:x);
   }
   listaNomes=[...m.values()].map(r=>({...r,outros:r.chaves,chaves:[...r.chaves.keys()]}));ok()
  };
  if(typeof NOMES!=='undefined')return pronto();
  const t=document.createElement('script');t.src='nomes.js';t.onload=pronto;t.onerror=()=>{pedidoNomes=null;erro(Error('nomes.js'))};document.head.append(t)
 })
}
function buscarNomes(q){
 const t=norm(q);if(t.length<2)return [];
 const nota=r=>r.c===t?0:r.chaves.includes(t)?1:r.c.startsWith(t)?2:r.chaves.some(x=>x.startsWith(t))?3:4;
 return listaNomes.filter(r=>r.chaves.some(x=>x.includes(t))).map(r=>[nota(r),r]).sort((a,b)=>a[0]-b[0]||(a[1].c===b[1].c?b[1].fama-a[1].fama:a[1].nome.localeCompare(b[1].nome,'pt-BR'))).map(x=>x[1])
}

// apelido que explica por que o nome apareceu, quando a busca não está no nome nem no nome completo
function apelidoAchado(r,q){
 const t=norm(q);if(r.c.includes(t)||norm(r.completo||'').includes(t))return '';
 const k=r.chaves.find(x=>r.outros.get(x)&&x.includes(t));return k?'também '+r.outros.get(k):''
}

// ---------- Escalação
// Na tela vale o nome da base, igual ao dos outros jogos. O nome que saiu na súmula continua sendo aceito.
const nomeVaga=v=>isHB&&v[2]>0&&byId[v[2]]?.n||v[1];
const acerta=(r,vaga)=>r.ids.includes(vaga[2])||r.c===norm(vaga[1])||r.c===norm(nomeVaga(vaga));
const restam=()=>CHANCES-(s.gastas||0);
// Ver dois jogadores (pedido do Marcos, 23/12/2026): uma vez por partida, dois titulares que ainda faltam entram no campinho. Não gastam erro e não valem ponto.
const viuVaga=i=>!!s.vistos?.includes(i),vagasAbertas=()=>g.x.map((_,i)=>i).filter(i=>!s.picks[i]&&!viuVaga(i));
function verDois(){
 if(s.done||s.vistos||vagasAbertas().length<3)return;
 s.vistos=mix(vagasAbertas(),random(s.seed*97+11)).slice(0,2);s.ajuda=1;if(viuVaga(selected))selected=null;focarCampo=true;save();render();toast(s.vistos.map(i=>nomeVaga(g.x[i])).join(' e ')+' começaram jogando.','ok')
}
function pecaPlacar(){
 const [a,b]=g.p,p=g.pen;
 return '<div class="placar-do-jogo"><div class="confronto" role="img" aria-label="'+esc(g.m+' '+a+' a '+b+' '+g.v)+'">'+timeDoJogo(g,g.m)+placa(a)+'<i>x</i>'+placa(b)+timeDoJogo(g,g.v)+'</div><p class="ficha-do-jogo">'+emblemaDaCopa(g)+' '+g.y+', '+esc(g.f)+(p?'. Nos pênaltis, '+p[0]+' a '+p[1]:'')+'</p>'+(s.done?'<p class="fonte">'+link(g.s[1],'Conferir a escalação')+', '+esc(g.s[0])+'</p>':'')+'</div>'
}
const ARTIGO_A=new Set('Juventus|Inter de Milão|Roma|Lazio|Fiorentina|Sampdoria|Atalanta|Udinese|Salernitana|Reggina|Cremonese|Estrela Vermelha|Alemanha|Argentina|Itália|Inglaterra|Suécia|Holanda|Dinamarca|Bulgária|República Tcheca|França|Croácia|Turquia|Coreia do Sul|Grécia|Rússia|Espanha|Bélgica'.split('|'));
const artigo=n=>ARTIGO_A.has(n)?'a':'o',noTime=n=>n==='Portugal'?'em Portugal':'n'+artigo(n)+' '+n,doTime=n=>n==='Portugal'?'de Portugal':'d'+artigo(n)+' '+n,peloTime=n=>n==='Portugal'?'por Portugal':'pel'+artigo(n)+' '+n;
const dataBr=d=>new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}).format(new Date(d+'T12:00:00Z'));
function linhasCampo(){
 const pos=(...c)=>g.x.map((v,i)=>[v,i]).filter(([v])=>c.includes(v[0])).map(x=>x[1]);
 return [pos('ATA'),pos('MEI'),pos('MC'),pos('VOL'),[...pos('LE'),...pos('ZAG','DEF','LAT'),...pos('LD')],pos('GOL')].filter(l=>l.length)
}
function vaga(i){
 const p=g.x[i][0],nome=nomeVaga(g.x[i]),v=viuVaga(i),ok=s.picks[i]||v,[longo,curto]=VAGAS[p],dica=s.dicas?.[i];
 const texto=ok||s.done?esc(nome):dica?esc(pista(nome)):'';
 return '<button data-i="'+i+'" class="slot '+(v?'good visto':ok?'good':s.done?'alt':'')+(dica&&!ok&&!s.done?' com-dica':'')+(!ok&&!s.done&&i===selected?' escolhida':'')+'" '+(ok||s.done?'disabled':'onclick="escalar('+i+')"')+' aria-label="'+longo+' · '+(ok||s.done?esc(nome)+(v?', mostrado pela ajuda':''):'vaga aberta')+'"><small>'+curto+'</small>'+(ok||s.done?foto(g.x[i][2],'aberta','h'):'')+'<b>'+texto+'</b></button>'
}
const pista=n=>n.split(' ').map(w=>w[0]+'•'.repeat(Math.max(1,w.length-1))).join(' ');
function escalacao(){
 carregarNomes().catch(()=>{});
 const usadas=s.gastas||0,errados=s.tries.map(esc);
 const lado='<div class="lado-do-jogo">'+pecaPlacar()+'<div class="conta-erros"><div class="erros">'+placa(usadas,'','gasto')+' de '+CHANCES+' erros</div>'+(errados.length?'<ul class="riscados">'+errados.map(n=>'<li>'+n+'</li>').join('')+'</ul>':'')+'</div></div>';
 return (s.done?'':campoPalpite('Quem começou '+esc(noTime(g.t))+'?','Nome ou apelido',s.vistos||vagasAbertas().length<3?'':'<button class="light ver-dois" onclick="verDois()" aria-label="Ver dois jogadores que começaram jogando. Uma vez por partida">Ver <span>dois jogadores</span><span>2 nomes</span></button>').replace(/<\/div>$/,'<div class="dica-vaga">'+dicaVaga()+'</div></div>'))+lado+
 '<div class="pitch campo" style="--linhas:'+linhasCampo().length+'">'+linhasCampo().map(l=>'<div>'+l.map(vaga).join('')+'</div>').join('')+'</div>'
}
// Tocar numa vaga serve só para pedir a dica dela. O palpite é digitado no alto, em qualquer ordem.
function escalar(i){
 selected=selected===i?null:i;
 document.querySelectorAll('.campo .slot').forEach(b=>b.classList.toggle('escolhida',+b.dataset.i===selected));
 $('.dica-vaga').innerHTML=dicaVaga()
}
function dicaVaga(){
 if(selected===null||s.picks[selected]||viuVaga(selected)||!g.x[selected])return '';
 const vaga='<span>'+VAGAS[g.x[selected][0]][0]+'</span>: ';
 return vaga+(s.dicas?.[selected]?'Pista: <b>'+esc(pista(nomeVaga(g.x[selected])))+'</b>':restam()>1?'<button class="text" onclick="pedirDica()">Pedir a inicial do nome (conta como erro)</button>':'sem erro sobrando para pista')
}
let achados=[];
function nomesNaTela(){
 const q=$('#query').value;if(norm(q))$('#feedback').textContent='';
 if(norm(q).length<2)return mostrarLista('');
 if(!listaNomes){mostrarLista('<p class="carregando">Carregando jogadores…</p>');return void carregarNomes().then(()=>$('#query')&&nomesNaTela()).catch(()=>mostrarLista('<p>A lista de jogadores não carregou.</p><p><button class="light" onclick="nomesNaTela()">Tentar de novo</button></p>'))}
 achados=buscarNomes(q);
 mostrarLista(achados.length?achados.slice(0,20).map((r,i)=>'<button class="row" onclick="palpiteEscalacao('+i+')">'+pessoa(r.ids.length>1?0:r.ids[0],'<b>'+esc(r.nome)+'</b><small>'+(r.ids.length>1?esc([r.ids.length+' jogadores com esse nome'+(r.ano?', de '+idadeDe(0,r.ano):', sem ficha completa na base'),apelidoAchado(r,q)].filter(Boolean).join(', ')):esc([r.completo,r.ano&&idadeDe(r.ids[0],r.ano),apelidoAchado(r,q)].filter(Boolean).join(', ')))+'</small>','jogo','h')+'</button>').join('')+(achados.length>20?'<p>Digite mais letras para refinar.</p>':''):'<p>Nenhum jogador com esse nome na base. Tente outro.</p>')
}
function palpiteEscalacao(n){
 // Vale o nome, não a posição: quem foi titular entra direto na vaga dele.
 const r=achados[n],certos=g.x.map((v,j)=>j).filter(j=>acerta(r,g.x[j])),alvo=certos.find(j=>!s.picks[j]&&!viuVaga(j));
 if(certos.length&&alvo===undefined)return recusar(r.nome+' já está no time.');
 if(alvo===undefined&&s.tries.includes(r.nome))return recusar('Você já tentou esse nome.');
 focarCampo=true;
 if(alvo!==undefined){
  s.picks[alvo]=g.x[alvo][2];if(selected===alvo)selected=null;save();
  if(!vagasAbertas().length)return finish(true);
  render();return toast(nomeVaga(g.x[alvo])+' começou jogando.','ok')
 }
 s.tries.push(r.nome);gastar(r.nome+' não começou jogando.')
}
function gastar(texto){
 s.gastas=(s.gastas||0)+1;save();
 if(restam()<=0){finish(false);return undefined}
 render();$('#feedback').textContent=texto+' '+(restam()===1?'Mais um erro e acaba.':'Você ainda pode errar '+restam()+'.')
}
function pedirDica(){if(restam()<2)return;(s.dicas??={})[selected]=1;gastar('Pista dada.')}

// ---------- Caminho da Taça
function taca(){
 const ate=s.done?4:s.tries.length;
 const linha=([adv,pais,pl,pen,obs],i)=>{
  const fase=['Oitavas','Quartas','Semifinal','Final'][i];
  if(ate<i)return '<div class="row"><div><small>'+fase+'</small><b>Por revelar</b></div><div>—</div></div>';
  return '<div class="row"><div><small>'+fase+'</small><b>'+(adv?comPais(adv,pais):'Sem adversário')+'</b></div><div>'+(pl.length?pl.join(' e '):'')+(pen?'<small>'+pen+' nos pênaltis</small>':'')+(obs?'<small>'+esc(obs)+'</small>':'')+'</div></div>'
 };
 return (s.done?'':campoPalpite('Quem foi o campeão?','Digite ou escolha o clube',extra()))+'<div class="between copa"><h3>'+emblema('liga',g.c,{rotulo:COPAS[g.c]})+'</h3><span>Gols do campeão primeiro</span></div>'+g.matches.map(linha).join('')+previous()+
 (s.done?'<div class="fim-copa"><h2 class="champion">'+comPais(g.winner,g.pais)+' '+g.year+'</h2><p>'+link(g.source,'Conferir a campanha')+'</p></div>':'')
}
// Lista de campeões daquela copa, para o palpite do Caminho da Taça. Aparece inteira ao tocar no campo.
function clubesNaTela(q){
 const t=norm(q),ls=[...new Set(CAMPANHAS.filter(x=>x.c===g.c).map(x=>x.winner))].filter(n=>norm(n).includes(t)).sort((a,b)=>a.localeCompare(b,'pt-BR'));
 mostrarLista(ls.map(n=>'<button class="row" '+(s.tries.includes(n)?'disabled':'')+' data-nome="'+esc(n)+'" onclick="focarCampo=true;clue(this.dataset.nome)">'+campeaoComEscudo(n)+(s.tries.includes(n)?'<small>Já tentou</small>':'')+'</button>').join('')||'<p>Nenhum campeão com esse nome.</p>')
}
function fontesClassicos(){
 const f=c=>'<details><summary>'+comEmblema('liga',c,COPAS[c])+' · '+periodo(c)+'</summary><div class="years">'+CAMPANHAS.filter(t=>t.c===c).map(t=>link(t.source,t.year)).join(' ')+'</div></details>';
 return '<h3>Escalação</h3><p>'+JOGOS_ESC.length+' escalações de '+new Set(JOGOS_ESC.map(e=>e.d+e.m)).size+' jogos: finais da Champions e finais e semifinais da Copa do Mundo e da Eurocopa, de 1990 a 2026. Cada resultado leva à página de onde saíram os 11 titulares: Wikipédia ou RSSSF. Na Copa e na Eurocopa, quando a fonte não separa zagueiro e lateral, a vaga aparece como defensor.</p><h3>Caminho da Taça</h3><p>O caminho dos campeões da Champions, da Copa do Mundo, da Eurocopa, da Europa League (até 2009, Copa da Uefa), da Recopa e da Conference. O jogo sorteia '+MotorTaca.PC.length+' das '+CAMPANHAS.length+' edições de 1990 a 2026. São os quatro últimos mata-matas; nas Eurocopas com menos de quatro, entram jogos da fase de grupos. Ficam de fora as edições em que faltam quatro adversários com placar. Os quatro intrusos são adversários de outros campeões, em anos próximos. Os placares vieram da Wikipédia.</p>'+['ucl','copa','euro','uel','recopa','uecl'].filter(c=>CAMPANHAS.some(x=>x.c===c)).map(f).join('')
}
