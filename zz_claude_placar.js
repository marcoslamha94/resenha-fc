// Peças que o site e os jogos usam para desenhar placas e o mosaico do fim de jogo.
const placa=(t,classe='',id='')=>'<span class="placa'+(classe?' '+classe:'')+'"'+(id?' id="'+id+'"':'')+'>'+t+'</span>';
// A pergunta de cada jogo, na ordem de sempre.
const CHAMADA=['Quem jogou nos dois clubes?','Quem começou jogando?','Quatro clubes, um jogador.','Cada jogador no seu clube.','De quem foi essa campanha?','Três são do clube. Um não é.','Dezesseis nomes, quatro grupos.','Os colegas entregam o jogador.'];
if(typeof Novos!=='undefined')CHAMADA.push(...Novos.LISTA.map(j=>j.chamada));
const estreita=()=>innerWidth<=760;
// Ajusta o canvas ao tamanho na tela e devolve o contexto em pixels de CSS.
function prepara(cv){const e=Math.min(3,devicePixelRatio||1),r=cv.getBoundingClientRect();cv.width=Math.round(r.width*e);cv.height=Math.round(r.height*e);const g=cv.getContext('2d');g.scale(e,e);return [g,r.width,r.height]}
const dado=semente=>()=>(semente=semente*16807%2147483647)/2147483647;
// Mosaico: cada quadradinho é um cartão levantado, e a onda corre da esquerda para a direita. Devolve passo(p), com p de 0 a 1.
function mosaico(cv,W,H,pintar,cor){
 const o=document.createElement('canvas');o.width=W;o.height=H;const c=o.getContext('2d',{willReadFrequently:true});pintar(c,W,H);
 const px=c.getImageData(0,0,W,H).data,rnd=dado(7),fundo=cor.match(/\w\w/g).map(x=>parseInt(x,16)),cartoes=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,a=px[i+3]/255,v=.93+rnd()*.12;cartoes.push([x,y,'rgb('+[0,1,2].map(j=>Math.min(255,Math.round((px[i+j]*a+fundo[j]*(1-a))*v)))+')',x/W*.72+rnd()*.12])}
 const [g,L,A]=prepara(cv),w=L/W,h=A/H;
 return p=>{g.clearRect(0,0,L,A);for(const [x,y,q,t] of cartoes){const z=Math.max(0,Math.min(1,(p-t)/.16));if(z>0){g.fillStyle=q;g.fillRect(x*w,y*h+h*(1-z),w*.93,h*.93*z)}}}
}
const letreiro=(txt,cor)=>(c,W,H)=>{let f=H*.98;do{c.font='900 '+f+'px Londrina,"Arial Narrow",sans-serif';f-=.5}while(c.measureText(txt).width>W*.86&&f>6);c.fillStyle=cor;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,W/2,H*.56)};
// Mosaico do fim de jogo, com o placar da pessoa: verde na vitória, vermelho na derrota, mesmo quando faltou pouco.
function mosaicoDoFim(){const cv=$('#mosaico');if(!cv)return null;const r=cv.getBoundingClientRect();if(!r.width)return null;const H=estreita()?18:24;return mosaico(cv,Math.round(r.width/r.height*H),H,letreiro(placarFinal(),'#fff7dc'),{venceu:'#1c8a45',perdeu:'#b3261e',encerrou:'#66635c'}[veredito()[0]])}

