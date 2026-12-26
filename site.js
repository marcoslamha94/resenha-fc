const $=s=>document.querySelector(s), app=$('#app'), modal=$('#modal'), fmt=n=>n.toLocaleString('pt-BR');
const icons={game:'M7 6h10c3 0 4 5 5 12 0 3-3 3-6-2H8c-3 5-6 5-6 2C3 11 4 6 7 6ZM6 11h4M8 9v4m7-1h.2M18 10h.2',chart:'M3 21V12h4v9zM10 21V4h4v17zM17 21V9h4v12z',book:'M12 6c-3-2-6-2-10-1v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3h.01',calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M7 14h1m4 0h1m3 0h1M7 17h1m4 0h1',train:'m4 8 12 12m-14-9 5-6m10 14 5-6M8 2 2 8m14 14 6-6M6 11l5-5 7 7-5 5z',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',close:'M5 5l14 14M19 5 5 19',check:'m5 12 5 5L20 6',fire:'M13 2c1 7-3 6 0 11 2-1 3-3 3-5 7 7 3 14-4 14S2 14 7 9c0 2 1 3 1 3-1-5 4-6 5-10Z',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',play:'M7 4v16l13-8z'};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const games=[
 ['Grid Brasil','Encontre quem jogou pelos dois clubes de cada cruzamento.','Escolha uma casa e digite, no alto, um atleta com passagem pelos dois clubes. São nove palpites para as nove casas: nome errado também gasta um. Cada jogador vale uma vez só.'],
 ['Escalação','Monte o time que começou jogando em uma partida marcante.','Digite quem começou jogando. Acertou, ele entra na posição certa do campinho. Com '+CHANCES+' erros, acaba. Tocar numa vaga mostra a inicial do nome e conta como erro. Uma vez por partida, dá para ver dois jogadores que começaram jogando: eles não contam como erro nem valem ponto.'],
 ['Por onde andei?','Descubra o jogador pelas pistas dos clubes da carreira.','Descubra quem atuou pelos quatro clubes. Eles aparecem um por vez, na ordem em que ele jogou. Errar ou passar traz o próximo clube e tira um ponto. No último, resta um palpite. Vale qualquer jogador que tenha passado pelos quatro.'],
 ['Bingo Brasileiro','Combine os jogadores sorteados com os clubes da cartela.','Marque um clube em que o atleta atuou ou pule para o próximo. Os nomes que você pulou voltam. Complete as 12 casas com jogadores distintos. Erros e pulos entram no resultado. Toque em uma casa marcada para liberá-la.'],
 ['Caminho da Taça','Reconheça o campeão pelos confrontos até o título.','Descubra quem venceu aquela Copa do Brasil, Libertadores ou Sul-Americana. Cada erro ou pista extra revela outra fase e reduz um ponto dos quatro possíveis. Os gols do campeão vêm primeiro.'],
 ['O Infiltrado','Um dos quatro veste a camisa, mas é de outro clube. Quem?','Os quatro entram com a mesma camisa, e um deles está disfarçado. Toque no único jogador que não faz parte do '+(isEl?'elenco indicado.':'grupo do clube na temporada indicada.')+(isHB?' Cuidado: ele pode ter jogado no clube em outro ano.':'')+' Acerte as três rodadas para vencer.'],
 ['Conexões','Junte os 16 jogadores em quatro grupos com algo em comum.','Cada grupo tem quatro jogadores com algo em comum: clube, clássico, país, final, época ou nome. Escolha quatro e toque em Juntar. Encontre os quatro grupos antes de cometer quatro erros. Ver os temas não conta como erro, mas o resultado sai como "com ajuda".'],
 ['Quem Jogou Comigo?','A cada rodada entra um companheiro dele, e você dá um chute.','São cinco rodadas. Em cada uma entra um jogador que atuou com o craque misterioso, e você tem um chute. Errou ou passou, entra o próximo e a vitória passa a valer um ponto a menos. Na quinta rodada, é o último chute.']
];
if(isEl){
 games[3][1]='Combine cada jogador com seu elenco da Série A ou B.';
 games[3][2]='Marque o clube do jogador no elenco de referência ou pule para o próximo. Nomes pulados voltam. Erros e pulos entram no resultado. Toque em uma casa preenchida para liberá-la.';
 games[0][2]+=' Só valem passagens com jogos no histórico selecionado do Elencando.';
 games[2][2]+=' Valem os históricos de atletas do Elencando, inclusive de outras temporadas.';
}
if(isHB){
 CHAMADA[5]='Três eram do clube nesse ano. Um, não.';
 games[0][2]+=' Vale qualquer época, com pelo menos um jogo profissional registrado. São os 20 principais clubes do Brasil e 10 da América do Sul.';
 games[2][2]+=' As pistas incluem clubes do exterior.';
 games[3][2]=games[3][2].replace('atuou','atuou, em qualquer época,');
}
games.push(...Novos.cartoes);
const switchSource=()=>'<div class="base"><span>Base de jogadores</span><select aria-label="Base de jogadores" onchange="location.href=location.pathname+this.value+location.hash"><option value="?base=historica" '+(isHB?'selected':'')+'>Histórica, 1990 a 2026</option><option value="?base=elencando" '+(isEl?'selected':'')+'>Elencando, Séries A e B</option><option value="?base=cartola" '+(!isEl&&!isHB?'selected':'')+'>caRtola, Série A 2018–25</option></select></div>';
const slugs=['grid','escalacao','carreira','bingo','taca','infiltrado','conexoes','companheiros',...Novos.IDS],abbr={nd:'N/D',gol:'GOL',lat:'LAT',zag:'ZAG',mei:'MEI',ata:'ATA'};
const esc=v=>String(v).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
// aba: Diário ou Treino, a que a pessoa escolheu na entrada. Jogar um treino por dentro de um jogo não muda a aba: quem volta encontra os cartões como estavam.
let mode=isHB?'dia':'treino',aba=mode,k=-1,g,s,key,selected,trainSeed=0,cache={},tm;
const dateKey=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date());
const dateTitle=(d=new Date())=>new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'numeric',month:'long',year:'numeric'}).format(d);
// Data da partida aberta: depois da meia-noite, ela continua sendo a do dia em que começou.
// 1x1: {id, ordem, semente, dia, n} enquanto a partida aberta é de um duelo. O jogo roda como um treino com o número do duelo, igual para os dois.
let duelo=null;
const dataDaPartida=()=>new Date(key.slice(0,10)+'T12:00:00-03:00');
const dayNum=()=>Math.floor(Date.parse(dateKey())/86400000);
const prefixo=isHB?'resenha.h1.':isEl?'resenha.el1.':'resenha.2.',nomeBase=isHB?'Base histórica':isEl?'Elencando':'caRtola';
function get(id){try{return JSON.parse(localStorage.getItem(prefixo+id))||cache[id]}catch{return cache[id]}}
function set(id,obj){cache[id]=obj;try{localStorage.setItem(prefixo+id,JSON.stringify(obj))}catch{}}
// Quem já jogava com o Elencando leva as estatísticas para a base histórica, uma única vez.
if(isHB)try{const antes=localStorage.getItem('resenha.el1.hist');if(antes&&!localStorage.getItem(prefixo+'hist'))localStorage.setItem(prefixo+'hist',antes)}catch{}
// Uma partida salva só é reaberta se as regras e os dados do sorteio ainda forem os mesmos.
// O diário guarda o próprio desafio (s.d) e não depende da base: só uma mudança de regra o reinicia, e nunca depois de concluído.
const REGRA=[3,3,2,2,3,3,3,2],versao=i=>novoEm(i)?'n'+Novos.versao(i)+(i===3&&mode!=='dia'?'|só Brasil, Boca e River':''):REGRA[i]+(mode==='dia'?'':i===6?(isHB?'|'+HB.gerado:'')+'|só com foto, '+(TEM_FOTOS?FOTOS.total:0):i===1?'|'+JOGOS_ESC.length:i===4?'|'+CAMPANHAS.length:i===7?(colegasValendo()?'|historica':''):isHB?'|'+HB.gerado+(i===2?'|passagem por passagem, só conhecidos':i===5?'|outra época':''):'');
// O Grid (0), o Bingo (3), o Caminho da Taça (4) e O Infiltrado (5) do dia que começaram na regra antiga terminam na regra antiga: quem diz qual é o formato do desafio guardado.
// O treino do Grid, o do Caminho da Taça e o do Infiltrado que ficaram abertos na regra antiga também terminam nela. Do 8 em diante, quem diz é o próprio jogo (Novos.noMeio).
function partida(id,i){const x=get(id);if(!x)return;return !id.startsWith('treino')&&(x.done||ANTIGA[i]?.(x.d)&&String(x.v)===String(REGRA[i]))||(i===4||(i===0||i===5)&&isHB)&&!x.done&&id.startsWith('treino')&&String(x.v)===REGRA[i]+'|'+(i===4?CAMPANHAS.length:i?HB.gerado+'|outra época':HB.gerado)||i>=8&&Novos.noMeio(i,x)||String(x.v||1)===versao(i)?x:undefined}
// nv: o jogo aberto é dos novos (zz_claude_novos.js e companhia). Do 8 em diante, sempre. O Grid (0), o Bingo (3) e a Peneira (5), só na base histórica, e o Caminho da Taça (4), quando o desafio está no formato novo; no treino, sempre.
let nv=false;
// No Grid, o desafio novo traz 'c:' antes do nome do clube; o antigo só tem códigos de clube.
const ANTIGA={0:d=>!!d&&!d.flat().some(x=>x.startsWith('c:')),3:d=>typeof d?.[0]?.[0]==='string',4:d=>typeof d==='string',5:d=>Array.isArray(d?.[1]?.[0])},novoEm=(i,st)=>i>=8||((i===0||i===3||i===5)&&isHB||i===4)&&(st?String(st.v)[0]==='n':mode!=='dia'||!ANTIGA[i](diaFixo(dateKey())?.[i]));
// Índice 5: Peneira ou O Infiltrado, no nome, no escudo e no texto da entrada. Com o jogo aberto, quem diz é a partida; fora dele, o dia ou o treino.
const temPeneira=()=>k===5&&s?nv:novoEm(5);
{const [n,t]=games[5];for(const [i,f] of [[0,()=>temPeneira()?'Peneira':n],[1,()=>temPeneira()?'Uma régua que sobe três vezes. Tire quem não passa.':t]])Object.defineProperty(games[5],i,{get:f,enumerable:true});const antes=LOGOS[5];Object.defineProperty(LOGOS,5,{get:()=>temPeneira()?LOGO_PENEIRA:antes})}
const pistasDe=st=>st?.d?.[1]?.length||(k===2&&g?.teams?.length)||mode==='dia'&&diaFixo(dateKey())?.[2]?.[1].length||(isHB?6:4);
const EXTENSO='Quatro Cinco Seis Sete Oito Nove Dez Onze Doze Treze Quatorze Quinze Dezesseis Dezessete Dezoito Dezenove Vinte'.split(' ');
const chamadaDe=i=>i>=8||ANTIGA[i]&&novoEm(i)?Novos.chamada(i):i===1&&(k===1&&s?.vagas?s.vagas===12:tecnicoValendo())?'Quem jogou e quem era o técnico?':i===2?(EXTENSO[pistasDe()-4]||pistasDe())+(porPassagem()?' passagens, um jogador.':' clubes, um jogador.'):CHAMADA[i];
// Por onde andei?: de 25/12/2026 em diante, e no treino, a carreira inteira desde o clube que revelou o jogador. Antes, seis clubes dela.
// De 26/12/2026 em diante, e no treino, passagem por passagem: quem saiu e voltou tem o clube de novo.
const porPassagem=()=>isHB&&typeof PASSAGENS!=='undefined'&&(mode!=='dia'||(s?.d&&k===2?key.slice(0,10):dateKey())>='2026-12-26');
const carreiraInteira=()=>isHB&&(mode!=='dia'||(s?.d&&k===2?key.slice(0,10):dateKey())>='2026-12-25');
const diaFixo=dia=>isHB&&typeof DIAS_FIXOS!=='undefined'?DIAS_FIXOS.dias[dia]:undefined;
// Partidas de mais de 45 dias saem do navegador. O histórico com os resultados fica.
try{const limite=new Date(Date.now()-45*864e5).toISOString().slice(0,10);for(const c of Object.keys(localStorage))if(c.startsWith(prefixo)&&/^\d{4}-\d\d-\d\d\./.test(c.slice(prefixo.length))&&c.slice(prefixo.length,prefixo.length+10)<limite)localStorage.removeItem(c)}catch{}
function save(){set(key,s)}
function daily(i){return isHB&&!foraDoDia(i)?partida(dateKey()+'.'+i,i):undefined}
// Jogo de roda (Modo resenha): não tem desafio do dia nem entra na conta e nas estatísticas.
const foraDoDia=i=>i>=8&&Novos.grupo(i),DO_DIA=games.map((_,i)=>i).filter(i=>!foraDoDia(i));
function clearNotice(){const el=$('#toast');clearTimeout(tm);el.classList.remove('on');tm=setTimeout(()=>{el.textContent=''},250)}
function toast(t,tipo=''){const el=$('#toast');clearTimeout(tm);el.dataset.tipo=tipo;el.textContent=t;el.classList.add('on');tm=setTimeout(clearNotice,2600)}
function openBox(title,html){modal.innerHTML='<div class="between"><h2>'+title+'</h2><button class="help" aria-label="Fechar" onclick="modal.close()">'+icon('close')+'</button></div>'+html;if(!modal.open)modal.showModal()}
modal.addEventListener('click',e=>{if(e.target===modal&&e.clientX!==0){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}})
const regrasDe=i=>i===1&&(k===1&&s?.vagas?s.vagas===12:tecnicoValendo())?'Digite quem começou jogando e quem era o técnico. Acertou, o nome entra no lugar certo do campinho; o técnico fica na área técnica, ao lado do goleiro. São 12 nomes. Com '+CHANCES+' erros, acaba. Tocar numa vaga mostra a inicial do nome e conta como erro. Uma vez por partida, dá para ver dois jogadores que começaram jogando: eles não contam como erro nem valem ponto.':i===2&&porPassagem()?'A carreira aparece passagem por passagem, na ordem, a partir do clube que revelou o jogador. Se ele saiu e voltou, o clube aparece de novo. São de '+MIN_CLUBES+' a '+MAX_PASSAGENS+' passagens, todas com jogo dele. Errar ou passar traz a próxima e tira um ponto. Na última, resta um palpite. Vale qualquer jogador que tenha passado por todos os clubes.':i===2&&carreiraInteira()?'Os clubes da carreira aparecem um por vez, na ordem, a partir do primeiro, o que revelou o jogador. São de '+MIN_CLUBES+' a '+MAX_CLUBES+', todos os que têm jogo dele registrado na nossa base. Errar ou passar traz o próximo clube e tira um ponto. No último, resta um palpite. Vale qualquer jogador que tenha passado por todos eles.':i===2&&pistasDe()!==4?games[2][2].replaceAll('quatro','seis'):i===7&&colegasValendo()?regrasColegas():i>=8||ANTIGA[i]&&(k===i?nv:novoEm(i))?Novos.resumo(i):games[i][2];
const regras=i=>regrasDe(i)+(i===2?' O botão Dicas mostra, debaixo de cada clube, os anos em que ele esteve lá, e não tira ponto.':'');
function help(){openBox(k>=0?games[k][0]:'Como jogar',k>=0&&nv?Novos.regras(k):k>=0?'<p>'+regras(k)+'</p><p>'+scope(k)+'</p>':'<p>No modo diário, todo mundo recebe os mesmos desafios. As rodadas mudam à meia-noite de Brasília. No treino, você pode jogar quantas vezes quiser, sem alterar as estatísticas.</p>'+games.map((a,i)=>'<h3>'+a[0]+'</h3><p>'+regras(i)+'</p>').join('')+'<p>O progresso fica neste navegador.</p>')}
const link=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+'</a>';
function info(){openBox('Dados e fontes',creditosClubes()+'<h3>Base histórica, 1990 a 2026</h3><p>'+(isHB?fmt(players.length)+' jogadores e '+fmt(HB.clubes.length)+' clubes do Brasil e do exterior. ':'')+'Reúne o Elencando, o caRtola, a Wikipedia, o Wikidata, o Transfermarkt e o BeSoccer. Vale a passagem profissional com pelo menos um jogo. Quando só uma fonte registra a passagem, a ficha avisa.</p><p>A cobertura é melhor a partir de 2010 e ainda há carreiras com lacunas. O número de jogos é o mínimo comprovado, não o total oficial. Os sorteios usam quem tem carreira sem lacuna conhecida, e as respostas aceitam toda a base.</p><p>Textos da '+link('https://en.wikipedia.org','Wikipedia')+' sob '+link('https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br','CC BY-SA 4.0')+' e dados do '+link('https://www.wikidata.org','Wikidata')+' sob CC0.</p><h3>Elencando, Séries A e B</h3><p>O '+link('https://www.elencando2027.com.br','Elencando')+' organiza os clubes pelas divisões de planejamento de 2027. Os elencos de referência são de 2026. O Bingo e O Infiltrado usam o cadastro dos 40 clubes, sem exigir uma atuação.</p><p>O Grid e o Por onde andei? usam passagens com jogos positivos nas tabelas de carreira do Elencando. Atléticos, jogadores homônimos e apelidos são diferenciados por cadastro. O histórico pode ser parcial. O acervo mostra a fonte por clube e não soma as contagens de diferentes fontes.</p><h3>'+emblema('liga','bra',{rotulo:'Brasileirão, Série A'})+'</h3><p>De 2018 a 2025, usamos '+link('https://github.com/henriquepgomide/caRtola/tree/ab6cda60b6668ae0da79caec3800285b45b5cfc4/data/01_raw','arquivos de rodadas do caRtola')+' de Henrique Pinto Gomide e colaboradores. '+link('licenca-cartola.txt','Licença MIT')+'.</p><p>Quando disponível, usamos o indicador de entrada em campo. Nas demais rodadas, inferimos a participação pelo aumento de jogos no mesmo clube, pela primeira partida na rodada inicial ou, em 2018–19, por ações registradas com pontuação não nula. São indícios sujeitos a lacunas. O clube atual, a base e outras competições não bastam. A posição segue o Cartola.</p><h3>Novos desafios</h3><p>O Infiltrado usa a base selecionada e os 20 principais clubes do Brasil. Na base histórica, valem os jogadores que passaram o ano inteiro em um único clube, com passagem confirmada, e o infiltrado já foi ou ainda vai ser do clube, mas em outro ano. No caRtola, valem os registros de um único clube na temporada indicada. Evitamos nomes repetidos na mesma temporada.</p><p>As Conexões juntam temas de clube, clássico, país, nacionalidade, final, ano de nascimento e nome. Cada jogador só serve para um dos quatro grupos, segundo a base. Quem não tem o dado cadastrado fica fora do tema.</p><p>Quem Jogou Comigo? usa a base histórica, de 1990 até hoje, em qualquer base escolhida. Um companheiro só entra com prova: os dois foram titulares no mesmo jogo, entraram em campo pelo clube na mesma rodada, foram à mesma Copa pelo Brasil ou estavam no elenco no mesmo período, com 20 jogos ou mais de cada um. Tempo emprestado a outro clube não conta. Cada desafio tem uma só resposta: conferimos se outro jogador da base dividiu equipe e ano com os cinco. No Difícil, isso vale para quaisquer cinco das seis cartas, e o falso não tem nenhum ano em comum com o craque, nem em passagem ainda não confirmada. Cada linha do resultado leva à fonte.</p>'+fontesClassicos()+Novos.fontes()+fontesFotos()+'<p>Os nomes de clubes foram padronizados.</p><p>Letras Londrina Solid e Signika, com '+link('zz_claude_letras-OFL.txt','licença aberta')+'.</p>')}
function scope(i){if(i>=8)return '';if(i===7&&colegasValendo())return 'Base histórica, 1990 a '+COMPANHEIROS.gerado.slice(0,4);if(i===7)return 'caRtola, Série A de 2023 a 2025';if(i===6)return (isHB?'Base histórica':isEl?'Elencando':'caRtola, Série A de 2018 a 2025')+', Temas variados';if(i===5)return isHB?'Base histórica, '+(g?.year||'2013 a 2026'):isEl?'Elencando, Elencos de 2026':'caRtola, Série A de '+(g?.year||'2018 a 2025');if(i===1)return 'Jogos marcantes de 1990 a 2026';if(i===4)return g?.c&&k===4?COPAS[g.c]+', '+periodo(g.c):'Copa do Brasil, Libertadores e Sul-Americana, 1990 a 2026';return isHB?'Base histórica, 1990 a 2026':isEl?([0,2].includes(i)?'Elencando, Histórico de carreira':'Elencando, Elencos de 2026, Divisões de 2027'):'Brasileirão Série A, 2018 a 2025'}
// A entrada separa os jogos pelo que a pessoa faz. O índice de cada jogo não muda nunca: ele é a chave do progresso salvo. Jogo que ninguém pôs num grupo cai no último.
const NOVOS=games.map((_,i)=>i).filter(i=>i>=14),SETORES=[
 ['Puxe pela memória','Memória','grid escalacao carreira companheiros passa-o-bastao taca duelo-lado-b vale-a-posicao duelo-dos-dez'],
 ['Ache o intruso','Intruso','infiltrado campo-minado quantos-sao agente-duplo escalacao-adulterada portaria coletiva modo-resenha'],
 ['Tabuleiro e mira','Tabuleiro','cerca-lourenco resta-um coruja bola-da-vez cera piramide'],
 ['Mesa de boteco','Boteco','bingo bingo-do-seu-ze bingo-na-esteira domino-de-boteco efeito-domino truco-do-boleiro paciencia rouba-monte par-ou-impar deixa-que-eu-deixo stop-da-resenha'],
 ['Monte e combine','Combine','grid-as-avessas conexoes tema-secreto tabelinha o-professor-quer troca-de-figurinha passarinho entrosamento vestiario'],
 ['Arrisque o palpite','Palpite','bate-onde duvido gangorra sobe-sem-cair bolao-retro faro-de-empresario camarote que-ano envelope-fechado termometro quente-contra-o-ze']
].map(([nome,curto,l])=>({nome,curto,l:l.split(' ').map(x=>slugs.indexOf(x)).filter(i=>i>=0)}));
{const soltos=games.map((_,i)=>i).filter(i=>!SETORES.some(x=>x.l.includes(i)));if(soltos.length)SETORES.push({nome:'Mais jogos',curto:'Mais',l:soltos})}
function setMode(m){if(!isHB)m='treino';if(m===mode)return;aba=mode=m;home();$('.switch [aria-pressed=true]')?.focus({preventScroll:true})}
// Jogo que só tem ganhar ou perder: um nome para descobrir, um rival para bater ou um arranjo que fecha ou não fecha. No cartão, depois de jogado, sai a palavra. Os outros contam acertos ou pontos, e lá o número diz alguma coisa.
const SO_RESULTADO=new Set('carreira companheiros gangorra domino-de-boteco duvido passa-o-bastao truco-do-boleiro agente-duplo o-professor-quer tabelinha troca-de-figurinha bingo-do-seu-ze bate-onde cerca-lourenco rouba-monte par-ou-impar deixa-que-eu-deixo passarinho que-ano envelope-fechado vestiario duelo-lado-b duelo-dos-dez quente-contra-o-ze'.split(' ').map(x=>slugs.indexOf(x)));
function placarDoCartao(i,st){
 if(SO_RESULTADO.has(i)||i===5&&novoEm(5,st))return '<span class="pontos">'+placa(st.win?'Ganhou':'Perdeu',st.win?'ganhou':'perdeu')+'</span>';
 return '<span class="pontos" role="img" aria-label="'+fmt(st.points)+deQuanto(i,st)+'">'+placa(fmt(st.points))+deQuanto(i,st)+'</span>'
}
// A entrada: um cartão por jogo, sempre no mesmo lugar, em grupos. No alto, quanto falta em cada grupo e o que ficou pela metade.
function home(){
 mode=aba;
 const dia=mode==='dia',ver=new Map(games.map((_,i)=>[i,dia&&!foraDoDia(i)?daily(i):partida('treino.'+i,i)])),acabou=i=>dia&&!foraDoDia(i)&&!!ver.get(i)?.done,feitos=DO_DIA.filter(acabou).length;
 const semana=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',weekday:'long'}).format(new Date()).split('-')[0],[,mes,d]=dateKey().split('-');
 const rota=i=>'#'+slugs[i]+'/'+(foraDoDia(i)?'treino':mode),conta=x=>{const l=x.l.filter(i=>!foraDoDia(i));return l.filter(acabou).length+' de '+l.length};
 const cartao=i=>{
  // Na aba Treino, o que já foi jogado hoje também aparece marcado. O treino aberto continua na faixa Ficou pela metade.
  const hoje=dia||foraDoDia(i)?null:daily(i),st=hoje?.done?hoje:ver.get(i),feito=acabou(i)||!!hoje?.done;
  return '<a class="tile t'+i+(feito?' foi':'')+(foraDoDia(i)?' roda':'')+'" data-jogo="'+i+'" href="'+rota(i)+'">'+logo(i)+'<h3>'+games[i][0]+'</h3>'+
   (feito?placarDoCartao(i,st):'<small'+(st&&!st.done?' class="aberto"':'')+'>'+(st&&!st.done?'Em andamento':chamadaDe(i))+'</small>')+(NOVOS.includes(i)&&!feito?'<i class="novo">Novo</i>':'')+'</a>'
 };
 const meio=SETORES.flatMap(x=>x.l).filter(i=>ver.get(i)&&!ver.get(i).done);
 app.innerHTML='<div class="inicio"><div class="topo-placar"><h1 data-dia="'+dateKey()+'">'+(dia?semana[0].toUpperCase()+semana.slice(1)+', '+d+'/'+mes:'Treino')+'</h1><div class="switch"'+(isHB?'':' hidden')+'>'+['dia','treino'].map((m,i)=>'<button onclick="setMode(\''+m+'\')" aria-pressed="'+(mode===m)+'">'+(i?'Treino':'Diário')+'</button>').join('')+'<button onclick="location.hash=\'duelo\'" class="ir-ao-duelo" aria-label="1 contra 1: jogar contra alguém">1x1'+Duelo.aviso()+'</button></div>'+
 (dia?'<div class="progress">'+placa(feitos,'','feitos')+' de '+DO_DIA.length+(feitos===DO_DIA.length?'. Amanhã tem mais.':'<span class="longa"> jogados</span>')+'</div>':'<p class="so-treino">'+(isHB?'Jogue quantas vezes quiser. Não conta nas estatísticas.':'Esta base é só para treino. O desafio do dia usa a <a href="?base=historica">base histórica</a>.')+'</p>')+'</div>'+
 '<div class="indice" role="group" aria-label="Ir para um grupo de jogos">'+SETORES.map((x,n)=>'<button type="button" onclick="irAoSetor('+n+')"><span class="longa">'+x.nome+'</span><span class="curta">'+x.curto+'</span>'+(dia?'<b>'+conta(x).replace(' de ','/')+'</b>':'')+'</button>').join('')+'</div>'+
 (meio.length?'<div class="pela-metade"><h2>Ficou pela metade</h2><div>'+meio.map(i=>'<a href="'+rota(i)+'">'+logo(i)+'<span>'+games[i][0]+'</span></a>').join('')+'</div></div>':'')+
 '<div class="cards jogos">'+SETORES.map((x,n)=>'<section class="setor" id="setor-'+n+'" aria-labelledby="nome-setor-'+n+'"><div class="setor-topo"><h2 id="nome-setor-'+n+'" tabindex="-1">'+x.nome+'</h2>'+(dia?'<span>'+conta(x)+'</span>':'')+'</div><div class="fila">'+x.l.map(cartao).join('')+'</div></section>').join('')+'</div>'+switchSource()+'</div>'
}
// Desce até o grupo e leva o foco junto. O endereço não muda: ele é do jogo aberto.
function irAoSetor(n){const h=$('#nome-setor-'+n);h.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});h.focus({preventScroll:true})}
function stats(){
 let hist=get('hist')||{},vals=Object.values(hist),wins=vals.filter(x=>x.win).length,streak=0;
 let days=new Set(Object.keys(hist).filter(a=>hist[a].win).map(a=>Date.parse(a.split('.')[0])/86400000));let day=dayNum();if(!days.has(day))day--;while(days.has(day--))streak++;
 app.innerHTML='<section class="panel"><h1>Estatísticas</h1><p>Só os desafios do dia, neste navegador.</p><div class="stats">'+[[vals.length,'Concluídos'],[wins,'Vitórias'],[streak,'Dias seguidos com vitória']].map(([n,l])=>'<div><strong>'+n+'</strong>'+l+'</div>').join('')+'</div>'+(isHB?'':'<p>O desafio do dia usa a <a href="?base=historica#estatisticas">base histórica</a>. Os números acima são de antes dessa mudança.</p>')+'<div'+(isHB?'':' hidden')+'><h2>Hoje</h2><div class="hoje">'+DO_DIA.map(i=>[games[i],i]).map(([[n],i])=>'<a class="row" href="#'+slugs[i]+'/dia"><b>'+logo(i)+n+'</b><span>'+(daily(i)?.done?(daily(i).win?'Vitória':'Encerrado'):daily(i)?'Em andamento':'Jogar')+'</span></a>').join('')+'</div></div></section>'
}
function elAcervo(){
 app.innerHTML='<section class="panel"><h1>Acervo</h1>'+switchSource()+'<p>'+fmt(players.length)+' jogadores em 40 clubes. Elencos de referência de 2026, com as divisões de 2027 do Elencando. As passagens históricas ficam na ficha de cada jogador.</p><div class="filters"><input id="find" placeholder="Buscar jogador ou apelido" type="search" aria-label="Buscar jogador" oninput="filterDB()"><select id="club" aria-label="Clube" onchange="filterDB()"><option value="">Todos os clubes</option>'+pool.slice().sort((a,b)=>clubs[a].localeCompare(clubs[b],'pt-BR')).map(c=>'<option value="'+c+'">'+clubs[c]+'</option>').join('')+'</select><select id="season" aria-label="Divisão de 2027" onchange="filterDB()"><option value="">Séries A e B</option><option value="A">Série A</option><option value="B">Série B</option></select></div><div id="db"></div><p><button class="text" onclick="info()">Consultar dados e fontes</button></p></section>';seletorClubes('club');filterDB()
}
function elProfile(p){
 openBox(esc(p.n),fotoFicha(p.id,p.n,esc(p.n===p.full?p.aliases.join(', '):p.full))+'<h3>Elenco de referência, 2026</h3>'+p.history.map(([c,y,r])=>'<div class="row"><b>'+clubeComEscudo(c)+' · '+roles[r]+'</b><span>'+comEmblema('liga',EL.div[c]==='A'?'bra':'brb','Série '+EL.div[c])+' em 2027</span></div>').join('')+'<p>'+link('https://www.elencando2027.com.br','Elencando')+'</p><h3>Passagens com jogos registrados</h3>'+(p.teams.length?p.teams.map(c=>{let [a,b,n,t,url]=p.paths[c];return '<div class="row"><div><b>'+clubeComEscudo(c)+'</b><small>'+(a===b?a:b?a+'–'+b:'Desde '+a)+' · '+n+' jogo(s) na fonte</small></div>'+link(url,t==='bs'?'BeSoccer':'Wikipedia')+'</div>'}).join(''):'<p>Sem passagens confirmadas no recorte.</p>')+'<p>Uma referência por clube. A contagem pode cobrir somente parte da passagem.</p>')
}
const epocas=[2020,2010,2000,1990];
function histAcervo(){
 const lista=HB.clubes.filter(c=>c[2]&4&&c[2]&3).sort((a,b)=>a[1].localeCompare(b[1],'pt-BR'));
 app.innerHTML='<section class="panel"><h1>Acervo</h1>'+switchSource()+'<p>'+fmt(players.length)+' jogadores que passaram pelo futebol brasileiro, com a carreira no Brasil e no exterior. Selecione um atleta para ver as passagens e as fontes.</p><div class="filters"><input id="find" placeholder="Buscar jogador ou apelido" type="search" aria-label="Buscar jogador" oninput="filterDB()"><select id="club" aria-label="Clube" onchange="filterDB()"><option value="">Todos os clubes</option>'+lista.map(c=>'<option value="'+c[0]+'">'+esc(c[1])+'</option>').join('')+'</select><select id="season" aria-label="Época" onchange="filterDB()"><option value="">Todas as épocas</option>'+epocas.map(a=>'<option value="'+a+'">Anos '+a+'</option>').join('')+'</select></div><div id="db"></div><p><button class="text" onclick="info()">Consultar dados e fontes</button></p></section>';seletorClubes('club');filterDB()
}
function histProfile(p){
 const fontes=r=>[[8,'Wikipedia'],[16,'Transfermarkt'],[32,'BeSoccer'],[64,'caRtola']].filter(([n])=>r.s&n).map(([,n])=>n).join(', ');
 const links=[p.wiki&&link('https://en.wikipedia.org/w/index.php?oldid='+p.wiki,'Wikipedia'),p.tm&&link('https://www.transfermarkt.co.uk/-/leistungsdatendetails/spieler/'+p.tm,'Transfermarkt'),p.bs&&link('https://www.besoccer.com/player/career-path/'+p.bs,'BeSoccer')].filter(Boolean);
 const dados=[p.full!==p.n&&esc(p.full),p.ano&&idadeDe(p.id,p.ano),p.pos.map(r=>roles[r].toLowerCase()).join(' e ')].filter(Boolean).join(', ');
 openBox(esc(p.n),fotoFicha(p.id,p.n,dados)+'<h3>Passagens com jogos registrados</h3>'+(p.carreira.length?p.carreira.map(r=>{const fim=r.s&4?'atual':r.fim;return '<div class="row"><div><b>'+clubeComEscudo(r.c)+'</b><small>'+(r.ini===fim?r.ini:r.ini+'–'+fim)+' · '+(r.jogos===1?'1 jogo':fmt(r.jogos)+' jogos')+(r.s&2?' · empréstimo':'')+'</small></div><small>'+fontes(r)+(r.s&1?'':'<br><span class="termo"><button type="button" aria-expanded="false" onclick="explicar(this)">uma fonte</button><span class="balao" role="note" hidden>Só uma das fontes informa jogos nesta passagem.</span></span>')+'</small></div>'}).join(''):'<p>'+(p.atual.length?'No elenco de 2026 do '+p.atual.map(c=>clubeComEscudo(c)).join(', ')+'. ':'')+'Ainda sem jogos registrados na base.</p>')+(links.length?'<p>Fontes: '+links.join(' · ')+'</p>':'')+'<p>Os jogos são o mínimo comprovado.</p>')
}
function explicar(b){const n=b.nextElementSibling;n.hidden=!n.hidden;b.setAttribute('aria-expanded',String(!n.hidden))}
function acervo(){
 if(isHB)return histAcervo();
 if(isEl)return elAcervo();
 app.innerHTML='<section class="panel"><h1>Acervo</h1>'+switchSource()+'<p>'+fmt(players.length)+' jogadores em '+Object.keys(clubs).length+' clubes da Série A entre 2018 e 2025. Selecione um atleta para conferir as fontes por temporada.</p><div class="filters"><input id="find" placeholder="Buscar jogador ou apelido" type="search" aria-label="Buscar jogador" oninput="filterDB()"><select id="club" aria-label="Clube" onchange="filterDB()"><option value="">Todos os clubes</option>'+Object.keys(clubs).sort((a,b)=>clubs[a].localeCompare(clubs[b],'pt-BR')).map(c=>'<option value="'+c+'">'+clubs[c]+'</option>').join('')+'</select><select id="season" aria-label="Temporada" onchange="filterDB()"><option value="">Todos os anos</option>'+Array.from({length:8},(_,i)=>'<option>'+(2025-i)+'</option>').join('')+'</select></div><div id="db"></div><p><button class="text" onclick="info()">Consultar fontes e campanhas</button></p></section>';seletorClubes('club');filterDB()
}
function filterDB(page=0){
 const q=$('#find').value,t=$('#club').value,y=$('#season').value,ls=(norm(q)?search(q):players).filter(p=>isHB?!t&&!y||p.carreira.some(r=>(!t||r.c===t)&&(!y||r.ini<=+y+9&&r.fim>=+y)):p.history.some(h=>(!t||h[0]===t)&&(!y||(isEl?EL.div[h[0]]===y:h[1]===+y))));
 $('#db').innerHTML='<p>'+(ls.length===1?'1 jogador':fmt(ls.length)+' jogadores')+'</p>'+ls.slice(page*15,page*15+15).map(p=>'<button class="row" onclick="profile('+p.id+')">'+pessoa(p.id,'<b>'+esc(p.n)+'</b><small>'+esc([(p.full!==p.n||!isHB)&&p.full,p.ano&&idadeDe(p.id,p.ano)].filter(Boolean).join(', ')||clubs[p.teams[0]]||'')+'</small>')+'<span class="club-list">'+(isHB?[p.teams.length?p.teams.length+(p.teams.length===1?' clube':' clubes'):'Elenco de 2026']:isEl?p.roster.map(c=>clubeComEscudo(c,clubs[c]+' · '+EL.div[c])):p.teams.map(c=>clubeComEscudo(c,c))).join('')+'</span></button>').join('')+'<div class="between"><button class="light" '+(!page?'disabled':'')+' onclick="paginar('+(page-1)+',0)">Anterior</button><span>'+(page+1)+' / '+Math.max(1,Math.ceil(ls.length/15))+'</span><button class="light" '+((page+1)*15>=ls.length?'disabled':'')+' onclick="paginar('+(page+1)+',1)">Próxima</button></div>'
}
// Ao trocar de página, a lista volta ao começo e o foco fica no botão usado.
function paginar(p,lado){
 filterDB(p);const db=$('#db'),bs=db.querySelectorAll('.between .light');
 if(db.getBoundingClientRect().top<0)db.scrollIntoView();
 (bs[lado].disabled?bs[1-lado]:bs[lado]).focus({preventScroll:true})
}
function profile(id){
 let p=byId[id];if(isHB)return histProfile(p);if(isEl)return elProfile(p);openBox(esc(p.n),fotoFicha(p.id,p.n,esc(p.full))+'<p>Uma evidência por clube, temporada e posição. Cada link abre o arquivo da rodada. ID do atleta: '+id+'.</p>'+p.history.map(([c,y,r,count,num,file,reason])=>'<div class="row"><div><b>'+clubeComEscudo(c)+' · '+y+'</b><small>'+roles[r]+' · '+({entrada:'Entrada registrada',scout:'Ação e pontuação',incremento:'Aumento de jogos',estreia:'Jogo na 1ª rodada'})[reason]+'</small></div>'+link(BR.origem+y+'/'+file,'Rodada '+num)+'</div>').join(''))
}
function route(){
 clearNotice();Novos.parar();
 modal.close();let [path,m,n]=location.hash.slice(1).split('/');const veio=k;k=slugs.indexOf(path);duelo=null;escolherNivel(m==='duelo'?undefined:n);document.body.dataset.tela=k>=0?'jogo':path||'inicio';
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.id===path));
 if(k>=0&&m==='duelo'){duelo=Duelo.partida(n,k);if(!duelo){k=-1;return location.replace('#duelo/'+n)}mode='treino';start()}else if(k>=0){const roda=foraDoDia(k);mode=roda||m==='treino'||!isHB?'treino':'dia';if(k>=8&&(mode==='dia'||!Novos.niveis(k)))escolherNivel();start()}else if(path==='estatisticas')stats();else if(path==='acervo')acervo();else if(path==='boneco')Conta.pagina();else if(path==='duelo')Duelo.pagina(m);else if(path==='privacidade')Conta.privacidade();else home();
 window.scrollTo(0,0);
 // Quem volta de um jogo cai no cartão dele, e não no alto da página.
 if(k<0&&veio>=0)$('.tile[data-jogo="'+veio+'"]')?.scrollIntoView({block:'center',behavior:'instant'})
}
function start(fresh=false){
 if(fresh)window.scrollTo(0,0);
 key=(duelo?'duelo.'+duelo.id:mode==='dia'?dateKey():'treino')+'.'+k+(temNivel()?chaveNivel():'');
 nv=novoEm(k,fresh?undefined:partida(key,k));
 if(nv&&!Novos.abrir(fresh))return;
 s=fresh?null:partida(key,k);
 if(!s||mode==='treino'&&!duelo&&s.done)s={v:versao(k),seed:duelo?duelo.semente:mode==='dia'?dayNum():Math.floor(Math.random()*1900000)+1,picks:{},tries:[],off:0,errors:0};
 if(nv){g=Novos.sortear(s.seed);if(!s.comecou)Novos.iniciar()}
 else if(mode==='dia'){s.d??=(k===7?fixoColegas(diaFixo(key.slice(0,10))):diaFixo(key.slice(0,10))?.[k])||congelar(k,puzzle(k,s.seed));g=s.g||hidratar(k,s.d)}else g=s.g||null;
 g||=puzzle(k,s.seed);if(k===1)porTecnico();if(k===2)units[2]=g.teams.length;if(k===7){units[7]=pontosColegas();if(g.nova)s.g=g}selected=null;if(duelo)Duelo.abriu();save();render()
}
const nfilled=()=>Object.keys(s.picks).length;
// Escalação: quem diz se a partida tem técnico é a própria partida. A que já tinha começado, ou é de dia anterior a 27/12/2026, continua com 11 vagas.
// No 1x1 vale o dia em que o duelo nasceu (número de dias desde 1970), para os dois receberem o mesmo desafio.
const tecnicoValendo=()=>TEM_TEC&&(duelo?duelo.dia>=Date.parse(TEC_DESDE)/864e5:(mode==='dia'?(s?.d&&k===1?key.slice(0,10):dateKey()):'9')>=TEC_DESDE);
function porTecnico(){
 const mexida=s.done||nfilled()||s.gastas||s.tries.length||s.vistos,com=comTecnico(g);
 s.vagas??=!mexida&&tecnicoValendo()?com.x.length:11;if(s.vagas===12)g=com;units[1]=g.x.length
}
// Por onde andei?: de 6 a 15 clubes na base histórica; seis nos dias 23 e 24/12/2026, quatro nos anteriores e nas outras bases. Quem diz é o desafio.
const units=[9,11,isHB?6:4,12,4,3,4,5,...Novos.unidades],deQuanto=(i,st)=>i===1&&st?' de '+(st.vagas||11):i===5&&st&&novoEm(5,st)?st.points===1?' vida':' vidas':units[i]?' de '+(st&&novoEm(i,st)?Novos.unidadeDe(i,st):i===2?pistasDe(st):units[i]):Novos.medida(i,st);
const temNivel=()=>k===7||k>=8&&Novos.niveis(k);
const viradaDoDia=()=>k>=0&&mode==='dia'&&!key.startsWith(dateKey());
const avisoNovoDia=()=>viradaDoDia()?'<div class="novo-dia" role="status"><span><b>Saiu o desafio novo.</b> '+(s.done?'Este resultado vale':'Pode terminar este: ele vale')+' para '+dateTitle(dataDaPartida()).replace(/ de \d+$/,'')+'.</span><button class="light" onclick="route()">Jogar o de hoje</button></div>':'';
function finish(win){
 if(s.done)return;
 s.done=true;s.win=win;s.points=nv?Novos.pontos():k>=5?placarNovo():[2,4].includes(k)?(win?units[k]-s.tries.length:0):nfilled();save();
 if(mode==='dia'&&contaNoDia()){let hist=get('hist')||{};if(!hist[key]){hist[key]={win,points:s.points,...(s.ajuda?{ajuda:1}:{})};set('hist',hist)}}
 render();verResultado();carimboDoFim();if(duelo)Duelo.fim();else if(typeof Conta!=='undefined')Conta.fimDeJogo()
}
const conta=(n,um,varios)=>n+' '+(n===1?um:varios);
function verResultado(){window.scrollTo(0,0)}
function end(){
 if(s.done)return;
 const venceu=nv&&Novos.fimAntes();
 if(venceu)return openBox('Parar aqui?','<p>'+venceu+'</p><div class="between"><button class="light" onclick="modal.close()">Seguir jogando</button><button class="primary" onclick="modal.close();s.parou=1;finish(true)">Parar</button></div>');
 openBox('Desistir desta?','<p>As respostas aparecem'+(mode==='dia'?' e o resultado de hoje fica valendo.':duelo?' e, no duelo, vale como erro.':'. Depois você pode começar outro treino.')+'</p><div class="between"><button class="light" onclick="modal.close()">Seguir jogando</button>'+(mode==='treino'&&!duelo?'<button class="light so-estreita" onclick="modal.close();start(true)">Novo treino</button>':'')+'<button class="primary" onclick="modal.close();s.desistiu=1;finish(false)">Desistir</button></div>')
}
// No celular o botão fica ao lado de Regras: com a partida andando, um toque errado não pode jogar tudo fora.
function outroTreino(){
 if(!(s.mexeu||nfilled()||s.tries.length)||!matchMedia('(max-width:760px)').matches)return start(true);
 openBox('Começar outro treino?','<p>Esta partida fica para trás, sem resultado.</p><div class="between"><button class="light" onclick="modal.close()">Seguir jogando</button><button class="primary" onclick="modal.close();start(true)">Novo treino</button></div>')
}
function render(){
 clearNotice();
 let aim=k===2||k===4,progress=nv?'':k>=5?etapaNova():aim?'Pista '+Math.min(units[k],s.tries.length+1)+' de '+units[k]:nfilled()+' de '+units[k];
 const [titulo,texto]=s.done?(f=>s.estourou?['O tempo acabou.',f[1]]:f)(frases()):[],novo=nv?Novos.tela():null,jogo=novo?novo[1]:[showGrid,escalacao,career,bingo,taca,infiltrado,conexoes,parceiros][k]();
 // Tudo cabe na janela: em cima, a barra com o nome do jogo e o que a pessoa faz; embaixo, o tabuleiro ocupa o que sobra.
 app.innerHTML='<div class="game '+(novo?'novos ':'')+(nv&&k<8?'trocado'+k:'jogo'+k)+(novo?Novos.classe():'')+(s.done?' fim '+veredito()[0]:novo&&s.mexeu?' jogando':'')+'"><section class="panel match"><div class="tabua"><div class="crumb"><a href="'+(duelo?'#duelo/'+duelo.id+'" aria-label="Voltar ao duelo"':'#inicio" aria-label="Voltar aos jogos"')+'><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="square"/></svg><span>Voltar</span></a>'+logo(k)+'<h1>'+games[k][0]+'</h1>'+(s.done?'':'<p class="rule">'+(novo?Novos.regra():chamadaDe(k))+'</p>')+(s.done||novo?'':'<div class="meta"><b>'+progress+'</b>'+(isHB||k===7?'':' '+scope(k))+'</div>')+
 '<div class="acoes"><button class="text" onclick="help()">Regras</button>'+(s.done?'':(duelo?Duelo.selo():mode==='treino'?'<button class="text novo-treino" onclick="outroTreino()">Novo treino</button>':'')+'<button class="text" onclick="end()">Desistir</button>')+'</div></div>'+avisoNovoDia()+'<div class="faixa">'+
 (s.done?'<div class="summary fim-'+resultado()+'"><span class="sinal-fim"><b class="palavra-fim">'+veredito()[1]+'</b><canvas id="mosaico" aria-hidden="true"></canvas></span><div><h2>'+titulo+'</h2><p class="detalhe">'+esc(texto)+'</p></div><div class="controls">'+(duelo?Duelo.botoesDoFim():mode==='treino'?'<button class="primary" onclick="start(true)">Novo treino</button><a href="#inicio">Outro jogo</a>':'<a class="primary" href="#inicio">Outro jogo</a><a href="#'+slugs[k]+'/treino'+(temNivel()?rotaNivel():'')+'">Treinar</a>')+'</div></div>':'')+
 '<div class="vez-do-palpite">'+(novo?novo[0]:'')+'</div>'+(novo&&mode==='treino'&&!duelo&&Novos.niveis(k)?botoesNivel():'')+'</div></div><div class="cena">'+(novo?'<div id="palco">'+jogo+'</div>':k===1||k===5||k===6?jogo:'<div class="chao-do-jogo">'+jogo+'</div>')+'</div></section></div>';
 // O palpite e o que é da pessoa ficam na barra de cima.
 const vez=$('.vez-do-palpite');document.querySelectorAll('.cena .palpite-topo,.cena .lado-do-jogo').forEach(x=>vez.append(x));
 if(k>=5||nv)app.querySelector('.match').classList.add('new-match',nv&&k<8?'trocada-'+k:'game-'+k);
 if(s.done)mosaicoDoFim()?.(1);
 focarPalpite();window.porBandeiras?.(app);if(novo)Novos.depois();caberNomes()
}
// Nome comprido, como Washington Coração Valente, diminui até caber no cartão. Só nomes de 16 letras ou mais, para não medir os outros à toa.
function caberNomes(){
 for(const b of app.querySelectorAll('.cena button b')){
  if(b.textContent.length<(b.closest('.area-tecnica')?12:16))continue;b.style.fontSize='';const c=b.closest('button'),topo=[...c.children].find(e=>getComputedStyle(e).position!=='absolute')||b,sobra=()=>{const x=b.getBoundingClientRect(),y=c.getBoundingClientRect(),f=topo.getBoundingClientRect();return x.width&&(x.bottom>y.bottom+1||x.top<y.top-1||x.right>y.right+1||x.left<y.left-1||f.height&&f.top<y.top-1)};
  // Primeiro a bandeira desce de linha; só depois a letra diminui.
  if(sobra())b.querySelector('.nome-band')?.classList.add('solta');
  for(let t=parseFloat(getComputedStyle(b).fontSize);t>10.5&&sobra();t-=.5)b.style.fontSize=t-.5+'px';
  const nb=b.querySelector('.nome-band');if(nb)window.acomodar?.(nb)
 }
}
function cell(i,tag){
 let id=s.picks[i],v=id||s.done&&example?.[i];
 return '<button '+(k===0?'aria-pressed="'+(!s.done&&i===selected)+'" aria-label="'+esc(clubs[g.rows[Math.floor(i/3)]]+' × '+clubs[g.cols[i%3]]+(v?' · '+byId[v].n:''))+'" ':'')+'class="slot '+(id?'good':s.done?'alt':'')+(!s.done&&i===selected?' escolhida':'')+'" onclick="'+(s.done?'profile('+v+')':'choose('+i+')')+'"><small>'+tag+'</small>'+(v?foto(v):'')+'<b>'+(v?esc(byId[v].n):'+')+'</b></button>'
}
let example;
function resolveExample(){
 if(!s.done||s.win)return '';
 const rest=g.lists.map((l,i)=>s.picks[i]?[s.picks[i]]:l);
 example=solve(rest)||solve(g.lists);
 return '<p class="past">Toque num nome para ver as passagens.</p>'
}
const SILABAS=['Indepen-diente','Estu-diantes','Interna-cional','Corin-thians','Chape-coense','Flumi-nense','Novori-zontino','Figuei-rense','Bragan-tino','Ferro-viária','Brasi-liense','Athle-tico','Palmei-ras','Forta-leza','Juven-tude'];
const comHifen=n=>SILABAS.reduce((t,x)=>t.replace(x.replace('-',''),x.replace('-','\u00ad')),n);
function showGrid(){
 if(!s.done&&selected===null)selected=g.lists.findIndex((_,i)=>!s.picks[i]);
 let a=resolveExample();return a+(s.done?'':campoPalpite(tituloCasa(selected),'Digite o jogador'))+'<div class="grid"><span></span>'+g.cols.map(c=>'<strong>'+clubeComEscudo(c,comHifen(nomeCurto(c)))+'</strong>').join('')+g.rows.map((c,j)=>'<strong>'+clubeComEscudo(c,comHifen(nomeCurto(c)))+'</strong>'+g.cols.map((v,i)=>cell(j*3+i,clubeComEscudo(c,siglaCurta(c))+' × '+clubeComEscudo(v,siglaCurta(v)))).join('')).join('')+'</div>'
}
// ---------- palpite digitado no alto da tela, sem janela. A lista aparece logo abaixo do campo, por cima do tabuleiro.
let focarCampo=false;
function campoPalpite(titulo,dica,botao=''){
 return '<div class="palpite-topo"><div class="palpite-titulo">'+titulo+'</div><div class="palpite-linha"><input id="query" type="search" autocomplete="off" autocapitalize="words" enterkeyhint="go" role="combobox" aria-expanded="false" aria-controls="results" aria-autocomplete="list" placeholder="'+dica+'" aria-label="'+dica+'" oninput="results()" onfocus="results()" onkeydown="teclasPalpite(event)">'+botao+'</div><div id="feedback" role="status"></div><div id="results" class="lista-palpite" onkeydown="teclasPalpite(event)" hidden></div></div>'
}
// Depois do palpite, quem usa mouse e teclado continua digitando. No celular o teclado se recolhe para mostrar o tabuleiro.
function focarPalpite(){if(focarCampo&&!s.done&&matchMedia('(pointer:fine)').matches)$('#query')?.focus({preventScroll:true});focarCampo=false}
function mostrarLista(html){const r=$('#results');if(!r)return;r.innerHTML=html;r.hidden=!html;r.scrollTop=0;$('#query').setAttribute('aria-expanded',String(!!html))}
function teclasPalpite(e){
 const q=$('#query'),bs=[...document.querySelectorAll('#results button:enabled')],i=bs.indexOf(document.activeElement);
 if(e.key==='Escape'){mostrarLista('');q.focus({preventScroll:true})}
 else if(e.key==='ArrowDown')bs[Math.min(i+1,bs.length-1)]?.focus();
 else if(e.key==='ArrowUp')i<=0?q.focus():bs[i-1].focus();
 else if(e.key==='Enter'&&i<0)bs[0]?.click();
 else return;
 e.preventDefault()
}
document.addEventListener('pointerdown',e=>{if($('#results')&&!e.target.closest('.palpite-topo'))mostrarLista('')});
const SIGLA_SUL={'Boca Juniors':'BOC','River Plate':'RIV','Independiente':'IDP','Racing Club (Avellaneda)':'RAC','Estudiantes':'EST','Peñarol':'PEÑ','Nacional (Uruguai)':'NAC','Olimpia':'OLI','Colo-Colo':'COL','Atlético Nacional':'ATN'};
const nomeCurto=c=>NOME_SUL[clubs[c]]||clubs[c],siglaCurta=c=>SIGLA_SUL[clubs[c]]||c;
const tituloCasa=i=>clubeComEscudo(g.rows[Math.floor(i/3)],nomeCurto(g.rows[Math.floor(i/3)]))+' <i aria-hidden="true">x</i> '+clubeComEscudo(g.cols[i%3],nomeCurto(g.cols[i%3]))+'<span class="chances" id="restam">'+aindaTem()+'</span>';
// Nove palpites para nove casas: certo ou errado, cada nome gasta um.
const PALPITES=9,gastos=()=>nfilled()+s.errors,aindaTem=()=>{const n=PALPITES-gastos();return n===1?'Resta 1 palpite':'Restam '+n+' palpites'};
function choose(i){
 if(s.picks[i])return profile(s.picks[i]);
 selected=i;
 document.querySelectorAll('.grid .slot').forEach((b,j)=>{b.classList.toggle('escolhida',j===i);b.setAttribute('aria-pressed',String(j===i))});
 $('.palpite-titulo').innerHTML=tituloCasa(i);$('#feedback').textContent='';$('#query').value='';mostrarLista('');$('#query').focus({preventScroll:true})
}
function results(){
 let q=$('#query').value;if(norm(q))$('#feedback').textContent='';
 if(nv)return Novos.buscar(q);
 if(k===1)return nomesNaTela();
 if(k===4)return clubesNaTela(q);
 if(k===7)return buscarParceiro(q);
 // Clube e posição entregariam a resposta. Homônimos sem nada que os separe viram uma linha só.
 const linhas=new Map();
 // Basta agrupar os primeiros: a tela mostra 25 e pede mais letras.
 const lista=norm(q).length<2?[]:search(q).slice(0,200);
 for(const p of lista){const r=p.keys[0]+'|'+p.keys[1]+'|'+(p.ano||'');linhas.has(r)?linhas.get(r).push(p):linhas.set(r,[p])}
 const ls=[...linhas.values()];mostrarLista(norm(q).length<2?'':ls.length?ls.slice(0,25).map(ps=>{const p=ps[0],extra=[p.full!==p.n&&esc(p.full),p.ano&&idadeDe(p.id,p.ano)].filter(Boolean).join(', ');return '<button class="row" onclick="guess('+ps.map(x=>x.id)+')">'+pessoa(ps.length>1?0:p.id,'<b>'+esc(p.n)+'</b>'+(extra||ps.length>1?'<small>'+(extra||ps.length+' jogadores com esse nome, sem ficha completa na base')+'</small>':''),'jogo')+'<span></span></button>'}).join('')+(ls.length>25?'<p>Digite mais letras para refinar.</p>':''):'<p>Nenhum jogador no recorte. Tente outro nome.</p>')
}
function removePick(i){delete s.picks[i];selected=i;save();render()}
// O foco no campo chama results(), que limpa o aviso. Por isso a ordem: focar, selecionar, esconder a lista e só então avisar.
function recusar(t){const q=$('#query');q.focus({preventScroll:true});q.select();mostrarLista('');$('#feedback').textContent=t}
// Toque duplo: a mesma ação só vale de novo depois de meio segundo.
const toques={},repetido=acao=>{const t=performance.now();if(t-(toques[acao]??-1e4)<500)return true;toques[acao]=t;return false};
function guess(...ids){
 focarCampo=true;
 if(k===2){return clue(ids.find(id=>g.correct.includes(id))??ids[0])}
 let i=selected;
 const servem=ids.filter(id=>g.lists[i].includes(id));
 if(!servem.length){
  const marca=i+':'+ids.join();if(s.tries.includes(marca))return recusar('Esse nome você já tentou nesta casa.');
  s.tries.push(marca);s.errors++;save();if(gastos()>=PALPITES)return finish(false);
  $('#restam').textContent=aindaTem();return recusar((isHB?'Na nossa base, ele não passou pelos dois. ':'No período, ele não passou pelos dois. ')+aindaTem()+'.')
 }
 const livres=servem.filter(id=>!Object.entries(s.picks).some(([idx,v])=>+idx!==i&&v===id));
 if(!livres.length)return recusar('Você já usou esse jogador em outra casa.');
 const trial=livres.map(id=>({...s.picks,[i]:id})).find(t=>solve(g.lists.map((l,j)=>t[j]?[t[j]]:l)));
 if(!trial)return recusar('Esse atleta serve aqui, mas deixaria outra casa sem solução. Escolha outro. Nenhum palpite gasto.');
 s.picks=trial;selected=null;save();if(nfilled()===units[k])finish(true);else if(gastos()>=PALPITES)finish(false);else render()
}
function clue(x){
 if(x===null&&repetido('pista'))return;
 if((k===2&&g.correct.includes(x))||(k===4&&x===g.winner)){s.answer=x;return finish(true)}
 if(x!==null&&s.tries.includes(x))return toast('Você já tentou essa resposta.','erro');
 s.tries.push(x);save();if(s.tries.length===units[k])return finish(false);render();if(x!==null)toast('Não foi dessa vez.','erro')
}
// Quem já foi tentado, no Por onde andei?: o último na frente, e o resto vira "e mais N", para a lista não empurrar os clubes. Repetir um palpite só avisa, não gasta.
function previous(){
 let v=s.tries.filter(x=>x!==null).map(x=>k===2?esc(byId[x].n):campeaoComEscudo(x));if(!v.length)return '';
 if(k!==2)return '<p class="past">Você já tentou '+v.map(x=>'<span class="palpite">'+x+'</span>').join(', ')+'</p>';
 const n=v.reverse().length,mais=(cabem,c)=>n>cabem?'<span class="'+c+'"> e mais '+(n-cabem)+'</span>':'';   // no celular cabem dois nomes; no computador, oito
 return '<p class="past">Você já tentou '+v.slice(0,8).map((x,i)=>'<span class="palpite">'+(i?', ':'')+x+'</span>').join('')+mais(2,'so-cel')+mais(8,'so-pc')+'</p>'}
