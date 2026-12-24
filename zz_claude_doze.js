// Os 12 jogos de zz_claude_prototipos_4 (índices 32 a 43), sempre no fim da lista, para nenhum índice antigo mudar.
// Cinco deles seguem o protótipo sem mudança; os outros (a lista NOVAS) mudaram de regra em 23/12/2026, a pedido do Marcos: motores-doze-2.js, com os dados de doze-dados-2.js. As regras (motores-doze.js), os jogadores (doze-jogadores.js) e os dias de cada jogo só baixam quando um deles é aberto.
// A Bola da Vez passou a valer gols em 24/12/2026: motor-bola-2.js, com as mesas e os gols em bola-da-vez-2.js e doze-gols.js.
// Aqui ficam as telas. s.e é a partida como o motor a guarda; s.fala é o último recado da tela. O estilo está no zz_claude_doze.css, e toda classe começa por dz-.
(()=>{
const {plural,espera,redesenhar,salva,terminar,arrastavel,cadaUm,calmo}=Novos.pecas;
const DIA_UM=20809;   // 22/12/2026 é o primeiro dos 400 desafios. Depois do último, a fila recomeça.
let M=null,N2=null,dona=null,ui={};
const NOVAS=['cerca-lourenco','coruja','paciencia','rouba-monte','par-ou-impar','deixa-que-eu-deixo','passarinho'];
const CERA=[];        // as escalações só chegam com a Cera; o motor guarda esta mesma lista
function motor(id){
 const D=window.DADOS_NOVOS;M??=D['motores-doze']({RESENHA_JOGADORES:D['doze-jogadores'].J,RESENHA_CERA:CERA});
 if(!N2&&D['motores-doze-2']&&D['doze-dados-2']&&D['doze-brasileirao']){N2=D['motores-doze-2'](M,{...D['doze-brasileirao'],...D['doze-dados-2']});Object.assign(M.G,N2.G)}
 if(D['motor-bola-2']&&D['doze-gols']&&!M.G['bola-da-vez'].GOLS)M.G['bola-da-vez']=D['motor-bola-2'](M,D['doze-gols']);
 if(id==='cera'&&!CERA.length)CERA.push(...D.cera.escalacoes);
 return M.G[id]
}
const G=()=>M.G[Novos.IDS[k-Novos.PRIMEIRO]];
// Quem desiste pela barra do site não passa pelo motor: aqui a partida fica sabendo.
const est=()=>{const e=s.e;if(s.done&&!e.fim)e.fim='desistiu';return e};
const diz=(fala,tom='')=>{s.fala=fala;s.tom=tom};
const jogar=m=>s.done||s.e.fim?null:G().joga(g,s.e,m);
// Depois da jogada: guarda e redesenha, ou acaba. A dois, alguém sempre venceu.
const segue=foco=>s.e.fim?terminar(s.e.fim==='ganhou'||s.e.m==='dois'&&s.e.fim!=='desistiu'):salva(foco);

// ---------- peças
const nome=i=>M.nome(i),venda=i=>'€ '+M.euro(M.J[i][2]),nasc=i=>M.J[i][1].split('-').reverse().join('/');
const vendaTxt=i=>{const j=M.J[i];return esc(j[4]&&j[5]?j[4]+' para '+j[5]:'')+(j[3]?', '+j[3]:'')};
// Durante a partida, só o rosto. Depois da resposta, a foto aberta. Sempre pelo número do jogador na base histórica.
const rosto=i=>foto(i,'jogo','h'),busto=i=>foto(i,'aberta','h');
const tam=n=>{const m=Math.max(n.length*.62,...n.split(' ').map(x=>x.length));return m>10?' class="dz-xl"':m>8?' class="dz-lg"':''},nm=i=>'<b'+tam(nome(i))+'>'+esc(nome(i))+'</b>';
// Cartela com rosto e nome. o: a (ação), v (número da ação), cls, sob (texto embaixo), deita, fim (foto aberta), nao (desligada)
const cara=(i,o={})=>'<'+(o.a?'button type="button" data-a="'+o.a+'" data-v="'+(o.v??i)+'"'+(o.nao?' disabled':''):'div')+(o.x||'')+' class="dz-cara'+(o.deita?' dz-deita':'')+(o.cls?' '+o.cls:'')+'">'+(o.fim?busto:rosto)(i)+(o.deita?'<span>'+nm(i)+(o.sob?'<small>'+o.sob+'</small>':'')+'</span>':nm(i)+(o.sob?'<small>'+o.sob+'</small>':''))+'</'+(o.a?'button':'div')+'>';
// Lista do fim: um toque abre a ficha, com a carreira, as fontes e o crédito da foto.
const lista=(l,f)=>'<div class="dz-lista">'+l.map(i=>{const [a,b,c]=f(i);return '<button type="button" class="dz-linha'+(c?' dz-'+c:'')+'" data-a="ficha" data-v="'+i+'">'+busto(i)+'<span><b>'+esc(nome(i))+'</b>'+(a?'<small>'+a+'</small>':'')+'</span><em>'+b+'</em></button>'}).join('')+'</div>';
const quadro=(...p)=>'<div class="dz-placar">'+p.join(' ')+'</div>',recado=(t,html)=>'<p class="dz-fala" role="status">'+(html?t:esc(t))+'</p>';
const aviso=(t,tom=s.tom)=>'<div class="dz-aviso'+(tom?' dz-'+tom:'')+'" role="status">'+esc(t)+'</div>';
const botoes=h=>'<div class="dz-botoes">'+h+'</div>',miolo=(h,c='')=>'<div class="dz-miolo'+c+'">'+h+'</div>';
const arrasta=(q,alvo,solta)=>cadaUm(q,b=>{if(!b.disabled)arrastavel(b,b,n=>b.contains(n)?null:n.closest(alvo),c=>c.disabled?redesenhar():solta(+b.dataset.v,c))});
const zePensa=(ms,f)=>espera(()=>{if(!s.done)f()},ms,true);

// O que o site pede de cada jogo. No treino, o número da partida vira a semente do sorteio do próprio protótipo.
const temDois=id=>id==='bola-da-vez'||NOVAS.includes(id);
const jogo=(id,o)=>Object.assign({quase:()=>false,medida:' pontos',unidade:0,toqueDoDedo:true},o,{id,versao:temDois(id)?2:1,classe:'doze dz-'+id+(o.nome.length>16?' dz-comprido':''),arquivos:id==='bola-da-vez'?[id+'-2','doze-gols','doze-jogadores','motores-doze','motor-bola-2']:NOVAS.includes(id)?[id+'-2','doze-jogadores','motores-doze','motores-doze-2','doze-dados-2','doze-brasileirao']:[id,'doze-jogadores','motores-doze'],
 sortear(n){
  const x=motor(id),nova=temDois(id),l=window.DADOS_NOVOS[nova?id+'-2':id].dias,i=n-DIA_UM;
  // No 1x1, a idade é a do dia em que o duelo foi criado: os dois recebem o mesmo desafio.
  if(mode!=='dia')return x.gera(M.sorte(id+'|'+n),typeof duelo!=='undefined'&&duelo?duelo.dia:dayNum());
  // Nas novas, a idade é a do dia do desafio: a fila não pode recomeçar, e depois do último dia o sorteio sai da data.
  return nova?l[i]||x.gera(M.sorte(id+'|2|'+n),n):l[(i%l.length+l.length)%l.length]
 },
 // Treino com idade: guarda o desafio, porque o mesmo sorteio daria outro resultado em outro dia.
 inicio(){s.e=motor(id).ini(g,nivel==='dois'?'dois':'ze');if(g.h&&mode==='treino')s.d=g;diz('')},
 tela(){
  motor(id);if(s.d&&g!==s.d)g=s.d;if(dona!==s){dona=s;ui={}}const e=est();
  if(s.done)return ['','<div class="dz-fim">'+o.fim(e)+'</div>'];
  return ['<div class="dz-estado">'+o.topo(e)+(o.modos&&mode==='dia'&&!s.mexeu?'<a class="dz-a-dois" href="#'+id+'/treino/dois">Dois no celular</a>':'')+'</div>',o.tela(e)]
 },
 // Partida que o motor já encerrou e o site ainda não: a página recarregou no meio da última tacada.
 depois(){if(s.done)return;if(s.e.fim)return segue();o.depois?.call(this,s.e)},
 ficha(i){
  if(isHB&&byId[i])return profile(i);
  const j=M.J[i];openBox(esc(j[0]),fotoFicha(i,j[0],[idadeDe(i),j[9]&&'nascido em '+esc(j[9])].filter(Boolean).join(', '),'h')+(j[2]?'<p>Maior venda: '+venda(i)+' ('+vendaTxt(i)+').</p>':'')+'<p>A ficha completa está na base histórica.</p>')
 },
 pontos(){return o.pontos(est())},quase(){return !!o.quase?.(est())},letreiro(){return o.letreiro(est())},
 resultado(){const e=est();return e.m==='dois'?[e.fim==='desistiu'?'Partida encerrada.':e.fim==='ganhou'?'Jogador 1 venceu':'Jogador 2 venceu',o.conta(e)]:[o.titulo(e),o.conta(e)]},
 partilha(){const e=est();return (e.fim==='desistiu'?'Desisti. ':'')+G().texto(g,e)}
});
const conta=(um,varios)=>st=>st.points===1?' '+um:' '+varios,DOIS=[['normal','Seu Zé'],['dois','Dois no celular']];

// ---------- 32. Cerca-Lourenço
const LOU='<svg viewBox="0 0 40 44" role="img" aria-label="Lourenço"><path d="M10 42 14 30h12l4 12" fill="none" stroke="#1c1416" stroke-width="5"/><path d="M9 32V20q11-7 22 0v12Z" fill="#ffc31f" stroke="#1c1416" stroke-width="2.5"/><circle cx="20" cy="10" r="7.5" fill="#c68a5c" stroke="#1c1416" stroke-width="2.5"/><path d="M13 8q7-8 14 0Z" fill="#1c1416"/><text x="20" y="30" text-anchor="middle" font-size="11" font-weight="900" font-family="Arial">L</text></svg>',CONE='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5 32 33H8Z" fill="#ff7a1f" stroke="#1c1416" stroke-width="2.5" stroke-linejoin="round"/><path d="M14.500 20H25.500L28 26H12Z" fill="#fff"/><path d="M5 33H35" stroke="#1c1416" stroke-width="4"/></svg>';
const timeDe=c=>N2.nome(c),brasaoDz=c=>clubeComEscudo(timeDe(c),'').replace(/<span><\/span>/,''),clubesDe=(i,l=N2.clubes(i).map(x=>x[0]))=>l.map(timeDe);
const junta=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l.at(-1);
const campo=(e,fim)=>{
 let h=g.k.map((c,n)=>'<div class="dz-cab dz-f'+n+' dz-clube">'+brasaoDz(c)+'<span>'+esc(timeDe(c))+'</span></div>').join('');
 for(let c=0;c<40;c++){
  const L=e.p===c,o=e.B.includes(c),j=e.gente[c],y=Math.floor(c/5),cl='dz-cel'+(y%2?' dz-par':'')+(y===7?' dz-area':'')+(!L&&!o&&e.cam.includes(c)?' dz-pas':'')+(!fim&&ui.sel!=null&&!L&&!o?' dz-alvo':'');
  const dentro=L?LOU:j?(fim?busto:rosto)(j)+'<em>'+esc(nome(j))+'</em>':o?CONE:'';
  h+=fim?'<div class="'+cl+'">'+dentro+'</div>':'<button type="button" data-a="casa" data-v="'+c+'" class="'+cl+'"'+(L||o?' disabled':'')+' aria-label="'+esc(timeDe(g.k[c%5]))+', linha '+(y+1)+(L?', Lourenço':j?', '+esc(nome(j)):o?', cone':'')+'">'+dentro+'</button>'
 }
 return '<div class="dz-cerca">'+h+'</div>'
};
const cerca=jogo('cerca-lourenco',{nome:'Cerca-Lourenço',chamada:'O Lourenço vem driblando. Feche a porta antes da área.',regra:'Cada defensor só fica de pé na coluna de um clube que <b>já defendeu</b>.',
 passos:['O Lourenço sai de cima e quer chegar à área, na última linha. Ele anda uma casa por vez, pelo caminho mais curto, sem diagonal.','Cada coluna tem um clube. Leve um dos três jogadores para qualquer casa da coluna de um <b>clube que ele defendeu</b>. Quem passou por mais de um pode escolher.','Clube errado: ele não fica e você perde a vez. Ganha quem deixar o Lourenço sem caminho até a área.'],
 fonte:'Conta jogo pelo time profissional, em qualquer época. Só entram jogadores com a carreira sem lacuna conhecida na base.',
 topo:()=>recado(s.fala||'Toque em um jogador e depois na casa. Ou arraste.'),
 tela:e=>miolo(campo(e)+'<div class="dz-mao3">'+e.mao.map(j=>cara(j,{a:'pegar',deita:1,cls:ui.sel===j?'dz-sel':''})).join('')+'</div>'),
 depois(){arrasta('.dz-mao3 .dz-cara','.dz-cel',(j,c)=>this.por(j,+c.dataset.v))},
 por(j,c){const r=jogar([j,c]);ui.sel=null;if(!r)return redesenhar();const daqui=clubesDe(j,G().cols(g,j).map(x=>g.k[x])),t=timeDe(g.k[c%5]);diz(r.ok?nome(j)+' defendeu o '+t+'. Fechou a casa.':nome(j)+' nunca jogou no '+t+'. Daqui, só '+junta(daqui)+'. Perdeu a vez.',r.ok?'bem':'mau');segue()},
 pegar(j){ui.sel=ui.sel===j?null:j;redesenhar()},
 casa(c){if(ui.sel!=null)this.por(ui.sel,c);else toast('Escolha primeiro um jogador')},
 titulo:e=>e.fim==='ganhou'?'Lourenço está preso!':e.fim==='desistiu'?'Deixou passar':'Lourenço entrou na área',
 conta:e=>e.fim==='ganhou'?'Cercado em '+e.n+' jogadas. '+s.fala:s.fala||e.n+' jogadas.',
 fim:e=>'<div class="dz-campo-fim">'+campo(e,1)+'</div><h3>Onde cada um podia ficar</h3>'+lista(g.m.slice(0,e.prox),i=>['',junta(clubesDe(i,G().cols(g,i).map(x=>g.k[x]))),Object.values(e.gente).includes(i)?'certo':'']),
 pontos:e=>e.n,medida:conta('jogada','jogadas'),letreiro:e=>e.fim==='ganhou'?'Preso em '+e.n:'Passou'
});

// ---------- 33. Resta Um do Rodado
const resta=jogo('resta-um',{nome:'Resta Um do Rodado',chamada:'Quem rodou mais passa por cima de quem criou raiz.',regra:'Pule um vizinho para tirá-lo. Só vale se quem pula defendeu <b>mais clubes</b>.',
 passos:['Escolha um jogador e pule por cima de um vizinho, caindo na casa vazia do outro lado. Dá para arrastar ou tocar.','O pulo só vale se quem pula defendeu <b>mais clubes</b> como profissional. O pulado sai do tabuleiro.','Deixe três ou menos. Pode errar uma vez; o segundo erro acaba o jogo.'],
 fonte:'Só carreiras sem lacuna no banco. Os números do dia têm sempre a mesma paridade, então a diferença nunca é de um clube só.',
 topo:e=>quadro('Na mesa',placa(e.t.filter(x=>x).length),'Erros',placa(e.er?'✕':'',e.er?'gema':'vazia'))+recado('Os números já revelados continuam à vista.'),
 tela(e){const op=ui.sel==null?[]:G().pulos(e).filter(p=>p[0]===ui.sel).map(p=>p[2]);return miolo(aviso(s.fala||'Quem rodou mais pela bola?')+'<div class="dz-resta">'+e.t.map((i,n)=>i?cara(i,{a:'pegar',v:n,cls:ui.sel===n?'dz-sel':'',sob:e.vistos.includes(i)?M.clubes(i)+' clubes':'&nbsp;'}):'<button type="button" class="dz-buraco'+(op.includes(n)?' dz-pode':'')+'" data-a="buraco" data-v="'+n+'" aria-label="Casa vazia"></button>').join('')+'</div>'+botoes('<button type="button" class="light" data-a="parar">Não dá mais, parar</button>'))},
 depois(){arrasta('.dz-resta .dz-cara','.dz-buraco',(a,c)=>this.pular(a,+c.dataset.v))},
 pular(a,c){const r=jogar([a,c]);ui.sel=null;if(!r)return redesenhar();const n=M.clubes;diz(nome(r.x)+' ('+n(r.x)+') '+(r.ok?'passou por cima de ':n(r.x)===n(r.y)?'empata com ':'rodou menos que ')+nome(r.y)+' ('+n(r.y)+')',r.ok?'bem':'mau');segue()},
 pegar(n){ui.sel=ui.sel===n?null:n;if(ui.sel!=null&&!G().pulos(s.e).some(p=>p[0]===n))diz(nome(s.e.t[n])+' não tem para onde pular agora');redesenhar()},
 buraco(n){if(ui.sel!=null)this.pular(ui.sel,n)},
 parar(){G().para(g,s.e);segue()},
 titulo:e=>e.fim==='ganhou'?(e.n===1?'Restou um!':'Conseguiu: restaram '+e.n):e.fim==='desistiu'?'Parou antes':e.er>1?'Segundo erro':'Travou',
 conta:e=>'Sobraram '+e.t.filter(x=>x).length+'. Era preciso deixar três ou menos.',
 fim:e=>'<h3>Do mais rodado ao mais caseiro</h3>'+lista(g.t.filter(x=>x).sort((a,b)=>M.clubes(b)-M.clubes(a)),i=>['',M.clubes(i)+' clubes',e.t.includes(i)?'':'certo']),
 pontos:e=>e.t.filter(x=>x).length,medida:' na mesa',quase:e=>e.t.filter(x=>x).length<=4,letreiro:e=>e.t.filter(x=>x).length+' na mesa'
});

// ---------- 34. Onde a Coruja Dorme
const FAIXA_ID=['46 anos ou mais','de 41 a 45 anos','de 36 a 40 anos','de 31 a 35 anos','até 30 anos'],FAIXA_EU=['até 2 milhões','de 2 a 5 milhões','de 5 a 10 milhões','de 10 a 20 milhões','20 milhões ou mais'],lugar=c=>FAIXA_ID[c%5]+', '+FAIXA_EU[Math.floor(c/5)];
const gol=(e,fim)=>{
 const q=G();let h='<div></div>'+q.colunas.map(c=>'<div class="dz-cab">'+c+'<i> anos</i></div>').join('');
 for(let y=4;y>=0;y--){h+='<div class="dz-cab">'+q.linhas[y]+'</div>';for(let z=0;z<5;z++){
  const c=y*5+z,marca=g.N.includes(c),j=e.ok[c]||fim&&g.m.find(i=>q.casa(i,g.h)===c&&marca),certo=!!e.ok[c],cl='dz-cel'+(marca?' dz-lugar':'')+(certo?' dz-ni':fim&&marca?' dz-rev':'')+(!fim&&marca&&!certo&&e.alvo===c?' dz-mira':'')+(ui.ult===c?' dz-cresce':'');
  const dentro=j?(fim?busto:rosto)(j)+'<em>'+esc(nome(j))+'</em>':marca?CORUJA:'';
  h+=!fim&&marca&&!certo?'<button type="button" class="'+cl+'" data-a="mirar" data-v="'+c+'" aria-pressed="'+(e.alvo===c)+'" aria-label="'+esc(lugar(c))+'">'+dentro+'</button>':'<div class="'+cl+'">'+dentro+'</div>'
 }}
 return '<div class="dz-gol dz-marcado">'+h+'</div>'
};
const CORUJA='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 34V15q0-9 4-10l4 4h8l4-4q4 1 4 10v19Z" fill="currentColor"/><circle cx="15" cy="18" r="5" fill="#fff"/><circle cx="25" cy="18" r="5" fill="#fff"/><circle cx="15" cy="18" r="2.200" fill="#1c1416"/><circle cx="25" cy="18" r="2.200" fill="#1c1416"/><path d="M18 23h4l-2 4Z" fill="#ffc31f"/></svg>';
const coruja=jogo('coruja',{nome:'Onde a Coruja Dorme',chamada:'Sete lugares marcados no gol. Quem cai em cada um?',regra:'A coluna é a <b>idade</b> do jogador; a linha, a <b>maior venda</b> da carreira.',
 passos:['No gol há sete lugares marcados. A coluna é a <b>idade</b> do jogador e a linha é a <b>maior venda</b> da carreira, em euros.','Escolha um lugar e toque no jogador que cai ali. Também dá para arrastar o jogador até o lugar.','São catorze jogadores: sete caem nos lugares marcados, um em cada, e sete não caem em nenhum. O quinto erro acaba o jogo. Quem erra o lugar mostra a idade e a venda.'],
 fonte:'Idade no dia do desafio. Vendas em euros da época, sem correção. Quem foi vendido por um valor exato de divisa (2, 5, 10 ou 20 milhões) fica fora do jogo.',
 topo:e=>quadro('Corujas',placa(Object.keys(e.ok).length,'gema'),'de 7 &nbsp; Erros',placa(e.er),'de '+G().ERROS)+recado(s.fala||'Quem cai aqui: '+lugar(e.alvo)+'?'),
 tela:e=>miolo(gol(e)+'<div class="dz-m14">'+g.m.filter(i=>!Object.values(e.ok).includes(i)).map(i=>cara(i,{a:'chutar',cls:e.vis.includes(i)?'dz-ruim':'',sob:e.vis.includes(i)?N2.idade(i,g.h)+' anos, '+venda(i):''})).join('')+'</div>'),
 depois(){arrasta('.dz-m14 .dz-cara','.dz-lugar[data-a]',(i,c)=>this.levar(i,+c.dataset.v))},
 mirar(c){s.e.alvo=c;s.fala='';redesenhar()},
 chutar(i){this.levar(i,s.e.alvo)},
 levar(i,c){const r=jogar([i,c]);if(!r)return redesenhar();ui.ult=r.ok?c:null;const d=nome(i)+' tem '+N2.idade(i,g.h)+' anos, e a maior venda foi '+venda(i);diz(r.ok?d+'. Tem coruja!':d+'. Não cai aí.',r.ok?'bem':'mau');segue();ui.ult=null},
 titulo:e=>e.fim==='ganhou'?e.er?'Achou todas as corujas!':'Sete corujas, sem erro!':e.fim==='desistiu'?'Deixou a coruja dormir':'Quinto erro',
 conta:e=>Object.keys(e.ok).length+' de 7 corujas, com '+plural(e.er,'erro','erros')+'.',
 fim:e=>gol(e,1)+'<h3>Onde cada um cai</h3>'+lista(g.m,i=>[N2.idade(i,g.h)+' anos',venda(i),Object.values(e.ok).includes(i)?'certo':g.N.includes(G().casa(i,g.h))?'errado':'']),
 pontos:e=>Object.keys(e.ok).length,unidade:7,quase:e=>Object.keys(e.ok).length>=5,letreiro:e=>Object.keys(e.ok).length+' de 7'
});

// ---------- 35. Bola da Vez
// A tacada é calculada inteira e guardada na hora; o que se vê é a repetição dela. Recarregar no meio não desfaz a jogada.
let anda=0;const rostos={};
// O rosto de cada bola sai da mesma função de foto do site: arquivo, recorte e silhueta de quem não tem.
function bolinha(i){
 const r=rostos[i];if(r)return r.cv;
 const n=160,cv=document.createElement('canvas'),c=cv.getContext('2d'),t=document.createElement('template');cv.width=cv.height=n;rostos[i]={cv};
 c.fillStyle='#dbe6de';c.fillRect(0,0,n,n);c.fillStyle='#91a99c';c.beginPath();c.arc(n*.5,n*.396,n*.1875,0,7);c.fill();c.beginPath();c.ellipse(n*.5,n,n*.375,n*.354,0,Math.PI,0);c.fill();
 t.innerHTML=rosto(i);const im=t.content.querySelector('img');
 if(im){const m=new Image(),q=x=>parseFloat(im.style[x])/100*n;m.onload=()=>{c.fillStyle='#dbe6de';c.fillRect(0,0,n,n);c.drawImage(m,q('left'),q('top'),q('width'),q('height'));if(!anda)pinta()};m.src=im.getAttribute('src')}
 return cv
}
// Os dias até 24/12/2026 saíram valendo o preço, e seguem assim. De 25/12 em diante, e em todo treino, vale o gol. Com o jogo aberto, quem diz é a mesa.
const BOLA_POR_GOLS='2026-12-25',golsNaBola=i=>g.b.find(b=>b[0]===i)?.[3],daBola=i=>porGols()?plural(golsNaBola(i),'gol','gols'):venda(i);
function porGols(){
 if(typeof k!=='undefined'&&Novos.IDS[k-Novos.PRIMEIRO]==='bola-da-vez'&&g?.b&&!s?.espera)return g.b[1][3]!=null;
 return !(typeof mode!=='undefined'&&mode==='dia'&&dateKey()<BOLA_POR_GOLS)
}
const taco=()=>app.querySelector('.dz-sinuca canvas');
function pinta(b=s?.e?.b,nao=s?.e?.nao){
 const cv=taco();if(!cv||!b)return;const q0=M.G['bola-da-vez'],W=q0.W+40,H=q0.H+40,R=q0.R,mira=ui.mira,q=Math.min(3,window.devicePixelRatio||1)*Math.max(1,cv.clientWidth/W);
 if(cv.width!==Math.round(W*q)){cv.width=Math.round(W*q);cv.height=Math.round(H*q)}
 const c=cv.getContext('2d');c.setTransform(q,0,0,q,0,0);
 c.fillStyle='#6b3a1c';c.fillRect(0,0,W,H);c.fillStyle='#8a4f26';c.fillRect(5,5,W-10,H-10);c.fillStyle='#2d6f38';c.fillRect(20,20,q0.W,q0.H);c.strokeStyle='#1f5429';c.lineWidth=4;c.strokeRect(20,20,q0.W,q0.H);c.translate(20,20);
 c.strokeStyle='#ffffff30';c.lineWidth=2;c.beginPath();c.moveTo(0,q0.H-90);c.lineTo(q0.W,q0.H-90);c.stroke();
 q0.CA.forEach((p,i)=>{c.fillStyle='#120a0c';c.beginPath();c.arc(Math.min(q0.W+3,Math.max(-3,p[0])),Math.min(q0.H+3,Math.max(-3,p[1])),q0.RC[i]-9,0,7);c.fill()});
 if(mira&&b[0].on){
  const {a,f}=mira,dx=Math.cos(a),dy=Math.sin(a),o=b[0];let t=1e9,al=null;
  for(const z of b)if(z.id&&z.on){const ex=z.x-o.x,ey=z.y-o.y,pr=ex*dx+ey*dy,d2=ex*ex+ey*ey-pr*pr;if(pr>0&&d2<4*R*R){const w=pr-Math.sqrt(4*R*R-d2);if(w<t){t=w;al=z}}}
  const pa=[dx>0?(q0.W-R-o.x)/dx:dx<0?(R-o.x)/dx:1e9,dy>0?(q0.H-R-o.y)/dy:dy<0?(R-o.y)/dy:1e9],l=Math.min(t,...pa);
  c.setLineDash([7,6]);c.strokeStyle='#fff';c.lineWidth=2.2;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(o.x+dx*l,o.y+dy*l);c.stroke();c.setLineDash([]);c.beginPath();c.arc(o.x+dx*l,o.y+dy*l,R,0,7);c.stroke();
  if(al&&t<=l){const nx=al.x-(o.x+dx*t),ny=al.y-(o.y+dy*t),n=Math.hypot(nx,ny);c.strokeStyle='#ffc31f';c.lineWidth=3;c.beginPath();c.moveTo(al.x,al.y);c.lineTo(al.x+nx/n*52,al.y+ny/n*52);c.stroke()}
  const w=f/18,re=R+8+w*46;c.strokeStyle='#3a1f0d';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(o.x-dx*re,o.y-dy*re);c.lineTo(o.x-dx*(re+130),o.y-dy*(re+130));c.stroke();c.strokeStyle='#d9a35c';c.lineWidth=5;c.stroke();c.lineCap='butt';
  c.fillStyle='#0007';c.fillRect(8,q0.H-15,q0.W-16,8);c.fillStyle=w>.75?'#ff5a3c':'#ffc31f';c.fillRect(8,q0.H-15,(q0.W-16)*w,8)
 }
 for(const o of b){
  if(!o.on)continue;c.fillStyle='#0004';c.beginPath();c.arc(o.x+2,o.y+4,R,0,7);c.fill();
  if(!o.id){const gr=c.createRadialGradient(o.x-6,o.y-7,2,o.x,o.y,R);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#d8d2c2');c.fillStyle=gr;c.beginPath();c.arc(o.x,o.y,R,0,7);c.fill();continue}
  c.save();c.beginPath();c.arc(o.x,o.y,R,0,7);c.clip();c.drawImage(bolinha(o.id),o.x-R,o.y-R,2*R,2*R);c.restore();c.lineWidth=3;c.strokeStyle=nao.includes(o.id)?'#ff3b20':'#fbfaf3';c.beginPath();c.arc(o.x,o.y,R-1,0,7);c.stroke()
 }
 c.font='400 15px Londrina,Arial';c.textAlign='center';c.lineJoin='round';
 for(const o of b)if(o.id&&o.on){const n=nome(o.id),w=c.measureText(n).width/2,x=Math.min(q0.W-w-2,Math.max(w+2,o.x)),y=o.y+R+13>q0.H-2?o.y-R-5:o.y+R+13;c.lineWidth=4;c.strokeStyle='#10200f';c.strokeText(n,x,y);c.fillStyle='#fff';c.fillText(n,x,y)}
}
addEventListener('resize',()=>{if(!anda&&taco())pinta()});
const reage=r=>r.tipo==='caiu'?r.ids.map(nome).join(' e ')+(r.ids.length>1?' caíram':' caiu'):r.tipo==='toque'?'Certo, era '+nome(r.id)+'. Agora derrube.':r.tipo==='branca'?'A branca caiu. Falta.':r.tipo==='nada'?'Não encostou em ninguém. Falta.':nome(r.id)+(porGols()?' não é quem tem mais gols. Falta.':' não é o mais barato. Falta.');
const bola=jogo('bola-da-vez',{nome:'Bola da Vez',toqueDoDedo:false,
 teclado:'No teclado: as setas para os lados miram, para cima e para baixo mudam a força, e Enter bate.',
 fonte:()=>porGols()?'Gols: a soma das passagens profissionais por clubes na base histórica, sem seleção. Só entra na mesa quem tem essa soma confirmada pela Wikipédia em português ou pelo Transfermarkt. Entre um e o seguinte há pelo menos 12 gols de diferença.':'Preço: maior venda registrada, em euros da época, sem correção. Alguns negócios foram por parte dos direitos.',
 topo:e=>quadro('Faltas',...[0,1,2,3].map(i=>placa(i<e.faltas?'✕':'',i<e.faltas?'gema':'vazia')))+recado(s.fala||(porGols()?'Quem tem mais gols na carreira?':'Quem foi vendido mais barato?')),
 tela:e=>'<div class="dz-sinuca"><canvas role="img" aria-label="Mesa de sinuca. Puxe e solte para bater. Na mesa: '+esc(e.b.filter(o=>o.id&&o.on).map(o=>nome(o.id)).join(', '))+'."></canvas><div class="dz-caidas"><h3>Já caíram</h3>'+e.caidas.map(i=>cara(i,{deita:1,sob:daBola(i)})).join('')+'</div></div>',
 depois(){
  anda=0;pinta();document.fonts?.ready.then(()=>{if(!anda)pinta()});
  const cv=taco(),q0=G();let p0=null;const pos=v=>{const r=cv.getBoundingClientRect();return [(v.clientX-r.left)*(q0.W+40)/r.width-20,(v.clientY-r.top)*(q0.H+40)/r.height-20]};
  cv.oncontextmenu=v=>v.preventDefault();
  cv.onpointerdown=v=>{if(anda||v.button||!v.isPrimary)return;p0=pos(v);ui.mira=null;try{cv.setPointerCapture(v.pointerId)}catch{}};
  cv.onpointermove=v=>{if(!p0)return;const p=pos(v),dx=p0[0]-p[0],dy=p0[1]-p[1],d=Math.hypot(dx,dy);ui.mira=d<10?null:{a:Math.atan2(dy,dx),f:Math.min(18,2+(d-10)/9)};pinta()};
  cv.onpointercancel=()=>{p0=ui.mira=null;pinta()};
  cv.onpointerup=v=>{if(!p0)return;const p=pos(v),m=ui.mira;p0=null;if(m)return this.bater(m.a,m.f);const o=s.e.b.find(o=>o.on&&o.id&&Math.hypot(o.x-p[0],o.y-p[1])<26);if(o)toast(nome(o.id))}
 },
 bater(a,f){
  if(anda||s.done||s.e.fim)return;
  const q0=G(),b=s.e.b.map(o=>({...o})),nao=s.e.nao.slice(),minha=s,cv=taco();ui.mira=null;
  diz(reage(q0.joga(g,s.e,[a,f])));s.mexeu=1;save();
  b[0].vx=Math.cos(a)*f;b[0].vy=Math.sin(a)*f;let n=0;
  const passa=()=>{
   if(s!==minha||!cv.isConnected||s.done){anda=0;return}
   for(let x=0;x<2&&!q0.parada(b);x++,n++)q0.passo(b);
   if(q0.parada(b)||n>3000){anda=0;return segue()}
   pinta(b,nao);anda=requestAnimationFrame(passa)
  };
  anda=requestAnimationFrame(passa)
 },
 tecla(v){
  if(anda||s.e.fim)return;const m=ui.mira,d={ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[v.key];
  if(d){v.preventDefault();ui.mira=m?{a:m.a+d[0]*(v.shiftKey?.25:1),f:Math.min(18,Math.max(2,m.f+d[1]))}:{a:-Math.PI/2,f:9};pinta()}
  else if(v.key==='Enter'&&m&&!document.activeElement.closest('button,a')){v.preventDefault();this.bater(m.a,m.f)}
 },
 titulo:e=>e.fim==='ganhou'?(e.faltas?'Mesa limpa!':'Mesa limpa, sem falta!'):e.fim==='desistiu'?'Largou o taco':'Cinco faltas',
 conta:e=>e.caidas.length+' de 7 bolas, '+e.tac+' tacadas e '+e.faltas+(e.faltas===1?' falta':' faltas')+'.',
 fim:e=>'<h3>'+(porGols()?'De quem tem mais gols a quem tem menos':'Do mais barato ao mais caro')+'</h3>'+lista(g.b.map(b=>b[0]).filter(x=>x).sort((a,b)=>porGols()?golsNaBola(b)-golsNaBola(a):M.preco(a)-M.preco(b)),i=>[porGols()?'na carreira, por clubes':vendaTxt(i),daBola(i),e.caidas.includes(i)?'certo':'']),
 pontos:e=>e.caidas.length,unidade:7,quase:e=>e.caidas.length>=5,letreiro:e=>e.caidas.length+' de 7'
});

Object.defineProperties(bola,{
 versao:{get:()=>typeof mode!=='undefined'&&mode==='dia'&&dateKey()<BOLA_POR_GOLS?1:2},
 chamada:{get:()=>porGols()?'Encoste primeiro em quem tem mais gols.':'Encoste primeiro no mais barato, ou pague a falta.'},
 regra:{get:()=>porGols()?'A branca bate primeiro em quem tem <b>mais gols</b>.':'A branca tem de bater primeiro em quem teve a <b>menor</b> venda da carreira.'},
 passos:{get:()=>['Puxe o dedo para trás, em qualquer lugar da mesa, e solte para dar a tacada.',porGols()?'A branca precisa bater primeiro em quem tem <b>mais gols na carreira</b> entre os que estão na mesa. Contam os gols por clubes, sem a seleção.':'A branca precisa bater primeiro no jogador <b>mais barato</b> entre os que estão na mesa. Vale a maior venda da carreira dele.','Limpe a mesa antes da quinta falta. Bater no errado, não bater em ninguém ou derrubar a branca é falta.']}
});

// ---------- 36. Cera
let vivo=null,segurando=false,engole=0;
// Quando a partida acaba com o dedo no jogador, a lista do fim aparece embaixo dele. O clique que o navegador manda ao soltar não pode abrir a ficha de ninguém.
for(const n of ['pointerup','pointercancel'])addEventListener(n,v=>{if(segurando){segurando=false;if(v.pointerType!=='mouse')engole=performance.now()+400}},true);
addEventListener('click',v=>{if(engole>performance.now()&&v.isTrusted&&v.detail){v.preventDefault();v.stopImmediatePropagation()}engole=0},true);
// Escudo pela função do site. O nome que só existe nas campanhas e súmulas também tem escudo lá; sem escudo certo, fica só o nome.
const escudo=n=>{const h=emblema('clube',n);return '<span class="so-escudo" aria-hidden="true">'+(h.includes('<img')?h:clubeComEscudo(n)).replace(/<span>[^<]*<\/span>/,'')+'</span>'};
const barra=(e,ex=0)=>'<div class="dz-barra"><i'+(ex?' class="dz-vivo"':'')+' style="width:'+Math.min(100,100*(e.tot+ex)/g.meta)+'%"></i><b>'+(e.tot+ex)+' de '+g.meta+' de cera</b></div>';
const jogoReal=()=>{const [c,f,dt,a,b,ga,gb,,,meu]=g.jogo;return '<div class="dz-jogo-real">'+comEmblema('liga',c,'')+escudo(a)+esc(a)+' '+ga+' x '+gb+' '+esc(b)+escudo(b)+'<small>'+esc(c)+', '+esc(f.toLowerCase())+', '+dt.split('-').reverse().join('/')+'. Você está com o '+esc(meu)+'.</small></div>'};
const cera=jogo('cera',{nome:'Cera',toqueDoDedo:false,chamada:'O resultado serve. Caia, role e levante antes que o juiz perca a paciência.',regra:'Segure o dedo no jogador e solte <b>antes</b> de passar da idade que ele tinha no dia do jogo.',
 passos:['Cinco titulares de um jogo de verdade. Segure o dedo em um deles: a idade sobe a partir dos 16.','Solte antes de passar da idade que ele tinha naquele dia. Cada ano acima de 16 vale um ponto de cera.','Passou da idade: cartão amarelo e zero ponto. O segundo amarelo acaba o jogo. Cada jogador só cai uma vez.'],
 fonte:'A meta é 80% da cera possível. Idade em anos completos na data da partida.',
 topo:e=>quadro('Cartões',placa(e.am?'!':'',e.am?'gema':'vazia'))+recado(s.fala||'Quem aguenta mais tempo no chão?'),
 tela:e=>miolo(jogoReal()+'<div class="dz-bar">'+barra(e)+'</div><div class="dz-relogio">16<small>segure um jogador</small></div><div class="dz-cera-g">'+g.t.map(([i,id],n)=>{const v=e.v[n];return cara(i,{a:'nada',v:n,nao:!!v,cls:v?(v[1]?'dz-bom':'dz-ruim'):'',sob:v?(v[1]?'soltou em '+v[0]+', tinha '+id:'tinha só '+id):'&nbsp;'})}).join('')+'</div>'),
 nada(){},
 depois(e){
  vivo=null;const rel=$('.dz-relogio'),bar=$('.dz-bar');
  cadaUm('.dz-cera-g button',b=>{
   if(b.disabled)return;const n=+b.dataset.v,[i,id]=g.t[n];
   const comeca=()=>{
    if(vivo||s.done||e.fim)return;b.classList.add('dz-sel');const t0=performance.now();vivo={n,a:16};
    const q=()=>{
     if(vivo?.n!==n||!rel.isConnected){if(vivo?.n===n)vivo=null;return}
     const t=(performance.now()-t0)/1000,a=16+Math.floor(t<2?t*4.2:8.4+(t-2)*3.4);
     if(a!==vivo.a){vivo.a=a;if(a>id)return solta();rel.innerHTML=a+'<small>'+esc(nome(i))+'</small>';bar.innerHTML=barra(e,a-16)}
     vivo.r=requestAnimationFrame(q)
    };
    rel.innerHTML='16<small>'+esc(nome(i))+'</small>';vivo.r=requestAnimationFrame(q)
   };
   const solta=()=>{
    if(vivo?.n!==n)return;const a=vivo.a;cancelAnimationFrame(vivo.r);vivo=null;
    if(a<=16){b.classList.remove('dz-sel');rel.innerHTML='16<small>segure mais tempo</small>';bar.innerHTML=barra(e);return}
    const r=jogar([n,a]);if(!r)return;diz(r.ok?nome(i)+' tinha '+id+'. Mais '+r.g+' de cera.':'Amarelo! '+nome(i)+' tinha só '+id+'.');segue()
   };
   b.onpointerdown=v=>{if(v.button||!v.isPrimary)return;v.preventDefault();segurando=true;try{b.setPointerCapture(v.pointerId)}catch{}comeca()};
   b.onpointerup=b.onpointercancel=solta;b.oncontextmenu=v=>v.preventDefault();b.ondragstart=()=>false;
   b.onkeydown=v=>{if((v.key===' '||v.key==='Enter')&&!v.repeat){v.preventDefault();comeca()}};b.onkeyup=v=>{if(v.key===' '||v.key==='Enter'){v.preventDefault();solta()}}
  })
 },
 titulo:e=>e.fim==='ganhou'?'Acabou, juiz!':e.fim==='desistiu'?'Levantou cedo':e.mot==='expulso'?'Segundo amarelo':'Faltou cera',
 conta:e=>e.tot+' de '+g.meta+' de cera.',
 fim:e=>jogoReal()+'<h3>A idade de cada um no dia</h3>'+lista(g.t.map(t=>t[0]),i=>{const n=g.t.findIndex(t=>t[0]===i),v=e.v[n];return ['hoje, '+idadeDe(i),g.t[n][1]+' anos'+(v?v[1]?', soltou em '+v[0]:', passou':', não caiu'),v?v[1]?'certo':'errado':'']}),
 pontos:e=>e.tot,medida:' de cera',quase:e=>e.tot>=g.meta*.85,letreiro:e=>e.tot+' de '+g.meta
});

// ---------- 37. Paciência da Geração
const anos=i=>N2.idade(i,g.h)+' anos';
const paciencia=jogo('paciencia',{nome:'Paciência da Geração',chamada:'Quem é da mesma geração desce junto.',regra:'Desça quem tem a <b>idade</b> do último, com até <b>três anos</b> de diferença para mais ou para menos.',
 passos:['Tire a carta da frente de uma coluna se a <b>idade</b> do jogador tiver até <b>três anos</b> de diferença da idade de quem está na pilha amarela.','Quem desce vira a nova referência e destampa a carta de trás. Pense na ordem.','Travou? Vire outra do monte. Errar queima uma carta do monte. Ganha quem deixar três ou menos na mesa.'],
 fonte:'Idade no dia do desafio.',
 topo:e=>quadro('Na mesa',placa(G().resta(e),'gema'),'Monte',placa(G().monte(g,e)))+recado(s.fala||'A meta é deixar três ou menos.'),
 tela(e){const m=G().monte(g,e);return miolo('<div class="dz-pac">'+e.cs.map((c,n)=>'<div class="dz-col">'+(c.length?c.map((i,x)=>x<c.length-1?'<div class="dz-cob">'+rosto(i)+'<span'+tam(nome(i))+'>'+esc(nome(i))+'</span></div>':cara(i,{a:'descer',v:n,cls:e.vistos.includes(i)?'dz-ruim':'',sob:e.vistos.includes(i)?anos(i):''})).join(''):'<div class="dz-vazio"></div>')+'</div>').join('')+'</div><div class="dz-monte"><button type="button" class="dz-verso" data-a="virar"'+(m<=0?' disabled':'')+'>'+m+'<small>virar</small></button>'+cara(e.cur,{cls:'dz-entra',sob:anos(e.cur)})+'</div>'+(m<=0?botoes('<button type="button" class="light" data-a="parar">Ninguém mais desce, parar</button>'):''))},
 mexer(m){const r=jogar(m);if(!r)return;diz(r.vira?'Virou '+nome(r.vira)+', '+anos(r.vira)+'.':nome(r.i)+' tem '+anos(r.i)+(r.ok?'. Desceu.':'. Longe demais, queimou uma do monte.'));segue()},
 descer(n){this.mexer(n)},virar(){this.mexer('monte')},parar(){G().para(g,s.e);segue()},
 titulo:e=>{const n=G().resta(e);return e.fim==='ganhou'?n?'Sobraram só '+n:'Mesa limpa!':e.fim==='desistiu'?'Embaralhou tudo':'Travou com '+n},
 conta:e=>'Sobraram '+G().resta(e)+' na mesa, com '+e.er+(e.er===1?' erro.':' erros.'),
 fim:e=>'<h3>As cartas da mesa, do mais novo ao mais velho</h3>'+lista(g.cs.flat().sort((a,b)=>N2.idade(a,g.h)-N2.idade(b,g.h)),i=>[anos(i),e.cs.flat().includes(i)?'ficou':'desceu',e.cs.flat().includes(i)?'errado':'certo']),
 pontos:e=>G().resta(e),medida:' na mesa',quase:e=>G().resta(e)<=5,letreiro:e=>{const n=G().resta(e);return n?n+' na mesa':'Mesa limpa'}
});

// ---------- 38. Rouba-Monte
const pilha=(e,p,a)=>{const m=e.mt[p],t=m.at(-1);return (a?'<button type="button" data-a="monte" data-v="0"'+(t?'':' disabled'):'<div')+' class="dz-pilha'+(a&&ui.sel!=null&&t?' dz-pode':'')+'">'+(t?'<span class="dz-qt">'+m.length+'</span>'+cara(t):p?'monte do Zé':'seu monte')+(a?'</button>':'</div>')};
const FEM=new Set(['Ponte Preta','Portuguesa','Chapecoense','Roma','Juventus','Fiorentina','Lazio','Sampdoria','Inter de Milão','Udinese','Atalanta','Ferroviária','Aparecidense','Juazeirense','Portuguesa Santista','Inter de Limeira','Real Sociedad','União Barbarense','União São João','Caldense','Desportiva','Tombense','Cabofriense']);
// "no Santos de 2011 a 2013 e na Seleção…": os clubes em que os dois jogaram juntos, no máximo dois.
const juntos=l=>junta(l.slice().sort((a,b)=>b[2]-b[1]-a[2]+a[1]).slice(0,2).map(x=>(FEM.has(timeDe(x[0]))?'na ':'no ')+timeDe(x[0])+(x[1]===x[2]?' em '+x[1]:' de '+x[1]+' a '+x[2])));
const rouba=jogo('rouba-monte',{nome:'Rouba-Monte',chamada:'O monte é seu até alguém mostrar um companheiro.',regra:'Junte dois que <b>jogaram juntos no mesmo time</b>. Se bater com a carta de cima do rival, leve o monte dele.',
 passos:['Escolha uma carta da mão e junte a uma da mesa que <b>jogou com ele no mesmo time, na mesma época</b>. As duas vão para o seu monte, com a sua por cima.','Se a sua carta jogou junto com a carta de cima do monte do Zé, <b>roube o monte inteiro</b>. Ele pode fazer o mesmo com você.','Cada carta tem poucos companheiros no baralho. As cartas do Zé ficam abertas: veja o que ele pode roubar antes de jogar. Errou, a carta fica na mesa. Ganha o maior monte.'],
 fonte:'Vale qualquer clube, do Brasil ou de fora; seleção não conta. A base guarda o ano: dois jogadores que se cruzaram só no ano em que um chegou e o outro saiu nunca aparecem no mesmo baralho. Só entram carreiras sem lacuna conhecida.',
 topo:e=>quadro('Você',placa(e.mt[0].length,'gema'),'x',placa(e.mt[1].length),'Zé')+recado(e.vez?'Seu Zé está pensando...':'Restam '+(g.c.length-e.k)+' no baralho.'),
 tela(e){
  const v=!e.vez;
  return miolo('<div class="dz-lado"><div class="dz-m3">'+e.h[1].map(i=>cara(i)).join('')+'</div>'+pilha(e,1,v)+'</div>'+aviso(s.fala||'As cartas de cima são do Seu Zé.')+
   '<div class="dz-mesa'+(e.mesa.length>8?' dz-cheia':'')+(e.mesa.length>18?' dz-lotada':'')+'"><button type="button" class="dz-deixar" data-a="deixar" data-v="0"'+(v?'':' disabled')+'>deixar na mesa</button>'+e.mesa.map(i=>cara(i,{a:'juntar',deita:1,nao:!v,cls:ui.sel!=null?'dz-pode':''})).join('')+'</div>'+
   '<div class="dz-lado"><div class="dz-m3 dz-minha">'+e.h[0].map(i=>cara(i,{a:'pegar',nao:!v,cls:ui.sel===i?'dz-sel':''})).join('')+'</div>'+pilha(e,0)+'</div>',' dz-rouba')
 },
 depois(e){
  if(e.vez)return zePensa(1500,()=>{const m=G().ze(g,s.e);this.vai(m[0],m[1])});
  arrasta('.dz-minha .dz-cara','.dz-deixar,.dz-mesa .dz-cara,button.dz-pilha',(c,a)=>this.vai(c,a.dataset.a==='monte'?'monte':a.dataset.a==='juntar'?+a.dataset.v:null))
 },
 vai(c,t){
  const r=jogar([c,t]);ui.sel=null;if(!r)return redesenhar();
  const q=r.p?'Seu Zé':'Você',n=nome(r.c),o=r.alvo?nome(r.alvo):'';
  diz(r.tipo==='roubou'?q+' roubou o monte! '+n+' e '+o+' jogaram juntos '+juntos(r.com)+'.':r.tipo==='pegou'?q+' pegou '+o+' com '+n+': juntos '+juntos(r.com)+'.':r.tipo==='errou'?q+' errou: '+n+' e '+o+' nunca jogaram juntos.':q+' deixou '+n+' na mesa.',r.tipo==='errou'?'mau':r.tipo==='roubou'?r.p?'mau':'bem':'');segue()
 },
 pegar(i){ui.sel=ui.sel===i?null:i;redesenhar()},
 soltar(t){if(ui.sel==null)return toast('Escolha primeiro uma carta da sua mão');this.vai(ui.sel,t)},
 monte(){this.soltar('monte')},juntar(i){this.soltar(i)},deixar(){this.soltar(null)},
 titulo:e=>e.fim==='ganhou'?'O monte é seu!':e.fim==='desistiu'?'Entregou o monte':e.emp?'Empate não leva':'Seu Zé levou o monte',
 conta:e=>e.mt[0].length+' x '+e.mt[1].length+'. Você roubou '+e.rb[0]+' e foi roubado '+e.rb[1]+'.',
 fim:()=>'<h3>Quem jogou com quem neste baralho</h3>'+lista(g.c,i=>['jogou com',junta(g.c.filter(x=>x!==i&&G().bate(i,x)).map(x=>esc(nome(x))))||'ninguém daqui']),
 pontos:e=>e.mt[0].length,medida:conta('carta','cartas'),quase:e=>e.fim==='perdeu'&&e.mt[1].length-e.mt[0].length<=2,letreiro:e=>e.mt[0].length+' x '+e.mt[1].length
});

// ---------- 39. Par ou Ímpar
// A fila faz a volta: 1 a 4 em cima, 5 a 8 embaixo, da direita para a esquerda.
const quem=(e,q)=>e.m==='dois'?'Jogador '+(q+1):q?'Seu Zé':'Você';
const somaJ=l=>l.reduce((a,i)=>a+G().jogos(i),0);
const chapa=(e,l,q,v)=>'<div class="dz-chapa'+(v?' dz-vez':'')+'"><h3><span>'+quem(e,q)+'</span><span>'+somaJ(l)+'</span></h3><div>'+l.map(i=>'<span><span>'+esc(nome(i))+'</span><b>'+G().jogos(i)+'</b></span>').join('')+'</div></div>';
const parImpar=jogo('par-ou-impar',{nome:'Par ou Ímpar',modos:DOIS,chamada:'Escolha de time na pelada: só vale pegar quem está na ponta da fila.',regra:'Pegue sempre de uma <b>ponta</b>. Vence o time com mais jogos no Brasileirão desde 2003.',
 passos:['Oito jogadores em fila. Na sua vez, pegue o da ponta de cima ou o da ponta de baixo, os dois em amarelo.','Ao pegar um, você abre o próximo para o rival. Às vezes vale levar o pior.','Vence a fila quem somar mais <b>jogos no Brasileirão desde 2003</b>. Ganha quem levar duas de três filas.'],
 fonte:'Jogos na Série A de 2003 a 2026, os pontos corridos. De 2013 em diante, súmulas da CBF; antes, Transfermarkt. Só entra quem tem a conta conferida entre as fontes. O número pode variar um ou dois jogos do oficial.',
 topo:e=>quadro('Filas',placa(e.res.filter(z=>z[0]>z[1]).length,'gema'),'x',placa(e.res.filter(z=>z[1]>z[0]).length))+recado(e.pausa?'Fila encerrada.':e.vez?e.m==='ze'?'Seu Zé está escolhendo...':'Vez do Jogador 2.':e.m==='ze'?'Sua vez.':'Vez do Jogador 1.'),
 tela(e){
  if(e.pausa){const z=e.res.at(-1);return miolo(aviso(z[0]===z[1]?'Empate nesta fila':quem(e,z[0]>z[1]?0:1)+' levou esta fila',z[0]>z[1]?'bem':'mau')+'<div class="dz-times">'+chapa(e,e.a,0)+chapa(e,e.b,1)+'</div>'+botoes('<button type="button" class="primary" data-a="proxima">Próxima fila</button>'))}
  const meu=e.m==='dois'||!e.vez,n=e.f.length,cima=Math.ceil(n/2),A=e.f.slice(0,cima),B=e.f.slice(cima).reverse(),c=(i,x)=>x===0||x===n-1?cara(i,{a:'pegar',v:x===0?0:1,nao:!meu,cls:'dz-ponta'}):cara(i);
  return miolo('<div class="dz-fila" style="grid-template-columns:repeat('+Math.max(2,cima)+',minmax(0,150px))">'+A.map(c).join('')+(B.length<cima?'<div></div>'.repeat(cima-B.length):'')+B.map((i,x)=>c(i,n-1-x)).join('')+'</div><div class="dz-times">'+chapa(e,e.a,0,!e.vez)+chapa(e,e.b,1,e.vez)+'</div>')
 },
 depois(e){if(e.m==='ze'&&e.vez&&!e.pausa)zePensa(1050,()=>this.pegar(G().ze(s.e)))},
 pegar(x){if(jogar(x))segue()},
 proxima(){if(!s.e.pausa)return;G().segue(g,s.e);segue('[data-a="pegar"]')},
 titulo:e=>e.fim==='ganhou'?'Seu time é melhor!':e.fim==='desistiu'?'Foi jogar no gol':'Seu Zé escolheu melhor',
 conta:e=>e.res.map(z=>z[0]+' x '+z[1]).join(' · ')||'Nenhuma fila completa.',
 fim:e=>g.F.map((f,n)=>{const z=e.res[n];return '<h3>Fila '+(n+1)+(z?': '+z[0]+' x '+z[1]:': não foi jogada')+'</h3>'+lista(f,i=>['',G().jogos(i)+' jogos',z?z[2].includes(i)?'certo':'errado':''])}).join('')+'<p class="dz-legenda">Em verde, os do '+(e.m==='dois'?'Jogador 1':'seu time')+'; em vermelho, os do rival.</p>',
 pontos:e=>e.res.filter(z=>z[0]>z[1]).length,medida:conta('fila','filas'),quase:e=>e.fim==='perdeu'&&e.res.some(z=>z[0]>z[1]),letreiro:e=>e.res.filter(z=>z[0]>z[1]).length+' x '+e.res.filter(z=>z[1]>z[0]).length
});

// ---------- 40. Deixa que Eu Deixo
const golsDe=i=>N2.gols(i)[0],passagemDe=i=>{const x=N2.gols(i);return clubeComEscudo(x[1],'').replace(/<span><\/span>/,'')+'<span>'+esc(x[1])+'<i> '+(x[2]===x[3]?x[2]:x[2]+' a '+x[3])+'</i></span>'},pelo=i=>'pelo '+N2.gols(i)[1];
const deixa=jogo('deixa-que-eu-deixo',{nome:'Deixa que Eu Deixo',modos:DOIS,chamada:'Você deixa, ele deixa, e alguém fica olhando a bola passar.',regra:'Toque em quem fez <b>mais gols</b> que o último, no máximo <b>dez a mais</b>. Quem ficar sem jogada perde.',
 passos:['Cada carta é um jogador em um clube, com os anos da passagem. Na sua vez, toque em alguém com <b>mais gols</b> que o último, mas no máximo dez a mais.','Depois joga o Seu Zé, com a mesma regra. Quem ficar sem jogada perde.','Pule pouco ou pule muito, conforme o que sobra para ele. Pode errar duas vezes; o terceiro erro perde.'],
 fonte:'Gols em todas as competições, só naquele clube e naquela passagem, já encerrada e conferida em duas fontes: Transfermarkt e Wikipédia. O Seu Zé joga certo na maioria das vezes, mas se distrai.',
 topo:e=>{const u=golsDe(e.c.at(-1));return (e.m==='dois'?quadro('Erros',placa(e.er[0]),'x',placa(e.er[1])):quadro('Erros',...[0,1].map(i=>placa(i<e.er[0]?'✕':'',i<e.er[0]?'gema':'vazia'))))+recado(e.vez&&e.m==='ze'?'Seu Zé está pensando...':'Vez: '+quem(e,e.vez)+'. De '+(u+1)+' a '+(u+G().MAX)+' gols.')},
 tela(e){const m=e.m==='dois'||!e.vez,u=e.c.at(-1);return miolo('<div class="dz-corrente dz-gols">'+e.c.map((i,n)=>cara(i,{sob:'<strong>'+golsDe(i)+'</strong> gols',cls:'dz-q'+e.q[n]+(n===e.c.length-1?' dz-sel dz-entra':'')})).join('')+'</div>'+aviso(s.fala||nome(u)+' fez '+golsDe(u)+' gols '+pelo(u)+'.')+'<div class="dz-deixa dz-gols">'+g.l.filter(i=>!e.c.includes(i)).map(i=>cara(i,{a:'chamar',nao:!m,cls:e.nao.includes(i)?'dz-ruim':'',sob:passagemDe(i)+(e.nao.includes(i)?'<strong>'+golsDe(i)+' gols</strong>':'')})).join('')+'</div>')},
 depois(e){if(e.m==='ze'&&e.vez)zePensa(1150,()=>this.chamar(G().ze(g,s.e)))},
 chamar(i){const u=golsDe(s.e.c.at(-1)),r=jogar(i);if(!r)return;const a=golsDe(i);diz(r.ok?quem(s.e,r.q)+' foi de '+nome(i)+', com '+a+' gols '+pelo(i)+'.':nome(i)+' fez '+a+' '+pelo(i)+(a<=u?': não é mais que '+u+'.':': passou dos dez a mais.')+' Erro.',r.ok?'':'mau');segue()},
 titulo:e=>e.fim==='ganhou'?'Seu Zé ficou olhando!':e.fim==='desistiu'?'Deixou mesmo':e.mot==='erros'?'Três erros':'Ficou sem jogada',
 conta:e=>{const u=e.c.at(-1);return e.mot==='erros'?s.fala:e.fim==='desistiu'?'':'Ninguém mais tem de '+(golsDe(u)+1)+' a '+(golsDe(u)+G().MAX)+' gols, depois dos '+golsDe(u)+' de '+nome(u)+'.'},
 fim(e){const l=[g.a,...g.l].sort((a,b)=>golsDe(a)-golsDe(b)),y=l.map(golsDe);return '<h3>A escada dos gols</h3>'+lista(l,i=>{const n=e.c.indexOf(i),q=e.q[n],x=N2.gols(i);return [esc(x[1])+', '+(x[2]===x[3]?x[2]:x[2]+' a '+x[3])+(n===0?', já estava na mesa':n>0?', '+quem(e,q):''),golsDe(i)+' gols'+(G().ganha(golsDe(i),y)?'':' ★'),n>0?q?'errado':'certo':'']})+'<p class="dz-legenda">★ Quem parava aí deixava o outro sem saída, jogando certo até o fim.</p>'},
 pontos:e=>e.q.filter(x=>x===0).length,medida:conta('escolha','escolhas'),letreiro:e=>e.fim==='desistiu'?'Deixei':e.fim==='ganhou'?e.m==='dois'?'Jogador 1':'Ganhei':e.m==='dois'?'Jogador 2':'Perdi'
});

// ---------- 41. Olha o Passarinho
const fotoOficial=(e,t,fim)=>{
 const q=G(),m={};(fim?q.E.map((x,i)=>[i,q.ok(t,x)?1:0]):e.marca).forEach(([x,v])=>m[q.E[x].join()]=v);const cor=v=>v===1?' dz-ok':v===0?' dz-no':'';let h='';
 for(let y=0;y<3;y++){for(let x=0;x<3;x++){const n=y*3+x;h+=cara(t[n],fim?{fim:1,sob:idadeDe(t[n])+', '+G().jogos(t[n])+' jogos'}:{a:'tocar',v:n,cls:ui.sel===n?'dz-sel':''});if(x<2)h+='<i class="dz-m dz-h'+cor(m[[n,n+1,0].join()])+'"></i>'}if(y<2)for(let x=0;x<3;x++){const n=y*3+x;h+='<i class="dz-m'+cor(m[[n,n+3,1].join()])+'"></i>'+(x<2?'<i></i>':'')}}
 return '<div class="dz-lados"><span>fundo: mais jogos</span><span>mais novo →</span></div><div class="dz-foto">'+h+'</div><div class="dz-lados"><span>← mais velho</span><span>frente: menos jogos</span></div>'
};
const passarinho=jogo('passarinho',{nome:'Olha o Passarinho',chamada:'Nove craques, uma foto oficial e ninguém no lugar.',regra:'Em cada fileira, do <b>mais velho</b> ao <b>mais novo</b>. Quem está atrás tem <b>mais jogos na carreira</b> que quem está na frente dele.',
 passos:['Troque os jogadores de lugar: toque em um e depois no outro, ou arraste.','Em cada fileira, o mais velho fica à esquerda e o mais novo à direita. E ninguém pode ter mais jogos na carreira que quem está logo atrás.','São quatro fotos. Cada uma marca de vermelho os vizinhos errados. Passa com um vermelho no máximo.'],
 fonte:'Jogos pelo time profissional em todos os clubes, na soma da base histórica, conferida com uma fonte só: Transfermarkt ou Wikipédia. A soma pode ficar um pouco abaixo da oficial, e por isso dois jogadores da mesma foto nunca têm números próximos. Na ordem de idade vale o dia, não só o ano.',
 topo:e=>quadro('Fotos',...[0,1,2,3].map(i=>placa(i<e.f.length?e.f[i]:'',i<e.f.length?'vazia':'gema')))+recado(e.f.length?e.f.at(-1)+' vizinhos errados na última foto.':'Arrume e fotografe quando quiser.'),
 tela:e=>(ui.flash&&!calmo()?'<div class="dz-flash"></div>':'')+miolo(fotoOficial(e,e.t)+botoes('<button type="button" class="primary" data-a="fotografar">Fotografar</button>')),
 depois(){ui.flash=0;arrasta('.dz-foto .dz-cara','.dz-foto .dz-cara',(a,c)=>this.trocar(a,+c.dataset.v))},
 trocar(a,b){ui.sel=null;if(a!==b)jogar(['t',a,b]);segue('[data-a="tocar"][data-v="'+b+'"]')},
 tocar(n){if(ui.sel==null){ui.sel=n;redesenhar()}else this.trocar(ui.sel,n)},
 fotografar(){ui.flash=1;ui.sel=null;if(jogar(['f']))segue()},
 titulo:e=>e.fim==='ganhou'?'Que foto!':e.fim==='desistiu'?'Guardou a câmera':'Queimou o filme',
 conta:e=>e.f.length?'Vizinhos errados em cada foto: '+e.f.join(', ')+'.':'Nenhuma foto tirada.',
 fim:e=>'<h3>Como você deixou</h3>'+fotoOficial(e,e.t,1)+(e.fim==='ganhou'&&!e.f.at(-1)?'':'<h3>Um jeito que dá certo</h3>'+fotoOficial(e,G().solucao(g.t),1))+'<h3>Os dados</h3>'+lista(g.t,i=>[idadeDe(i),G().jogos(i)+' jogos']),
 pontos:e=>e.f.length?12-e.f.at(-1):0,unidade:12,quase:e=>e.f.length>0&&e.f.at(-1)<=3,letreiro:e=>e.fim==='ganhou'?e.f.length+'ª foto':e.f.length?e.f.at(-1)+(e.f.at(-1)===1?' erro':' erros'):'Sem foto'
});

// ---------- 42. Da Geral ao Camarote
const escada=(e,fim)=>{let h='';for(let n=7;n>=0;n--){const i=e.c[n],t=n===7?'camarote':n===0?'geral':'';h+=i?'<div class="dz-lug dz-oc'+(ui.ult===n?' dz-entra':'')+'"><span class="dz-n">'+(n+1)+'</span>'+(fim?busto:rosto)(i)+'<b>'+esc(nome(i))+'</b><span>'+venda(i)+'</span></div>':fim?'<div class="dz-lug"><span class="dz-n">'+(n+1)+'</span>vazio</div>':'<button type="button" class="dz-lug dz-vaga" data-a="sentar" data-v="'+n+'" aria-label="Cadeira '+(n+1)+(t?', '+t:'')+'"><span class="dz-n">'+(n+1)+'</span>'+t+'<span></span></button>'}return '<div class="dz-escada">'+h+'</div>'};
const camarote=jogo('camarote',{nome:'Da Geral ao Camarote',chamada:'Oito lugares, do mais barato ao mais caro. A fila não espera.',regra:'Sente cada um sem saber quem vem depois. O <b>mais caro</b> fica no camarote.',
 passos:['Os jogadores chegam um por vez. Escolha a cadeira: 1 é a do mais barato, 8 é a do mais caro.','O preço da <b>maior venda</b> só aparece depois que ele senta. Se não couber na ordem, é barrado.','Ganha quem sentar cinco ou mais. O segredo é deixar espaço dos dois lados.'],
 fonte:'Vendas em euros da época, sem correção.',
 topo:e=>quadro('Sentados',placa(e.c.filter(x=>x).length,'gema'),'Barrados',placa(e.bar.length))+recado(s.fala||'Faltam '+(8-e.k)+' na fila.'),
 tela:e=>miolo('<div class="dz-chega">'+cara(g.l[e.k],{cls:'dz-entra',a:'vez'})+'<div><p>'+(e.k+1)+'º da fila</p><button type="button" class="text" data-a="barrar">Não cabe, barrar</button></div></div>'+escada(e),' dz-estreito'),
 depois(){arrasta('.dz-chega .dz-cara','.dz-vaga',(i,c)=>this.sentar(+c.dataset.v))},
 sentar(n){const r=jogar(n);if(!r)return;ui.ult=r.ok?n:-1;diz(nome(r.i)+': '+venda(r.i)+(r.ok?'.':'. Não cabia ali, foi barrado.'),r.ok?'bem':'mau');segue('[data-a="vez"]');ui.ult=-1},
 barrar(){this.sentar(-1)},vez(){toast('Agora toque na cadeira')},
 titulo:e=>{const n=e.c.filter(x=>x).length;return e.fim==='ganhou'?n===8?'Casa cheia!':n+' de 8 sentados':e.fim==='desistiu'?'Fechou o portão':'Ficou gente demais na rua'},
 conta:e=>e.c.filter(x=>x).length+' sentados e '+e.bar.length+' barrados. Eram precisos cinco.',
 fim:e=>escada(e,1)+'<h3>A ordem certa</h3>'+lista(g.l.slice().sort((a,b)=>M.preco(b)-M.preco(a)),i=>[vendaTxt(i),venda(i),e.c.includes(i)?'certo':e.bar.includes(i)?'errado':'']),
 pontos:e=>e.c.filter(x=>x).length,unidade:8,quase:e=>e.c.filter(x=>x).length===4,letreiro:e=>e.c.filter(x=>x).length+' de 8'
});

// ---------- 43. Que Ano É Hoje?
const vida=i=>{const l=M.linha(i),r=[];let a=0;const T={A:'antes da estreia',B:'no Brasil',F:'fora',P:'parado'};for(let x=1;x<=37;x++)if(l[x]!==l[a]){if(l[a]!=='-'&&l[a]!=='A')r.push((1990+a)+(x-1>a?' a '+(l[a]==='P'?'hoje':1989+x):'')+' '+T[l[a]]);a=x}return r.join(', ')};
const queAno=jogo('que-ano',{nome:'Que Ano É Hoje?',chamada:'Você acordou num boteco e não sabe o ano. Pergunte a três jogadores como anda a vida.',regra:'Faça até três perguntas e diga em que ano você está. Vale errar por <b>um</b>.',
 passos:['Toque em um jogador no balcão. Ele só conta como está a carreira naquele ano: nem estreou, joga no Brasil, joga fora ou já parou.','São três perguntas. Escolha quem mais ajuda a cortar os anos, não o mais famoso.','Depois, gire o calendário e responda. Vale o ano certo, o anterior ou o seguinte.'],
 fonte:'Só carreiras sem lacuna no banco. Quem estava mudando de país no ano sorteado não aparece.',
 topo:e=>quadro('Perguntas',...[0,1,2].map(i=>placa(i<e.p.length?'':'?',i<e.p.length?'vazia':'gema')))+recado('Entre 1990 e 2026.'),
 tela(e){ui.a??=2008;return miolo('<div class="dz-ano">'+g.l.map(i=>{const f=e.p.includes(i),cheio=e.p.length>2;return cara(i,{a:'perguntar',nao:f||cheio,cls:f?ui.u===i?'dz-cresce':'':cheio?'dz-apag':'',sob:f?'<span class="dz-balao">“'+G().FALA[G().st(i,g.y)]+'”</span>':''})}).join('')+'</div><div class="dz-folhinha"><button type="button" class="dz-pm" data-a="menos" aria-label="Ano anterior">−</button><div class="placa dz-calendario" aria-live="polite">'+ui.a+'</div><button type="button" class="dz-pm" data-a="mais" aria-label="Ano seguinte">+</button></div><input type="range" min="1990" max="2026" value="'+ui.a+'" aria-label="Ano">'+botoes('<button type="button" class="primary" data-a="dizer">Estamos em '+ui.a+'</button>'))},
 depois(){ui.u=null;$('#palco input[type=range]').oninput=v=>this.girar(+v.target.value)},
 // Só troca os números: refazer a tela tiraria o dedo do calendário.
 girar(a){ui.a=Math.min(2026,Math.max(1990,a));$('.dz-calendario').textContent=ui.a;$('#palco input[type=range]').value=ui.a;$('[data-a=dizer]').textContent='Estamos em '+ui.a},
 menos(){this.girar(ui.a-1)},mais(){this.girar(ui.a+1)},
 perguntar(i){if(!jogar(['p',i]))return;ui.u=i;segue()},
 dizer(){if(jogar(['a',ui.a]))segue()},
 titulo:e=>{const x=e.ch==null?9:Math.abs(e.ch-g.y);return e.fim==='desistiu'?'Pediu a conta':x===0?'Na mosca: '+g.y+'!':x===1?'Valeu: era '+g.y:'Era '+g.y},
 conta:e=>e.ch==null?'Era '+g.y+'.':'Você disse '+e.ch+'.',
 fim:e=>'<h3>O que cada um diria em '+g.y+'</h3>'+lista(g.l,i=>[vida(i),G().FALA[G().st(i,g.y)],e.p.includes(i)?'certo':'']),
 pontos:e=>e.ch==null?0:Math.abs(e.ch-g.y),medida:st=>st.e?.ch==null?' respostas':st.points===1?' ano de erro':' anos de erro',quase:e=>e.ch!=null&&Math.abs(e.ch-g.y)<=3,letreiro:()=>''+g.y
});

Novos.juntar([cerca,resta,coruja,bola,cera,paciencia,rouba,parImpar,deixa,passarinho,camarote,queAno],'<h3>Os doze jogos de tabuleiro, boteco e palpite</h3><p>Cerca-Lourenço, Resta Um do Rodado, Onde a Coruja Dorme, Bola da Vez, Cera, Paciência da Geração, Rouba-Monte, Par ou Ímpar, Deixa que Eu Deixo, Olha o Passarinho, Da Geral ao Camarote e Que Ano É Hoje? usam sempre os próprios dados: 949 jogadores da base histórica, entre os mais conhecidos.</p><p>O preço é a maior venda registrada, em euros da época, sem correção; alguns negócios foram por parte dos direitos. O número de clubes e o vai e vem da carreira só valem para quem tem carreira sem lacuna conhecida. No Cerca-Lourenço e no Rouba-Monte, vale jogo pelo time profissional, de 416 carreiras sem lacuna conhecida. Os jogos no Brasileirão vão de 2003 a 2026: súmulas da CBF de 2013 em diante e Transfermarkt antes disso, só de quem tem a conta conferida entre as fontes. Os jogos na carreira são a soma das passagens na base, conferida com o Transfermarkt ou a Wikipédia. Os gols do Deixa que Eu Deixo são os de 244 passagens encerradas, conferidas em duas fontes. A idade é a do dia do desafio. As escalações da Cera são de 179 jogos de verdade, os mesmos do jogo Escalação.</p>')
})();
