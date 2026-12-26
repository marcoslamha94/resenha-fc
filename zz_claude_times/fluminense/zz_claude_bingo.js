// Os três bingos no modo clube: o Bingo Brasileiro, o Bingo do Seu Zé e o Bingo na Esteira, só com gente do Flu.
// Cada casa é um critério (ano, título, companheiro, técnico, posição, outro clube...), e não um clube. As casas possíveis e quem serve em cada uma vêm do zz_claude_novos/bingo.js, gerado por ger/g_a.cjs.
// Sorteio e regras, em funções puras: rodam igual no navegador e nos testes.
// Pessoa: {id, n, fama, ps:[[casa, jogos]], duv:[casas em que há dúvida]}. Casa é a posição em LISTA.
const MotorBingo=(()=>{
let LISTA=[],SIM=[];const CASAS=12,TODAS=()=>LISTA.map((_,i)=>i);
// Quantas casas de cada tipo cabem numa cartela.
const CURTO=!PERIODO.tudo&&TIME.fim-TIME.ini<20,MINI=!PERIODO.tudo&&TIME.fim-TIME.ini<11,TETO_TIPO={decada:1,ano:MINI?2:CURTO?5:3,titulo:2,tecnico:2,companheiro:CURTO?4:3,clube:CURTO?4:2,posicao:CURTO?3:2,marca:CURTO?3:2,origem:1};
// Cartela de 3 colunas por 4 linhas, igual no celular e no computador: 7 linhas (4 deitadas e 3 em pé).
const LINHAS=[[0,1,2],[3,4,5],[6,7,8],[9,10,11],[0,3,6,9],[1,4,7,10],[2,5,8,11]];
const REGRAS={
 // 36 bolas, só 18 servem na cartela, e só vence quem enche as 12 casas. tempo: milésimos por bola, só para quem escolhe jogar com tempo.
 a:{versao:2,bolas:MINI?24:36,servem:MINI?16:18,erros:3,vence:4,tempo:10000},
 // ze: quanto o Seu Zé sabe. fora: bolas que não servem em nenhuma das duas cartelas. Nove casas da pessoa e onze dele têm dono certo.
 // Quem sabe tudo ganha sempre, mas só até 3 bolas antes do Seu Zé (folga).
 b:{versao:4,bolas:MINI?26:36,vence:2,ze:2.2,zeAntes:.6,fora:MINI?2:10,minhas:MINI?8:9,dele:MINI?9:11,folga:MINI?5:3,tempo:8000},
 c:{versao:2,bolas:24,erros:3,vence:4,vaga:4,passo:[13000,11500,10000,8500,7000,7000,7000,7000]}
};
// Em período curto o número de bolas varia (de 17 a 24), então o texto não promete quantas.
const QUANTAS=MINI?'São até '+REGRAS.a.bolas+' bolas, só '+REGRAS.a.servem:'São '+REGRAS.a.bolas+' bolas, só '+REGRAS.a.servem;
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mist=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sorteia=(l,peso,r)=>{let t=0;const w=l.map(x=>(t+=peso(x)));const v=r()*t;return l[w.findIndex(x=>x>v)]};
const servePara=(p,cartela)=>cartela.reduce((l,c,i)=>(p.ps.some(x=>x[0]===c)&&l.push(i),l),[]);
const duvidaEm=(p,cartela)=>cartela.some(c=>p.duv.includes(c));
// Quanto a resposta é conhecida: fama da pessoa no Flu e jogos naquele critério. Os robôs e o Seu Zé usam a mesma conta.
const conhecida=(p,c)=>{const x=p.ps.find(y=>y[0]===c);return x?.9*(Math.log(p.fama+20)-6)+.45*(Math.log(x[1]+5)-4.2):-9};
const linhasFeitas=o=>LINHAS.filter(l=>l.every(i=>o[i]!=null)).length;
// Dá para encher as casas com estas bolas? Emparelhamento simples.
function cheia(bolas,cartela){
 const dono=new Map(),serve=cartela.map((c,i)=>bolas.filter(p=>servePara(p,cartela).includes(i)));
 const poe=(i,v)=>{for(const p of serve[i]){if(v.has(p.id))continue;v.add(p.id);if(!dono.has(p.id)||poe(dono.get(p.id),v)){dono.set(p.id,i);return true}}return false};
 return cartela.every((_,i)=>poe(i,new Set()))?dono:null
}
function preparar(pessoas,lista){
 if(lista)LISTA=lista;SIM=LISTA.map((_,c)=>new Set(pessoas.filter(p=>p.ps.some(y=>y[0]===c)).map(p=>p.id)));
 return {de:LISTA.map((_,c)=>pessoas.filter(p=>SIM[c].has(p.id))),pessoas}
}
// Uma casa não pode entregar a outra: Flu de 2012 e Brasileirão 2012 têm quase a mesma gente.
const parecidas=(a,b)=>{let n=0;for(const x of SIM[a])n+=SIM[b].has(x);return n>(CURTO?.86:.7)*Math.min(SIM[a].size,SIM[b].size)};
// Período curto: se a cartela não fecha, passa a preferir casas com menos gente, para sobrar quem não serve em nenhuma.
let APERTO=12,minimo=99;
function novaCartela(r,fora=[]){
 for(;globalThis.VIGIA?.()??1;){
  const l=[],n={};
  for(let t=0;t<300&&l.length<CASAS;t++){const c=sorteia(TODAS(),x=>LISTA[x][2]*(MINI?Math.exp(-SIM[x].size/APERTO):1),r),q=LISTA[c][1];if((n[q]||0)<TETO_TIPO[q]&&!l.some(x=>x===c||parecidas(x,c))){l.push(c);n[q]=(n[q]||0)+1}}
  if(l.length===CASAS)return l
 }
}
// n bolas para a esteira: duas certas por casa. Todas servem em alguma casa, e ninguém tem dúvida em nenhuma delas.
function novasBolas(base,cartela,n,r){
 const l=[],us=new Set();
 const poe=c=>{const f=base.de[c].filter(p=>!us.has(p.id)&&!duvidaEm(p,cartela));if(!f.length)return false;const p=sorteia(f,p=>Math.exp(.85*conhecida(p,c)),r);us.add(p.id);l.push(p);return true};
 for(let v=0;l.length<n&&v<4;v++)for(const c of cartela)if(l.length<n&&!poe(c))return null;
 return l.length===n?mist(l,r):null
}
// As bolas do Seu Zé: uma certa em nove casas da pessoa e em onze dele, as que não servem a ninguém e o resto dividido entre as duas cartelas.
// Entre os que servem, todos têm a mesma chance: não puxa para o mais famoso.
function bolasDoZe(base,cartelas,r){
 const {bolas:n,fora,minhas,dele}=REGRAS.b,l=[],us=new Set(),pode=p=>!us.has(p.id)&&!cartelas.some(k=>duvidaEm(p,k));
 const tira=f=>{if(!f.length)return false;const p=f[Math.floor(r()*f.length)];us.add(p.id);l.push(p);return true};
 for(const c of [...mist(cartelas[0],r).slice(0,minhas),...mist(cartelas[1],r).slice(0,dele)])if(!tira(base.de[c].filter(pode)))return null;
 const nenhuma=base.pessoas.filter(p=>!cartelas.some(k=>servePara(p,k).length));
 for(let i=0;i<fora;i++)if(!tira(nenhuma.filter(pode)))return null;
 for(let t=0;l.length<n;t++){if(t>400)return null;tira(base.de[cartelas[(t+1)%2][Math.floor(r()*CASAS)]].filter(pode))}
 return mist(l,r)
}
// As bolas do Bingo Brasileiro: uma certa por casa, mais seis da cartela e dezoito que não servem em casa nenhuma, sem dúvida nenhuma.
function bolasDoBrasileiro(base,cartela,r){
 const {bolas:n,servem}=REGRAS.a,l=[],us=new Set(),pode=p=>!us.has(p.id)&&!duvidaEm(p,cartela);
 const tira=(f,peso)=>{if(!f.length)return false;const p=sorteia(f,peso,r);us.add(p.id);l.push(p);return true};
 const daCasa=c=>tira(base.de[c].filter(pode),p=>Math.exp(.85*conhecida(p,c)));
 for(const c of cartela)if(!daCasa(c))return null;
 for(let t=0;l.length<servem;t++){if(t>200)return null;daCasa(cartela[Math.floor(r()*CASAS)])}
 while(l.length<n)if(!tira(base.pessoas.filter(p=>pode(p)&&!servePara(p,cartela).length),p=>Math.sqrt(p.fama))){if(l.length>=minimo)break;return null}
 return mist(l,r)
}
// Em que bola cada um fecharia as linhas: quem sabe tudo, marcando sempre a casa que mais ajuda, e o Seu Zé. 99 é nunca.
function corrida(g,gente){
 const f=casa=>{const o={};for(let n=0;n<gente.length;n++){const i=casa(o,n);if(i!=null)o[i]=1;if(linhasFeitas(o)>=REGRAS.b.vence)return n+1}return 99};
 const eu=f((o,n)=>servePara(gente[n],g.cartela).filter(i=>o[i]==null).sort((a,b)=>valor(o,b)-valor(o,a)||a-b)[0]);
 return [eu,eu===99?-1:f((o,n)=>vezDoZe(gente[n],g,n,o,REGRAS.b.ze))]
}
function sortear(modo,base,r){
 for(let i=0;i<4000;i++){
  APERTO=i<60?12:6;minimo=!MINI||i<60?99:i<150?20:i<300?18:17;
  const cartelas=modo==='b'?[novaCartela(r),novaCartela(r)]:[novaCartela(r)];
  const bolas=modo==='b'?bolasDoZe(base,cartelas,r):modo==='a'?bolasDoBrasileiro(base,cartelas[0],r):novasBolas(base,cartelas[0],REGRAS.c.bolas,r);
  if(!bolas||modo!=='b'&&!cheia(bolas,cartelas[0]))continue;
  const g={m:modo,cartela:cartelas[0],bolas:bolas.map(p=>p.id)};
  if(modo==='b'){g.ze=cartelas[1];g.sorte=bolas.map(()=>Math.floor(r()*1e6));const [eu,ele]=corrida(g,bolas);if(!(eu<=ele&&ele-eu<=REGRAS.b.folga))continue}
  return g
 }
 throw Error('sem sorteio')
}
// O que acontece ao pôr a pessoa na casa: 'certo', 'erro' ou 'duvida' (a base não garante o não, então não pune).
function julgar(p,clube){return p.ps.some(x=>x[0]===clube)?'certo':p.duv.includes(clube)?'duvida':'erro'}
// Valor de marcar a casa i: prefere fechar linha, depois deixar linha por uma.
function valor(o,i){let v=0;for(const l of LINHAS)if(l.includes(i)){const c=l.filter(j=>o[j]!=null).length;v+=c===l.length-1?100:c*c*(l.length===3?3:2)+1}return v}
// Seu Zé: sabe ou não sabe cada passagem, e isso já está decidido no sorteio (o mesmo para todo mundo no dia).
function zeSabe(p,c,sorte,nivel){const x=conhecida(p,c)*.8+nivel,k=1/(1+Math.exp(-x)),h=rng(sorte*41+c*977+7)();return h<k}
function vezDoZe(p,g,n,ze,nivel){const l=servePara(p,g.ze).filter(i=>ze[i]==null&&zeSabe(p,g.ze[i],g.sorte[n],nivel));return l.sort((a,b)=>valor(ze,b)-valor(ze,a)||a-b)[0]}
return {QUANTAS,get LISTA(){return LISTA},CASAS,LINHAS,REGRAS,rng,mist,servePara,duvidaEm,conhecida,linhasFeitas,cheia,corrida,preparar,novaCartela,parecidas,sortear,julgar,valor,vezDoZe}
})();
const Bingos=(()=>{
const M=MotorBingo,{pecas}=Novos,{botao,salva,terminar,anima,seuZe,relogio}=pecas,calmo=pecas.calmo;
const POSICOES={gol:'goleiro',lat:'lateral',zag:'zagueiro',mei:'meia',ata:'atacante'};
// ---------- dados: baixados só quando um dos três abre
let G=null,base=null,feitoDe=null;
function dados(){
 const D=window.DADOS_NOVOS.bingo;if(feitoDe===D)return D;
 G=new Map(D.pessoas.map(([id,n,full,ano,pos,fama,ps,duv])=>[id,{id,n,full,ano,pos,fama,ps,duv}]));
 base=M.preparar([...G.values()],D.casas);feitoDe=D;return D
}
// O desafio fica guardado na partida (s.d). No dia, vem do ano já sorteado; depois do último dia, e no treino, sai do motor, igual para todo mundo que tiver o mesmo número.
function desafio(m,n){
 dados();const l='abc'[m];let d=s.d;
 if(!d){const x=M.sortear(l,base,M.rng(n*7919+l.charCodeAt()));d=l==='b'?[x.cartela,x.bolas,x.ze,x.sorte,M.REGRAS.b.versao]:[x.cartela,x.bolas]}
 s.d=d;return {m:l,cartela:d[0],bolas:d[1],ze:d[2],sorte:d[3],sabe:M.REGRAS.b.ze}
}
const cartelaCheia=()=>true,zeComTempo=()=>true;
// Só no Bingo Brasileiro as linhas não contam: vale a casa.
const porCasa=()=>g.m==='a';

// s.comTempo, e não s.tempo: o site.js lê s.tempo como "o tempo acabou".
// ---------- textos e peças
const clube=c=>M.LISTA[c][0],soTexto=c=>/^(ano|decada)$/.test(M.LISTA[c][1]),escudo=c=>soTexto(c)?'':TIME.selo(clube(c))||/<img[^>]*>/.exec(clubeComEscudo(clube(c),''))?.[0]||'';
// Na casa, o nome do técnico leva "Téc.": Edinho e Ricardo Gomes também foram jogadores.
const naCasa=c=>M.LISTA[c][1]==='ano'?clube(c).slice(-4):(M.LISTA[c][1]==='tecnico'?'Téc. ':'')+clube(c);
const oClube=n=>'“'+n+'”',sim=c=>TIME.frase(clube(c)),nao=c=>TIME.frase(clube(c),true);
const hifen=n=>n.replace('Paulo Henrique ','').replace('Carlos Alberto ','').replace('Internacional','Interna\u00adcional').replace('Libertadores','Liberta\u00addores').replace('Corinthians','Corin\u00adthians');
const quem=p=>[p.full,p.ano&&idadeDe(p.id,p.ano),p.pos&&POSICOES[p.pos]].filter(Boolean).join(', ');
const lista=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' ou '+l.at(-1);
const linhas=(o=s.o)=>M.linhasFeitas(o),cheias=o=>Object.keys(o).length;
const naLinha=(o,i)=>!porCasa()&&M.LINHAS.some(l=>l.includes(i)&&l.every(j=>o[j]!=null)),falta=(o,i)=>o[i]==null&&(porCasa()?cheias(o)===11:M.LINHAS.some(l=>l.includes(i)&&l.every(j=>j===i||o[j]!=null)));
// O que não se guarda: o recado, as festas da última jogada, a trava do toque duplo e se a esteira está parada. Partida reaberta volta com a esteira parada.
let viva=null;
const V=()=>viva?.de===s?viva:viva={de:s,aviso:'',tom:'',festas:[],trava:0,parada:true,ultimo:0};
const dizer=(t,tom='')=>{V().aviso=t;V().tom=tom},festa=(...x)=>V().festas.push(x);

// ---------- jogar
// Põe a pessoa id na casa i. Devolve 'certo', 'erro' ou 'duvida'.
function marcar(id,i){
 const p=G.get(id),j=M.julgar(p,g.cartela[i]),antes=linhas(),c=g.cartela[i];
 s.jogadas.push([id,j==='certo'?1:j==='erro'?-1:0,i]);
 if(j==='certo'){s.o[i]=id;const novas=linhas()-antes;festa('marca',i);
  if(cheias(s.o)===12){dizer('Cartela cheia!','ok');festa('bingo','BINGO!')}
  else if(porCasa())dizer(p.n+' '+sim(c)+'. '+(cheias(s.o)===11?'Falta uma casa!':'Faltam '+(12-cheias(s.o))+'.'),'ok');
  else if(novas){festa('linha',i,novas);dizer(g.m!=='b'&&antes<M.REGRAS[g.m].vence&&linhas()>=M.REGRAS[g.m].vence?'Venceu! Agora é atrás da cartela cheia.':novas>1?'Duas linhas de uma vez!':'Linha fechada!','ok')}
  else dizer(p.n+' '+sim(c)+'.','ok')}
 else if(j==='erro'){s.erros++;festa('erro',i);dizer(p.n+' '+nao(c)+'.','erro')}
 else dizer('A base não tem o dado de '+p.n+' para “'+clube(c)+'”. Não contou como erro.','duvida');
 return j
}
const travado=ms=>{const v=V(),t=performance.now();if(t<v.trava)return true;v.trava=t+ms;return false};
const acaba=win=>{V().parada=true;terminar(win)};

// ---------- telas
const marcas=(n,de,t,c)=>'<span class="bg-marcas '+c+'" role="img" aria-label="'+t+': '+n+' de '+de+'"><b>'+t+'</b>'+Array.from({length:de},(_,i)=>'<i'+(i<n?' class="sim"':'')+'></i>').join('')+'</span>';
function cartela(o,c,meu=true){
 return '<div class="bg-cartela'+(meu?'':' bg-dele')+'" role="group" aria-label="'+(meu?'Sua cartela':'Cartela do Seu Zé')+'">'+c.map((k,i)=>{
  const id=o[i],n=naCasa(k),cl='bg-casa'+(soTexto(k)?' bg-ano':'')+(id!=null?' cheia':'')+(naLinha(o,i)?' fechada':'')+(!s.done&&falta(o,i)?' falta':'');
  if(!meu)return '<div class="'+cl+'" data-z="'+i+'" role="img" aria-label="'+esc(n)+(id==null?', vazia':id<0?', marcada de graça':', marcada com '+esc(G.get(id).n))+'">'+escudo(k)+'<span>'+esc(hifen(n))+'</span>'+(id!=null?'<em class="bg-feijao"></em>':'')+'</div>';
  return '<button class="'+cl+'" data-a="casa" data-v="'+i+'" '+(s.done&&id==null?'disabled ':'')+'aria-label="'+esc(n)+(id!=null?', '+esc(G.get(id).n)+'. Ver a ficha':falta(o,i)?(porCasa()?', falta só esta':', falta esta para a linha'):'')+'">'+(id!=null?'<small>'+escudo(k)+'<span>'+esc(n)+'</span></small>'+foto(id,'aberta','h')+'<b>'+esc(G.get(id).n)+'</b>':escudo(k)+'<b>'+esc(hifen(n))+'</b>')+'</button>'}).join('')+'</div>'
}
const recado=()=>'<p class="bg-aviso '+V().tom+'" role="status">'+esc(V().aviso)+'</p>';
const placarSolo=resto=>'<div class="bg-info">'+(porCasa()?'<span class="bg-marcas bg-conta"><b>Casas</b>'+cheias(s.o)+' de 12</span>':marcas(Math.min(4,linhas()),4,'Linhas','verde'))+marcas(s.erros,3,'Erros','verm')+(resto||'')+'</div>';
// Com tempo, a barra embaixo da bola mostra quanto falta. Com o relógio parado, a bola fica escondida: parar não dá tempo para pensar.
const SEGUNDOS=M.REGRAS.a.tempo/1000,SEG_ZE=M.REGRAS.b.tempo/1000,porBola=()=>M.REGRAS[g.m].tempo,noRelogio=()=>(g?.m==='a'||g?.m==='b')&&!!s?.comTempo&&!s.done,segundos=()=>Math.max(1,Math.ceil(s.resta/1000)),fracao=()=>Math.max(0,Math.min(1,s.resta/porBola())),noFim=()=>s.resta<=3000;
function bolaComTempo(){
 const p=G.get(g.bolas[s.n]),parado=V().parada;
 return '<div class="bg-bola bg-com-tempo'+(!parado&&noFim()?' bg-no-fim':'')+'"><div class="bg-pessoa">'+foto(parado?0:p.id,'jogo','h')+'<div><small>Bola '+(s.n+1)+' de '+g.bolas.length+'</small><h2>'+(parado?'Relógio parado':esc(p.n))+'</h2><small>'+(parado?'O jogador aparece quando o tempo correr.':esc(quem(p)))+'</small></div></div>'+(parado?'':'<b id="bg-seg" aria-hidden="true">'+segundos()+'</b>')+botao('deixar','Passar','light',parado?'disabled':'')+'<span class="bg-relogio" aria-hidden="true"><i style="transform:scaleX('+fracao()+')"></i></span></div>'
}
// A tampa que cobre a cartela com o relógio parado: antes da primeira bola ou depois de uma pausa.
const tampa=pronto=>{const novo=!s.jogadas.length&&s.resta===porBola();return V().parada?'<div class="bg-tampa"><div><h2>'+(novo?'Pronto?':'Relógio parado')+'</h2><p>'+(novo?pronto:'O jogo está onde você deixou, com '+conta(segundos(),'segundo','segundos')+' nesta bola.')+'</p>'+botao('comecar',novo?'Começar':'Continuar','primary')+'</div></div>':''};
// Sem tempo ou com tempo: escolhe-se antes da primeira jogada, no dia e no treino. O site lembra a escolha para a próxima.
const escolhaDeTempo=()=>s.jogadas.length?'':'<div class="switch niveis bg-escolha" role="group" aria-label="Relógio">'+['Sem tempo','Com tempo'].map((x,i)=>'<button data-a="relogio" data-v="'+i+'" aria-pressed="'+(+!!s.comTempo===i)+'">'+x+'</button>').join('')+'</div>';
function bola(de){const p=G.get(g.bolas[s.n]);return '<div class="bg-bola"><div class="bg-pessoa">'+foto(p.id,'jogo','h')+'<div><small>Bola '+(s.n+1)+(de?' de '+de:'')+'</small><h2>'+esc(p.n)+'</h2><small>'+esc(quem(p))+'</small></div></div>'+botao('deixar','Passar')+'</div>'}
function passados(){
 const resto=!s.desistiu&&!s.parou?[]:g.m==='c'?s.fila:[g.bolas[s.n]],fora=[...s.jogadas.filter(j=>j[1]!==1),...resto.filter(id=>id!=null).map(id=>[id,2])];
 return '<div class="bg-passados"><h3>'+(fora.length?'Onde cada um servia':'Você usou todas as bolas')+'</h3>'+(fora.length?'<p>Toque num nome para ver os números e a fonte.</p><div class="bg-lista">'+fora.map(([id,q,i])=>{const p=G.get(id),l=M.servePara(p,g.cartela);
  return '<button class="bg-servido" data-a="ficha" data-v="'+id+'">'+foto(id,'aberta','h')+'<span><b>'+esc(p.n)+'</b><small>'+(q===2?(g.m==='c'?'Caiu da esteira':i==='t'?'Acabou o tempo':'Passou'):(q?'Você errou: ':'Ficou na dúvida: ')+esc(naCasa(g.cartela[i])))+'</small></span><span class="bg-servia">'+(l.length?l.map(i=>'<em>'+escudo(g.cartela[i])+esc(naCasa(g.cartela[i]))+'</em>').join(''):'<em class="nada">Não servia na sua cartela</em>')+'</span></button>'}).join('')+'</div>':'')+'</div>'
}
// ---------- ficha: os números dele no Flu, as casas da cartela em que servia e a fonte
function ficha(id){
 const p=G.get(id),f=FLU.f[id],l=M.servePara(p,g.cartela).map(i=>g.cartela[i]);
 openBox(esc(p.n),fotoFicha(id,p.n,esc(quem(p)),'h')+'<h3>No Fluminense</h3><p>'+periodosNoFlu(id)+'. '+conta(f[1],'jogo','jogos')+' e '+conta(f[2],'gol','gols')+'.</p><h3>Na sua cartela</h3>'+(l.length?l.map(c=>'<div class="row bg-daqui"><b>'+clubeComEscudo(clube(c))+'</b><small>'+esc(sim(c)[0].toUpperCase()+sim(c).slice(1))+'</small></div>').join(''):'<p>Não servia em nenhuma casa.</p>')+'<p>'+link(urlFlu(id),'Conferir no DataFlu')+' <button class="text" onclick="profile('+id+')">Ver a carreira inteira</button></p>')
}
// ---------- fim
const porUma=()=>g.cartela.map((_,i)=>i).filter(i=>falta(s.o,i)).map(i=>oClube(naCasa(g.cartela[i])));
const comErro=()=>s.erros?'com '+conta(s.erros,'erro','erros'):'sem erro';
function frasesSolo(){
 const n=linhas(),c=cheias(s.o),u=porUma();if(c===12)return ['Bingo! Cartela cheia.','As 12 casas, '+comErro()+(s.comTempo?', com tempo':'')+'.'];
 if(porCasa()&&!s.win){const v=g.cartela.map((_,i)=>i).filter(i=>s.o[i]==null).map(i=>oClube(naCasa(g.cartela[i])));return [s.erros>=3?'Três erros. Acabou.':c===11?'Faltou uma casa.':'A cartela não encheu.',conta(c,'casa certa','casas certas')+' de 12, '+comErro()+(s.comTempo?', com tempo':'')+'.'+(v.length<4?' '+(v.length>1?'Faltaram ':'Faltou ')+v.join(', ').replace(/, ([^,]*)$/,' e $1')+'.':'')]}
 const t=conta(n,'linha','linhas')+' e '+conta(c,'casa','casas')+', '+comErro()+(s.comTempo?', com tempo':'')+'.';
 return s.win?['Venceu com '+n+' linhas.',t+(u.length?' A próxima pedia '+lista(u.slice(0,2))+'.':'')]:[s.erros>=3?'Três erros. Acabou.':n===3?'Faltou uma linha.':'Hoje não deu.',t+(u.length?' Você estava por uma: faltava '+lista(u.slice(0,3))+'.':'')]
}
const quadrinhos=()=>[0,1,2,3].map(l=>[0,1,2].map(c=>{const i=l*3+c;return s.o[i]==null?'⬜':porCasa()||naLinha(s.o,i)?'🟩':'🟨'}).join('')).join('\n');
const pontosSolo=()=>porCasa()?cheias(s.o):cheias(s.o)===12?10:linhas();
// ---------- movimento
function animar(){
 const v=V(),l=v.festas,casa=i=>$('.bg-casa[data-v="'+i+'"]');v.festas=[];
 for(const [t,i,n] of l){
  if(t==='marca')anima(casa(i),[{transform:'scale(1.25) rotate(-4deg)'},{transform:'none'}],260,{easing:'cubic-bezier(.2,.9,.3,1.2)'});
  if(t==='erro')pecas.tremer(casa(i));
  if(t==='entra')[...app.querySelectorAll('.bg-peca')].slice(i).forEach(e=>anima(e,[{transform:'translateX(104%)'},{transform:'none'}],240,{easing:'ease-out'}));
  if(t==='ze')anima($('[data-z="'+i+'"]'),[{transform:'scale(1.35)'},{transform:'none'}],320,{delay:260});
  if(t==='linha'||t==='bingo'){
   M.LINHAS.filter(x=>(t==='bingo'||x.includes(i))&&x.every(j=>s.o[j]!=null)).forEach(x=>x.forEach((j,q)=>anima(casa(j),[{transform:'none'},{transform:'translateY(-14px) rotate(3deg)'},{transform:'none'}],420,{delay:120+q*70})));grito(t==='bingo'?i:n>1?'2 LINHAS!':'LINHA!',t==='bingo'?70:26)
  }
 }
 if(l.length&&!l.some(x=>x[0]==='entra'))anima($('.bg-bola .retrato'),[{transform:'translateX(60px) rotate(120deg)',opacity:0},{transform:'none',opacity:1}],260,{easing:'ease-out'})
}
function grito(t,papel){
 const c=$('.cena');if(!c)return;const o=document.createElement('div');o.className='bg-grito';o.setAttribute('aria-hidden','true');o.innerHTML='<b>'+t+'</b>';document.body.append(o);const r=c.getBoundingClientRect();Object.assign(o.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:Math.min(r.height,innerHeight-r.top)+'px'});
 if(calmo()||!o.animate){setTimeout(()=>o.remove(),900);return}
 o.firstChild.animate([{transform:'scale(.3) rotate(-12deg)',opacity:0},{transform:'scale(1.1) rotate(-5deg)',opacity:1,offset:.2},{transform:'scale(1) rotate(-5deg)',opacity:1,offset:.75},{transform:'scale(1.15) rotate(-5deg)',opacity:0}],t==='BINGO!'?1700:950).onfinish=()=>o.remove();
 const cor=['#ffc31f','#c92a17','#1f4e9e','#347c40','#fbfaf3'];for(let i=0;i<papel;i++){const p=document.createElement('i');p.style.background=cor[i%5];o.append(p);const x=(Math.random()-.5)*r.width*.9,y=-60-Math.random()*r.height*.35;p.animate([{transform:'none',opacity:1},{transform:'translate('+x+'px,'+y+'px) rotate('+Math.random()*500+'deg)',opacity:1,offset:.4},{transform:'translate('+x*1.15+'px,'+(y+r.height*.7)+'px) rotate('+Math.random()*1100+'deg)',opacity:0}],{duration:900+Math.random()*700,easing:'ease-out',fill:'forwards'})}
}
// ---------- o que os três têm em comum
const NOTA='Só jogadores do Fluminense, de '+TIME.ini+' a '+TIME.fim+'. “Com Fred” quer dizer que os dois estiveram em campo no mesmo jogo do Flu. “Flamengo”, “Santos” e os outros clubes valem para quem também jogou lá. Se a base não tem o dado, o palpite não conta como erro. Só sai quem tem foto. Fontes: DataFlu, RSSSF Brasil, súmulas da CBF e a base histórica.';
const comum={
 versao:1,fonte:NOTA,ficha,
 casa(i){if(modal.open)return;if(s.o[i]!=null)return ficha(s.o[i]);if(!s.done)this.tentar(i)},
 depois(){
  app.querySelectorAll('[data-ze]').forEach(c=>seuZe(c,c.dataset.ze));animar();if(s.done)return;
  const b=$('.acoes [onclick="end()"]');if(b)b.textContent=this.fimAntes()?'Parar aqui':'Desistir';
  this.liga?.()
 },
 fimAntes:()=>g.m!=='b'&&!porCasa()&&linhas()>=4?'Você já venceu. Parando agora, ficam '+conta(linhas(),'ponto','pontos')+'.':'',
 // Setas andam pela cartela, P deixa passar e, na esteira, 1 a 4 escolhem.
 tecla(e){
  if(e.repeat&&!e.key.startsWith('Arrow')){if(e.key==='Enter'||e.key===' ')e.preventDefault();return}
  const c=document.activeElement?.closest?.('.bg-casa')?.dataset.v,passo={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];
  if(passo){const i=c==null?-1:+c,n=i<0?0:i+passo;if(n>=0&&n<12&&!(i>=0&&Math.abs(passo)===1&&Math.floor(i/3)!==Math.floor(n/3)))$('.bg-casa[data-v="'+n+'"]')?.focus();e.preventDefault()}
  else if(e.key.toLowerCase()==='p')this.deixar();
  else if(g.m==='c'&&/^[1-4]$/.test(e.key)){const v=s.fila[+e.key-1];if(v!=null)this.pegar(v)}
 }
};
// Bola a bola, no Bingo Brasileiro e no do Seu Zé: marcar, deixar passar e o relógio. segue(n,j) diz o que vem depois da bola n.
const porVez={
 liga(){if(noRelogio()&&!V().parada){V().ultimo=performance.now();relogio(setInterval(()=>this.passar(),100))}},
 comecar(){if(!noRelogio())return;V().parada=false;salva('[data-a="deixar"]')},
 passar(){
  const v=V(),t=performance.now(),d=Math.min(400,t-v.ultimo);v.ultimo=t;if(!noRelogio()||v.parada)return;
  if(modal.open||document.hidden){guardarTempo();return salva()}
  s.resta-=d;if(s.resta<=0)return this.acabou();
  const b=$('.bg-relogio i'),n=$('#bg-seg'),x=''+segundos();if(b)b.style.transform='scaleX('+fracao()+')';if(n&&n.textContent!==x)n.textContent=x;if(noFim())$('.bg-com-tempo')?.classList.add('bg-no-fim')
 },
 // Quem ia tocar na hora em que zerou não marca a bola seguinte sem querer.
 acabou(){const p=G.get(g.bolas[s.n]);s.jogadas.push([p.id,2,'t']);dizer('Acabou o tempo: '+p.n+' passou.','erro');V().trava=performance.now()+600;this.segue(s.n,'passou')},
 tentar(i){if(noRelogio()&&V().parada||travado(450))return;const n=s.n,j=marcar(g.bolas[n],i);this.segue(n,j)},
 deixar(){if(s.done||modal.open||noRelogio()&&V().parada||travado(450))return;const p=G.get(g.bolas[s.n]);s.jogadas.push([p.id,2]);dizer(p.n+' passou.');this.segue(s.n,'passou')}
};
// ---------- A: bolas contadas, no lugar do Bingo Brasileiro
const solo={...comum,...porVez,id:'bingo',nome:'Bingo Brasileiro',unidade:12,unidadeDe:()=>12,arquivos:['bingo'],
 get chamada(){return cartelaCheia()?M.QUANTAS+' servem. Encha a cartela.':'São 24 bolas. Feche 4 linhas.'},
 regra:()=>'Sai um jogador do Flu por vez. Toque numa casa em que ele se encaixa ou deixe passar. '+(cartelaCheia()?M.QUANTAS+' servem, e três erros encerram. Só vence quem acerta as 12 casas.':'São 24 bolas e três erros encerram. Com 4 linhas você vence.'),
 get passos(){return ['Sai um jogador do Flu por vez. Toque numa casa em que ele se encaixa ou deixe passar. Quem passou não volta.',...cartelaCheia()?[M.QUANTAS+' servem em alguma casa. Três erros encerram o jogo. Casa marcada não muda mais, então pense antes de escolher.','Só vence quem acerta as 12 casas. Sempre dá para encher a cartela, mas quem serve em duas casas precisa ir para a certa. Cada casa vale 1 ponto.']:['São 24 bolas, e três erros encerram o jogo. Casa marcada não muda mais, então pense antes de escolher.','Cada linha, deitada ou em pé, vale 1 ponto. Com 4 linhas você vence. A cartela cheia vale 10.'],'Quer mais aperto? Antes da primeira bola, escolha Com tempo. São '+SEGUNDOS+' segundos por bola: zerou, ela passa sozinha.']},
 teclado:'Teclado: Tab e setas andam pela cartela, Enter marca, P deixa passar.',
 sortear:n=>desafio(0,n),
 inicio(){Object.assign(s,{o:{},n:0,erros:0,jogadas:[]});if(get('bingo.tempo'))Object.assign(s,{comTempo:1,resta:M.REGRAS.a.tempo})},
 tela(){
  if(s.done)return ['','<div class="bg-chao">'+cartela(s.o,g.cartela)+'</div>'+passados()];
  const antes=!s.jogadas.length;
  return ['<div class="bg-mesa'+(antes?' bg-antes':'')+'">'+(s.comTempo?bolaComTempo():bola(g.bolas.length))+placarSolo()+'</div>'+(antes?escolhaDeTempo():recado()),'<div class="bg-chao">'+cartela(s.o,g.cartela)+'</div>'+(s.comTempo?tampa('São '+SEGUNDOS+' segundos por bola. Zerou, ela passa sozinha e não volta.'):'')]
 },
 // Liga ou desliga o relógio. Só antes da primeira jogada.
 relogio(v){if(s.done||s.jogadas.length||!!v===!!s.comTempo)return;set('bingo.tempo',v?1:0);V().parada=true;if(v)Object.assign(s,{comTempo:1,resta:M.REGRAS.a.tempo});else{delete s.comTempo;delete s.resta}salva()},
 segue(){s.n++;if(s.comTempo)s.resta=M.REGRAS.a.tempo;if(cheias(s.o)===12||s.erros>=3||s.n>=g.bolas.length)return acaba(porCasa()?cheias(s.o)===12:linhas()>=M.REGRAS.a.vence);salva()},
 pontos:pontosSolo,quase:()=>porCasa()?cheias(s.o)===11:linhas()===3,letreiro:()=>porCasa()?cheias(s.o)+' de 12':conta(s.points,'ponto','pontos'),resultado:frasesSolo,
 partilha:()=>(porCasa()?cheias(s.o)+' casas de 12':conta(s.points,'ponto','pontos')+(cheias(s.o)===12?', cartela cheia':', '+conta(linhas(),'linha','linhas')))+(s.comTempo?', com '+SEGUNDOS+' segundos por bola':'')+'\n'+quadrinhos()+'\nE você?'
};
// ---------- B: duelo com o Seu Zé
const comZe={...comum,...porVez,id:'bingo-do-seu-ze',nome:'Bingo do Seu Zé',unidade:2,arquivos:['bingo'],
 get chamada(){return zeComTempo()?'Feche 2 linhas antes dele: '+SEG_ZE+' segundos por bola.':'Feche 2 linhas antes do Seu Zé.'},
 regra:()=>'As bolas são as mesmas para os dois, em cartelas diferentes. Quem fechar duas linhas primeiro grita bingo. '+(zeComTempo()?'São '+SEG_ZE+' segundos por bola. ':'')+'Se você errar, o Seu Zé marca uma casa de graça.',
 get passos(){return ['As bolas são as mesmas para os dois, em cartelas diferentes. Toque numa casa em que o jogador se encaixa ou deixe passar: tem bola que não serve em nenhuma casa.','Quem fechar duas linhas primeiro, deitadas ou em pé, grita bingo. Na mesma bola, a vez é sua.',...zeComTempo()?['São '+SEG_ZE+' segundos por bola. Zerou, ela passa sozinha, e o Seu Zé ainda joga na dele. Com o relógio parado, a bola fica escondida.','O Seu Zé sabe muito. Sempre dá para ganhar dele, mas por poucas bolas.']:[],'Errou? O Seu Zé marca uma casa de graça.']},
 teclado:solo.teclado,
 sortear:n=>desafio(1,n),
 inicio(){Object.assign(s,{o:{},z:{},n:0,erros:0,jogadas:[],fala:'',humor:'normal',...(s.d[4]?{comTempo:1,resta:M.REGRAS.b.tempo}:{})})},
 lado:()=>'<div class="bg-lado"><div class="bg-ze"><canvas width="48" height="48" data-ze="'+(s.done?(s.win?'triste':'ri'):s.humor||'normal')+'" aria-hidden="true"></canvas><p class="bg-balao" role="status">'+esc(s.fala||'Quem fechar duas linhas leva. Vamos?')+'</p></div>'+cartela(s.z,g.ze,false)+'</div>',
 tela(){const chao='<div class="bg-chao">'+cartela(s.o,g.cartela)+this.lado()+'</div>';return s.done?['',chao+passados()]:['<div class="bg-mesa">'+(s.comTempo?bolaComTempo():bola())+'<div class="bg-info">'+marcas(linhas(),2,'Você','verde')+marcas(linhas(s.z),2,'Seu Zé','rival')+'</div></div>'+recado(),chao+(s.comTempo?tampa('São '+SEG_ZE+' segundos por bola. Zerou, ela passa sozinha, e o Seu Zé ainda joga.'):'')]},
 segue(n,j){
  s.n++;if(s.comTempo)s.resta=M.REGRAS.b.tempo;
  if(linhas()>=2){V().festas=V().festas.filter(f=>f[0]!=='linha');festa('bingo','BINGO!');s.fala='Essa eu não vi chegar. Revanche?';return acaba(true)}
  this.vezDele(n,j);if(linhas(s.z)>=2)return acaba(false);if(s.n>=g.bolas.length)return acaba(linhas()>linhas(s.z));salva()
 },
 vezDele(n,j){
  const p=G.get(g.bolas[n]),antes=linhas(s.z),dele=M.vezDoZe(p,g,n,s.z,g.sabe),L=[];
  if(j==='erro'){const l=g.ze.map((_,q)=>q).filter(q=>s.z[q]==null&&q!==dele).sort((a,b)=>M.valor(s.z,b)-M.valor(s.z,a)||a-b);if(l.length){s.z[l[0]]=-1;L.push(l[0]);s.fala='Errou, freguês! '+clube(g.ze[l[0]])+' é meu, de graça.'}}
  if(linhas(s.z)<2&&dele!=null){s.z[dele]=p.id;L.push(dele);s.fala=(j==='erro'?'E ainda marquei '+clube(g.ze[dele])+'!':[clube(g.ze[dele])+'! Esse eu vi jogar.',clube(g.ze[dele])+'! Tá na mão.','Marquei '+clube(g.ze[dele])+'.'][n%3])}
  else if(!L.length)s.fala=['Esse aí passou batido.','Hum… não lembro dele.','Essa eu deixo passar.'][n%3];
  const l=linhas(s.z);s.humor='normal';
  if(l>=2){s.fala='BINGO! Paga a conta, freguês!';s.humor='ri'}else if(l>antes){s.fala='Linha! Falta só mais uma.';s.humor='grita'}
  else if(L.length&&l===1&&g.ze.some((_,q)=>falta(s.z,q))){s.fala='Tô por uma, hein!';s.humor='grita'}else if(!L.length)s.humor='pensa';
  L.forEach(q=>festa('ze',q))
 },
 pontos:()=>Math.min(2,linhas()),quase:()=>linhas()===1&&g.cartela.some((_,i)=>falta(s.o,i)),letreiro:()=>linhas()+' a '+linhas(s.z),
 resultado(){const u=porUma();return s.win?['Bingo! O Seu Zé pagou.','Você fechou duas linhas em '+conta(s.n,'bola','bolas')+', '+comErro()+'.']:s.desistiu?['Você saiu da mesa.','O Seu Zé ficou com a cartela.']:['O Seu Zé gritou bingo.',u.length?'Você estava por uma: faltava '+lista(u.slice(0,3))+'.':'Foi em '+conta(s.n,'bola','bolas')+'. Você marcou '+conta(cheias(s.o),'casa','casas')+'.']},
 partilha:()=>(s.win?'ganhei do Seu Zé em '+conta(s.n,'bola','bolas'):'o Seu Zé levou')+'\n'+quadrinhos()+'\nE você?'
};
// ---------- C: a esteira. O tempo é do primeiro da fila e só corre com a tela visível, sem janela aberta e depois do Começar.
const VAGA=M.REGRAS.c.vaga,passo=()=>M.REGRAS.c.passo[linhas()],vaiTempo=()=>g?.m==='c'&&s?.prox!==undefined&&!s.done;
const naEsteira={...comum,id:'bingo-na-esteira',nome:'Bingo na Esteira',unidade:10,arquivos:['bingo'],
 chamada:'Quatro à vista. O da ponta cai quando a barra zera.',
 regra:'Escolha um dos quatro da esteira e toque numa casa em que ele se encaixa. O primeiro da fila cai quando a barra zera. Três erros encerram. Com 4 linhas você vence.',
 passos:['Há quatro jogadores na esteira. Escolha qualquer um deles e toque numa casa em que ele se encaixa. Entra outro no lugar.','A barra é o tempo do primeiro da fila. Zerou, ele cai e não volta. Cada linha fechada acelera a esteira.','São 24 jogadores, e três erros encerram o jogo. Com 4 linhas você vence. A cartela cheia vale 10 pontos.'],
 teclado:'Teclado: Tab e setas andam pela cartela, Enter marca, P deixa cair o primeiro e 1 a 4 escolhem na esteira.',
 sortear:n=>desafio(2,n),
 inicio(){Object.assign(s,{o:{},erros:0,jogadas:[],fila:[],prox:0,resta:0,sel:null})},
 trilho(){
  const v=Array.from({length:VAGA},(_,i)=>s.fila[i]),sel=s.sel!=null?G.get(s.sel):null;
  return '<div class="bg-trilho"><div class="bg-esteira" role="group" aria-label="Esteira, do mais antigo para o mais novo">'+v.map((id,i)=>id==null?'<span class="bg-vao"></span>':'<button class="bg-peca'+(id===s.sel?' escolhida':'')+(i===0?' primeira':'')+'" data-a="pegar" data-v="'+id+'" aria-pressed="'+(id===s.sel)+'">'+foto(id,'jogo','h')+'<b>'+esc(G.get(id).n)+'</b></button>').join('')+'</div><div class="bg-pe"><div id="bg-tempo" aria-hidden="true"><i style="transform:scaleX('+Math.max(0,Math.min(1,s.resta/passo()))+')"></i></div><p class="bg-sub">'+(sel?'<b>'+esc(sel.n)+'</b> '+esc(quem(sel)):'')+'</p>'+botao('deixar','Deixar cair')+'</div></div>'
 },
 tela(){
  if(s.done)return ['','<div class="bg-chao">'+cartela(s.o,g.cartela)+'</div>'+passados()];
  return ['<div class="bg-mesa">'+this.trilho()+placarSolo('<span class="bg-resto">'+(g.bolas.length-s.prox)+' por vir</span>')+'</div>'+recado(),'<div class="bg-chao">'+cartela(s.o,g.cartela)+'</div>'+(V().parada?'<div class="bg-tampa"><div><h2>'+(s.prox?'Esteira parada':'Pronto?')+'</h2><p>'+(s.prox?'O jogo está onde você deixou.':'Toque num jogador e depois na casa. A barra é o tempo do primeiro da fila.')+'</p>'+botao('comecar',s.prox?'Continuar':'Começar','primary')+'</div></div>':'')]
 },
 liga(){if(!V().parada){V().ultimo=performance.now();relogio(setInterval(()=>this.passar(),100))}},
 comecar(){const v=V();v.parada=false;if(!s.prox){s.fila=g.bolas.slice(0,VAGA);s.prox=VAGA;s.sel=s.fila[0];s.resta=passo()}salva()},
 passar(){
  const v=V(),t=performance.now(),d=Math.min(400,t-v.ultimo);v.ultimo=t;if(!vaiTempo()||v.parada||modal.open||document.hidden)return;
  s.resta-=d;if(s.resta<=0)this.cai();else{const b=$('#bg-tempo i');if(b)b.style.transform='scaleX('+Math.min(1,s.resta/passo())+')'}
 },
 // Tira quem está na posição v e chama o próximo. Se saiu o primeiro, a barra enche de novo.
 sai(v){s.fila.splice(v,1);if(s.prox<g.bolas.length)s.fila.push(g.bolas[s.prox++]);if(v===0)s.resta=passo();festa('entra',v)},
 cai(){const id=s.fila[0];s.jogadas.push([id,2]);dizer(G.get(id).n+' caiu da esteira.');this.sai(0);if(s.sel===id){s.sel=s.fila[0]??null;V().trava=performance.now()+600}if(!s.fila.length)return acaba(linhas()>=M.REGRAS.c.vence);salva()},
 deixar(){if(V().parada||s.done||modal.open||travado(300))return;this.cai()},
 pegar(id){if(V().parada||s.done||!s.fila.includes(id))return;s.sel=id;salva()},
 tentar(i){
  if(V().parada||s.sel==null)return;const v=s.fila.indexOf(s.sel);if(v<0||travado(350))return;
  marcar(s.sel,i);this.sai(v);s.sel=s.fila[0]??null;if(cheias(s.o)===12||s.erros>=3||!s.fila.length)return acaba(linhas()>=M.REGRAS.c.vence);salva()
 },
 pontos:pontosSolo,quase:()=>linhas()===3,letreiro:()=>conta(s.points,'ponto','pontos'),resultado:frasesSolo,partilha:solo.partilha
};
// Ao sair do jogo, trocar de aba ou recarregar, a esteira e o relógio dos outros dois param e o tempo que restava fica guardado.
function guardarTempo(){if((vaiTempo()||noRelogio())&&!V().parada){V().parada=true;save();return true}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&guardarTempo())pecas.redesenhar()});
addEventListener('pagehide',guardarTempo);addEventListener('hashchange',guardarTempo);
const FONTE='<h3>Bingo do Flu, Bingo do Seu Zé e Bingo na Esteira</h3><p>'+NOTA+'</p>';
Novos.juntar([comZe,naEsteira],FONTE);Novos.trocar(3,solo);
return {solo,comZe,naEsteira,dados}
})();