// ---------- fim de jogo: vitória, quase e derrota têm frase, cor e movimento próprios
const placarFinal=()=>nv?Novos.letreiro():s.points+' de '+units[k];
const resultado=()=>s.win?'ganhou':nv?(Novos.quase()?'quase':'perdeu'):[.75,.8,2,.8,2,.6,.5,2][k]<=s.points/units[k]?'quase':'perdeu';
// O sinal de ganhou ou perdeu, igual em todos os jogos: a palavra na placa, a cor da barra e o carimbo no meio da tela. A dois ou em grupo não há quem perca pela casa: só acabou.
const adversarios=()=>nv&&(!!s.dois||s.e?.m==='dois'||Novos.grupo(k));
const veredito=()=>adversarios()?['encerrou','Fim de jogo']:s.win?['venceu','Ganhou!']:s.estourou?['perdeu','Tempo!']:s.desistiu?['perdeu','Desistiu']:['perdeu','Perdeu'];
const TACA_FIM='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 6h22v13q0 11-11 11T13 19Z" fill="currentColor"/><path d="M13 10H6q0 11 9 12M35 10h7q0 11-9 12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M21 29h6v7h7v6H14v-6h7Z" fill="currentColor"/></svg>',XIS_FIM='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 10 38 38M38 10 10 38" stroke="currentColor" stroke-width="9" stroke-linecap="square"/></svg>';
// Fica pouco mais de um segundo e meio, não segura nenhum toque e sai no primeiro.
function carimboDoFim(){
 const jogo=app.querySelector('.game.fim'),[cl,txt]=veredito();if(!jogo)return;
 document.querySelector('.carimbo-fim')?.remove();
 const c=document.createElement('div');c.className='carimbo-fim '+cl;c.setAttribute('aria-hidden','true');c.innerHTML='<div>'+(cl==='venceu'?TACA_FIM:cl==='perdeu'?XIS_FIM:'')+'<b>'+txt+'</b></div>';jogo.append(c);
 const p=c.firstChild,parado=matchMedia('(prefers-reduced-motion:reduce)').matches;let foi=false;
 p.animate(parado?[{opacity:0},{opacity:1}]:cl==='venceu'?[{transform:'translateY(-70px) scale(.6) rotate(-10deg)',opacity:0},{transform:'translateY(0) scale(1.1) rotate(-2deg)',opacity:1,offset:.6},{transform:'none',opacity:1}]:[{transform:'scale(1.7)',opacity:0},{transform:'scale(.96)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:parado?120:300,easing:'ease-out'});
 const sai=()=>{if(foi)return;foi=true;removeEventListener('pointerdown',sai,true);removeEventListener('keydown',sai,true);clearTimeout(t);c.animate([{opacity:1},{opacity:0}],{duration:parado?120:200,fill:'forwards'}).finished.then(()=>c.remove(),()=>c.remove())},t=setTimeout(sai,1700);
 addEventListener('pointerdown',sai,true);addEventListener('keydown',sai,true)
}
function frases(){
 if(nv)return Novos.resultado();
 const f=resultado(),n=s.points,erros=e=>e?'com '+conta(e,'erro','erros'):'sem erro',falta=t=>[{quase:'Faltou pouco.',perdeu:'Hoje não deu.'}[f],t];
 const nome=id=>k===7?atletaBR[id].n:byId[id].n,pistas=s.tries.length;
 switch(k){
  case 0:return f==='ganhou'?['Quadro completo.','Nove de nove, sem erro.']:falta('Você fechou '+conta(n,'casa','casas')+' de 9, '+erros(s.errors)+'. As placas cinza mostram uma saída possível.');
  case 1:if(s.vagas===12){
   const tec=!!s.picks[11],j=n-(tec?1:0),aj=s.vistos?', e a ajuda mostrou 2':'';
   return f==='ganhou'?['Time completo, com o técnico.',s.vistos?'Você lembrou '+j+' e o técnico'+aj+', '+erros(s.gastas||0)+'.':'Os 11 e o técnico d'+artigo(g.t)+' '+g.t+', '+erros(s.gastas||0)+'.']:falta('Você lembrou '+j+' dos 11'+(tec?' e o técnico':'')+aj+'. '+(tec?'':'O técnico era '+nomeVaga(g.x[11])+'. ')+'As placas cinza são os que faltaram.')
  }return f==='ganhou'?['Time completo.',s.vistos?'Você lembrou '+n+' e a ajuda mostrou 2, '+erros(s.gastas||0)+'.':'Os 11 d'+artigo(g.t)+' '+g.t+', '+erros(s.gastas||0)+'.']:falta('Você lembrou '+n+' dos 11'+(s.vistos?', e a ajuda mostrou 2':'')+'. As placas cinza são os que faltaram.');
  case 2:return f==='ganhou'?[pistas?'Achou n'+(g.anos?'a '+(pistas+1)+'ª passagem.':'o '+(pistas+1)+'º clube.'):'Matou no primeiro clube.',nome(s.answer)+'. '+conta(n,'ponto','pontos')+' de '+units[2]+(s.dicas?', com as dicas':'')+'.']:falta('Era '+nome(g.player.id)+'.');
  case 3:return f==='ganhou'?['Cartela cheia.',conta(s.errors,'erro','erros')+' e '+conta(s.pulos||0,'pulo','pulos')+'.']:falta('Você marcou '+conta(n,'casa','casas')+' de 12, com '+conta(s.errors,'erro','erros')+' e '+conta(s.pulos||0,'pulo','pulos')+'.');
  case 4:return f==='ganhou'?['Essa você conhecia.',g.winner+', '+g.year+'. '+conta(n,'ponto','pontos')+' de 4.']:falta('A campanha era d'+artigo(g.winner)+' '+g.winner+' de '+g.year+'.');
  case 5:return f==='ganhou'?['Ninguém te engana.','Três infiltrados, três cartões.']:f==='quase'?['Um passou batido.','Você pegou 2 dos 3 infiltrados.']:['Hoje não deu.',n?'Você pegou 1 dos 3 infiltrados.':'Os três passaram pela sua porta.'];
  case 6:return f==='ganhou'?['Fechou tudo.','Os quatro grupos, '+erros(s.errors)+(s.ajuda?', com ajuda':'')+'.']:falta('Você fechou '+conta(n,'grupo','grupos')+' de 4'+(s.ajuda?', com ajuda':'')+'. As faixas claras faltaram.');
  default:if(g.nova)return frasesColegas();return f==='ganhou'?['Reconheceu na '+(pistas+1)+'ª rodada.',nome(g.target)+'. '+conta(n,'ponto','pontos')+' de 5.']:falta('Era '+nome(g.target)+'.')
 }
}
