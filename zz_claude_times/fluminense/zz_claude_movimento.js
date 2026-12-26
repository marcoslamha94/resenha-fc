// Microinterações da Resenha. Para desligar, retire do index.html as linhas de zz_claude_movimento.css e .js.
// Regras: a jogada já está gravada quando a animação começa, e um toque novo interrompe a anterior.
// Com "reduzir movimento" no sistema, sobra só uma troca rápida de opacidade.
(()=>{
if(!window.sitePronto||window.faltaArquivo)return;
const calmo=matchMedia('(prefers-reduced-motion:reduce)'),raiz=document.documentElement;
const curva=n=>getComputedStyle(raiz).getPropertyValue(n).trim()||'ease-out',FIRME=curva('--firme'),MOLA=curva('--mola');
const todos=(q,r=app)=>[...r.querySelectorAll(q)],caixa=el=>el.getBoundingClientRect();
const tentar=fn=>{try{return fn()}catch(e){console.warn('movimento:',e)}};

// ---------- peças básicas
const sobras=new Set();let subida;
function limpar(){sobras.forEach(f=>f.remove());sobras.clear();clearTimeout(subida)}
const largar=(a,el)=>{sobras.add(el);const fim=()=>{el.remove();sobras.delete(el)};a?a.finished.then(fim,fim):fim()};
// "entra" marca o que aparece na tela: com movimento reduzido vira um surgimento de 120 ms, e o resto não se move.
function mexer(el,quadros,duration,{entra,...op}={}){
 if(!el)return;
 if(calmo.matches)return entra?el.animate([{opacity:0},{opacity:1}],120):undefined;
 return el.animate(quadros,{duration,easing:FIRME,fill:'backwards',...op})
}
const surgir=(el,{x=0,y=8,ms=200,delay=0}={})=>mexer(el,[{opacity:0,transform:`translate(${x}px,${y}px)`},{opacity:1,transform:'none'}],ms,{delay,entra:1});
const emFila=(els,op={})=>els.forEach((el,i)=>surgir(el,{...op,delay:(op.delay||0)+i*Math.min(30,240/els.length)}));
const tremer=el=>mexer(el,[0,-4,3,-2,1,0].map(x=>({transform:`translateX(${x}px)`})),280,{easing:'ease-in-out'});
const FECHADO={height:0,paddingTop:0,paddingBottom:0,marginTop:0,marginBottom:0,opacity:0};
function crescer(el,ms=220){
 if(!el)return;
 const h=el.offsetHeight,a=mexer(el,[FECHADO,{height:h+'px',opacity:1}],ms,{entra:1}),fim=()=>{el.style.overflow=''};
 el.style.overflow='clip';a.finished.then(fim,fim)
}
// Cópia do que saiu da tela, solta no lugar antigo só enquanto se despede.
function copia(no){const f=no.cloneNode(true);f.classList.add('sobra');f.setAttribute('aria-hidden','true');f.inert=true;return f}
function despedir(velho,pai,quadros,ms,op){
 if(calmo.matches||!velho||!pai)return;
 const f=copia(velho.el),p=caixa(pai),r=velho.r;pai.classList.add('chao');
 Object.assign(f.style,{position:'absolute',margin:0,left:r.left-p.left-pai.clientLeft+'px',top:r.top-p.top-pai.clientTop+'px',width:r.width+'px',height:r.height+'px'});
 pai.append(f);largar(mexer(f,quadros,ms,{fill:'both',...op}),f)
}
// Placa que gira nos pregos: some de quina, volta virada e balança até parar.
const quina=a=>({transform:`perspective(600px) rotateX(${a}deg)`});
function virar(novo,velho,eixo,delay=0){
 if(calmo.matches)return surgir(novo);
 despedir(velho,novo.parentElement,[quina(0),quina(90)],100,{easing:'ease-in',delay});
 mexer(novo,[quina(-90),{...quina(24),offset:.45},{...quina(-10),offset:.75},quina(0)],360,{delay:delay+100,easing:'ease-out',entra:1})
}
const balancar=(el,delay=0)=>mexer(el,[{transform:'rotate(-7deg)'},{transform:'rotate(4deg)',offset:.5},{transform:'none'}],260,{easing:'ease-out',delay});
// O número cai do prego e outro é pendurado. O texto do elemento já é o final.
function trocarNumero(el,velho){
 if(!el||calmo.matches||velho==null||el.textContent===velho)return;
 const f=el.cloneNode(true);f.removeAttribute('id');f.textContent=velho;f.classList.add('sobra');f.setAttribute('aria-hidden','true');const p=el.parentElement;p.classList.add('chao');
 Object.assign(f.style,{position:'absolute',left:el.offsetLeft+'px',top:el.offsetTop+'px',margin:0});p.append(f);
 largar(mexer(f,[{transform:'none',opacity:1},{transform:'translate(6px,46px) rotate(38deg)',opacity:0}],200,{easing:'ease-in',fill:'both'}),f);
 mexer(el,[{transform:'rotate(-16deg)'},{transform:'rotate(9deg)',offset:.5},{transform:'none'}],260,{easing:'ease-out',delay:160})
}
// Roda passo(p) com p de 0 a 1. Um toque novo leva direto ao fim.
let pressa=null;
function correr(ms,passo,depois){
 if(calmo.matches){passo(1);return depois?.()}
 pressa?.();let ini=null,fim=false;const acaba=()=>{if(fim)return;fim=true;pressa=null;passo(1);depois?.()};pressa=acaba;
 requestAnimationFrame(function q(t){if(fim)return;ini??=t;const p=Math.min(1,(t-ini)/ms);if(p>=1)return acaba();passo(p);requestAnimationFrame(q)})
}
addEventListener('pointerdown',()=>pressa?.(),true);addEventListener('keydown',()=>pressa?.(),true);
function trocar(novo,velho,de=0){
 despedir(velho,novo.parentElement,[{transform:`translateX(${de}px)`,opacity:1},{transform:`translateX(${de-60}px)`,opacity:0}],160,{easing:'ease-in'});
 surgir(novo,{x:48,y:0,ms:240,delay:40})
}
// Leva o elemento novo do lugar antigo até o atual.
function deslizar(el,r,cima=el,n=caixa(el)){
 const dx=r.left-n.left,dy=r.top-n.top;if(!dx&&!dy)return;
 cima.style.zIndex=2;const a=mexer(el,[{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],360,{easing:MOLA}),fim=()=>{cima.style.zIndex=''};
 a?a.finished.then(fim,fim):fim()
}
// Só o número que mudou rola. O texto do elemento já é o final.
function rolar(el,velho){
 const novo=el?.textContent;if(!el||calmo.matches||velho==null||novo===velho)return;
 const a=velho.match(/\d[\d.]*/g)||[];let n=0;
 el.innerHTML=novo.split(/(\d[\d.]*)/).map((t,i)=>{if(i%2===0)return esc(t);const v=a[n++];return v===undefined||v===t?t:`<span class="rola" data-velho="${v}"><span>${t}</span></span>`}).join('');
 setTimeout(()=>{if(el.textContent===novo)el.textContent=novo},320)
}
// Leitores de tela recebem o valor final; a contagem é só visual.
const paraLer=(t,visto)=>`<span class="so-leitor">${esc(t)}</span><span aria-hidden="true">${visto}</span>`;
function contar(no,ms=500){
 const t=no.textContent,para=Number(t.replace(/\D/g,''));if(calmo.matches||!para)return;
 no.innerHTML=paraLer(t,0);const v=no.lastChild,t0=performance.now();
 requestAnimationFrame(function passo(agora){
  const p=Math.min(1,Math.max(0,agora-t0)/ms);
  if(!no.isConnected)return;
  if(p===1)no.textContent=t;else{v.textContent=fmt(Math.round(para*(1-(1-p)**3)));requestAnimationFrame(passo)}
 })
}
function letras(el){
 if(!el||calmo.matches)return;
 const t=el.textContent,passo=Math.min(30,240/t.length);let n=0;
 el.innerHTML=paraLer(t,t.split(' ').map(p=>'<span class="palavra">'+[...p].map(c=>`<i style="animation-delay:${Math.round(n++*passo)}ms">${esc(c)}</i>`).join('')+'</span>').join(' '));
 setTimeout(()=>{if(el.isConnected)el.textContent=t},600)
}
// O verde se espalha a partir do ponto tocado.
let ponto=null;
function onda(card,p,delay=0){
 if(!card||calmo.matches)return;
 const r=caixa(card),dentro=p&&p.x>r.left&&p.x<r.right&&p.y>r.top&&p.y<r.bottom,x=dentro?p.x-r.left:r.width/2,y=dentro?p.y-r.top:r.height/2;
 const d=2*Math.hypot(Math.max(x,r.width-x),Math.max(y,r.height-y)),o=document.createElement('i'),apagado={backgroundColor:'#f1f7f3',borderColor:'#cbded5'};
 o.className='onda';Object.assign(o.style,{width:d+'px',height:d+'px',left:x-d/2+'px',top:y-d/2+'px'});card.prepend(o);
 mexer(card,[apagado,apagado],360,{delay});largar(mexer(o,[{transform:'scale(0)'},{transform:'none'}],360,{delay,fill:'both'}),o)
}
// O escudo do campeão aparece em blocos cada vez menores.
function pixels(img){
 if(!img||calmo.matches)return;
 img.decode().then(()=>{
  const c=document.createElement('canvas'),x=c.getContext('2d'),w=img.naturalWidth||1,h=img.naturalHeight||1,tons=[4,7,12,19];
  c.className='pixels';Object.assign(c.style,{left:img.offsetLeft+'px',top:img.offsetTop+'px',width:img.offsetWidth+'px',height:img.offsetHeight+'px'});
  img.style.opacity=0;img.after(c);
  (function passo(){
   const n=tons.shift();if(!n){img.style.opacity='';return c.remove()}
   const e=n/Math.max(w,h);c.width=c.height=n;x.drawImage(img,(n-w*e)/2,(n-h*e)/2,w*e,h*e);setTimeout(passo,85)
  })()
 }).catch(()=>{img.style.opacity=''})
}
// Fim de jogo no mosaico da barra. Vitória: sobe inteiro. Quase: sobe pela metade, para e depois completa. Derrota: aparece parado.
function festa(){
 const f=resultado();
 if(f==='perdeu'||calmo.matches)return;
 document.fonts.load('900 20px Londrina').then(()=>{
  const m=mosaicoDoFim();if(!m)return;
  if(f==='ganhou')correr(1300,m);else correr(700,p=>m(p*.52),()=>correr(420,p=>m(.52+.48*p)))
 })
}

// Os jogos do zz_claude_novos.js usam estas peças.
window.movimento={mexer,balancar,tremer,surgir};

// ---------- foco do teclado: volta para onde estava depois que a tela é refeita
let ultimoClique=null,origem=null,abriu=null;
const marca=el=>el.getAttribute('onclick')||el.getAttribute('href')||el.id||el.className;
function lembrar(el){if(!el||!app.contains(el))return null;const m=marca(el),tag=el.tagName;return {m,tag,i:todos(tag).filter(x=>marca(x)===m).indexOf(el)}}
function refocar(f){
 if(!f||modal.open||app.contains(document.activeElement))return;
 let el=todos(f.tag).filter(x=>marca(x)===f.m)[f.i];
 if(!el||el.disabled)el=[matchMedia('(pointer:fine)').matches?'#query':'.nada','.primary:not(:disabled)','.connect','.slot.escolhida','.slot:not(:disabled)','.palpite-linha .light'].map(q=>$('.match '+q)).find(Boolean);
 el?el.focus({preventScroll:true}):focarTitulo($('.match h1'))
}
const focarTitulo=el=>{if(el){el.tabIndex=-1;el.focus({preventScroll:true})}};
document.addEventListener('click',e=>{ultimoClique=e.target.closest?.('button,a');origem=ultimoClique?.closest('#results')?caixa(ultimoClique.querySelector('b')||ultimoClique):null},true);
document.addEventListener('pointerdown',e=>{raiz.dataset.entrada='ponteiro';ponto={x:e.clientX,y:e.clientY};clearTimeout(subida)},true);
document.addEventListener('keydown',()=>{raiz.dataset.entrada='teclado';ponto=null;clearTimeout(subida)},true);
document.addEventListener('wheel',()=>clearTimeout(subida),{passive:true});

// ---------- partida: compara o antes e o depois de cada jogada
const PECA=['.grid .slot','.campo .slot','.clues>div','.board .slot','.chao-do-jogo>.row','.round','.connect','.figurinha'];
const retrato=()=>({key,seed:s.seed,done:!!s.done,picks:{...s.picks},tries:s.tries.length,errors:s.errors||0,off:s.off||0,gastas:s.gastas||0,hint:!!s.hint});
function fotografar(){
 const f=q=>todos(q||'.nada').map(el=>({el,r:caixa(el),id:el.dataset.id??el.dataset.i}));
 return {p:f(PECA[k]),linha:f('.draw>div')[0],nome:f('.draw h2')[0],hint:f('.teams-hint')[0],campo:f(['.grid','.campo','.clues','.board','.chao-do-jogo>.row','.round','.joined,.connect-grid','.tabelinha'][k])[0],
  meta:$('.meta b')?.textContent,gasto:$('#gasto')?.textContent,vale:$('.vale')?.textContent,valia:$('.vale-pontos .placa')?.textContent,passado:$('.past')?.textContent}
}
const novas=(a,i)=>s.picks[i]!==undefined&&a.picks[i]===undefined;
const jogos=[
 // Grid Brasil
 (a,v,p)=>{p.forEach((el,i)=>{if(s.picks[i]===a.picks[i])return;s.picks[i]?virar(el,v.p[i]):balancar(el)});if(s.done)p.forEach((el,i)=>{if(el.matches('.alt'))virar(el,v.p[i],'X',100+i*40)})},
 // Escalação: o nome sai da lista e entra na vaga dele
 (a,v,p)=>{
  p.forEach((el,n)=>{if(novas(a,el.dataset.i)||el.matches('.visto')&&!v.p[n]?.el.matches('.visto'))virar(el,v.p[n])});
  trocarNumero($('#gasto'),v.gasto);if(s.gastas>a.gastas){const u=$('.riscados li:last-child');if(s.tries.length>a.tries)mexer(u,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],240,{easing:'linear'});else balancar(p.find(el=>+el.dataset.i===selected))}
  if(s.done)p.forEach((el,n)=>{if(el.matches('.alt'))virar(el,v.p[n],'X',120+n*40)})
 },
 // Por onde andei?
 (a,v,p)=>{
  const errou=v.passado!==$('.past')?.textContent&&!s.done;if(errou)surgir(todos('.palpite').at(-1),{x:-10,y:0});
  // Quem passou encolhe do meio até o lugar dele na trilha; o clube novo chega e vira.
  const espera=errou?140:0;
  p.forEach((el,i)=>{
   const de=v.p[i]?.r,para=caixa(el);if(!de)return s.done?surgir(el,{y:14,delay:120+i*60}):mexer(el,[{transform:'translateX(60px) perspective(700px) rotateY(-88deg)',opacity:0},{transform:'translateX(0) perspective(700px) rotateY(16deg)',opacity:1,offset:.7},{transform:'none',opacity:1}],420,{delay:espera+120,easing:'ease-out',entra:1});
   if(Math.abs(de.left-para.left)>1||Math.abs(de.width-para.width)>1)mexer(el,[{transformOrigin:'0 0',transform:'translate('+(de.left-para.left)+'px,'+(de.top-para.top)+'px) scale('+de.width/para.width+','+de.height/para.height+')'},{transformOrigin:'0 0',transform:'none'}],340,{delay:espera})
  });
  trocarNumero($('.vale-pontos .placa'),v.valia)
 },
 // Bingo Brasileiro
 (a,v,p)=>{
  p.forEach((el,i)=>{if(novas(a,i)&&v.nome)virar(el,v.p[i]);else if(a.picks[i]!==undefined&&s.picks[i]===undefined)surgir(el.lastElementChild)});
  const linha=$('.draw>div');if(linha&&v.linha&&linha.textContent!==v.linha.el.textContent)trocar(linha,v.linha,arrasto);arrasto=0
 },
 // Caminho da Taça
 (a,v,p)=>{
  p.forEach((el,i)=>{if(el.textContent!==v.p[i].el.textContent)emFila([...el.children],{delay:s.done?i*40:0,x:-8,y:0})});
  if(s.done)return pixels($('.champion img'));
  if(v.passado!==$('.past')?.textContent){surgir(todos('.palpite').at(-1),{x:-10,y:0});tremer($('#query'))}
 },
 // O Infiltrado
 (a,v,p)=>{
  if(s.off!==a.off){despedir(v.p[0],p[0].parentElement,[{transform:'none',opacity:1},{transform:'translateX(-60px)',opacity:0}],160,{easing:'ease-in'});return entrarTime(p[0])}
  const id=s.picks[a.off],r=p[s.done?a.off:0];if(id===undefined||a.picks[a.off]!==undefined||!r)return;
  if(s.done){const c=r.querySelector('.procurado');mexer(c,[quina(-90),{...quina(24),offset:.45},{...quina(-10),offset:.75},quina(0)],360,{delay:120,easing:'ease-out',entra:1});return}
  desmascarar(r,g.rounds[a.off]);surgir($('.verdict'),{x:14,y:0});surgir($('.tabua .controls'),{delay:200})
 },
 // Conexões
 (a,v,p)=>{
  const lugar=Object.fromEntries(v.p.map(x=>[x.id,x]));
  Object.keys(s.picks).filter(i=>novas(a,i)).forEach(i=>{
   const faixa=$('.joined.color'+i),bs=todos('button',faixa);surgir(faixa,{y:0,ms:240,delay:90});
   g.groups[i].ids.forEach((id,n)=>{const o=lugar[id],d=caixa(bs[n]);if(!o)return;despedir(o,$('.match'),[{transform:'none',opacity:1},{transform:`translate(${d.left+d.width/2-o.r.left-o.r.width/2}px,${d.top+d.height/2-o.r.top-o.r.height/2}px) scale(.7)`,opacity:.1}],320)})
  });
  // Mede tudo antes de mover, para o navegador calcular a tela uma vez só.
  p.map(el=>[el,lugar[el.dataset.id],caixa(el)]).forEach(([el,o,n])=>{if(o)deslizar(el,o.r,el,n)});
  trocarNumero($('#gasto'),v.gasto);
  if(!s.done&&s.hint&&!a.hint)crescer($('.teams-hint'));
  if(!s.hint&&v.hint&&!s.done&&!calmo.matches){const f=copia(v.hint.el);f.style.overflow='clip';$('.group-actions').after(f);largar(mexer(f,[{height:v.hint.r.height+'px',opacity:1},FECHADO],180,{fill:'both'}),f)}
  if(s.done&&!s.win)emFila(todos('.joined').slice(nfilled()))
 },
 // Quem Jogou Comigo?
 (a,v,p)=>{
  if(!s.done){if(s.tries.length!==a.tries)entrarColega(v);return}
  // A figurinha escura atravessa o campo virando e já chega com o rosto.
  const o=v.p[1],n=caixa(p[0]),dx=n.left+n.width/2-o.r.left-o.r.width/2,q=(x,y)=>({transform:`perspective(800px) translateX(${x}px) rotateY(${y}deg)`});
  despedir(o,p[0].parentElement,[q(0,0),{...q(dx/2,90),opacity:1},{...q(dx/2,90),opacity:0}],190,{easing:'ease-in'});
  mexer(p[0],[{...q(-dx/2,-90),opacity:0},{opacity:1,offset:.1},q(0,0)],330,{delay:190,easing:MOLA,entra:1});
  surgir($('.quem'),{x:14,y:0,delay:260});letras($('.quem h2'));emFila(todos('.partner'),{delay:260,x:-12,y:0});emFila(todos('.proof'),{delay:320,y:0})
 }
];
// O time entra andando para a foto; no fim, o flash.
const andar=(el,vezes,delay=0)=>mexer(el,[{backgroundPosition:'0 0',easing:'step-end'},{backgroundPosition:'100% 0',easing:'step-end',offset:.5},{backgroundPosition:'0 0'}],170,{iterations:vezes,delay,easing:'linear'});
function entrarTime(r){
 const e=r?.querySelector('.estadio');if(!e)return;const c=caixa(e);
 surgir($('.telao'),{y:-10,ms:180});
 todos('.footballer',r).forEach((el,i)=>{
  const n=caixa(el),lado=i%2?c.right-n.left+20:c.left-n.right-20,delay=60+i*50;
  mexer(el,[{transform:`translateX(${lado}px)`},{transform:'none'}],480,{delay,easing:'cubic-bezier(.3,.6,.5,1)',entra:1});
  andar(el.querySelector('.corpo'),3,delay);mexer(el.querySelector('.cabeca'),[{transform:'none'},{transform:'translateY(-4px) rotate(2deg)'},{transform:'none'}],170,{iterations:3,delay})
 });
 if(calmo.matches)return;
 const f=document.createElement('i');f.className='flash';e.append(f);largar(mexer(f,[{opacity:0},{opacity:.6,offset:.25},{opacity:0}],180,{delay:690,fill:'both'}),f)
}
// O disfarce cai, a camisa verdadeira aparece e o cartão sobe. Quem foi acusado à toa balança a cabeça.
function desmascarar(r,d){
 const alvo=r.querySelector('.right'),errou=r.querySelector('.miss'),delay=errou?260:40,corpoReal=alvo?.querySelector('.corpo');if(!alvo)return;
 if(errou)mexer(errou.querySelector('.cabeca'),[0,-11,9,-7,5,0].map(x=>({transform:`rotate(${x}deg)`})),420,{easing:'ease-in-out'});
 else mexer(r.querySelector('.torcida'),[0,-6,0,-5,0,-3,0].map(y=>({transform:`translateY(${y}px)`,easing:'step-end'})),560,{easing:'linear'});
 if(!calmo.matches){
  const f=corpoReal.cloneNode(false);f.classList.add('sobra');f.style.backgroundImage=`url(${corpo(d.team)})`;corpoReal.after(f);
  largar(mexer(f,[{transform:'none',opacity:1},{transform:'translateY(-10px) rotate(-5deg)',opacity:1,offset:.25},{transform:'translate(26px,90px) rotate(38deg)',opacity:0}],460,{delay,fill:'both',easing:'ease-in'}),f)
 }
 mexer(alvo.querySelector('.cabeca'),[{transform:'none'},{transform:'translateY(-14px) rotate(-7deg)',offset:.35},{transform:'none'}],420,{delay:delay+40});
 mexer(alvo.querySelector('.cartao'),[{transform:'translateY(46px) rotate(-60deg) scale(.2)',opacity:0},{transform:'none',opacity:1}],320,{delay:delay+200,easing:MOLA,entra:1})
}
const abertura=()=>{if(s.done)return;if(k===7)entrarColega();if(k===5&&!nv&&!s.picks[s.off])entrarTime($('.round'))};
// Uma rodada: a figurinha anterior vai para a lista, a nova entra virando e a dupla troca um passe.
function entrarColega(v){
 const [colega,craque]=todos('.figurinha'),bola=$('.bola'),linha=$('.passadas li');if(!bola)return;
 const errou=!!v&&s.tries.at(-1)!==null,b=caixa(bola),de=caixa(colega),para=caixa(craque),meio=r=>r.left+r.width/2-b.left-b.width/2;
 if(v&&linha){
  const o=v.p[0].r,d=caixa(linha.querySelector('.retrato'));
  crescer(linha,260);
  despedir(v.p[0],$('.match'),[{transform:'none',opacity:1},{transform:`translate(${d.left+d.width/2-o.left-o.width/2}px,${d.top+d.height/2-o.top-o.height/2}px) scale(.25)`,opacity:.15}],340);
  rolar($('.vale'),v.vale)
 }
 if(errou)tremer(craque);
 mexer($('.marcas .agora'),[{transform:'scale(.3)'},{transform:'none'}],320,{easing:MOLA,delay:120});
 mexer(colega,[{opacity:0,transform:'perspective(800px) translateX(-46px) rotateY(75deg)'},{opacity:1,transform:'none'}],420,{easing:MOLA,delay:v?160:80,entra:1});
 mexer(bola,[{transform:`translateX(${meio(de)}px) rotate(-360deg) scale(.6)`,opacity:0},{opacity:1,offset:.12},{transform:`translateX(${meio(para)}px) rotate(300deg)`,offset:.55,easing:'ease-in-out'},{transform:'none',opacity:1}],520,{easing:'ease-in-out',delay:v?320:240});
 if(!errou)mexer(craque,[{transform:'none'},{transform:'translateX(7px) scale(1.04)'},{transform:'none'}],240,{delay:v?600:520})
}
function fimDeJogo(){
 const h=$('.summary h2');mexer($('.summary'),[{transform:'translateX(-40px)',opacity:0},{transform:'none',opacity:1}],200,{delay:80,easing:'cubic-bezier(.2,.9,.3,1)',entra:1});focarTitulo(h);festa()
}
const encaixar=el=>mexer(el,[{transform:'translateY(-60px)'},{transform:'none'}],200,{easing:'cubic-bezier(.2,.9,.3,1)'});
let antes=null,emRota=false,arrasto=0;
const render0=render;
render=function(){
 const mesma=!emRota&&antes&&antes.key===key&&antes.seed===s.seed,foco=lembrar(document.activeElement),v=mesma?tentar(fotografar):null,noTopo=scrollY<8,a=antes;
 limpar();render0();antes=retrato();if(k===3&&!nv&&!s.done)ouvirPulo();
 if(emRota)return;
 tentar(()=>{
  const acabou=v&&s.done&&!a.done,p=todos(PECA[k]||'.nada');
  // No fim, o tabuleiro fica parado na tela até a pessoa ver a última resposta. Depois a rolagem sobe.
  if(acabou&&!noTopo&&v.campo){const el=k===5&&!nv?p[a.off]:$(['.grid','.campo','.clues','.board','.chao-do-jogo>.row','','.joined','.tabelinha'][k]||'.nada');if(el)scrollBy({top:caixa(el).top-v.campo.r.top,behavior:'instant'})}
  if(!v){encaixar($('.match .tabua'));abertura()}else{rolar($('.meta b'),v.meta);(nv?null:jogos[k])?.(a,v,p)}
  if(acabou)fimDeJogo();else refocar(foco);
  if(k===0)realcar()
 })
};
verResultado=function(){
 if(calmo.matches||scrollY<8)return scrollTo(0,0);
 subida=setTimeout(()=>scrollTo({top:0,behavior:'smooth'}),450)
};

// ---------- respostas recusadas no lugar do toque
const envolver=(fn,depois,ver=()=>{})=>function(...x){const a=tentar(ver),r=fn.apply(this,x);tentar(()=>depois(a,x));return r};
mark=envolver(mark,(a,[i])=>{if(a&&!s.done&&nfilled()===a.n)tremer(todos('.board .slot')[i])},()=>s.done?null:{n:nfilled()});
agrupar=envolver(agrupar,a=>{if(!s.done&&s.errors>a.e)a.ids.forEach((id,i)=>mexer($(`.connect[data-id="${id}"]`),[{transform:'none'},{transform:'scaleY(.35)',offset:.5},{transform:'none'}],260,{delay:i*25,easing:'ease-out'}))},()=>({ids:[...s.selection||[]],e:s.errors}));
alternar=envolver(alternar,a=>rolar($('#group-submit'),a),()=>$('#group-submit')?.textContent);
const recado=()=>({vazio:!$('#feedback')?.textContent,gastas:s.gastas||0}),reagir=(a,treme)=>{if(s.done||!$('#feedback')?.textContent)return;if(treme)tremer($('#query'));if(a.vazio)crescer($('#feedback'),180)};
choose=envolver(choose,()=>{realcar();surgir($('.palpite-titulo'),{y:0,x:-8,ms:180})});
mostrarLista=envolver(mostrarLista,a=>{const l=$('#results');if(a&&l&&!l.hidden)surgir(l,{y:-6,ms:160})},()=>$('#results')?.hidden);
guess=envolver(guess,a=>reagir(a,true),recado);
palpiteEscalacao=envolver(palpiteEscalacao,a=>reagir(a,true),recado);
pedirDica=envolver(pedirDica,a=>{reagir(a);letras($('.dica-vaga b'))},recado);

// ---------- janelas
const openBox0=openBox;
openBox=function(titulo,html){
 const nova=!modal.open;if(nova)abriu=lembrar(ultimoClique&&app.contains(ultimoClique)?ultimoClique:document.activeElement);
 openBox0(titulo,html);if(nova)tentar(abrirJanela)
};
function abrirJanela(){
 const o=ultimoClique?.isConnected?ultimoClique:null,h=modal.querySelector('h2');
 if(o?.matches('#db .row')&&!calmo.matches){
  // O nome sai da linha da lista e vira o título da ficha.
  const n=o.querySelector('b'),a=caixa(n),b=caixa(h),e=parseFloat(getComputedStyle(n).fontSize)/parseFloat(getComputedStyle(h).fontSize),f=copia(h);
  f.classList.add('voo');Object.assign(f.style,{left:b.left+'px',top:b.top+'px'});h.after(f);
  mexer(modal,[{opacity:0},{opacity:1}],160);mexer(h,[{opacity:0},{opacity:0,offset:.98},{opacity:1}],280);
  return largar(mexer(f,[{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${e})`},{transform:'none'}],280),f)
 }
 mexer(modal,[{opacity:0,transform:`translateY(${innerWidth<=730?56:12}px)`},{opacity:1,transform:'none'}],220,{entra:1})
}
modal.addEventListener('close',()=>{if(!s?.done||k<0)refocar(abriu);});
modal.addEventListener('click',e=>{const d=e.target.closest('summary')?.parentElement;if(d&&!calmo.matches){e.preventDefault();sanfona(d)}});
function sanfona(d){
 const abre=!d.open||!!d.dataset.fecha,h0=d.offsetHeight;d.getAnimations().forEach(a=>a.cancel());
 d.open=abre;const h1=d.offsetHeight;d.open=true;abre?delete d.dataset.fecha:d.dataset.fecha=1;d.style.overflow='clip';
 mexer(d,[{height:h0+'px'},{height:h1+'px'}],abre?240:180).finished.then(()=>{if(d.dataset.fecha){d.open=false;delete d.dataset.fecha}d.style.overflow=''},()=>{})
}
const fecharBaloes=menos=>{const abertos=todos('.balao:not([hidden])',modal).filter(b=>b!==menos);abertos.forEach(b=>{b.hidden=true;b.previousElementSibling.setAttribute('aria-expanded','false')});return abertos.length};
explicar=envolver(explicar,(a,[b])=>{const n=b.nextElementSibling;fecharBaloes(n);if(!n.hidden)surgir(n,{y:-6,ms:180})});
modal.addEventListener('click',e=>{if(!e.target.closest('.termo'))fecharBaloes()});
modal.addEventListener('cancel',e=>{if(fecharBaloes())e.preventDefault()});

// ---------- telas
let cartao=null;
document.addEventListener('click',e=>{const h=e.target.closest?.('.tile')?.querySelector('h3');cartao=h?{r:caixa(h),f:parseFloat(getComputedStyle(h).fontSize)}:null},true);
removeEventListener('hashchange',route);
const route0=route;
route=function(){
 const nav=$('nav a.active'),rn=nav&&caixa(nav),tinhaFoco=app.contains(document.activeElement),c=cartao;cartao=null;
 limpar();emRota=true;try{route0()}finally{emRota=false}
 antes=k>=0?retrato():null;
 tentar(()=>{
  const n=$('nav a.active');if(rn&&n&&n!==nav&&0){const b=caixa(n);mexer(n,[{transform:`translateX(${rn.left-b.left}px) scaleX(${rn.width/b.width})`},{transform:'none'}],240,{pseudoElement:'::after'})}
  // Animar o #app inteiro travava os cliques no Chromium depois de várias telas. Anima-se só o que está dentro dele.
  const h=$('.match h1'),dentro=[...app.children];
  if(c&&h){const b=caixa(h),e=c.f/parseFloat(getComputedStyle(h).fontSize);dentro.forEach(x=>mexer(x,[{opacity:0},{opacity:1}],160,{entra:1}));h.style.transformOrigin='0 0';mexer(h,[{transform:`translate(${c.r.left-b.left}px,${c.r.top-b.top}px) scale(${e})`},{transform:'none'}],240)}
  else if(k>=0)encaixar($('.match .tabua'));else dentro.forEach(x=>mexer(x.querySelector?.('.cards')||x,[{transform:'translateY(-40px)'},{transform:'none'}],200,{easing:'cubic-bezier(.2,.9,.3,1)'}));
  abertura();
  if(tinhaFoco&&document.activeElement===document.body)focarTitulo(app.querySelector('h1'));
  if(k===0)realcar()
 })
};
addEventListener('hashchange',()=>route());

const feitos=()=>games.map((_,i)=>!!daily(i)?.done);let vistos=feitos();
// Voltou de um jogo concluído: o número dele é pendurado na cartela.
home=envolver(home,()=>{
 const agora=feitos(),novos=agora.flatMap((f,i)=>f&&!vistos[i]?[i]:[]),n=vistos.filter(Boolean).length;vistos=agora;
 if(!novos.length||mode!=='dia')return;
 trocarNumero($('#feitos'),String(n));
 novos.forEach(i=>{balancar($('.t'+i+' .pontos .placa'),200)})
});
const guardar=(n,v)=>{try{const a=localStorage.getItem(n);if(v!==undefined)localStorage.setItem(n,v);return a}catch{return null}};
stats=envolver(stats,()=>{
 const ns=todos('.stats strong'),v=ns.map(x=>x.textContent).join(),a=guardar('resenha.movimento.'+nomeBase,v);
 if(a!==null&&a!==v){const w=a.split(',');ns.forEach((x,i)=>{if(x.textContent!==w[i])contar(x)})}
});
filterDB=envolver(filterDB,a=>rolar($('#db>p'),a),()=>$('#db>p')?.textContent);
paginar=envolver(paginar,(a,[,lado])=>mexer($('#db'),[{opacity:.2,transform:`translateX(${lado?28:-28}px)`},{opacity:1,transform:'none'}],220,{entra:1}));

// ---------- destaque que acompanha mouse ou teclado
function realcar(alvo){
 const li=alvo?.closest?.('.hoje .row,.team-option'),pai=li?.parentElement;
 document.querySelectorAll('.realce').forEach(x=>{if(x.parentElement!==pai)x.style.opacity=0});
 if(li){
  let x=pai.querySelector('.realce');const novo=!x||x.style.opacity==='0';
  if(!x){x=document.createElement('i');x.className='realce';x.setAttribute('aria-hidden','true');pai.append(x)}
  if(novo)x.style.transition='none';
  x.style.height=li.offsetHeight+'px';x.style.transform=`translateY(${li.offsetTop}px)`;x.style.opacity=1;
  if(novo){x.offsetHeight;x.style.transition=''}
 }
 const casa=alvo?.closest?.('.grid .slot')||$('.grid .escolhida'),nomes=todos('.grid>strong'),i=casa?todos('.grid .slot:not(.sobra)').indexOf(casa):-1;
 nomes.forEach((n,j)=>n.classList.toggle('mira',i>=0&&(j===i%3||j===3+Math.floor(i/3))))
}
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')realcar(e.target)});
document.addEventListener('focusin',e=>{if(raiz.dataset.entrada==='teclado'||e.target.closest?.('.grid'))realcar(e.target)});

// ---------- gestos. São atalhos: o botão ou o toque simples continua fazendo o mesmo.
let gesto=null;
// No quadro do Bingo, só o movimento horizontal é do gesto; o vertical continua rolando a página.
const ouvirPulo=()=>$('.draw')?.addEventListener('touchmove',e=>{const t=e.touches[0];if(gesto?.tipo==='pular'&&e.cancelable&&Math.abs(t.clientX-gesto.x)>Math.abs(t.clientY-gesto.y))e.preventDefault()},{passive:false});
app.addEventListener('pointerdown',e=>{
 const d=nv?null:e.target.closest('.draw'),b=e.target.closest('button');
 if(d&&!b&&e.pointerType==='touch')gesto={tipo:'pular',x:e.clientX,y:e.clientY,t:e.timeStamp,el:d.firstElementChild};
});
function soltar(){if(!gesto)return;if(gesto.el.isConnected)gesto.el.style.transform='';gesto=null}
addEventListener('pointermove',e=>{
 if(gesto?.tipo==='pular'){gesto.dx=e.clientX-gesto.x;if(!calmo.matches)gesto.el.style.transform=`translateX(${gesto.dx<0?gesto.dx:gesto.dx/4}px)`}
 if(gesto?.tipo==='aviso'){gesto.dx=e.clientX-gesto.x;gesto.dy=Math.max(0,e.clientY-gesto.y);gesto.el.style.transform=`translate(calc(-50% + ${gesto.dx}px),${gesto.dy}px)`}
});
addEventListener('pointerup',e=>{
 if(!gesto)return;const {tipo,dx=0,dy=0,t,el}=gesto,rapido=Math.abs(dx)/(e.timeStamp-t)>.5;soltar();
 if(tipo==='pular'){if(dx<-70||dx<-24&&rapido){arrasto=dx;$('.draw .light')?.click()}else if(dx)mexer(el,[{transform:`translateX(${dx<0?dx:dx/4}px)`},{transform:'none'}],300,{easing:MOLA})}
 if(tipo==='aviso'&&Math.hypot(dx,dy)>=6)clearNotice()
});
addEventListener('pointercancel',soltar);
$('#toast').addEventListener('pointerdown',e=>{const el=$('#toast');if(el.classList.contains('on')){gesto={tipo:'aviso',x:e.clientX,y:e.clientY,t:e.timeStamp,el};el.setPointerCapture(e.pointerId)}});
// Um toque no aviso dispensa o aviso e vale, uma única vez, para o que está embaixo dele.
$('#toast').addEventListener('click',e=>{clearNotice();document.elementsFromPoint(e.clientX,e.clientY).find(x=>x!==e.currentTarget)?.click()});
// ---------- primeira tela
if(k>=0){antes=retrato();ouvirPulo();if(k===0)realcar()}

})();
