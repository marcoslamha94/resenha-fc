// Mais seis jogos (índices 21 a 26): Sobe Sem Cair, Bolão Retrô, O Professor Quer, Tabelinha, Troca de Figurinha e Faro de Empresário.
// Regras, sorteios, contas, textos e dados são os de zz_claude_prototipos_2, sem mudança. O sorteio (motores-seis.js) e os dados de cada jogo, na pasta zz_claude_novos, só baixam quando ele é aberto.
// Aqui ficam a tela e a partida. Cada tela devolve duas partes: a barra de cima e a cena.
(()=>{
const {calmo,plural,botao,espera,redesenhar,salva,terminar,virar,tremer,anima,cadaUm}=Novos.pecas;
let M=null,D=null,dona=null;
// Guarda os dados do jogo aberto e sorteia. dona: a partida que está na tela; quando ela troca, o que é só da tela recomeça.
const sorteio=(id,f)=>n=>{M=window.DADOS_NOVOS['motores-seis'];D=window.DADOS_NOVOS[id];return M[f](D,n)};
const jogo=(id,motor,o)=>Object.assign(o,{id,versao:1,arquivos:[id,'motores-seis'],sortear:sorteio(id,motor)});
const novaTela=f=>{if(dona!==s){dona=s;f()}};

// ---------- o que os seis usam
const POSICAO={gol:'Goleiro',zag:'Zagueiro',lat:'Lateral',mei:'Meio-campo',ata:'Atacante'};
const nasc=(p,i=2)=>p[i]?'<small class="nasc">'+idadeDe(p[0],p[i])+'</small>':'';
const periodo=(a,b)=>a===b?''+a:a+' a '+(b||'hoje');   // b = 0: ainda está no clube
const TMJ=id=>'https://www.transfermarkt.com/-/leistungsdatendetails/spieler/'+id,TMT=id=>'https://www.transfermarkt.com/-/transfers/spieler/'+id;
// Nome com palavra comprida (D'Alessandro, Pernambucano) sai um pouco menor, para não partir nem vazar do cartão.
const nomeC=n=>{const q=Math.max(...n.split(/[\s-]/).map(w=>w.length));return q>8?'<i class="comprido'+(q>10?' mais':'')+'">'+esc(n)+'</i>':esc(n)};
const rosto=id=>foto(id,'jogo','h'),cara=id=>foto(id,s.done?'aberta':'jogo','h');
// Escudo pela lista conferida dos protótipos. Clube fora dela fica só com o nome: nunca o escudo de um xará.
const brasao=n=>{const f=D.escudos[n];return f?'<span class="so-escudo" role="img" aria-label="'+esc(n)+'"><span class="club-badge"><img width="28" height="28" class="badge-img" alt="" decoding="async" src="'+esc(LEVES[f]||f)+'"></span></span>':''};
const SINAIS={mundo:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-8 6-8 14 0 20 8-6 8-14 0-20',pino:'M12 22c-9-10-8-19 0-19s9 9 0 19Zm3-12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',seta:'M3 12h17m-7-7 7 7-7 7',volta:'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3'};
const sinal=(q,cl='sinal')=>'<svg class="'+cl+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+SINAIS[q]+'"/></svg>';
const vidas=(rotulo,n,de,aria)=>'<span class="vidas-seis" role="img" aria-label="'+aria+'"><small>'+rotulo+'</small>'+Array.from({length:de},(_,i)=>'<i class="'+(i<n?'':'gasta')+'"></i>').join('')+'</span>';
// O que é pedido em O Professor Quer e em Troca de Figurinha
const FEM=new Set(['Ponte Preta','Chapecoense','Portuguesa','Ferroviária','Inter de Limeira','Penapolense','Tombense','Roma','Fiorentina','Udinese','Atalanta','Reggina','Lazio','Juventus','Sampdoria','LDU','Universidad Católica','Universidad de Chile','Unión Española','Inter de Milão']);
const NOPAIS={Argentina:'na Argentina',Uruguai:'no Uruguai',Paraguai:'no Paraguai',Espanha:'na Espanha','Itália':'na Itália',Portugal:'em Portugal',Inglaterra:'na Inglaterra','França':'na França',Alemanha:'na Alemanha',Turquia:'na Turquia','Rússia':'na Rússia','Ucrânia':'na Ucrânia','Japão':'no Japão',China:'na China','Coreia do Sul':'na Coreia do Sul','Arábia Saudita':'na Arábia Saudita','Emirados Árabes Unidos':'nos Emirados Árabes',Catar:'no Catar','México':'no México','Estados Unidos':'nos Estados Unidos'};
const NAREGIAO={Norte:'do Norte',Nordeste:'do Nordeste','Centro-Oeste':'do Centro-Oeste','Santa Catarina':'catarinense','Paraná':'paranaense'};
const rotuloTipo=i=>{const [k,n]=D.tipos[i];return k==='c'?'jogou n'+(FEM.has(n)?'a':'o')+' '+n:k==='p'?'jogou '+NOPAIS[n]:k==='r'?'jogou em clube '+NAREGIAO[n]:'é estrangeiro'};
const curtoTipo=i=>{const [k,n]=D.tipos[i];return k==='r'?'clube '+NAREGIAO[n]:k==='g'?'estrangeiro':n};
const marcaTipo=i=>{const [k,n]=D.tipos[i];return k==='c'?brasao(n):k==='p'&&emblema('pais',n,{so:true})?'<span class="so-pais" aria-hidden="true">'+comEmblema('pais',n,'')+'</span>':sinal(k==='r'?'pino':'mundo')};
const Maiusc=t=>t[0].toUpperCase()+t.slice(1);
const noSite=id=>isHB&&byId[id]?'<p><button class="text" onclick="profile('+id+')">Ver a carreira inteira</button></p>':'';
function fichaCarreira(p){
 openBox(esc(p[1]),fotoFicha(p[0],p[1],esc([POSICAO[p[3]],p[4]&&idadeDe(p[0],p[4])].filter(Boolean).join(', ')),'h')+'<p>Clubes com jogo comprovado no banco:</p>'+p[9].map(([a,b,c,pais])=>'<div class="row"><b class="clube-seis">'+brasao(c)+'<span>'+esc(c)+(pais?' <small>'+esc(pais)+'</small>':'')+'</span></b><span>'+periodo(a,b)+'</span></div>').join('')+(p[7]?'<p>Conferir no '+link(TMT(p[7]),'Transfermarkt')+'.</p>':'')+noSite(p[0]))
}
// Personagens em pixel, dos protótipos: o professor e os amigos da rua.
const TINTA='#10243a';
function pincel(cv){const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);return (x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}}
function bolota(r,x,y,a,b,k){for(let j=-b;j<=b;j++){const u=Math.round(a*Math.sqrt(1-j*j/b/b));r(x-u,y+j,u*2+1,1,k)}}
function professorPixel(cv,h){
 const r=pincel(cv),pele='#e8b48c',s='#c98d62',bravo=h==='bravo',ri=h==='ri';
 r(5,36,38,12,TINTA);r(7,37,34,11,'#1f6fb0');r(21,37,6,11,'#fffdec');r(7,37,34,2,'#69bff3');r(20,36,8,4,s);
 r(12,10,24,27,TINTA);r(14,12,20,23,pele);r(14,31,20,4,s);r(9,20,4,8,TINTA);r(10,21,3,6,pele);r(35,20,4,8,TINTA);r(35,21,3,6,pele);
 r(11,17,3,6,'#cfd6da');r(34,17,3,6,'#cfd6da');r(10,4,28,9,TINTA);r(12,5,24,7,'#d5452b');r(12,5,24,2,'#ff9f7e');r(7,12,20,3,TINTA);r(8,12,18,2,'#8e2a18');
 r(16,bravo?19:17,6,2,'#8d979d');r(26,bravo?19:17,6,2,'#8d979d');if(bravo){r(20,20,2,1,'#8d979d');r(26,20,2,1,'#8d979d')}
 r(15,20,8,6,TINTA);r(25,20,8,6,TINTA);r(16,21,6,4,'#eaf6ff');r(26,21,6,4,'#eaf6ff');r(23,22,2,1,TINTA);if(ri){r(17,23,4,1,TINTA);r(27,23,4,1,TINTA)}else{r(19,21,2,3,TINTA);r(28,21,2,3,TINTA)}
 r(22,25,4,3,s);if(bravo){r(18,30,12,4,TINTA);r(20,31,8,2,'#fff')}else if(ri){r(18,29,12,5,TINTA);r(19,29,10,2,'#fff')}else r(19,31,10,2,'#7a3b22');
 r(17,40,2,6,TINTA);r(29,40,2,3,TINTA);r(27,42,7,5,TINTA);r(28,43,5,3,'#ffce30')
}
function crianca(cv,i,h){
 const r=pincel(cv),V=[['#c98d62','#2a1a12','#ff645b',0],['#8a5a3c','#17100c','#ffce30',1],['#f0c29c','#b9743f','#50c98a',2],['#a86f48','#17100c','#c3a2fa',3],['#f0c29c','#2a1a12','#69bff3',4],['#8a5a3c','#17100c','#ff9f7e',5],['#d99a6c','#5b3420','#50e6ac',6]][i%7],[pele,cab,cor,t]=V;
 r(5,25,22,7,TINTA);r(7,26,18,6,cor);r(13,24,6,3,pele);r(7,7,18,19,TINTA);r(9,9,14,15,pele);r(5,14,3,6,TINTA);r(24,14,3,6,TINTA);r(6,15,2,4,pele);r(24,15,2,4,pele);
 if(t===0||t===3){r(6,4,20,7,TINTA);r(7,5,18,5,cab);r(4,8,5,14,TINTA);r(5,9,3,12,cab);r(23,8,5,14,TINTA);r(24,9,3,12,cab);if(t===3){r(3,19,7,4,TINTA);r(4,20,5,2,cor);r(22,19,7,4,TINTA);r(23,20,5,2,cor)}}
 else if(t===1){for(let k=0;k<5;k++)bolota(r,8+k*4,6,3,3,TINTA);r(8,6,16,5,cab)}
 else if(t===2||t===5){r(6,4,20,7,TINTA);r(8,5,16,5,cor);r(t===2?20:2,9,11,3,TINTA);r(t===2?21:3,10,9,1,'#fffdec')}
 else{r(7,4,18,7,TINTA);r(9,5,14,5,cab);if(t===4){r(9,9,4,3,cab);r(16,9,5,2,cab)}else{r(12,2,8,4,TINTA);r(13,3,6,3,cab)}}
 r(12,15,2,h==='ri'?1:3,TINTA);r(18,15,2,h==='ri'?1:3,TINTA);if(h==='nao'){r(11,13,4,1,TINTA);r(17,13,4,1,TINTA);r(13,21,6,1,TINTA)}else if(h==='ri'){r(12,19,8,3,TINTA);r(13,19,6,1,'#fff')}else r(13,20,6,1,TINTA)
}

// ---------- 21. Sobe Sem Cair: a escada são os degraus da arquibancada, e a torcida enche cada um que você conquista
// A conta é de gols ou de jogos. Até 23/12/2026 era só de gols, e esses dias não mudam. De 24/12/2026 em diante elas se revezam, dia sim, dia não; a troca de passo a cada 40 dias faz cada clube passar pelas duas.
// Nos jogos, o número vai para a posição 4 e os gols para a 3: a partida e as contas do motor são as mesmas.
const SOBE_JOGOS=20811,contaDoSobe=n=>n>=SOBE_JOGOS&&(n+Math.floor(n/40))%2?'jogos':'gols';
// Ficam fora da conta de jogos: quem a Wikipédia ou o BeSoccer dá com mais de 5% de jogos acima do Transfermarkt. São 93 de 772.
const SOBE_FORA={"Flamengo":[2707,528,2831,3323,6018],"São Paulo":[2425,4395,5457,2483],"Internacional":[6094,2395,858,2393,3022,5997,5813],"Grêmio":[6183],"Fortaleza":[526,799],"Coritiba":[2708,2535,5716,2437,3034,2549,2609,2530,6314,2912],"Atlético-MG":[3467,551,2404],"Santos":[2513,5477,2347],"Athletico-PR":[2874,2468,532,2553,2716,104,4006,41,6033,2794,769,3118,3524],"Sport":[619,642],"Fluminense":[2576,675,614,5326],"Cruzeiro":[2440,2577,2784,2373,5428,2393,2395],"Vitória":[518,5398,3576,5550,627,2907,2776],"Corinthians":[2434,3603,2683,2607,547,5428,527,2368,2369,2385,4017],"Vasco":[2576,537,2672,2595],"Botafogo":[2456,2422,2794,793,5853],"Goiás":[752],"Ceará":[774,670,2564,1748]};
function sobeJogos(D,n){
 const K=D.clubes.length,[clube,todos]=D.clubes[M.fila(K,n,'sobe',0)],r=M.sorte('sobe-jogos',n),h=M.sorte('metade-jogos',clube),metades=[[],[]];
 const gente=todos.filter(x=>!SOBE_FORA[clube]?.includes(x[0])).map(x=>[...x.slice(0,3),x[4],x[3],...x.slice(5)]).sort((a,b)=>a[4]-b[4]||a[0]-b[0]);
 for(let i=0;i<gente.length;i+=2){const z=h()<.5?0:1;metades[z].push(gente[i]);if(gente[i+1])metades[1-z].push(gente[i+1])}
 // Começa pela metade da vez, para o clube voltar com outros nomes. Entre dois da lista há sempre pelo menos 12% de diferença; se não der, afrouxa aos poucos.
 const vez=Math.floor(n/K)%2;
 for(let t=0;t<9000;t++){
  const folga=1.12-Math.floor(t/600)*.01,l=[];
  for(const x of [...M.mistura(metades[vez],r),...M.mistura(metades[1-vez],r)])if(l.every(y=>Math.max(x[4],y[4])>=folga*Math.min(x[4],y[4])&&x[4]!==y[4])){l.push(x);if(l.length===M.MESA){l.sort((a,b)=>a[4]-b[4]);return {clube,med:'jogos',mesa:M.mistura(l,r),escada:l}}}
 }
 throw Error('sem escada de jogos no '+clube)
}
// No cartão, "2013 a 2015 e 2017 a 2021" vira "2013–15 e 2017–21", e só quebra entre uma passagem e outra.
const anosCurtos=t=>t.replace(/(, | e )/g,'$1|').split('|').map(q=>'<i>'+q.trim().replace(/^(\d{4}) a \d\d(\d\d)/,'$1–$2')+'</i>').join(' ');
const deJogos=()=>g?.med==='jogos',contaSobe=n=>deJogos()?plural(n,'jogo','jogos'):plural(n,'gol','gols');
const sobe=jogo('sobe-sem-cair','sobe',{nome:'Sobe Sem Cair',unidade:10,
 chamada:'Suba degrau por degrau e saiba a hora de parar.',
 regra:()=>'Escolha um por vez. Cada um precisa ter <b>mais '+(deJogos()?'jogos':'gols')+' pelo clube</b> do que o último acerto. Acertou, sobe um degrau; errou, desce um. A meta é o 6º degrau.',
 passos:['São dez jogadores do mesmo clube. Tem dia que a conta é de gols e tem dia que é de jogos pelo clube. O número de cada um só aparece depois da escolha.','Escolheu alguém com mais do que o último acerto? Sobe um degrau.','Escolheu alguém com menos? Desce um degrau e segue o jogo. O número a superar continua o mesmo.','Dá para tropeçar três vezes. No quarto erro você cai e perde metade dos degraus.','Quem você pula fica para trás: o jogo acaba quando não sobra ninguém com número maior.','Pare quando quiser. Com 6 degraus você bate a meta; dali em diante, é risco por conta própria.'],
 teclado:'No computador: teclas 1 a 9 e 0 escolhem o jogador, e P para a partida.',
 fonte:'Gols e jogos são os totais do Transfermarkt em todas as competições, só de passagens entre 2003 e agosto de 2025 já encerradas, e nunca abaixo do que a Wikipédia registra.',
 inicio(){s.sub=[];s.fim=null;s.med=g.med||'gols'},
 est:()=>M.sobeEstado(g,s.sub),
 tela(){
  novaTela(()=>{this.novo=false});
  const e=this.est(),META=M.META_SOBE,MESA=M.MESA,V=M.ERROS_SOBE,n=s.sub.length,falhou=n&&!e.marcas[n-1],ult=n?g.mesa[s.sub[n-1]]:null,ok=e.deg>=META;
  const clube='<div class="tema-inf">'+brasao(g.clube)+'<b>'+(deJogos()?'Jogos':'Gols')+' pelo '+esc(g.clube)+'</b></div>';
  if(s.done)return [clube+'<p class="legenda">Toque em um nome para ver a fonte.</p>','<div class="terraco inteiro">'+g.escada.map((x,i)=>{const k=s.sub.indexOf(g.mesa.indexOf(x)),q=k>=0&&!e.marcas[k];
   return '<button class="degrau '+(k<0?'pulou':q?'erro':'feito')+'" style="--h:'+i+'" data-a="prova" data-v="'+i+'"><i class="lance" aria-hidden="true"></i><strong>'+x[4]+'</strong>'+cara(x[0])+'<span><b>'+nomeC(x[1])+'</b><small>'+(deJogos()?x[5]:x[3]+' jogos<i class="longe">, '+x[5]+'</i>')+'</small></span><em>'+(k<0?'':q?'errou na '+(k+1)+'ª':(k+1)+'ª escolha')+'</em></button>'}).join('')+'</div>'];
  const sup=e.sup==null?null:g.mesa[e.sup];
  const fala=!n?deJogos()?'Comece por quem jogou menos e guarde os mais rodados para o alto.':'Comece por quem fez menos e guarde os artilheiros para o alto.':falhou?'<b>'+esc(ult[1])+' fez só '+(deJogos()?contaSobe(ult[4]):ult[4])+'.</b> Desceu um degrau. Continua valendo passar dos '+e.gols+(sup?' de '+esc(sup[1]):'')+'.':'<b>'+esc(ult[1])+' fez '+(deJogos()?contaSobe(ult[4]):ult[4])+'.</b> '+(e.deg===META?'Meta batida! Parar agora ou arriscar mais um?':'Quem fez mais que isso?');
  const degraus=Array.from({length:MESA},(_,i)=>'<div class="degrau '+(i<e.deg?'feito':'')+(falhou&&i===e.deg?' perdeu':'')+(i===META-1?' marco':'')+'" style="--h:'+i+'"><i class="lance" aria-hidden="true"></i>'+(i===Math.max(0,e.deg-1)&&sup?'<span class="no-degrau">'+rosto(sup[0])+'</span>':i===META-1?'<u class="bandeirola">Meta</u>':'')+'<strong>'+(i<e.deg?e.pilha[i]:'')+'</strong></div>').join('');
  return [clube+'<p class="fala'+(falhou?' ruim':'')+'" role="status">'+fala+'</p>'+vidas(e.erros<V?'Pode errar':'Sem margem',V-e.erros,V,'Você ainda pode errar '+plural(Math.max(0,V-e.erros),'vez','vezes'))+botao('parar','Parar com '+plural(e.deg,'degrau','degraus'),ok?'primary':'light','id="parar" '+(n?'':'disabled')),
   '<div class="sobe"><div class="terraco" role="img" aria-label="'+plural(e.deg,'degrau','degraus')+' de '+MESA+'">'+degraus+'</div><div class="dez">'+g.mesa.map((x,i)=>{const k=s.sub.indexOf(i);
    return '<button class="cartao-seis '+(k<0?'':e.marcas[k]?'subiu':'queimou')+'" data-a="escolherUm" data-v="'+i+'" '+(k>=0?'disabled':'')+'>'+rosto(x[0])+'<span><b>'+nomeC(x[1])+'</b>'+nasc(x)+'<small>'+(k>=0?contaSobe(x[4]):(POSICAO[x[7]]?'<i'+(deJogos()?' class="pos-j"':'')+'>'+POSICAO[x[7]]+',</i> ':'')+(deJogos()?anosCurtos(x[5]):'<i>'+plural(x[3],'jogo','jogos')+'</i>'))+'</small></span></button>'}).join('')+'</div></div>']
 },
 depois(){
  if(!this.novo||s.done)return;this.novo=false;const n=s.sub.length,certo=this.est().marcas[n-1],c=$('.no-degrau');
  if(c){const w=c.parentElement.offsetWidth*(this.est().deg>1);certo?anima(c,[{transform:'translate('+-w+'px,26px)'},{transform:'translate('+-w/2+'px,-26px)',offset:.55},{transform:'none'}],300,{easing:'ease-out'}):anima(c,[{transform:'translate('+w+'px,-26px)'},{transform:'translate('+w*.3+'px,-30px) rotate(-24deg)',offset:.4},{transform:'rotate(12deg)',offset:.85},{transform:'none'}],340)}
  const d=$('.degrau.feito:nth-child('+this.est().deg+') .lance');if(certo&&d)anima(d,[{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0)'}],240,{easing:'ease-out'});
  if(!certo)tremer($('.cartao-seis[data-v="'+s.sub[n-1]+'"]'))
 },
 escolherUm(i){
  if(s.done||!g.mesa[i]||s.sub.includes(i))return;
  s.sub.push(i);this.novo=true;const e=this.est();
  if(e.fim){s.fim=e.fim;return terminar(e.fim!=='caiu'&&e.deg>=M.META_SOBE)}
  salva(document.activeElement?.matches?.('.cartao-seis')?'.cartao-seis:not(:disabled)':undefined)
 },
 parar(){if(s.done||!s.sub.length)return;s.fim='parou';terminar(this.est().deg>=M.META_SOBE)},
 tecla(e){if(/^\d$/.test(e.key))this.escolherUm((+e.key+9)%10);else if(e.key.toLowerCase()==='p')this.parar()},
 prova(i){const x=g.escada[i];openBox(esc(x[1]),fotoFicha(x[0],x[1],esc([POSICAO[x[7]],x[2]&&idadeDe(x[0],x[2])].filter(Boolean).join(', ')),'h')+'<p><b>'+plural(x[deJogos()?3:4],'gol','gols')+' em '+plural(x[deJogos()?4:3],'jogo','jogos')+'</b> pelo '+esc(g.clube)+', '+x[5]+'.</p>'+(x[8]?'<p>Conferir no '+link(TMJ(x[8]),'Transfermarkt')+'.</p>':'')+noSite(x[0]))},
 pontos(){return this.est().deg},quase(){return this.est().deg===M.META_SOBE-1},letreiro(){return plural(this.est().deg,'degrau','degraus')},
 resultado(){
  const e=this.est(),p=e.deg,META=M.META_SOBE,er=e.erros?' com '+plural(e.erros,'erro','erros'):' sem errar';
  if(s.fim==='caiu')return ['Caiu da escada','Foi o quarto erro. '+(p===1?'Sobrou 1 degrau':p?'Sobraram '+p+' degraus':'Não sobrou degrau')+', e a meta era '+META+'.'];
  if(s.win)return [p===M.MESA?'Escada completa!':p>META?'Arriscou e subiu mais!':'Meta batida!',plural(p,'degrau','degraus')+er+'. A meta era '+META+'.'];
  return [s.desistiu?'Partida encerrada':s.fim==='topo'?'Acabou a escada':'Parou cedo',plural(p,'degrau','degraus')+er+'. '+(s.fim==='topo'?'Não sobrou ninguém com mais '+(deJogos()?'jogos':'gols')+', e a meta era '+META+'.':'A meta era '+META+'.')]
 },
 partilha(){const e=this.est();return (deJogos()?'Jogos pelo ':'Gols pelo ')+g.clube+': '+plural(e.deg,'degrau','degraus')+' (meta '+M.META_SOBE+')'+(s.fim==='caiu'?', caí no quarto erro':'')+'\n'+e.marcas.map(x=>x?'🟩':'🟥').join('')}
});

// O treino aberto antes de os jogos entrarem na conta não tem s.med: termina na conta de gols.
sobe.sortear=n=>{M=window.DADOS_NOVOS['motores-seis'];D=window.DADOS_NOVOS['sobe-sem-cair'];return (s?.comecou?s.med||'gols':contaDoSobe(n))==='jogos'?sobeJogos(D,n):M.sobe(D,n)};
// ---------- 22. Bolão Retrô: cinco bilhetes no balcão, as fichas na mão e o placar que gira
const bolao=jogo('bolao-retro','bolao',{nome:'Bolão Retrô',unidade:30,
 chamada:'Dez fichas e cinco jogos de outros tempos.',
 regra:'Você tem 10 fichas para cinco jogos. Dê o placar, ponha as fichas e veja na hora. <b>Placar exato paga 3 por ficha</b>, só o resultado paga 1, errar perde. A meta é 17.',
 passos:['Toque em um jogo, na ordem que quiser, e dê o placar.','Ponha fichas conforme a sua confiança. Cada jogo leva pelo menos uma, então guarde para os que faltam.','Apitou, o resultado sai na hora. Placar exato paga 3 pontos por ficha. Acertar só quem venceu, ou que deu empate, paga 1. Errar não paga nada.','Vale o placar do jogo, sem contar os pênaltis.','Some 17 pontos para vencer. O máximo é 30.'],
 teclado:'No computador: 1 a 5 abrem o jogo, setas mudam o placar, + e − mudam as fichas e Enter apita.',
 fonte:'Placares das campanhas de campeões e das finais no banco, conferidos entre as tabelas. Quando aparece o estádio, o primeiro time é o mandante; nos outros, a base não informa o mando, e a ordem dos times é sorteada.',
 inicio(){s.pal=g.jogos.map(()=>null);s.ordem=[];s.aberto=null;s.rasc=null},
 gastas:()=>s.pal.reduce((a,p)=>a+(p?p[2]:0),0),
 restam(){return M.FICHAS-this.gastas()},
 faltam:()=>s.pal.filter(p=>!p).length,
 pontos:()=>s.pal.reduce((a,p,i)=>a+(p?p[2]*M.pagaBolao(g.jogos[i],p[0],p[1]):0),0),
 maximo(){return this.restam()-(this.faltam()-1)},
 // "Final" e "jogo único" dizem o mesmo: basta um. O resto fica como veio da base.
 fase(j){return j[3]==='pontos corridos'?j[2]:j[2]+(j[3]==='jogo único'?' em jogo único':j[3]==='jogo 3'?', terceiro jogo':', jogo de '+j[3])},
 bilhete(j,i){
  const p=s.pal[i],ab=s.aberto===i&&!p,rol=this.rolando===i,paga=p?M.pagaBolao(j,p[0],p[1]):0,ver=s.done||p;
  const est=!p?'':rol?'rolando':paga===3?'mosca':paga?'meio':'furou',estadio=j[13]?String(j[13]).replace(/\s*\(.*|,.*$/g,''):'';
  const cab='<div class="cab-b"><b>'+esc(j[0])+' '+j[1]+'</b><small>'+esc(this.fase(j))+(estadio?'<i class="longe">, '+esc(estadio)+'</i>':'')+'</small></div>';
  const time=k=>'<div class="time-b t'+k+'">'+brasao(j[4+k])+'<b>'+esc(j[4+k])+'</b></div>';
  if(ab){
   const r=s.rasc,mx=this.maximo(),conta=k=>'<div class="gol-b">'+botao('menos','−','light','aria-label="Menos um para o '+esc(j[4+k])+'" '+(r[k]<1?'disabled':''),k)+'<strong aria-live="polite">'+r[k]+'</strong>'+botao('mais','+','light','aria-label="Mais um para o '+esc(j[4+k])+'" '+(r[k]>11?'disabled':''),k)+'</div>';
   return '<article class="bilhete aberto b'+i+'">'+cab+'<div class="jogo-b">'+time(0)+conta(0)+'<span class="xis">x</span>'+conta(1)+time(1)+'</div><div class="aposta" role="group" aria-label="Fichas neste jogo"><small>Fichas neste jogo</small><div class="fichas">'+Array.from({length:Math.max(1,mx)},(_,k)=>'<button class="ficha '+(k<r[2]?'on':'')+'" data-a="fichas" data-v="'+(k+1)+'" aria-label="'+plural(k+1,'ficha','fichas')+'" aria-pressed="'+(k+1===r[2])+'">'+(k+1)+'</button>').join('')+'</div></div>'+(j[16]?botao('times','Ver escalações','text','',i):'')+'</article>'
  }
  const placar='<span class="real" '+(rol?'data-rola':'')+'>'+(!ver?'<i class="xis">x</i>':rol?'<strong>0</strong><i class="xis">x</i><strong>0</strong>':'<strong>'+j[6]+'</strong><i class="xis">x</i><strong>'+j[7]+'</strong>')+'</span>';
  const pe=p?'<div class="pe-b"><span>Seu palpite: '+p[0]+' x '+p[1]+'</span><em>'+(rol?'…':(paga===3?'Na mosca! ':paga?(j[6]===j[7]?'Empate certo. ':'Vencedor certo. '):'Errou. ')+p[2]+' x '+paga+' = '+p[2]*paga)+'</em></div>':'';
  const obs=ver&&!rol?(j[9]?'Nos pênaltis, '+esc(j[9][0])+' '+j[9][1].replace('x',' a ')+'.'+(j[11]?' Foi campeão.':''):j[10]&&s.done?esc(j[10])+(j[11]?' foi campeão.':' passou de fase.'):''):'';
  const corpo=cab+'<div class="jogo-b">'+time(0)+placar+time(1)+'</div>'+pe+(obs||s.done?'<div class="nota-b">'+(obs?'<small>'+obs+'</small>':'')+(s.done?'<small>'+link(D.fontes[j[14]],'Conferir na fonte')+'</small>':'')+'</div>':'');
  return p||s.done?'<article class="bilhete '+est+' b'+i+'">'+corpo+'</article>':'<button class="bilhete b'+i+'" data-a="abrirJogo" data-v="'+i+'">'+corpo+'<span class="dar">Dar o placar</span></button>'
 },
 visiveis(){const r=this.rolando,p=r==null?null:s.pal[r];return this.pontos()-(p?p[2]*M.pagaBolao(g.jogos[r],p[0],p[1]):0)},
 tela(){
  novaTela(()=>{this.rolando=null});
  const r=s.rasc&&s.aberto!=null?s.rasc:null,q=this.restam(),pts=this.visiveis();
  const conta='<div class="caixa-b"><span class="placa'+(pts>=M.META_BOLAO?' gema':'')+'">'+pts+'</span><span>'+(pts===1?'ponto':'pontos')+'<small>meta '+M.META_BOLAO+'</small></span></div>';
  const mao='<div class="pilha-b" role="img" aria-label="'+plural(q,'ficha','fichas')+' na mão">'+Array.from({length:M.FICHAS},(_,i)=>'<i class="'+(i<q-(r?r[2]:0)?'':i<q?'indo':'foi')+'"></i>').join('')+'<small>'+(q?plural(q,'ficha','fichas')+' na mão':'Sem fichas')+'</small></div>';
  return [s.done?'':conta+mao+(r?botao('apitar','Apita, '+r[0]+' a '+r[1]+' com '+plural(r[2],'ficha','fichas'),'primary','id="apita"'):'<p class="fala" role="status">'+(this.rolando!=null?'Bola rolando…':'Escolha um jogo e dê o placar')+'</p>'),
   '<div class="balcao'+(r?' com-aberto':'')+'">'+g.jogos.map((j,i)=>this.bilhete(j,i)).join('')+'</div>']
 },
 depois(){
  // Recarregou com os cinco palpites dados: a partida já acabou.
  if(!s.done&&this.rolando==null&&s.pal.every(Boolean))return void espera(()=>terminar(this.pontos()>=M.META_BOLAO),this.apitou?900:0);
  const e=$('[data-rola]');if(!e)return;let n=0;const [a,b]=e.querySelectorAll('strong');
  const gira=()=>{if(++n>9){const i=this.rolando;this.rolando=null;redesenhar();return virar($('.b'+i+' .real'))}a.textContent=n%4;b.textContent=(n*3+1)%4;espera(gira,110)};
  espera(gira,110)
 },
 ocupado(){return this.rolando!=null},
 abrirJogo(i,foco){if(s.done||this.ocupado()||!g.jogos[i]||s.pal[i])return;s.aberto=i;s.rasc=[0,0,this.faltam()===1?this.maximo():1];salva(foco||'.bilhete.aberto [data-a="mais"]')},
 mexe(q,d){if(!s.rasc)return;s.rasc[q]=Math.max(0,Math.min(12,s.rasc[q]+d));salva()},
 mais(q){this.mexe(q,1)},menos(q){this.mexe(q,-1)},
 fichas(n){if(!s.rasc)return;s.rasc[2]=Math.max(1,Math.min(this.maximo(),n));salva()},
 apitar(){
  if(s.done||this.ocupado()||s.aberto==null||!s.rasc)return;const i=s.aberto;
  s.pal[i]=s.rasc.slice();s.ordem.push(i);s.aberto=null;s.rasc=null;this.rolando=i;this.apitou=true;salva()
 },
 times(i){const j=g.jogos[i];openBox('Quem começou jogando',[0,1].map(q=>j[16][q]?'<h3 class="clube-seis">'+brasao(j[4+q])+'<span>'+esc(j[4+q])+'</span></h3><p>'+j[16][q].map(esc).join(', ')+'.</p>':'').join('')+(j[16][0]&&j[16][1]?'':'<p>A base só tem a escalação de um dos times.</p>'))},
 tecla(e){
  // Quem abre o jogo pela tecla segue nela: setas para o placar e Enter para apitar.
  const n=+e.key;if(n>=1&&n<=5)return this.abrirJogo(n-1,'#apita');if(s.aberto==null||!s.rasc)return;
  const m={ArrowRight:[0,1],ArrowLeft:[0,-1],ArrowUp:[1,1],ArrowDown:[1,-1]}[e.key];
  if(m){e.preventDefault();this.mexe(...m)}else if(e.key==='+'||e.key==='=')this.fichas(s.rasc[2]+1);else if(e.key==='-')this.fichas(s.rasc[2]-1);else if(e.key==='Enter'&&!document.activeElement.matches('button,a')){e.preventDefault();this.apitar()}
 },
 quase(){const p=this.pontos();return p>=14&&p<M.META_BOLAO},letreiro(){return plural(this.pontos(),'ponto','pontos')},
 resultado(){
  const p=this.pontos(),c=s.pal.filter((x,i)=>x&&M.pagaBolao(g.jogos[i],x[0],x[1])===3).length,m=M.META_BOLAO;
  return [s.desistiu?'Bolão encerrado':p>=25?'Memória de almanaque!':p>=m?'Bateu a meta!':p>M.FICHAS?'Saiu no lucro, mas faltou':'A banca levou',plural(p,'ponto','pontos')+', e a meta era '+m+'. '+(c?plural(c,'placar exato','placares exatos')+'.':'Nenhum placar exato.')]
 },
 partilha(){return this.pontos()+' pontos (meta '+M.META_BOLAO+')'+(s.ordem.length?'\n'+s.ordem.map(i=>{const p=s.pal[i],v=M.pagaBolao(g.jogos[i],p[0],p[1]);return (v===3?'🎯':v?'✅':'❌')+p[2]}).join(' ')+'\n🎯 exato, ✅ resultado, ❌ erro e as fichas de cada um':'')}
});

// ---------- 23. O Professor Quer: a prancheta marca as exigências na hora
// De 25/12/2026 em diante, e no treino, só entra quem tem foto, a pedido do Marcos. A lista é fixa, e não o índice das fotos, para um dia não mudar quando chegar foto nova.
// Lista com alguém daqui dá lugar a outra da mesma turma, que sairia 400 dias depois. As outras não mudam.
const PROF_SEM_FOTO=new Set([9590]),PROF_FOTO=20812;
function comFotoProfessor(D,n){for(let t=0;;t++){const g=M.professor(D,n+t*M.TURMAS*50);if(!g.oito.some(p=>PROF_SEM_FOTO.has(p[0])))return g}}
const professor=jogo('o-professor-quer','professor',{nome:'O Professor Quer',unidade:3,
 chamada:'Sete exigências, três contratações.',
 regra:'O técnico fez sete exigências. Contrate <b>três jogadores que, juntos, atendam a todas</b>. Dá para fechar com um quarto, mas vale menos, e para descontratar <b>duas vezes</b>.',
 passos:['Cada exigência fica atendida se pelo menos um dos contratados já passou por ali.','Toque em um jogador e confirme a contratação. Na hora, a prancheta marca tudo o que ele resolve.','Quem resolve mais coisas sozinho nem sempre combina com os outros. Contratou errado? Toque no contratado e descontrate. Só dá para fazer isso <b>duas vezes</b> no jogo.','Fechou com três, são 3 estrelas. Com o quarto, 1 estrela. Existe um único trio que resolve tudo.'],
 teclado:'No computador: teclas 1 a 8 marcam o jogador e Enter contrata ou descontrata.',
 fonte:'Só entram jogadores com carreira sem lacuna conhecida e sem vínculo duvidoso com o que o professor pede. “Jogou” quer dizer jogo profissional comprovado. Cada clube conta também para a sua região ou o seu estado.',
 inicio(){s.time=[];s.alvo=null;s.saiu=0},
 SAIDAS:2,
 podeSair(){return !s.done&&(s.saiu||0)<this.SAIDAS},
 tem:(p,t)=>M.atende(p,t),
 cobertas(){return g.pedidos.map(t=>s.time.some(i=>this.tem(g.oito[i],t)))},
 tela(){
  novaTela(()=>{this.recentes=[];this.foi=null});
  const cb=this.cobertas(),falta=cb.filter(x=>!x).length,n=s.time.length,fim=s.done,sai=!fim&&s.time.includes(s.alvo),podem=this.podeSair(),ult=n?g.oito[s.time[n-1]]:null,rec=this.recentes;
  const humor=fim?(s.win?'ri':'bravo'):this.foi?'normal':n>=3?'bravo':n?(rec.length>=3?'ri':rec.length?'normal':'bravo'):'normal';
  const fala=fim?(s.win?(n===3?'Era esse trio que eu queria!':'Fechou, mas gastou uma vaga a mais.'):'Assim não dá para trabalhar.'):!n?'Quero o elenco resolvido com três nomes. E sem desculpa.':this.foi?this.foi+' saiu. '+(falta===1?'Falta uma':'Faltam '+falta)+'. '+(podem?'Ainda dá para descontratar mais um.':'Agora ninguém mais sai.'):n===4?'Quatro nomes e ainda '+(falta===1?'falta uma':'faltam '+falta)+'! Alguém tem de sair.':n===3?'Ainda '+(falta===1?'falta uma':'faltam '+falta)+'. Dou mais uma vaga, e é a última.':rec.length?ult[1]+' resolve '+(rec.length===1?'uma':rec.length)+'. '+(falta===1?'Falta uma':'Faltam '+falta)+'.':ult[1]+' não resolve nada de novo!';
  const vagas='<div class="vagas-p" role="img" aria-label="'+n+' contratados">'+[0,1,2,3].map(i=>{const q=s.time[i];return q!=null?(podem?'<button type="button" data-a="tocar" data-v="'+q+'" aria-pressed="'+(s.alvo===q)+'" aria-label="Descontratar '+esc(g.oito[q][1])+'"':'<span')+' class="cheia'+(s.alvo===q?' sai':'')+'">'+rosto(g.oito[q][0])+'<b>'+esc(g.oito[q][1])+'</b>'+(podem?'<i class="tira-p" aria-hidden="true">✕</i></button>':'</span>'):i===3?fim?'':'<span class="extra'+(n===3?' viva':'')+'">'+(n===3?'Última vaga':'4ª, só se precisar')+'</span>':'<span>'+(i+1)+'ª vaga</span>'}).join('')+'</div>';
  const prancheta='<div class="prancheta"><div class="papel-p"><div class="prof"><canvas width="48" height="48" data-prof="'+humor+'" aria-hidden="true"></canvas><p class="balao-p" role="status">'+esc(fala)+'</p></div><ul class="pedidos">'+g.pedidos.map((t,i)=>'<li class="'+(cb[i]?'ok':'')+(rec.includes(i)?' agora':'')+'">'+marcaTipo(t)+'<span>'+esc(Maiusc(rotuloTipo(t)))+'</span><i class="caixa-p">'+(cb[i]?'<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="m3 12 6 7L22 3"/></svg>':'')+'</i></li>').join('')+'</ul></div></div>';
  const gente='<div class="oito">'+g.oito.map((p,i)=>{const c=s.time.includes(i),cert=fim&&g.trio.includes(i),tem=fim?g.pedidos.filter(t=>this.tem(p,t)):[];
   return '<button class="cartao-seis '+(c?'contratado':'')+(cert?' certo':'')+'" data-a="'+(fim?'prova':'tocar')+'" data-v="'+i+'" '+(fim?'':c&&!podem?'disabled':'aria-pressed="'+(s.alvo===i)+'"')+'>'+cara(p[0])+'<span><b>'+nomeC(p[1])+'</b>'+nasc(p)+'<small>'+(fim?tem.length+' de 7'+(cert?', do trio':''):POSICAO[p[3]]||'')+'</small></span>'+(fim?'<span class="tem-p">'+tem.map(marcaTipo).join('')+'</span>':c?'<em class="selo-p">'+(s.alvo===i?'Vai sair?':'Contratado')+'</em>':'')+'</button>'}).join('')+'</div>';
  return [fim?'<p class="legenda">O trio que resolve tudo está em amarelo. Toque em um nome para ver a carreira e a fonte.</p>':vagas+(sai?botao('descontratar','Descontratar '+esc(g.oito[s.alvo][1])+' ('+(s.saiu+1)+'ª de '+this.SAIDAS+')','primary','id="contratar"'):n===4?botao('contratar','Descontrate alguém','primary','id="contratar" disabled'):botao('contratar',s.alvo==null?'Escolha um jogador':'Contratar '+esc(g.oito[s.alvo][1]),'primary','id="contratar" '+(s.alvo==null?'disabled':''))),'<div class="sala-p">'+prancheta+gente+'</div>']
 },
 depois(){
  cadaUm('[data-prof]',c=>professorPixel(c,c.dataset.prof));
  if(!this.recentes.length)return;let n=0;cadaUm('.pedidos .agora .caixa-p path',x=>{x.style.strokeDasharray=1;anima(x,[{strokeDashoffset:1},{strokeDashoffset:0}],200,{delay:90*n++,fill:'backwards',easing:'ease-out'})});this.recentes=[]
 },
 tocar(i){if(s.done||!g.oito[i]||s.time.includes(i)&&!this.podeSair())return;s.alvo=s.alvo===i?null:i;this.recentes=[];this.foi=null;salva()},
 descontratar(){
  const i=s.alvo,q=s.time.indexOf(i);if(!this.podeSair()||q<0)return;
  s.time.splice(q,1);s.saiu=(s.saiu||0)+1;s.alvo=null;this.recentes=[];this.foi=g.oito[i][1];salva('.oito [data-v="'+i+'"]')
 },
 contratar(){
  if(s.done||s.alvo==null||s.time.length>3)return;if(s.time.includes(s.alvo))return this.descontratar();const antes=this.cobertas(),i=s.alvo;s.time.push(i);s.alvo=null;this.foi=null;const ag=this.cobertas();
  this.recentes=ag.map((x,q)=>x&&!antes[q]?q:-1).filter(q=>q>=0);const nada=!this.recentes.length;
  if(ag.every(Boolean))return terminar(true);if(s.time.length===4&&!this.podeSair())return terminar(false);
  salva('.oito .cartao-seis:not(:disabled)');virar($('.vagas-p .cheia:nth-child('+s.time.length+')'));if(nada)tremer($('.balao-p'))
 },
 tecla(e){const q=+e.key;if(q>=1&&q<=8){this.tocar(q-1);$('.oito [data-v="'+(q-1)+'"]:enabled')?.focus({preventScroll:true})}else if(e.key==='Enter'&&!(document.activeElement.matches('button,a')&&!document.activeElement.matches('[data-a="tocar"][aria-pressed="true"]'))){e.preventDefault();s.time.includes(s.alvo)?this.descontratar():this.contratar()}},
 prova(i){fichaCarreira(g.oito[i])},
 pontos:()=>s.win?s.time.length===3?3:1:0,quase(){return this.cobertas().filter(Boolean).length===6},letreiro(){return s.win?s.time.length===3?'3 estrelas':'1 estrela':this.cobertas().filter(Boolean).length+' de 7'},
 resultado(){const f=this.cobertas().filter(x=>!x).length,n=s.time.length;return s.win?n===3?['Fechou com três!','Três estrelas. Era o único trio que resolvia tudo.']:['Fechou no sufoco','Precisou do quarto e levou uma estrela.']:[s.desistiu?'Partida encerrada':'O professor pediu demissão',(f===1?'Faltou uma exigência':'Faltaram '+f+' exigências')+' das sete.']},
 partilha(){const c=new Set(),l=s.time.map(i=>{const v=g.pedidos.filter(t=>this.tem(g.oito[i],t)&&!c.has(t));v.forEach(t=>c.add(t));return '🟩'.repeat(v.length)||'⬜'});return (s.win?s.time.length===3?'Fechei com três ⭐⭐⭐':'Fechei com quatro ⭐':'Não fechei: '+c.size+' de 7')+'\n'+l.join(' + ')}
});

professor.sortear=n=>{M=window.DADOS_NOVOS['motores-seis'];D=window.DADOS_NOVOS['o-professor-quer'];return mode==='dia'&&n<PROF_FOTO?M.professor(D,n):comFotoProfessor(D,n)};
// O treino que ficou aberto com alguém sem foto recomeça; o desafio do dia, não.
Object.defineProperty(professor,'versao',{get:()=>typeof mode!=='undefined'&&mode==='treino'?2:1});

// ---------- 24. Tabelinha: o gramado de cima a baixo, com a linha do passe
const tabelinha=jogo('tabelinha','tabelinha',{nome:'Tabelinha',unidade:3,
 chamada:'Só passa a bola quem já jogou junto.',
 regra:'Leve a bola da defesa ao gol. O passe só vai para uma casa vizinha e <b>só entre dois que já jogaram juntos no mesmo clube</b>. Perdeu três bolas, acabou.',
 passos:['Escolha quem sai jogando na linha de baixo.','Toque em um vizinho, até na diagonal. Se os dois já entraram em campo juntos por um clube, a bola vai.','Se nunca foram companheiros, você perde uma bola e tenta outro. Na terceira, acaba.','Ficou sem saída? Volte a bola para um companheiro ou recomece da defesa. Não custa nada.','Chegou à linha de cima, é gol. Qualquer caminho vale. Seleção não conta.'],
 teclado:'No computador: setas andam pelo campo e Enter passa a bola.',
 fonte:'Companheiros são os que aparecem na mesma rodada do Brasileirão, pelo mesmo clube, de 2014 em diante (dados do caRtola). Se os dois passaram pelo mesmo clube na mesma época, mas falta jogo que prove, o passe não sai e também não custa bola.',
 inicio(){Object.assign(s,{cam:[],perdidas:0,errou:[],duvida:[],lances:'',ult:null})},
 p:i=>D.gente[g.casa[i]],
 lig:(a,b)=>M.ligacao(D,g.casa[a],g.casa[b]),
 par:(a,b)=>Math.min(a,b)*25+Math.max(a,b),
 onde(a,b){const l=M.provaDe(D,g.casa[a],g.casa[b]),r=[];for(let q=2;q<l.length;q+=4)r.push([D.clubes[l[q]],l[q+1],l[q+2],l[q+3]]);return r},
 texto(a,b){return this.onde(a,b).map(([c,x,y,n])=>c+', '+(x===y?x:x+' a '+y)+', '+plural(n,'rodada juntos','rodadas juntos')).join('; ')},
 tela(){
  novaTela(()=>{this.lance=null});
  const c=s.cam,at=c.at(-1),fim=s.done,viz=at==null||fim?[]:M.vizinhos[at],mostra=fim&&!s.win?g.caminho:c,u=s.ult,nome=i=>esc(this.p(i)[1]);
  const xy=i=>[10+i%5*20,10+Math.floor(i/5)*20],pontos=mostra.map(i=>xy(i).join()).join(' ');
  let msg='Escolha quem sai jogando na linha de baixo.';
  if(u)msg=u.t==='sim'?'<b>'+nome(u.a)+' e '+nome(u.b)+'</b>: '+esc(this.texto(u.a,u.b))+'.':u.t==='rep'?'<b>Esse passe você já tentou.</b> Não custou outra bola.':u.t==='nao'?'<b>Bola perdida.</b> '+nome(u.a)+' e '+nome(u.b)+' não aparecem no mesmo clube na mesma época.':u.t==='duv'?'<b>Não custou nada.</b> '+nome(u.a)+' e '+nome(u.b)+' passaram pelo mesmo clube na mesma época, mas falta jogo que prove.':u.t==='sai'?'<b>'+nome(u.b)+'</b> está com a bola. Quem perto dele já foi companheiro?':'Bola de volta à defesa. Escolha quem sai jogando.';
  const campo='<div class="campo-t"><i class="trave" aria-hidden="true"></i><div class="cinco"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" class="passe-t'+(fim&&!s.win?' era':'')+'">'+(mostra.length>1?'<polyline class="sombra-t" points="'+pontos+'"/><polyline points="'+pontos+'"/>':'')+'</svg>'+
   Array.from({length:25},(_,i)=>{const p=this.p(i),com=!fim&&at===i,perto=viz.includes(i),ini=!fim&&at==null&&i>=20,q=at==null?-1:this.par(at,i),er=perto&&s.errou.includes(q),dv=perto&&s.duvida.includes(q),ja=!fim&&c.includes(i),rota=fim&&mostra.includes(i);
    return '<button class="jog'+(com?' dono-da-bola':'')+(perto||ini?' perto':'')+(er?' nao':'')+(dv?' duv':'')+(ja&&!com?' foi':'')+(rota?' rota':'')+'" data-a="'+(fim?'prova':'toca')+'" data-v="'+i+'" data-i="'+i+'" aria-label="'+esc(p[1])+(com?', com a bola':er?', não jogou com quem está com a bola':perto?', vizinho':'')+'">'+cara(p[0])+'<span><b>'+nomeC(p[1])+'</b>'+nasc(p)+'</span>'+(com?'<i class="bolinha"></i>':'')+'</button>'}).join('')+'</div></div>';
  if(fim){
   const pares=mostra.slice(1).map((b,q)=>[mostra[q],b]);
   return ['<p class="legenda">Rodadas: '+link('https://github.com/henriquepgomide/caRtola','caRtola')+'. Toque em um nome para ver a fonte.</p>','<div class="gramado-t aberto">'+campo+'<div class="lances-t"><h3>'+(s.win?'A sua jogada':'Um caminho que dava certo')+'</h3><ol>'+pares.map(([a,b])=>'<li><b>'+nome(a)+' e '+nome(b)+'</b><small>'+esc(this.texto(a,b)).replace(/ juntos/g,'<i> juntos</i>')+'</small></li>').join('')+'</ol>'+(s.win&&c.length-1>g.par?'<p>O caminho mais curto tinha '+g.par+' passes: '+g.caminho.map(nome).join(', ')+'.</p>':'')+'</div></div>']
  }
  return ['<p class="fala'+(u&&u.t==='nao'?' ruim':'')+'" role="status">'+msg+'</p><div class="conta-t"><span>'+(c.length>1?plural(c.length-1,'passe','passes'):'Dá para chegar em '+g.par+' passes')+'</span>'+vidas('Bolas',M.BOLAS-s.perdidas,M.BOLAS,plural(M.BOLAS-s.perdidas,'bola restante','bolas restantes'))+'</div>'+botao('recomecar',sinal('volta')+'Recomeçar da defesa','light com-sinal','id="volta" '+(c.length?'':'disabled')),'<div class="gramado-t">'+campo+'</div>']
 },
 depois(){
  const l=this.lance;this.lance=null;if(!l||s.done)return;const b=$('.jog[data-i="'+l.b+'"]');
  if(l.t==='nao')return tremer(b);
  // A bola sai de um e chega no outro.
  const bola=b?.querySelector('.bolinha'),a=$('.jog[data-i="'+l.a+'"]');if(!bola||!a)return;const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
  anima(bola,[{transform:'translate('+(x.left-y.left)+'px,'+(x.top-y.top)+'px)'},{transform:'none'}],220,{easing:'ease-out'})
 },
 toca(i){
  if(s.done)return;const c=s.cam,at=c.at(-1);
  if(at==null){if(i<20)return toast('A bola sai da linha de baixo.');s.cam=[i];s.ult={t:'sai',b:i};return salva()}
  if(i===at)return;
  if(!M.vizinhos[at].includes(i))return toast('O passe só vai para uma casa vizinha.');
  const q=this.par(at,i),l=this.lig(at,i);
  if(l===2){
   const j=c.indexOf(i);s.cam=j>=0?c.slice(0,j+1):[...c,i];   // voltar a bola desfaz o desvio
   s.ult={t:'sim',a:at,b:i};this.lance=s.ult;s.lances+='o';if(i<5)return terminar(true);return salva()
  }
  s.ult={t:l?'duv':'nao',a:at,b:i};this.lance={t:'nao',b:i};
  if(l){if(!s.duvida.includes(q))s.duvida.push(q);return salva()}
  if(s.errou.includes(q)){s.ult.t='rep';return salva()}
  s.errou.push(q);s.perdidas++;s.lances+='x';if(s.perdidas>=M.BOLAS)return terminar(false);salva()
 },
 recomecar(){if(s.done||!s.cam.length)return;s.cam=[];s.ult={t:'volta'};salva('.jog[data-i="22"]')},
 tecla(e){
  const a=document.activeElement,i=a?.dataset?.i!=null?+a.dataset.i:-1,d={ArrowRight:1,ArrowLeft:-1,ArrowDown:5,ArrowUp:-5}[e.key];if(!d)return;
  e.preventDefault();const j=i<0?(s.cam.at(-1)??22):i+d;if(j>=0&&j<25&&!(Math.abs(d)===1&&i>=0&&Math.floor(i/5)!==Math.floor(j/5)))$('.jog[data-i="'+j+'"]').focus({preventScroll:true})
 },
 prova(i){
  const p=this.p(i),l=M.vizinhos[i].filter(j=>this.lig(i,j)===2);
  openBox(esc(p[1]),fotoFicha(p[0],p[1],esc(POSICAO[p[3]]||''),'h')+'<p>Jogou '+p[6]+' rodadas do Brasileirão desde 2014 pelos dados do caRtola.</p>'+(l.length?'<h3>Companheiros ao lado dele neste campo</h3>':'')+l.map(j=>'<div class="row"><b>'+esc(this.p(j)[1])+'</b><span>'+esc(this.texto(i,j))+'</span></div>').join('')+(p[4]?'<p>Conferir a carreira no '+link(TMT(p[4]),'Transfermarkt')+'.</p>':'')+noSite(p[0]))
 },
 pontos:()=>s.win?M.BOLAS-s.perdidas:0,quase:()=>{const a=s.cam.at(-1);return a>=5&&a<10},letreiro:()=>s.win?'Gol!':'Sem gol',
 resultado(){const n=s.cam.length-1;return s.win?[s.perdidas?'Gol!':n===g.par?'Golaço!':'Gol, sem perder a bola!',plural(n,'passe','passes')+(n===g.par?', o mínimo':', e o mínimo era '+g.par)+'. '+(s.perdidas?plural(s.perdidas,'bola perdida','bolas perdidas')+'.':'Nenhuma bola perdida.')]:[s.desistiu?'Partida encerrada':'Perdeu a terceira bola','Dava para chegar ao gol em '+g.par+' passes. Veja um caminho abaixo.']},
 partilha(){return (s.win?'Gol em '+plural(s.cam.length-1,'passe','passes')+' (mínimo '+g.par+'), '+(s.perdidas?plural(s.perdidas,'bola perdida','bolas perdidas'):'sem perder a bola'):'Perdi a bola antes do gol')+(s.lances?'\n'+[...s.lances].map(x=>x==='o'?'🟢':'🔴').join('')+(s.win?'⚽':''):'')}
});

// ---------- 25. Troca de Figurinha: o álbum aberto, com a dourada em destaque, e os sete amigos do recreio
const troca=jogo('troca-de-figurinha','troca',{nome:'Troca de Figurinha',unidade:5,
 chamada:'Troque na rua até chegar na dourada.',
 regra:'Você quer a figurinha dourada. Cada amigo <b>só aceita um tipo de jogador</b> e entrega a dele em troca. Chegue nela antes de a paciência acabar.',
 passos:['Você tem uma figurinha só. Veja o que cada amigo quer e o que ele entrega.','Toque em um amigo para oferecer a sua. Se ela serve, vocês trocam na hora.','Você tem cinco de paciência. Cada recusa gasta uma.','Ficou com uma figurinha que ninguém quer? Desfaça a última troca, que também gasta uma, e tente outro caminho.','Cada amigo só troca uma vez, e o recreio acaba quando a paciência zera.','Dica: comece pelo fim. Veja o que o dono da dourada quer e descubra quem entrega alguém assim.'],
 teclado:'No computador: teclas 1 a 7 oferecem a sua figurinha ao amigo, e D desfaz a última troca.',
 fonte:'Só entram jogadores com carreira sem lacuna conhecida e sem vínculo duvidoso com o que os amigos pedem. “Jogou” quer dizer jogo profissional comprovado.',
 inicio(){Object.assign(s,{mao:0,foi:[],antes:[],naos:0,recusas:[],voltas:0,ult:null})},
 NOMES:['Bia','Duda','Juca','Lia','Nando','Rafa','Tonho'],
 serve:(f,a)=>M.atende(g.oito[f],g.quer[a]),
 cromo(q,cl=''){const p=g.oito[q];return '<div class="cromo '+cl+'"><i class="num-c">'+(D.gente.indexOf(p)+1)+'</i>'+cara(p[0])+'<b>'+nomeC(p[1])+'</b><small>'+(POSICAO[p[3]]||'Jogador')+(p[4]?', '+idadeDe(p[0],p[4]):'')+'</small></div>'},
 tela(){
  novaTela(()=>{this.gira=false;this.treme=null});
  const fim=s.done,al=g.alvo-1,V=M.NAOS,beco=!fim&&this.beco(),u=s.ult,rota=g.rotas[0];
  const msg=!u?'O recreio começou. A dourada está com '+this.NOMES[al]+'.':u.volta?'Troca desfeita. Você voltou a ter '+g.oito[s.mao][1]+'.':u.ok?(beco?'Ficou com um mico: ninguém mais quer '+g.oito[s.mao][1]+'. Desfaça a última troca.':'Trocado! '+this.NOMES[u.a]+' ficou com '+g.oito[u.f][1]+', e agora você tem '+g.oito[s.mao][1]+'.'):this.NOMES[u.a]+' não quis: '+g.oito[u.f][1]+' não '+rotuloTipo(g.quer[u.a])+'.';
  const album='<div class="album-t"><div class="vaga-t"><small>'+(fim?'A que ficou':'A sua')+'</small>'+this.cromo(s.mao,'minha')+'</div><span class="ate">'+sinal('seta')+'<small>'+(s.foi.length?plural(s.foi.length,'troca','trocas'):'Dá em '+g.par+' trocas')+'</small></span><div class="vaga-t"><small>A que você quer</small>'+this.cromo(g.alvo,'dourada')+'</div></div>';
  // No fim, os amigos do caminho mais curto vêm primeiro, na ordem das trocas.
  const ordem=fim?[...rota.slice(1).map(q=>q-1),...g.quer.map((_,a)=>a).filter(a=>!rota.includes(a+1))]:g.quer.map((_,a)=>a);
  const rua='<div class="rua">'+(fim?'<h3>'+(g.rotas.length>1?'Um dos caminhos mais curtos':'O caminho mais curto')+'</h3>':'')+ordem.map((a,n)=>{const q=a+1,foi=s.foi.includes(a),rec=s.recusas.includes(s.mao*10+a),passo=fim&&n<rota.length-1,t=g.quer[a],p=g.oito[q];
   return '<button class="amigo'+(foi&&!fim?' trocou':'')+(rec&&!foi&&!fim?' recusou':'')+(a===al?' dono':'')+(fim&&!passo?' fora-t':'')+'" data-a="'+(fim?'prova':'oferecer')+'" data-v="'+(fim?q:a)+'" '+(foi&&!fim?'disabled':'')+'><canvas width="32" height="32" data-crianca="'+a+'" data-humor="'+(foi?'ri':rec&&!fim?'nao':'normal')+'" aria-hidden="true"></canvas><span class="quer"><small>'+(passo?(n+1)+'ª: ':'')+this.NOMES[a]+(passo?' queria quem':' quer quem')+'</small><b>'+marcaTipo(t)+'<span>'+esc(rotuloTipo(t))+'</span></b>'+(passo?'<small class="serviu">'+esc(g.oito[rota[n]][1])+' servia</small>':'')+'</span><span class="da">'+cara(p[0])+'<span><small>'+(fim?'entregava':foi?'já trocou':rec?'não quis a sua':'entrega')+'</small><b>'+nomeC(p[1])+'</b>'+nasc(p)+'</span></span></button>'}).join('')+'</div>';
  return [fim?'<p class="legenda">Toque em um amigo para ver a carreira do jogador e a fonte.</p>':'<p class="fala'+(u&&!u.ok&&!u.volta||beco?' ruim':'')+'" role="status">'+esc(msg)+'</p>'+vidas('Paciência',V-s.naos,V,(V-s.naos)+' de paciência')+botao('desfazer',sinal('volta')+'<span>Desfazer a última troca<small>gasta 1</small></span>',(beco?'primary':'light')+' com-sinal','id="desfaz" '+(s.foi.length?'':'disabled')),'<div class="recreio">'+album+rua+'</div>']
 },
 depois(){
  cadaUm('[data-crianca]',c=>crianca(c,+c.dataset.crianca,c.dataset.humor));
  if(this.gira)virar($('.cromo.minha'));if(this.treme!=null)tremer($('.amigo[data-v="'+this.treme+'"]'));this.gira=false;this.treme=null
 },
 beco(){return !this.livres().some(b=>this.serve(s.mao,b))},
 livres:()=>g.quer.map((_,a)=>a).filter(a=>!s.foi.includes(a)),
 oferecer(a){
  if(s.done||g.quer[a]==null||s.foi.includes(a))return;const f=s.mao;
  if(this.serve(f,a)){
   s.foi.push(a);s.antes.push(f);s.mao=a+1;s.ult={a,f,ok:1};this.gira=true;
   if(s.mao===g.alvo)return terminar(true);
   if(this.beco()&&s.naos>=M.NAOS-1){s.beco=1;return terminar(false)}
   return salva()
  }
  if(this.beco())return toast('Ninguém mais quer essa. Desfaça a última troca.');
  if(s.recusas.includes(f*10+a))return toast(this.NOMES[a]+' já disse que não quer essa.');
  s.recusas.push(f*10+a);s.naos++;s.ult={a,f,ok:0};this.treme=a;if(s.naos>=M.NAOS)return terminar(false);salva()
 },
 // Volta uma troca: a figurinha anterior retorna e o amigo fica livre de novo. Gasta uma de paciência.
 desfazer(){
  if(s.done||!s.foi.length)return;s.foi.pop();s.mao=s.antes.pop();s.naos++;s.voltas++;s.ult={volta:1};this.gira=true;
  if(s.naos>=M.NAOS)return terminar(false);salva()
 },
 tecla(e){const q=+e.key;if(q>=1&&q<=7)this.oferecer(q-1);else if(e.key.toLowerCase()==='d')this.desfazer()},
 prova(q){fichaCarreira(g.oito[q])},
 gastos(){const r=s.naos-s.voltas;return [r&&plural(r,'recusa','recusas'),s.voltas&&plural(s.voltas,'troca desfeita','trocas desfeitas')].filter(Boolean).join(' e ')||'nenhum erro'},
 pontos:()=>s.win?M.NAOS-s.naos:0,quase(){return !s.foi.includes(g.alvo-1)&&this.serve(s.mao,g.alvo-1)},letreiro:()=>s.win?'Colou!':s.beco?'Mico!':'Não colou',
 resultado(){const n=s.foi.length;return s.win?[n===g.par?(s.naos?'Figurinha colada!':'Colou de primeira!'):'Conseguiu, com volta a mais',plural(n,'troca','trocas')+(n===g.par?', o mínimo':', e dava em '+g.par)+', com '+this.gastos()+'.']:[s.desistiu?'Partida encerrada':s.beco?'Ficou com um mico na mão':'Bateu o sinal',(s.desistiu?'':s.beco?'Ninguém mais queria '+g.oito[s.mao][1]+', e a paciência tinha acabado. ':'A paciência acabou: '+this.gastos()+'. ')+'Dava em '+g.par+' trocas.']},
 partilha(){const l='🔁'.repeat(s.foi.length)+'🙅'.repeat(s.naos-s.voltas)+'↩️'.repeat(s.voltas)+(s.win?'🌟':'');return (s.win?'Consegui em '+plural(s.foi.length,'troca','trocas')+' (mínimo '+g.par+')':s.beco?'Fiquei com um mico na mão':'O recreio acabou antes')+(l?'\n'+l:'')}
});

// ---------- 26. Faro de Empresário: o relógio dos anos, a carta na mesa, a carteira de três vagas e o noticiário
const euros=v=>{const n=Math.abs(v),f=(x,c)=>x.toLocaleString('pt-BR',{maximumFractionDigits:c});return (v<0?'−':'')+'€\u00a0'+(n>=999500?f(n/1e6,n<1e7?2:1)+'\u00a0mi':n>=1e3?f(n/1e3,0)+'\u00a0mil':f(n,0))};
const comSinal=v=>(v>0?'+':'')+euros(v),mesAno=d=>new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC',month:'long',year:'numeric'}).format(new Date(d+'T12:00:00Z')),mesCurto=d=>mesAno(d).slice(0,3)+' '+d.slice(0,4);
const faro=jogo('faro-de-empresario','faro',{nome:'Faro de Empresário',unidade:100,
 chamada:'Compre barato, espere e venda no auge.',
 regra:'O tempo corre e as ofertas reais chegam uma a uma. <b>Compre, espere e venda na hora certa</b>. Só cabem três jogadores na carteira.',
 passos:['Chega uma compra que aconteceu de verdade: jogador, mês, clube e preço. Compre ou deixe passar.','Quando um clube leva um jogador seu, aparece a proposta. Venda, ou segure e espere a transferência seguinte dele, que pode valer mais ou menos.','Só cabem três na carteira. Com ela cheia, a oferta vai embora sem você.','Na última proposta com valor registrado, a venda sai sozinha.','Quem você deixou passar volta no noticiário. Bata a meta de lucro até o fim da linha do tempo.'],
 teclado:'No computador: seta para a direita compra ou vende, seta para a esquerda passa ou segura. No celular, dá para arrastar a carta.',
 fonte:()=>'Toda compra e toda proposta é uma transferência do Transfermarkt com valor, em euros, sem corrigir a inflação nem descontar a fatia de direitos de cada clube. Sem valor registrado, a história do jogador para ali. São '+D.cadeias.length.toLocaleString('pt-BR')+' compras em '+D.listas.length+' temporadas.',
 inicio(){s.dec=[]},
 // O que já aconteceu até aqui. vis: quantos acontecimentos já foram mostrados; rola: há um na mesa agora.
 garante(){novaTela(()=>{this.rola=this.nova=false;this.est=M.faroEstado(g,s.dec);this.vis=this.est.log.length});return this.est},
 pontas:()=>[g.cad[0][5],g.cad.map(c=>c[8].at(-1)[0]).sort().at(-1)],
 quem:c=>esc([POSICAO[c[3]],c[2]&&idadeDe(c[0],c[2])].filter(Boolean).join(', ')),
 // linha dos valores já conhecidos de um jogador: o que foi pago e as propostas que chegaram
 linha(vs,w=96,h=30){const m=Math.max(...vs),n=vs.length,x=i=>n<2?8:8+i*(w-16)/(n-1),y=v=>h-6-(h-13)*v/m;return '<svg class="linha-f '+(vs[n-1]>=vs[0]?'sobe-f':'desce-f')+'" viewBox="0 0 '+w+' '+h+'" aria-hidden="true"><path d="M4 '+y(vs[0])+'H'+(w-4)+'" class="base-f"/><polyline points="'+vs.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/>'+vs.map((v,i)=>'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(i===n-1?4:3)+'"/>').join('')+'</svg>'},
 noticia(e){
  const c=g.cad[e.k],n='<b>'+esc(c[1])+'</b>',v=e.p==null?null:c[8][e.p],rota=(a,b)=>esc(a)+' → '+esc(b),de=e.p>0?c[8][e.p-1][1]:c[7],l=v?v[2]-c[6]:0;
  switch(e.t){
   case 'compra':return ['compra','Comprado',n+' entrou na carteira por '+euros(c[6])+'.'];
   case 'passou':return ['','Passou','Você deixou '+n+' ir. '+rota(c[4],c[7])+', '+euros(c[6])+'.'];
   case 'cheia':return ['ruim','Carteira cheia',n+' foi negociado sem você. '+rota(c[4],c[7])+', '+euros(c[6])+'.'];
   case 'segurou':return ['','Segurou','Proposta recusada. '+n+' continua com você, à espera da próxima.'];
   case 'vendeu':return [l>0?'bom':l<0?'ruim':'',l>0?'Lucro de '+euros(l):l<0?'Prejuízo de '+euros(-l):'Saiu pelo mesmo preço',n+', '+rota(de,v[1])+', '+euros(v[2])+'.'+(e.auto?' Era a última proposta.':'')];
   case 'perdeu':return ['ruim','Você não comprou',n+' custava '+euros(c[6])+' e saiu por '+euros(v[2])+'. '+rota(de,v[1])+'.'];
   case 'escapou':return ['bom','Escapou dessa',n+' custava '+euros(c[6])+' e saiu '+(l?'por só '+euros(v[2]):'pelo mesmo preço')+'. '+rota(de,v[1])+'.'];
   case 'cedo':{const x=this.est.log.find(z=>z.t==='vendeu'&&z.k===e.k);return ['ruim','Vendeu cedo',n+', que você vendeu por '+euros(c[8][x.p][2])+', agora valeu '+euros(v[2])+'. '+rota(de,v[1])+'.']}
  }
 },
 painel(lucro,data,extra=''){const pc=Math.max(0,Math.min(100,lucro/g.meta*100));return '<div class="cofre"><div><small>'+(s.done?'Seu lucro':'Lucro')+'</small><strong class="'+(lucro<0?'neg-f':'')+'">'+euros(lucro)+'</strong></div>'+(data?'<div class="relogio-f"><small>Agora é</small><strong class="placa">'+mesCurto(data)+'</strong></div>':'')+'<div><small>Meta</small><strong>'+euros(g.meta)+'</strong></div>'+extra+'<div class="meta-f" role="img" aria-label="'+Math.round(pc)+'% da meta"><i style="width:'+pc+'%"></i></div></div>'},
 tela(){
  const E=this.garante();if(s.done)return this.fim();
  const log=E.log.slice(0,this.vis),ult=log.at(-1),rol=this.rola,q=rol?null:E.pend,data=rol?ult.d:E.data,lucro=ult?ult.lucro:0,mao=ult?ult.mao:[];
  const [ini,fim]=this.pontas(),pos=d=>(Date.parse(d)-Date.parse(ini))/(Date.parse(fim)-Date.parse(ini))*100,vistos=log.filter(e=>['compra','passou','cheia'].includes(e.t)).length;
  const regua='<div class="regua-f" aria-hidden="true"><span>'+ini.slice(0,4)+'</span><div>'+g.cad.map((c,i)=>'<i class="'+(i<vistos?'foi':'')+'" style="left:'+pos(c[5])+'%"></i>').join('')+'<em style="left:'+pos(data)+'%"></em></div><span>'+fim.slice(0,4)+'</span></div>';
  let carta;
  if(!q&&!rol)carta='<div class="carta-f"><strong>Fim da linha do tempo</strong></div>';
  else if(rol){const [cl,t,x]=this.noticia(ult);carta='<button class="carta-f manchete-f '+cl+'" data-a="passo" id="segue">'+rosto(g.cad[ult.k][0])+'<small>'+mesAno(ult.d)+'</small><strong>'+t+'</strong><span role="status">'+x+'</span><em>Toque para seguir</em></button>'}
  else{
   const lado=n=>'<span>'+brasao(n)+'<b>'+esc(n)+'</b></span>',c=g.cad[q.k],of=q.t==='oferta',v=of?null:c[8][q.p],l=of?0:v[2]-c[6],de=of?c[4]:q.p?c[8][q.p-1][1]:c[7],para=of?c[7]:v[1];
   carta='<div class="carta-f '+(of?'oferta-f':'proposta-f')+'" id="negocio"><i class="selo-f">'+(of?'Oferta de compra':'Proposta pelo seu jogador')+'</i><div class="quem-f">'+rosto(c[0])+'<div><strong>'+esc(c[1])+'</strong><small>'+this.quem(c)+'</small></div></div><div class="rota-f">'+lado(de)+sinal('seta')+lado(para)+'</div>'+
    (of?'<p class="preco-f"><small>Preço</small><strong>'+euros(c[6])+'</strong></p>':'<div class="preco-f"><small>Pagou '+euros(c[6])+'</small>'+this.linha([c[6],...c[8].slice(0,q.p+1).map(x=>x[2])],120,38)+'<strong>'+euros(v[2])+'</strong></div>')+
    '<div class="decide">'+botao('decidir',(of?'Passar':'Segurar')+'<small>'+(of?'deixa ir':'vem outra aí')+'</small>','light','id="nao"',0)+botao('decidir',(of?'Comprar':'Vender')+'<small>'+(of?'ocupa uma vaga':comSinal(l))+'</small>','primary'+(l<0?' perde-f':''),'id="sim"',1)+'</div></div>'
  }
  const vagas='<div class="carteira"><h3>Sua carteira</h3>'+Array.from({length:M.VAGAS},(_,i)=>{const m=mao[i];if(!m)return '<div class="vaga-f livre">Vaga livre</div>';const c=g.cad[m[0]],vs=[c[6],...c[8].slice(0,m[1]).map(x=>x[2])];
   return '<div class="vaga-f'+(q&&q.t==='prop'&&q.k===m[0]?' viva':'')+(ult.t==='compra'&&ult.k===m[0]&&rol?' entrou':'')+'">'+rosto(c[0])+'<span><b>'+nomeC(c[1])+'</b><small>'+(vs.length>1?'recusou '+euros(vs.at(-1)):'desde '+c[5].slice(0,4))+'</small></span>'+(vs.length>1?this.linha(vs):'')+'<em>'+euros(c[6])+'</em></div>'}).join('')+'</div>';
  const vem=g.cad.slice(vistos+(q&&q.t==='oferta'?1:0)).slice(0,2),antes=log.slice(0,rol?-1:undefined).filter(e=>!['compra','passou','segurou'].includes(e.t)).slice(-3).reverse();
  const jornal='<div class="jornal-f"><h3>Noticiário</h3>'+(antes.length?antes.map(e=>{const [cl,t,x]=this.noticia(e);return '<p class="'+cl+'"><small>'+e.d.slice(0,4)+'</small><span><b>'+t+'.</b> '+x+'</span></p>'}).join(''):'<p class="nada-f">Ainda sem notícia.</p>')+'<p class="fila-f">'+(vem.length?'<b>Vem aí:</b> '+vem.map(c=>'<i data-j="'+c[0]+'">'+esc(c[1])+'</i> ('+c[5].slice(0,4)+', '+euros(c[6])+')').join(' e '):'<b>Não há mais ofertas.</b> Agora é só vender bem')+'.</p></div>';
  return [this.painel(lucro,data)+regua,'<div class="mesa-f">'+vagas+'<div class="centro-f">'+carta+'</div>'+jornal+'</div>']
 },
 fim(){
  const E=this.est,m=M.faroMelhor(g.cad),v=q=>E.log.find(e=>e.t==='vendeu'&&e.k===q),tem=(q,t)=>E.log.some(e=>e.t===t&&e.k===q);
  return [this.painel(E.lucro,null,'<div><small>Dava para lucrar</small><strong>'+euros(m.lucro)+'</strong></div>'),
   '<div class="extrato"><p><i class="pago"></i>preço <i class="sua"></i>sua venda <i class="ouro"></i>melhor caminho</p>'+g.cad.map((c,q)=>{const x=v(q),l=x?c[8][x.p][2]-c[6]:0,best=m.plano[q];
    return '<button class="linha-e '+(x?l>0?'lucro-f':l<0?'mico-f':'':'')+'" data-a="prova" data-v="'+q+'">'+cara(c[0])+'<span class="quem-e"><b>'+esc(c[1])+'</b><small>'+c[5].slice(0,4)+', '+esc(c[7])+'</small></span><span class="pilulas"><i class="pago">'+euros(c[6])+'</i>'+c[8].map((y,p)=>'<i class="'+(x&&x.p===p?'sua ':'')+(best===p?'ouro':'')+'">'+euros(y[2])+'</i>').join('')+'</span><strong>'+(x?comSinal(l):tem(q,'compra')?'ficou na mão':tem(q,'cheia')?'sem vaga':tem(q,'passou')?'passou':'não chegou')+'</strong></button>'}).join('')+'</div>']
 },
 prova(q){const c=g.cad[q];openBox(esc(c[1]),fotoFicha(c[0],c[1],this.quem(c),'h')+[[c[5],c[4],c[7],c[6]],...c[8].map((v,i)=>[v[0],i?c[8][i-1][1]:c[7],v[1],v[2]])].map(([d,a,b,v])=>'<div class="row"><b>'+mesAno(d)+'</b><span>'+esc(a)+' → '+esc(b)+', '+euros(v)+'</span></div>').join('')+(c[9]?'<p>Conferir no '+link(TMT(c[9]),'Transfermarkt')+'. Empréstimos e transferências sem valor registrado ficam de fora do jogo.</p>':'')+noSite(c[0]))},
 depois(){
  // Recarregou depois da última decisão: a temporada já acabou.
  if(!s.done&&!this.rola&&this.est.fim)return void espera(()=>terminar(this.est.lucro>=g.meta),0);
  if(this.rola&&!s.done)this.anda();
  const e=$('#negocio');if(e){this.arrastar(e);if(this.nova)anima(e,[{transform:'scale(.93) rotate(-1.6deg)',opacity:0},{transform:'none',opacity:1}],200,{easing:'ease-out',entra:1})}this.nova=false
 },
 // Arrastar a carta: direita compra ou vende, esquerda passa ou segura
 arrastar(e){
  let x0=null,dx=0;const solta=()=>{if(x0==null)return;x0=null;e.classList.remove('pega-f');const v=dx>85?1:dx<-85?0:null;if(v==null){e.style.transform='';e.dataset.lado='';return}this.decidir(v)};
  e.onpointerdown=v=>{if(v.button||!v.isPrimary||v.target.closest('button'))return;x0=v.clientX;dx=0;e.classList.add('pega-f');try{e.setPointerCapture(v.pointerId)}catch{}};
  e.onpointermove=v=>{if(x0==null)return;dx=v.clientX-x0;e.style.transform='translateX('+dx+'px) rotate('+dx/28+'deg)';e.dataset.lado=dx>45?'sim':dx<-45?'nao':''};
  e.onpointerup=solta;e.onpointercancel=()=>{dx=0;solta()};e.ondragstart=()=>false
 },
 decidir(v){
  if(s.done||this.rola||!this.garante().pend)return;const de=this.est.log.length;
  s.dec.push(v?1:0);this.est=M.faroEstado(g,s.dec);this.vis=de+1;this.rola=true;salva('#segue')
 },
 // mostra um acontecimento por vez; toque, Enter ou espaço adianta
 anda(){const t=this.est.log[this.vis-1].t;espera(()=>this.passo(),['compra','passou','segurou'].includes(t)?800:calmo()?3200:2600,true)},
 passo(){
  if(!this.rola||s.done)return;
  if(this.vis<this.est.log.length){this.vis++;return redesenhar('#segue')}
  this.rola=false;this.nova=true;if(this.est.fim)return terminar(this.est.lucro>=g.meta);redesenhar('#sim')
 },
 tecla(e){
  if(this.rola){if((e.key==='Enter'||e.key===' ')&&!document.activeElement.matches('button,a')||e.key==='ArrowRight'){e.preventDefault();if(!e.repeat)this.passo()}return}
  if(e.repeat)return;if(e.key==='ArrowRight'){e.preventDefault();this.decidir(1)}else if(e.key==='ArrowLeft'){e.preventDefault();this.decidir(0)}
 },
 pontos(){return Math.max(0,Math.round(this.garante().lucro/g.melhor*100))},quase(){return this.garante().lucro>=g.meta*.75},letreiro(){return euros(this.garante().lucro)},
 resultado(){const c=this.garante().lucro,d=g.meta-c;return s.win?[c>=g.melhor?'Faro de ouro!':'Bateu a meta!','Lucro de '+euros(c)+', e a meta era '+euros(g.meta)+'.'+(c>=g.melhor?' Não dava para lucrar mais.':'')]:[s.desistiu?'Partida encerrada':c<0?'Terminou no vermelho':'Faltou lucro',(c<0?'Prejuízo de '+euros(-c):c?'Lucro de '+euros(c):'Nenhum lucro')+'. '+(d>0&&!s.desistiu?'Faltaram '+euros(d)+' para a meta.':'A meta era '+euros(g.meta)+'.')]},
 partilha(){const E=this.garante(),c=Math.round(E.lucro/g.melhor*100),v=E.log.filter(e=>e.t==='vendeu').map(e=>g.cad[e.k][8][e.p][2]-g.cad[e.k][6]);return (s.win?'Bati a meta: ':'Não bati a meta: ')+(E.lucro<0?'terminei no vermelho':c+'% do melhor lucro possível')+'\n'+(v.map(l=>l>0?'📈':l<0?'📉':'➖').join('')||'🤷')}
});

Novos.juntar([sobe,bolao,professor,tabelinha,troca,faro],'<h3>Sobe Sem Cair, Bolão, Professor, Tabelinha, Figurinha e Faro</h3><p>Estes seis usam sempre os próprios dados, tirados da base histórica em 21/12/2026. Os gols e jogos do Sobe Sem Cair são o total do Transfermarkt em todas as competições, em passagens encerradas desde 2003. Os placares do Bolão vêm das campanhas de campeões e das finais. O Professor e a Figurinha só usam carreiras sem lacuna conhecida. Os companheiros da Tabelinha são os que aparecem na mesma rodada do Brasileirão, de 2014 em diante, no caRtola. As compras do Faro são transferências do Transfermarkt com valor registrado, em euros, sem corrigir a inflação. O professor e os amigos da rua são personagens inventados.</p>')
})();
