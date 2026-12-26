/* Brasil | Europeu | Meu Time: o seletor da entrada, no site e na página de cada time.
   Não mexe no site.js: espera a entrada ser desenhada e põe a barra em cima dela. Os dados do time só baixam na página dele (zz_claude_times/<id>/).
   Time novo: publique a pasta dele e troque pronto:0 por pronto:1. O modo Europeu mora em zz_claude_europa/ e também só baixa os dados na página dele. */
(()=>{
'use strict';
const TIMES=[
 ['fluminense','Fluminense','2462.svg',1],['flamengo','Flamengo','614.png',0],['vasco','Vasco','978.svg',0],['botafogo','Botafogo','537.svg',0],
 ['corinthians','Corinthians','zz_claude_leve_199.png',0],['palmeiras','Palmeiras','1023.png',0],['sao-paulo','São Paulo','585.png',0],['santos','Santos','221.png',0],
 ['gremio','Grêmio','210.svg',0],['internacional','Internacional','6600.svg',0],['cruzeiro','Cruzeiro','609.svg',0],['atletico-mg','Atlético-MG','330.svg',0]
].map(([id,nome,escudo,pronto])=>({id,nome,escudo,pronto}));
const AQUI=window.MEU_TIME_SITE||'',EU=!!window.MODO_EUROPEU,RAIZ=AQUI?'../../':EU?'../':'',CH='resenha.meutime';
const ler=()=>{try{return localStorage.getItem(CH)||''}catch{return ''}},guardar=v=>{try{localStorage.setItem(CH,v)}catch{}};
const img=t=>'<img src="'+RAIZ+'escudos/'+t.escudo+'" alt="" width="28" height="28" loading="lazy">',vai=t=>RAIZ+'zz_claude_times/'+t.id+'/index.html#inicio';
if(AQUI)guardar(AQUI);
function escolher(){
 openBox('Escolha seu time','<p>Todos os jogos só com jogadores e partidas do seu time, de 1990 até hoje. O progresso é separado do modo Brasil.</p><div class="escolha-time">'+TIMES.map(t=>t.pronto?'<a href="'+vai(t)+'"'+(t.id===AQUI?' aria-current="true"':'')+'>'+img(t)+'<b>'+t.nome+'</b><small>'+(t.id===AQUI?'Você está aqui':'Jogar')+'</small></a>':'<span class="breve">'+img(t)+'<b>'+t.nome+'</b><small>Em breve</small></span>').join('')+'</div>')
}
function barra(){
 const topo=document.querySelector('#app .inicio .topo-placar');if(!topo||document.querySelector('#app .modos'))return;
 if(!RAIZ&&typeof isHB!=='undefined'&&!isHB)return;
 const t=TIMES.find(x=>x.pronto&&x.id===(AQUI||ler()));
 topo.insertAdjacentHTML('beforebegin','<nav class="modos" aria-label="Modo de jogo"><a href="'+(RAIZ?RAIZ+'index.html':'')+'#inicio"'+(RAIZ?'':' aria-current="page"')+'>Brasil</a><a href="'+(EU?'':RAIZ+'zz_claude_europa/index.html')+'#inicio"'+(EU?' aria-current="page"':'')+'>Europeu</a>'+
  (AQUI?'<a href="#inicio" aria-current="page">'+img(t)+t.nome+'</a><button type="button" class="troca">Trocar time</button>':t?'<a href="'+vai(t)+'">'+img(t)+t.nome+'</a><button type="button" class="troca">Trocar time</button>':'<button type="button">Meu Time</button>')+'</nav>');
 document.querySelector('#app .modos button').onclick=escolher
}
const app=document.getElementById('app');if(!app)return;
new MutationObserver(barra).observe(app,{childList:true});barra();
// Quem volta pelo botão do navegador e clica no time em que já está: fecha a janela, em vez de nada acontecer.
document.addEventListener('click',e=>{if(e.target.closest?.('.escolha-time [aria-current]'))document.getElementById('modal')?.close()})
})();