function extra(){return (k===2&&!s.dicas?'<button class="light dicas" onclick="verDicas()" aria-label="Dicas: ver em que anos ele esteve em cada clube">Dicas</button>':'')+(s.tries.length<units[k]-1?'<button class="light" onclick="clue(null)">'+(k===2?'Próximo clube':'Mais uma pista')+'</button>':'')}
const ordinal=i=>'<small class="ordem">'+(i+1)+(g.anos?'ª<span> passagem</span>':'º<span> clube</span>')+'</small>';
// Um clube por vez: o da vez fica grande no meio, e os que já passaram viram adesivos na trilha, na ordem da carreira. O próximo só aparece quando este passa.
// Dicas (pedido do Marcos, 24/12/2026): os anos de cada passagem, debaixo do clube. Uma vez pedidas, ficam até o fim da partida. Não tiram ponto; o resultado diz que houve ajuda.
// Idas e vindas ao mesmo clube saem separadas. Duas passagens seguidas, sem outro clube no meio, viram uma só.
function anosNo(p,t){
 const daqui=r=>clubeUnico(r[0])===clubeUnico(t),todas=(isHB?p.carreira.map(r=>[r.c,r.ini,r.s&4?9999:r.fim]):isEl?Object.entries(p.paths).map(([c,x])=>[c,x[0],x[1]||9999]):p.history.map(h=>[h[0],h[1],h[1]])).sort((a,b)=>a[1]-b[1]||a[2]-b[2]),l=[];
 for(const [,ini,fim] of todas.filter(daqui)){const a=l.at(-1);if(a&&(ini<=a[1]||ini===a[1]+1&&!todas.some(r=>!daqui(r)&&r[1]>=a[1]&&r[2]<=ini)))a[1]=Math.max(a[1],fim);else l.push([ini,fim])}
 return l.map(([a,b])=>'<span>'+(b===9999?a+'<i> até </i>hoje':a===b?a:a+'<i> a </i>'+b)+'</span>')
}
// Na carreira por passagem, só os anos daquela passagem.
const anosDaPassagem=([a,b])=>'<small class="anos-dica"><span>'+(b?a===b?a:a+'<i> a </i>'+b:a+'<i> até </i>hoje')+'</span></small>';
const anosDoClube=(p,t)=>'<small class="anos-dica">'+anosNo(p,t).join(' ').replace(/<\/span> /g,',</span> ')+'</small>';
function verDicas(){if(s.done||s.dicas)return;s.dicas=1;s.ajuda=1;focarCampo=true;save();render()}
function career(){
 const p=s.answer||g.player.id,n=g.teams.length,vez=s.tries.length,vistos=s.done?n:vez+1,vale=n-vez;
 const cartoes=g.teams.slice(0,vistos).map((t,i)=>'<div class="revealed'+(!s.done&&i===vez?' atual'+(vez<n-1?' passa':''):'')+((clubs[t]||t).length>25?' comprido':'')+'">'+ordinal(i)+clubeComEscudo(t)+(s.dicas?g.anos&&p===g.player.id?anosDaPassagem(g.anos[i]):anosDoClube(byId[p],t):'')+'</div>').join('');
 const placar=s.done?'':'<div class="viagem-pe" role="status"><span class="paradas'+(n>8?' muitas':'')+(n>12?' demais':'')+'" role="img" aria-label="'+(g.anos?'Passagem ':'Clube ')+(vez+1)+' de '+n+'">'+g.teams.map((_,i)=>'<i class="'+(i<vez?'foi':i===vez?'agora':'')+'"></i>').join('')+'</span><span class="vale-pontos">Vale <b class="placa">'+vale+'</b> '+(vale===1?'ponto':'pontos')+'</span></div>';
 return (s.done?'':campoPalpite(vez?'Quem fez este caminho?':'Quem começou por aqui?','Digite o jogador',extra()))+'<div class="clues viagem n'+vistos+(s.done?' completa':'')+(n>6?' longa':'')+(n>12?' demais':'')+(s.dicas?' com-dicas':'')+'" style="--metade:'+Math.ceil(n/(n>15?3:2))+';--fila:'+Math.ceil(vez/7)+';--fila-cel:'+Math.ceil(vez/5)+'">'+cartoes+'</div>'+placar+previous()+(s.done?'<button class="row resposta" onclick="profile('+p+')">'+pessoa(p,'<b>'+esc(byId[p].n)+'</b>')+' Ver passagens</button>':'')
}
// O cartão da vez também passa arrastado para o lado, como quem vira a página.
document.addEventListener('pointerdown',e=>{
 const c=k===2&&!s?.done&&e.isPrimary&&!e.button&&e.target.closest?.('.viagem .atual.passa');if(!c)return;
 const x0=e.clientX,y0=e.clientY;let d=0,pega=false;
 const move=v=>{if(v.pointerId!==e.pointerId)return;d=v.clientX-x0;if(!pega){if(Math.abs(d)<8||Math.abs(d)<Math.abs(v.clientY-y0))return;pega=true;c.classList.add('levando')}c.style.transform='translateX('+d+'px) rotate('+d/26+'deg)'};
 const solta=v=>{if(v.pointerId!==e.pointerId)return;removeEventListener('pointermove',move);removeEventListener('pointerup',solta);removeEventListener('pointercancel',solta);c.classList.remove('levando');if(!pega)return;if(v.type==='pointerup'&&Math.abs(d)>70&&c.isConnected){c.dataset.saiu=d;clue(null)}else c.style.transform=''};
 addEventListener('pointermove',move);addEventListener('pointerup',solta);addEventListener('pointercancel',solta)
});
function currentPlayer(){
 const available=g.deck.filter(id=>!Object.values(s.picks).includes(id)&&g.teams.some((t,i)=>!s.picks[i]&&byId[id].roster.includes(t)));
 return byId[available[s.off%available.length]]
}
const contaBingo=()=>s.errors||s.pulos?conta(s.errors,'erro','erros')+' e '+conta(s.pulos||0,'pulo','pulos'):'Sem erro e sem pulo até aqui';
// Nome repetido na base: a época ajuda a saber qual deles é.
let repetidos;
function epoca(p){
 if(!isHB||!p.carreira.length)return '';
 if(!repetidos){repetidos=new Map();for(const x of players)repetidos.set(x.keys[0],(repetidos.get(x.keys[0])||0)+1)}
 if(repetidos.get(p.keys[0])<2)return '';
 const ini=Math.min(...p.carreira.map(r=>r.ini)),fim=Math.max(...p.carreira.map(r=>r.fim));return ini===fim?'Jogou em '+ini:'Jogou de '+ini+(p.atual.length||p.carreira.some(r=>r.s&4)?' até hoje':' a '+fim)
}
function bingo(){
 let p=currentPlayer();return (!s.done?'<div class="lado-do-jogo"><div class="draw between">'+pessoa(p.id,'<small>Jogador da vez</small><h2>'+esc(p.n)+'</h2><small>'+esc(isHB?[p.full!==p.n&&p.full,p.ano&&idadeDe(p.id,p.ano),p.pos[0]&&roles[p.pos[0]].toLowerCase(),epoca(p).toLowerCase()].filter(Boolean).join(', '):isEl?(p.n===p.full?'':p.full+', ')+roles[p.history[0][2]]:p.full)+'</small>','jogo')+'<button class="light" onclick="pular()">Pular</button></div><p class="conta" id="conta">'+contaBingo()+'</p></div>':'')+'<div class="board">'+g.teams.map((t,i)=>'<button class="slot '+(s.picks[i]?'good':'')+'" '+(s.done&&!s.picks[i]?'disabled':'')+' onclick="mark('+i+')"><small>'+clubeComEscudo(t,comHifen(clubs[t]))+'</small>'+(s.picks[i]?foto(s.picks[i]):'')+'<b>'+(s.picks[i]?esc(byId[s.picks[i]].n):'+')+'</b></button>').join('')+'</div>'
}
function pular(){if(repetido('pular'))return;s.off++;s.pulos=(s.pulos||0)+1;save();render()}
function mark(i){
 if(repetido('casa'+i))return;
 if(s.done)return profile(s.picks[i]);
 if(s.picks[i])return removePick(i);
 let p=currentPlayer();
 if(!p.roster.includes(g.teams[i])){const marca=i+':'+p.id;if(!s.tries.includes(marca)){s.tries.push(marca);s.errors++;save();$('#conta').textContent=contaBingo()}}
 if(!p.roster.includes(g.teams[i]))return toast(isHB?'Sem passagem registrada nesse clube.':isEl?'Esse não é o elenco cadastrado para o jogador.':'Sem passagem registrada nesse clube no período.','erro');
 s.picks[i]=p.id;s.off++;save();if(nfilled()===12)finish(true);else render()
}
// Sem a base pedida, nada de trocar por outra em silêncio: fica a mensagem com o botão de tentar de novo.
if(window.faltaArquivo||!/base=(cartola|elencando)/.test(location.search)&&!isHB||/base=elencando/.test(location.search)&&!isEl)falhou();else{window.addEventListener('hashchange',route);route()}
setInterval(()=>{if(k===-1&&!['#acervo','#estatisticas'].includes(location.hash)&&mode==='dia'&&$('.topo-placar h1')?.dataset.dia!==dateKey())home();if(viradaDoDia()&&!$('.novo-dia'))$('.crumb')?.insertAdjacentHTML('afterend',avisoNovoDia())},30000);
window.sitePronto=true;
