/* Caminho da Taça, versão "monte o caminho": o motor e a tela. Vem da versão C de zz_claude_melhorias\caminho-da-taca.
   Entra no lugar do jogo 4 a partir de 23/12/2026. A regra antiga continua no classicos.js, para o desafio de 22/12 e os treinos já abertos. */
const MotorTaca=(K=>{
const FASES=['Oitavas','Quartas','Semifinal','Final'];
function semente(...v){let h=2166136261;for(const x of v){const s=String(x)+'|';for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}}return h>>>0}
function sorte(...v){let a=semente(...v);return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mistura(a,r){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const canon=n=>n;
const clube=m=>canon(m[0])+'|'+(m[1]||''),campeao=k=>canon(k.winner)+'|'+(k.pais||''),cod=k=>k.c+'|'+k.year;
const completa=k=>k.matches.every(m=>m[0]&&m[2].length);
// Fora do sorteio: as edições com só três mata-matas, em que a fase de grupos ocupou o lugar do quarto.
const PC=K.filter(completa);
// Uma edição por dia. Cada volta passa por todas, em blocos fixos de 14: só a ordem dentro do bloco muda, e a volta mais curta é a lista inteira menos 13 dias, ou 84.
function daVez(l,n,sal){
 const T=l.length,volta=Math.floor(n/T),pos=n%T,base=mistura(l,sorte(sal)),b=Math.floor(pos/14)*14;
 return mistura(base.slice(b,b+14),sorte(sal,volta,b))[pos-b]
}
// Intrusos: adversários de outras campanhas da mesma copa, em anos próximos, fora quem o campeão eliminou em qualquer fase.
function intrusos(k,r){
 const meus=new Set(k.matches.map(clube)),nomes=new Set([...k.matches.map(m=>canon(m[0])),...k.fora]),fora=k.matches.filter(m=>m[1]).length;
 for(let raio=3;raio<40;raio++){
  const m=new Map();
  for(const o of PC)if(o!==k&&o.c===k.c&&Math.abs(o.year-k.year)<=raio)for(const x of o.matches){const q=clube(x);if(!meus.has(q)&&!nomes.has(canon(x[0]))&&q!==campeao(k)&&canon(x[0])!==canon(k.winner)&&!m.has(q))m.set(q,{m:x,de:cod(o)})}
  const l=mistura([...m.values()],r),a=[],vistos=new Set(),pega=(q,sim)=>{for(const x of l){if(a.length>=q)break;const n=canon(x.m[0]);if(!!x.m[1]===sim&&!vistos.has(n)){vistos.add(n);a.push(x)}}};
  pega(fora,true);if(a.length<fora)continue;pega(4,false);if(a.length===4)return a
 }
 return null
}
function montarC(k,n){
 const r=sorte('mesaC',n,cod(k)),i=intrusos(k,r);
 return {c:k.c,k,cartas:mistura([...k.matches.map((m,f)=>({m,f})),...i.map(x=>({m:x.m,f:-1,de:x.de}))],r)}
}
// Este número põe longe as edições dos dias já publicados na regra antiga, 21 e 22/12. As de 23 a 26/12 também, se o site só for ao ar depois. Trocar o número muda todos os dias futuros.
const SAL='monte-o-caminho-561787',sorteio=n=>daVez(PC,n,SAL),TURNO=['ucl','copa','uel','euro','ucl','uel','copa','ucl','euro','uel'],GRUPO=t=>t==='uel'?PC.filter(k=>/^(uel|recopa|uecl)$/.test(k.c)):PC.filter(k=>k.c===t);
// Treino: as taças se revezam, e cada uma passa por todas as suas edições antes de repetir.
const treino=n=>{const l=TURNO.filter(t=>GRUPO(t).length>=5),p=n%l.length,t=l[p],antes=l.slice(0,p).filter(x=>x===t).length,por=l.filter(x=>x===t).length,q=GRUPO(t);return daVez(q,Math.floor(n/l.length)*por+antes,'tC'+t)};
const certos=(g,v)=>v.filter((j,f)=>j!==null&&g.cartas[j].f===f).length;
// O que fica guardado: a edição e as oito cartas, na ordem. Carta: "Nome" ou "Nome|PAÍS". O resto sai do jogos-dados.js.
const nome=m=>m[0]+(m[1]?'|'+m[1]:''),guardar=g=>[cod(g.k),g.cartas.map(x=>nome(x.m))];
function abrir([ed,cartas]){
 const k=K.find(x=>cod(x)===ed);
 return {c:k.c,k,cartas:cartas.map(t=>{const [n,p]=t.split('|'),f=k.matches.findIndex(m=>clube(m)===clube([n,p||null]));return {m:[n,p||null],f}})}
}
const doDia=n=>guardar(montarC(sorteio(n),n)),doTreino=n=>guardar(montarC(treino(n),n));
return {FASES,PC,canon,clube,campeao,cod,sorteio,treino,montarC,certos,guardar,abrir,doDia,doTreino}
})(CAMPANHAS);
const MonteTaca=(()=>{
const M=MotorTaca,{botao,salva,terminar,virar,tremer}=Novos.pecas,F=[0,1,2,3],CONF=4;
// ---------- peças. Escudo, emblema da copa e bandeira saem das funções do site, que já separam os homônimos. Sem escudo, fica só o nome.
const quebra=n=>comHifen(n).replace('Leverkusen','Lever\u00adkusen').replace('Manchester','Man\u00adchester').replace('Kaiserslautern','Kaisers\u00adlautern').replace('Copenhagen','Copen\u00adhagen');
const inteiro=(n,p)=>selecoes()?emblema('pais',n==='Alemanha Ocidental'?'Alemanha':n,{rotulo:n,estilo:'club-badge'}):comPais(n,p).split(' <small class="pais">')[0].replace('<span>'+esc(n)+'</span></span>','<span>'+quebra(esc(n))+'</span></span>');
const bandeira=p=>p?'<span class="nac">'+comEmblema('pais',p,'')+'<small>'+p+'</small></span>':'';
const so=(n,p)=>/<img[^>]*>/.exec(inteiro(n,p))?.[0]||'<b class="sigla">'+esc(n.replace(/[^A-Za-zÀ-ú ]/g,'').slice(0,3).toUpperCase())+'</b>';
const dizer=(n,p)=>esc(n)+(p?', '+esc(EMB.pais[ISO_SIGLA[p]]?.[0]||p):'');
const selecoes=()=>g?.c==='copa'||g?.c==='euro',nomeCopa=k=>k.c==='uel'&&k.year<2010?'Copa da Uefa':COPAS[k.c];
const copa=k=>'<div class="copa-t">'+comEmblema('liga',k.c==='copa'?'copa'+k.year:k.c,'')+'<b>'+nomeCopa(k)+'</b><span>Gols do campeão primeiro</span></div>';
const placar=m=>'<span class="pl">'+m[2].join(' <i>e</i> ')+'</span>'+(m[3]?'<span class="pen">pên. '+m[3]+'</span>':'');
const lerPlacar=m=>m[2].join(' e ').replace(/×/g,' a ')+(m[3]?', '+m[3].replace('×',' a ')+' nos pênaltis':'');
const chances=n=>'<div class="vidas-t" role="img" aria-label="'+(CONF-n)+' de '+CONF+' conferências sobrando">'+F.map(i=>'<i'+(i<n?' class="foi"':'')+'></i>').join('')+'<span>'+(CONF-n===1?'Última conferência':'Restam '+(CONF-n)+' conferências')+'</span></div>';
// Tempo de jogo: soma o intervalo entre as jogadas, com teto de 90 s para quem largou a tela.
let ultima=0;const marcar=()=>{const a=performance.now();s.relogio=(s.relogio||0)+Math.min(9e4,a-ultima);ultima=a};
const tempo=()=>{const t=Math.round((s.relogio||0)/1000);return t<60?t+' s':Math.floor(t/60)+' min '+String(t%60).padStart(2,'0')+' s'};
const anda=foco=>{marcar();salva(foco)},cheias=()=>s.vagas.every(x=>x!==null);

const jogo={id:'taca',nome:'Caminho da Taça',versao:1,unidade:4,arquivos:['taca'],chamada:'Quatro ficaram no caminho. Quatro são intrusos.',
 regra:'Ponha nas fases os quatro adversários do campeão. Os outros são intrusos. Quatro conferências.',
 passos:['Aparecem o campeão, a taça, o ano e os placares do caminho dele. Pode ser Champions, Copa do Mundo, Eurocopa, Europa League, Recopa ou Conference.','Nas Eurocopas antigas, com menos mata-matas, entram também jogos da fase de grupos.','Das oito cartas, quatro são dos adversários desse caminho. As outras quatro são intrusas: o campeão não passou por elas nessas quatro fases.','Encha as quatro vagas e confira. O jogo diz quantas estão no lugar, sem dizer quais.','São quatro conferências. A quarta é a última. Os pontos são a sua melhor marca, de 0 a 4.'],
 teclado:'No teclado: 1 a 8 escolhe a carta, e as setas para cima e para baixo mudam a fase que vai receber. Enter confere.',
 fonte:'Os gols do campeão vêm sempre primeiro. Cada campanha leva à página de onde saíram os jogos.',
 // O desafio fica guardado na partida (s.d). No dia, vem do arquivo; depois do último dia guardado, sai do motor com o número do dia.
 sortear(n){
  ultima=performance.now();const x=mode==='dia'?diaFixo(key.slice(0,10))?.[4]:null;
  s.d??=Array.isArray(x)?x:mode==='dia'?M.doDia(n):M.doTreino(n);return M.abrir(s.d)
 },
 inicio(){Object.assign(s,{vagas:[null,null,null,null],alvo:0,conf:[]})},
 tela(){
  const {k:c,cartas}=g,cheio=cheias(),resta=CONF-s.conf.length,ult=s.conf.at(-1);
  const andar=f=>{
   const m=c.matches[f],j=s.vagas[f],q=j===null?null:cartas[j].m,ok=s.done&&j!==null&&cartas[j].f===f;
   return '<div class="degrau-c f'+f+(s.done?(ok?' ok':' nao'):f===s.alvo&&!cheio?' alvo-t':'')+'"><div class="placar-c"><b class="fase-c">'+c.fases[f]+'</b>'+placar(m)+'</div>'+
    (s.done?'<div class="passou-c" role="img" aria-label="'+dizer(...m)+'">'+inteiro(...m)+bandeira(m[1])+'</div>':'<button class="vaga-c'+(q?' cheia':'')+'" data-a="fase" data-v="'+f+'" data-col="'+f+'"'+(q?' data-carta="'+j+'"':'')+' aria-label="'+c.fases[f]+', '+lerPlacar(m)+': '+(q?dizer(...q):'vaga aberta')+'">'+(q?inteiro(...q)+bandeira(q[1]):'<em>?</em>')+'</button>')+
    '<div class="antes-c">'+Array.from({length:s.done?CONF:CONF-1},(_,i)=>{const t=s.conf[i];return '<span'+(s.done&&t&&cartas[t[0][f]].f===f?' class="certo-c"':'')+'>'+(t?so(...cartas[t[0][f]].m):'')+'</span>'}).join('')+'</div></div>'
  };
  const fala=s.done?'':ult&&s.vagas.join()===ult[0].join()?(ult[1]?'<b>'+['','Uma','Duas','Três'][ult[1]]+' no lugar</b>. Qual fica?':'<b>Nenhuma no lugar</b>. Mude tudo.'):cheio?(resta===1?'<b>Última conferência.</b> Tem certeza?':'Tudo no lugar? Confira.'):(/^Grupo/.test(c.fases[s.alvo])?'Quem o campeão enfrentou <b>':'Quem o campeão eliminou <b>')+c.ondes[s.alvo]+'</b>?';
  return [s.done?'':'<p class="fala" role="status">'+fala+'</p>'+chances(s.conf.length),
   '<div class="monte'+(resta===1&&!s.done?' noite-c':'')+'">'+copa(c)+'<div class="dono-c"><div>'+inteiro(c.winner,c.pais)+'<strong>'+c.year+'</strong></div><div class="antes-c total-c"><i>No lugar</i>'+Array.from({length:s.done?CONF:CONF-1},(_,i)=>'<span>'+(s.conf[i]?s.conf[i][1]:'')+'</span>').join('')+'</div></div><div class="escada-c">'+[3,2,1,0].map(andar).join('')+'</div>'+
   (s.done?'<div class="fim-c"><p>O campeão não passou por estes nessas quatro fases:</p><div>'+cartas.filter(x=>x.f<0).map(x=>'<span>'+inteiro(...x.m)+bandeira(x.m[1])+'</span>').join('')+'</div><p>'+link(c.source,'Conferir a campanha')+'</p></div>':
   '<div class="oito-c">'+cartas.map((x,j)=>{const usada=s.vagas.includes(j);return botao('carta',usada?'<em></em>':inteiro(...x.m)+bandeira(x.m[1]),'carta-t'+(usada?' saiu':''),(usada?'disabled aria-hidden="true"':'')+' data-n="'+(j+1)+'" data-carta="'+j+'" aria-label="'+dizer(...x.m)+'"',j)}).join('')+'</div><div class="rodape-t">'+botao('conferir',resta===1?'Última conferência':'Conferir','primary',cheio?'':'disabled')+'</div>')+'</div>']
 },
 depois(){arrastar()},
 proxima(){const l=F.map(i=>(s.alvo+i)%4).find(i=>s.vagas[i]===null);if(l!==undefined)s.alvo=l},
 // Tocar na carta manda para a fase acesa. Tocar numa fase acende essa fase ou devolve a carta que está nela.
 carta(j){
  if(s.done||s.vagas.includes(j))return;if(s.vagas[s.alvo]!==null)this.proxima();if(s.vagas[s.alvo]!==null)return toast('Tire uma carta antes.');
  this.por(j,s.alvo)
 },
 fase(f){if(s.done)return;if(s.vagas[f]!==null)s.vagas[f]=null;s.alvo=f;anda()},
 por(j,f){
  const de=s.vagas.indexOf(j),sai=s.vagas[f];if(de>=0)s.vagas[de]=sai;s.vagas[f]=j;this.proxima();
  anda(cheias()&&matchMedia('(pointer:fine)').matches?'[data-a=conferir]':undefined);virar($('.vaga-c[data-v="'+f+'"]'))
 },
 conferir(){
  if(s.done||!cheias())return;if(s.conf.some(([p])=>p.join()===s.vagas.join()))return toast('Você já conferiu essa ordem. Não gastou conferência.');
  const n=M.certos(g,s.vagas);s.conf.push([s.vagas.slice(),n]);if(n===4||s.conf.length>=CONF){marcar();return terminar(n===4)}
  anda();virar(document.querySelectorAll('.total-c span')[s.conf.length-1]);tremer($('.escada-c'))
 },
 tecla(e){
  if(e.repeat)return;const n='12345678'.indexOf(e.key),d={ArrowUp:1,ArrowDown:-1}[e.key];
  if(d){e.preventDefault();s.alvo=Math.max(0,Math.min(3,s.alvo+d));return anda()}
  if(e.key==='Backspace'){e.preventDefault();return this.fase(s.alvo)}
  if(e.key==='Enter'&&!document.activeElement?.closest?.('button,a')&&cheias()){e.preventDefault();return this.conferir()}
  if(n<0||e.key==='')return;e.preventDefault();this.carta(n)
 },
 melhor:()=>Math.max(0,...s.conf.map(x=>x[1])),
 pontos(){return this.melhor()},quase(){return this.melhor()>=2},letreiro(){return this.melhor()+' de 4'},
 resultado(){return [s.win?['De primeira. Que memória!','Montou o caminho!','Montou o caminho!','Na última! Que sufoco!'][s.conf.length-1]:this.melhor()>=2?'Faltou pouco.':'Hoje não deu.',(s.win?conta(s.conf.length,'conferência','conferências'):'Melhor marca: '+this.melhor()+' de 4')+', em '+tempo()+'.']},
 // Sem nome de clube e sem ano: quem recebe ainda vai jogar.
 partilha(){return s.conf.map(([,n])=>'🟩'.repeat(n)+'⬜'.repeat(4-n)).join('\n')||this.letreiro()}
};

// ---------- arrastar, com mouse ou dedo. O toque simples continua sendo o clique do botão.
let arrastou=false;
const cadaUm=(q,f)=>app.querySelectorAll(q).forEach(f);
function arrastar(){
 cadaUm('#palco [data-carta]',el=>{
  el.ondragstart=()=>false;
  el.onpointerdown=e=>{
   if(e.button||!e.isPrimary||s.done)return;const x0=e.clientX,y0=e.clientY,dedo=e.pointerId,r=el.getBoundingClientRect(),dono=s;let f=null;arrastou=false;
   const alvo=e=>document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.dataset?.col!==undefined),apaga=()=>cadaUm('.sobre-t',x=>x.classList.remove('sobre-t'));
   const anda=e=>{
    if(e.pointerId!==dedo)return;
    if(!f){if(Math.hypot(e.clientX-x0,e.clientY-y0)<9)return;f=el.cloneNode(true);f.removeAttribute('data-a');f.className='carta-t voando';f.setAttribute('aria-hidden','true');f.tabIndex=-1;Object.assign(f.style,{width:r.width+'px',height:r.height+'px'});$('.game').append(f);el.classList.add('levou');arrastou=true}
    f.style.left=e.clientX-r.width/2+'px';f.style.top=e.clientY-r.height/2-8+'px';
    const a=alvo(e);apaga();a?.classList.add('sobre-t')
   };
   const larga=e=>{
    if(e.pointerId!==dedo)return;removeEventListener('pointermove',anda);removeEventListener('pointerup',larga);removeEventListener('pointercancel',larga);
    if(!f)return;f.remove();el.classList.remove('levou');apaga();setTimeout(()=>{arrastou=false},60);
    const a=e.type==='pointerup'&&s===dono&&!s.done&&!modal.open&&alvo(e);if(a&&a.dataset.carta!==el.dataset.carta)jogo.por(+el.dataset.carta,+a.dataset.col)
   };
   addEventListener('pointermove',anda);addEventListener('pointerup',larga);addEventListener('pointercancel',larga)
  }
 })
}
// Logo depois de um arrasto com o dedo, o Chrome engole o toque seguinte: o dedo encosta, solta e o clique não vem. Aqui o toque vale assim que o dedo sai.
let dedo=null,tocou=false;const meu=()=>k===4&&nv&&s&&!s.done;
addEventListener('pointerdown',e=>{dedo=null;tocou=false;if(e.pointerType!=='touch'||!e.isPrimary||!meu())return;const el=e.target.closest?.('#app [data-a]');if(el)dedo={el,x:e.clientX,y:e.clientY,id:e.pointerId}},true);
addEventListener('pointerup',e=>{const d=dedo;if(!d||e.pointerId!==d.id)return;dedo=null;if(!meu()||arrastou||!d.el.isConnected||d.el.disabled||Math.hypot(e.clientX-d.x,e.clientY-d.y)>=9)return;d.el.click();tocou=true});
// O clique que o navegador manda depois de soltar uma carta, ou depois do toque que já valeu, não conta.
addEventListener('click',e=>{if((arrastou||tocou)&&e.isTrusted&&e.detail){arrastou=tocou=false;e.preventDefault();e.stopImmediatePropagation()}},true);

// Os dados são os do jogos-dados.js, que já chegou com a página: não há nada para baixar.
(window.DADOS_NOVOS??={}).taca={};Novos.trocar(4,jogo);
return {jogo}
})();
