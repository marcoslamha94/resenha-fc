// Duelo Lado B, Vale a Posição, Duelo dos Dez, Termômetro e Quente contra o Zé (índices 49 a 53), sempre no fim da lista, para nenhum índice antigo mudar.
// Regras, sorteio, metas e textos são os de zz_claude_prototipos_5\zz_claude_escolhidos. O motor (motores-escolhidos.js) e os dados só baixam quando um deles abre; os jogos dos dez mais não baixam as carreiras.
// Aqui ficam a tela e a partida. Cada tela devolve duas partes: a barra de cima e a cena. O estilo está no zz_claude_escolhidos.css, e toda classe começa por es-.
(()=>{
const {plural,botao,espera,redesenhar,salva,terminar,seuZe,cadaUm}=Novos.pecas;
let M=null,D=null;const montadas={};
// A base volta ao formato do protótipo: [id, nome, ano, posição, nota da carreira, fama, passagens, clubes em dúvida, outros nomes, fonte, seleção].
function base(carreiras){
 const N=window.DADOS_NOVOS,g=N['escolhidos-nomes'].gente,C=carreiras&&N['escolhidos-carreiras'];
 return montadas[carreiras?'cheia':'leve']??=carreiras?{nb:C.nb,clubes:C.clubes,crit:C.crit,gente:g.map((p,i)=>[p[0],p[1],p[2],p[3],p[4],p[5],C.carreiras[i][0],C.carreiras[i][1],p[6],p[7],p[8]])}:{listas:N['escolhidos-listas'].listas,gente:g.map(p=>[p[0],p[1],p[2],p[3],p[4],p[5],[],[],p[6],p[7],p[8]])}
}
// No dia, o número é o do protótipo. O treino usa números fora da faixa do calendário: nunca repete o desafio de um dia.
// Dois toques seguidos no nome da busca: o segundo cai no que ficou embaixo da lista. Ele não pode gastar dica, "Por quê?", decidir a rodada, pular o resultado nem abrir ficha. No teclado (detail 0) não há esse engano.
let dito=-1e4;
const semToqueDuplo=o=>{
 const p=o.palpite;o.palpite=function(i){dito=performance.now();return p.call(this,i)};
 for(const a of ['dica','dizer','virar','dobrar','seguir','ficha'])if(o[a]){const f=o[a];o[a]=function(v){if(window.event?.type==='click'&&event.detail&&performance.now()-dito<400)return;return f.call(this,v)}}
 return o
};
const jogo=(id,carreiras,f,o)=>semToqueDuplo(Object.assign({quase:()=>false,unidade:0,medida:' pontos',teclado:'No teclado: digite três letras, setas para escolher, Enter para confirmar.'},o,{id,versao:1,classe:'es-jogo es-'+id,arquivos:['escolhidos-nomes',carreiras?'escolhidos-carreiras':'escolhidos-listas','motores-escolhidos'],
 sortear(n){M=window.DADOS_NOVOS['motores-escolhidos'];D=base(carreiras);const q=mode==='dia'?n:n+1e5;return {...f(q),n:q}},
 acha,ficha,
 depois(){cadaUm('[data-ze]',c=>seuZe(c,c.dataset.ze));if(!s.done)o.depois?.call(this)}
}));

// ---------- o que os cinco usam
const POSICAO={gol:'Goleiro',zag:'Zagueiro',lat:'Lateral',mei:'Meio-campo',ata:'Atacante'};
const G=i=>D.gente[i],norm=t=>M.norm(t).replace(/ /g,'');
// Quem foi unido a outra ficha na base continua com o número antigo no sorteio; a foto, a idade e a ficha saem pelo número de hoje.
const hoje=id=>(typeof UNIDOS==='undefined'?0:UNIDOS[id])||id;
// Quem está numa lista de dez, mas não está no banco (número negativo), não tem ficha nem idade.
const idade=p=>p[0]>0&&p[2]?idadeDe(hoje(p[0]),p[2]):'';
const iguais=(()=>{const c=new WeakMap();return p=>{let m=c.get(D);if(!m){c.set(D,m=new Map());for(const x of D.gente){const n=M.norm(x[1]);m.set(n,(m.get(n)||0)+1)}}return m.get(M.norm(p[1]))>1}})();
const nomeP=i=>{const p=G(i),a=iguais(p)&&idade(p);return esc(p[1])+(a?' <small class="es-ano">('+a+')</small>':'')},soNome=i=>{const p=G(i),a=iguais(p)&&idade(p);return p[1]+(a?' ('+a+')':'')};
const btFicha=i=>'<button class="es-nome" data-a="ficha" data-v="'+i+'">'+nomeP(i)+'</button>';
// Durante a partida, só o rosto: a camisa entrega o clube. Depois da resposta, a foto aberta.
const fotoFora=id=>id<0&&window.DADOS_NOVOS?.['escolhidos-nomes']?.fotosFora?.[id]||0,nf=i=>fotoFora(G(i)[0])||G(i)[0],rosto=i=>foto(nf(i),'jogo','h'),busto=i=>foto(nf(i),'aberta','h');
// Nas listas de seleção, a bandeira no lugar do escudo.
const brasao=n=>'<span class="so-escudo" aria-hidden="true">'+(siglaPorNome.has(n)||!codigoEmblema('pais',n)?clubeComEscudo(siglaPorNome.get(n)||n,''):comEmblema('pais',n,''))+'</span>';
const marcas=(...l)=>'<div class="es-marcas">'+l.map(([r,v,c])=>'<span>'+r+' '+placa(v,c||'')+'</span>').join('')+'</div>';
const chao=(h,c='')=>'<div class="es-chao'+(c?' '+c:'')+'">'+h+'</div>';
const vidas=n=>'<span class="es-vidas" role="img" aria-label="'+plural(n,'erro','erros')+' de 3">Erros '+[0,1,2].map(i=>placa(i<n?'✕':'',i<n?'es-verm':'es-vazia')).join('')+'</span>';
const barra=(m,extra='')=>m.replace(/<\/div>$/,extra+'</div>');
const ze=(t,humor='normal')=>'<div class="ze"><canvas width="48" height="48" data-ze="'+humor+'" aria-hidden="true"></canvas><p class="balao-ze" role="status">'+t+'</p></div>';
const fino=()=>matchMedia('(pointer:fine)').matches,focar=()=>{const c=$('#query');c&&!c.disabled&&fino()&&c.focus({preventScroll:true})};
// Com o mouse ou o teclado, o cursor volta para o campo. No toque, o teclado do celular se recolhe para mostrar o tabuleiro.
const jogada=foco=>{if(!foco&&!fino())document.activeElement?.blur?.();salva(foco||(fino()?'#query':undefined))};
const limpa=()=>{const c=$('#query');if(c){c.value='';mostrarLista('');focar()}};
const campo=(titulo,dica,extra='',trava)=>{const h=campoPalpite(titulo,dica,extra);return trava?h.replace('<input ','<input disabled '):h};
// Busca do protótipo, com a cara da busca do site. Cada linha é um jogador: homônimos ficam separados, porque a resposta é de uma pessoa.
// Nome de duas letras, como Jô, aparece quando está escrito inteiro. São 20 linhas e, depois delas, quem tem exatamente o nome digitado: sem isso, um Bruno e um Daniel pouco conhecidos nunca apareciam.
function acha(t){
 const q=norm(t),l=q.length===2?D.gente.map((p,i)=>i).filter(i=>norm(G(i)[1])===q).sort((a,b)=>G(b)[5]-G(a)[5]):M.buscar(D,t,999).filter((i,k)=>k<20||norm(G(i)[1])===q),nomes=l.map(i=>M.norm(G(i)[1]));
 // Sem posição no Duelo Lado B: há pedido de goleiro.
 mostrarLista(l.map((i,k)=>{const p=G(i),xara=nomes.indexOf(nomes[k])!==nomes.lastIndexOf(nomes[k]);return '<button class="row" data-a="palpite" data-v="'+i+'">'+pessoa(p[0]>0?p[0]:0,'<b>'+esc(p[1])+'</b><small>'+esc([xara&&p[8]&&p[8].split(' | ')[0],this.id!=='duelo-lado-b'&&POSICAO[p[3]],idade(p)].filter(Boolean).join(', '))+'</small>','jogo','h')+'</button>'}).join('')||(q.length>2?'<p>Ninguém com esse nome na base.</p>':''))
}
const TM='https://www.transfermarkt.com/-/transfers/spieler/',FONTE=f=>!f?'':typeof f==='number'?link(TM+f,'Transfermarkt'):link(f,f.includes('wikidata')?'Wikidata':f.includes('wikipedia')?'Wikipédia':'fonte');
function ficha(i){
 const p=G(i),id=hoje(p[0]),lacuna=p[4]>'B'?'<p>Há passagem em dúvida nesta carreira: pode faltar clube.</p>':'';
 if(p[0]<0)return fotoFora(p[0])?openBox(esc(p[1]),fotoFicha(fotoFora(p[0]),p[1],'Aparece só nas listas de gols: o banco não tem a carreira dele.','h')):toast('O banco não tem a ficha dele.');
 if(isHB&&byId[id]){profile(id);return lacuna&&modal.querySelector('.ficha-topo')?.insertAdjacentHTML('afterend',lacuna)}
 openBox(esc(p[1]),fotoFicha(p[0],p[1],esc([POSICAO[p[3]]||'Posição não registrada',idade(p)].filter(Boolean).join(', ')),'h')+(p[6].length?'<p>Clubes com passagem confirmada na base:</p>'+p[6].slice().sort((x,y)=>x[1]-y[1]).map(([c,a,b])=>'<div class="row"><b>'+esc(D.clubes[c][0])+(D.clubes[c][1]?' <small>'+esc(D.clubes[c][1])+'</small>':'')+'</b><span>'+(!a?'':a===b?a:a+' a '+(b||'hoje'))+'</span></div>').join(''):'')+lacuna+(p[9]?'<p>Conferir: '+FONTE(p[9])+'.</p>':''))
}

// ---------- 49. Duelo Lado B
const NV=()=>M.NIVEIS,selo=n=>'<span class="es-selo n'+n+'">'+NV()[n][2]+' <b>'+NV()[n][1]+'</b></span>';
const FALA={sim:['A minha é rara, hein. Quero ver.','Essa aqui só quem viu lembra.','Tirei do fundo do baú.','Pode desistir, a minha é boa.','Essa ninguém fala.'],nao:['Fui no fácil dessa vez.','Peguei um manjado mesmo.','Essa rodada é sua, acho.','Não me veio nada melhor.','Respondi o primeiro que lembrei.']};
const pedido=q=>'<span class="es-pedido">'+q.cs.map(c=>brasao(D.clubes[c][0])).join('')+'<span>'+esc(q.t)+'</span></span>';
const ladoB=jogo('duelo-lado-b',true,n=>M.duelo(D,n),{nome:'Duelo Lado B',chamada:'Sua resposta contra a do Seu Zé.',
 regra:'Você e o Seu Zé respondem ao mesmo pedido. <b>A resposta menos óbvia leva o ponto.</b> Se confiar na sua, dobre.',
 passos:['São cinco rodadas. A carta do Seu Zé já está na mesa, virada.','Ele diz se a dele é rara ou fácil. Fala a verdade em três de cada quatro rodadas.','Depois de ver o nível da sua, escolha: virar valendo 1 ou dobrar valendo 2 para quem ganhar.','Mesmo nível empata e ninguém pontua. Nome errado dá 1 ponto ao Seu Zé. Vence quem somar mais.'],
 teclado:'No teclado: digite três letras, setas para escolher, Enter para confirmar. V vira, D dobra.',
 fonte:'A raridade sai da base: conta mais quem jogou, fez gol e decidiu final pelos clubes grandes. Quem está em dúvida na base não vale ponto nem conta como erro.',
 inicio(){Object.assign(s,{r:0,fase:'pensa',h:[],i:null})},depois(){if(s.fase==='pensa')focar()},
 soma(){return s.h.reduce((a,h)=>(a[h.g>0?0:1]+=Math.abs(h.g),a),[0,0])},
 palpite(i){
  if(s.done||s.fase!=='pensa')return;const j=M.julga(g.q[s.r],i);
  if(j==='talvez'){toast('A base não confirma '+G(i)[1]+'. Não vale ponto e não conta como erro.');return limpa()}
  if(j==='nao')return this.acaba({i,g:-1,erro:1});s.i=i;s.fase='decide';jogada('.es-mesa')
 },
 passo(){if(!s.done&&s.fase==='pensa')this.acaba({i:null,g:-1,erro:1})},virar(){this.confere(1)},dobrar(){this.confere(2)},
 confere(v){if(s.done||s.fase!=='decide')return;const q=g.q[s.r],a=M.nivel(q,s.i),b=M.nivel(q,q.ze);this.acaba({i:s.i,g:a>b?v:a<b?-v:0,v})},
 acaba(h){s.h.push(h);s.fase='mostra';jogada('[data-a="seguir"]')},
 seguir(){if(s.done||s.fase!=='mostra')return;if(s.r===4){const [a,b]=this.soma();return terminar(a>b)}s.r++;s.fase='pensa';s.i=null;jogada()},
 carta(q,i,rot,aberta){const n=i==null?null:M.nivel(q,i);return '<div class="es-carta"><small>'+rot+'</small>'+(i==null?'<i class="es-verso">'+(aberta?'–':'?')+'</i>':(aberta?busto:rosto)(i)+'<b>'+btFicha(i)+'</b>'+(n==null?'<span class="es-selo fora">Fora do pedido</span>':selo(n)))+'</div>'},
 rodada(h,k){const q=g.q[k];return '<section class="es-bloco">'+(s.done?'<h3>'+pedido(q)+'</h3>':'')+'<div class="es-mesa">'+this.carta(q,h.i,'Você',1)+this.carta(q,q.ze,'Seu Zé',1)+'</div><p class="es-veredito'+(h.g>0?' sim':h.g<0?' nao':'')+'" role="status">'+(h.erro?(h.i==null?'Você passou':'A base não mostra esse nome no pedido')+': 1 ponto para o Seu Zé.':h.g>0?'A sua é menos óbvia: +'+h.g+' para você.':h.g<0?'A dele é menos óbvia: +'+-h.g+' para o Seu Zé.':'Mesmo nível: ninguém pontua.')+'</p>'+(s.done?'<p class="es-nota">'+esc(q.regra)+'</p>':'')+'</section>'},
 tela(){
  if(s.done)return ['',chao(s.h.map((h,k)=>this.rodada(h,k)).join('')||'<p class="es-nota">Você desistiu antes da primeira rodada.</p>')];
  const [a,b]=this.soma(),q=g.q[s.r],topo=marcas(['Você',a,'gema'],['Seu Zé',b],['Rodada',s.r+1+'<small>/5</small>']);
  if(s.fase==='mostra')return [topo+'<div class="palpite-titulo">'+pedido(q)+'</div>'+botao('seguir',s.r===4?'Ver o resultado':'Próxima rodada','primary'),chao(this.rodada(s.h[s.r],s.r))];
  const diz=ze(FALA[q.fala?'sim':'nao'][(g.n+s.r)%5],q.fala?'ri':'normal');
  if(s.fase==='pensa')return [topo+campo(pedido(q),'Sua resposta',botao('passo','Não sei nenhum','light')),chao(diz+'<div class="es-mesa">'+this.carta(q,null,'Você',1)+this.carta(q,null,'Seu Zé')+'</div>')];
  return [topo+'<div class="palpite-titulo">'+pedido(q)+'</div>',chao(diz+'<div class="es-mesa" tabindex="-1">'+this.carta(q,s.i,'Você')+this.carta(q,null,'Seu Zé')+'</div><div class="es-par">'+botao('virar','Virar, valendo 1','light')+botao('dobrar','Dobrar, valendo 2','primary')+'</div>')]
 },
 tecla(e){const t=e.key.toLowerCase();if(s.fase==='decide'&&t==='v')this.virar();else if(s.fase==='decide'&&t==='d')this.dobrar();else if(s.fase==='mostra'&&t==='enter'&&!/^(BUTTON|A)$/.test(document.activeElement?.tagName)){e.preventDefault();this.seguir()}},
 pontos(){return this.soma()[0]},quase(){const [a,b]=this.soma();return !s.desistiu&&b-a<2},letreiro(){return this.soma().join(' x ')},
 resultado(){const [a,b]=this.soma();return [s.desistiu?'Partida encerrada.':a>b?'O Seu Zé pagou o café.':a===b?'Empate. O Seu Zé diz que ganhou.':'Deu Seu Zé.','Você '+a+', Seu Zé '+b+'.']},
 partilha(){const [a,b]=this.soma();return 'Eu '+a+' x '+b+' Seu Zé\n'+s.h.map(h=>h.g>1?'🔥':h.g>0?'✅':h.g<0?'❌':'➖').join('')}
});

// ---------- os dez mais
const UM={gols:'gol',jogos:'jogo',finais:'final','pódios':'pódio',anos:'ano'},num=v=>String(v).replace('.',',')+' '+(v===1&&UM[g.u]||g.u);
const fonteLista=()=>{const v=g.l[9][1];return '<p class="es-nota">Fonte: '+link(g.url,g.f)+'.'+(g.l.length>10?' O décimo lugar está empatado: vale qualquer um destes, com '+num(v)+': '+g.l.filter(x=>x[1]===v).map(x=>btFicha(x[0])).join(', ')+'.':'')+'</p>'};
// Dono de cada linha no fim: quem foi dito, ou o próximo da lista que ainda não apareceu.
function donos(){const ja=new Set(s.f.filter(x=>x!=null));return s.f.map((x,k)=>{if(x!=null)return x;const y=g.l.find(z=>z[1]===g.l[k][1]&&!ja.has(z[0]));if(y)ja.add(y[0]);return y?y[0]:null})}
function tabela({clube,pontos,quem,dica}){
 const don=s.done?donos():s.f;return '<ol class="es-dez">'+don.map((i,k)=>{
  const achou=s.f[k]!=null,x=i!=null?g.l.find(y=>y[0]===i):g.l[k],empate=g.l.filter(y=>y[1]===g.l[k][1]).length>1;
  return '<li class="'+(achou?'achou':s.done?'faltou':'')+(quem&&achou?' de-'+quem(k):'')+'"><span class="es-pos">'+(k+1)+'º</span>'+
   (i!=null?(s.done?busto:rosto)(i)+'<b'+(G(i)[1].length>19?' class="es-longo"':'')+'>'+(s.done?btFicha(i):nomeP(i))+'<small>'+esc(x[2])+'</small></b>':'<i class="retrato"></i><div class="es-oculto">'+(clube(k)?brasao(x[2])+'<small>'+esc(x[2])+(empate?' ou outro empatado':'')+'</small>':dica?botao('dica','Ver o time, pela metade','text es-dica','',k):'')+'</div>')+
   '<span class="es-valor">'+num(g.l[k][1])+'</span><span class="es-pts">'+pontos(k)+'</span></li>'}).join('')+'</ol>'
}
// A linha que o nome ocupa; -1 se está fora da lista; null se não gasta nada.
function ve(i){
 if(s.f.includes(i)){toast('Esse já saiu.');limpa();return null}
 const k=M.vaga(g,s.f,i);
 if(k===-2){toast(G(i)[1]+' também tem '+num(g.l.find(x=>x[0]===i)[1])+', mas as vagas do empate já saíram.');limpa();return null}
 if(k<0&&s.fora.includes(i)){toast('Esse você já tentou.');limpa();return null}
 return k
}
const foraLista=i=>G(i)[1]+' não está entre os dez.',DEZ_FONTE='Cada lista tem um universo fechado: todas as finais da Champions desde 1990, as semifinais e finais de Copa e Eurocopa, o pódio da Bola de Ouro ou os 22 titulares de uma partida. O link sai no fim.';
const maisFora=()=>s.fora.length?'<p class="es-nota">Fora da lista: '+s.fora.map(btFicha).join(', ')+'</p>':'';

// ---------- 50. Vale a Posição
const META=30,posicao=jogo('vale-a-posicao',false,n=>M.lista(D,n,0),{nome:'Vale a Posição',unidade:55,chamada:'O décimo vale dez. O primeiro, só um.',
 regra:'Complete os dez mais. <b>O 1º vale 1 ponto e o 10º vale 10.</b> Três nomes errados encerram.',
 passos:['A lista tem dez lugares, com o número de cada um à mostra.','Diga nomes em qualquer ordem. O 1º vale 1 ponto, o 2º vale 2, até o 10º, que vale 10.','A dica mostra o time e corta os pontos daquela linha pela metade.','São 55 pontos na mesa. Vence quem faz 30 antes do terceiro erro.'],fonte:DEZ_FONTE,
 inicio(){Object.assign(s,{f:Array(10).fill(null),fora:[],metade:[]})},depois(){focar()},
 vale:k=>s.metade.includes(k)?Math.ceil((k+1)/2):k+1,total(){return s.f.reduce((a,x,k)=>a+(x==null?0:this.vale(k)),0)},
 dica(k){if(s.done||s.f[k]!=null||s.metade.includes(k))return;s.metade.push(k);jogada()},
 palpite(i){
  if(s.done)return;const k=ve(i);if(k==null)return;const n=G(i)[1];
  if(k<0){s.fora.push(i);if(s.fora.length===3)return terminar(this.total()>=META)}
  else{s.f[k]=i;if(s.f.every(x=>x!=null))return terminar(this.total()>=META)}
  jogada();toast(k<0?foraLista(i):n+': '+(k+1)+'º, +'+this.vale(k),k<0?'erro':'')
 },
 tela(){
  const t=tabela({clube:k=>s.metade.includes(k),pontos:k=>this.vale(k),dica:!s.done});
  if(s.done)return ['',chao('<h3>'+esc(g.t)+'</h3>'+t+maisFora()+fonteLista())];
  return [barra(marcas(['Pontos',this.total(),'gema'],['Meta',META]),vidas(s.fora.length))+campo(esc(g.t),'Quem está na lista?'),chao(t)]
 },
 pontos(){return this.total()},quase(){return this.total()>=META-8},letreiro(){return this.total()+' de 55'},
 resultado(){const t=this.total(),n=s.f.filter(x=>x!=null).length;return [s.win?n===10?'Os dez na ponta da língua!':'Lista sua!':s.desistiu?'Partida encerrada.':'Três erros.',plural(t,'ponto','pontos')+' com '+plural(n,'nome certo','nomes certos')+'. A meta era '+META+'.']},
 partilha(){return this.total()+' de 55 pontos (meta '+META+')\n'+s.f.map((x,k)=>x==null?'⬜':s.metade.includes(k)?'🟨':'🟩').join('')+(s.fora.length?' '+'✕'.repeat(s.fora.length):'')}
});

// ---------- 51. Duelo dos Dez
const dueloDez=jogo('duelo-dos-dez',false,n=>M.lista(D,n,2),{nome:'Duelo dos Dez',chamada:'Um nome você, um nome o Seu Zé.',
 regra:'Um nome de cada vez. <b>O 1º vale 1, o 10º vale 10</b>, e quem errar três vezes para. Vence quem somar mais.',
 passos:['Você começa. Depois é a vez do Seu Zé, e assim por diante.','Cada nome certo vale a posição dele na lista: do 1 ao 10.','Errar ou passar gasta uma das três chances. Quem gastar as três para, e o outro segue sozinho.','O Seu Zé lembra mais dos primeiros da lista, então os de baixo costumam sobrar para você. Vence quem somar mais.'],fonte:DEZ_FONTE,
 // dono: 0 você, 1 o Seu Zé. lance: quantas vezes ele já falou; recarregar a página repete a mesma fala dele, nunca uma a mais.
 inicio(){Object.assign(s,{f:Array(10).fill(null),dono:Array(10).fill(null),fora:[],passou:0,errosZe:0,vez:0,lance:0,diz:'Pode começar, freguês.'})},
 depois(){if(s.vez)this.ze();else focar()},
 soma:q=>s.dono.reduce((a,x,k)=>a+(x===q?k+1:0),0),errei:()=>s.fora.length+s.passou,
 passar(){if(s.done||s.vez)return;s.passou++;this.troca(0)},
 palpite(i){if(s.done||s.vez)return;const k=ve(i);if(k==null)return;if(k<0){s.fora.push(i);toast(foraLista(i),'erro')}else{s.f[k]=i;s.dono[k]=0;toast(G(i)[1]+': '+(k+1)+'º, +'+(k+1))}this.troca(0)},
 troca(quem){const a=this.errei()<3,b=s.errosZe<3;if(s.f.every(x=>x!=null)||!a&&!b)return terminar(this.soma(0)>this.soma(1));s.vez=quem?(a?0:1):(b?1:0);jogada()},
 ze(){clearTimeout(this.pensa);this.pensa=espera(()=>{
  if(s.done||!s.vez)return;const k=M.zeDez(D,g,s.f,M.sorte('zd',g.n,s.lance++));
  if(k<0){s.errosZe++;s.diz=['Esse me fugiu.','Falei um que não está.','Hoje a memória não ajuda.'][s.errosZe%3]}
  else{const x=g.l.find(y=>y[1]===g.l[k][1]&&!s.f.includes(y[0])),v=M.vaga(g,s.f,x[0]);s.f[v]=x[0];s.dono[v]=1;s.diz=G(x[0])[1]+', '+(v+1)+'º. Anota aí.'}
  this.troca(1)},this.errei()<3?1100:650,true)},
 tela(){
  const t=tabela({clube:()=>1,pontos:k=>k+1,quem:k=>s.dono[k]?'ze':'eu'});
  if(s.done)return ['',chao('<h3>'+esc(g.t)+'</h3><p class="es-chave"><span class="eu">Você</span><span class="ze-cor">Seu Zé</span></p>'+t+fonteLista())];
  return [barra(marcas(['Você',this.soma(0),'gema'],['Seu Zé',this.soma(1)]),vidas(Math.min(3,this.errei())))+campo(esc(g.t),s.vez?'Vez do Seu Zé':'Sua vez: diga um nome','',s.vez),
   chao('<div class="es-topo">'+ze((s.vez?'Deixa eu pensar…':esc(s.diz))+'<small>Erros dele: '+s.errosZe+' de 3</small>',s.vez?'pensa':'normal')+botao('passar','Passar a vez, gastando uma chance','text',s.vez?'disabled':'')+'</div>'+t)]
 },
 pontos(){return this.soma(0)},quase(){return !s.desistiu&&this.soma(1)-this.soma(0)<=5},letreiro(){return this.soma(0)+' x '+this.soma(1)},
 resultado(){const a=this.soma(0),b=this.soma(1);return [s.desistiu?'Partida encerrada.':a>b?'O Seu Zé pediu revanche.':a===b?'Empate no balcão.':'Deu Seu Zé.','Você '+a+', Seu Zé '+b+'.']},
 partilha(){return 'Eu '+this.soma(0)+' x '+this.soma(1)+' Seu Zé\n'+s.dono.map(x=>x==null?'⬜':x?'🟥':'🟩').join('')}
});

// ---------- a temperatura
const COMO='O calor vai de 0 a 99. Pesa mais ter jogado junto (até 40). Depois vêm outros clubes em comum (até 20), a posição (até 18), a idade (até 18), o país de fora em comum (até 10) e a mesma seleção (10).';
const cor=c=>c>=80?'q4':c>=60?'q3':c>=40?'q2':c>=20?'q1':'q0';
const lacuna=i=>G(i)[4]>'B'?'<small class="es-lac">há passagem em dúvida: pode ser mais quente</small>':'';
const porque=i=>{const m=M.calor(D,i,g.x).m;return m.length?m.map(x=>esc(x[1])+' <b>+'+x[0]+'</b>').join('; '):'Nada em comum'};
const resposta=()=>{const p=G(g.x);return '<div class="es-revela">'+busto(g.x)+'<div><small>Era ele</small><b>'+btFicha(g.x)+'</b><p>'+esc([POSICAO[p[3]],idade(p)].filter(Boolean).join(', '))+'. '+[...new Set(p[6].map(x=>x[0]))].slice(0,8).map(c=>esc(D.clubes[c][0])).join(', ')+'.</p></div></div>'};
const linha=(x,extra='',cl='')=>'<li class="'+cl+'">'+(s.done?busto:rosto)(x[0])+'<div class="es-quem"><b>'+(s.done?btFicha(x[0]):nomeP(x[0]))+'</b>'+extra+'</div><span class="es-calor '+cor(x[1])+'"><i style="width:'+Math.max(4,x[1])+'%"></i></span>'+placa(x[1],cor(x[1]))+'</li>';
const quentes=l=>'<ol class="es-quentes">'+l.join('')+'</ol>',peloCalor=l=>l.slice().sort((a,b)=>b[1]-a[1]);
const fimQuente=quem=>{const l=peloCalor(s.p.filter(x=>x[0]!==g.x));return resposta()+(l.length?'<h3>De onde veio cada temperatura</h3>'+quentes(l.map(x=>linha(x,'<small>'+(quem?quem(x)+'. ':'')+porque(x[0])+'</small>'))):'')+'<p class="es-nota">'+COMO+' Fonte: a base do site; toque num nome para ver a carreira e o link.</p>'};
const repete=i=>{if(!s.p.some(x=>x[0]===i))return false;toast('Esse já foi medido.');limpa();return true};
const ESCONDIDO='O escondido é sempre alguém muito conhecido, sem passagem em dúvida por clube grande.';

// ---------- 52. Termômetro: sem limite de palpites e sem nome de saída (decisões do Marcos, 24/12/2026)
const termometro=jogo('termometro',true,n=>M.termometro(D,n),{nome:'Termômetro',medida:st=>st.win?st.points===1?' palpite':' palpites':' sem achar',chamada:'Chute alguém e siga o calor.',
 regra:'Há um jogador escondido. Chute quem quiser: cada nome marca <b>de 0 a 99 o quanto ele se parece com o escondido.</b> Não há limite de palpites.',
 passos:['Você começa do zero: o primeiro nome é seu, sem nenhuma pista.',COMO,'Duas vezes na partida, o botão “Por quê?” conta o que mais pesou num palpite.','Palpite até achar. Quanto menos palpites, melhor.'],fonte:ESCONDIDO,
 inicio(){Object.assign(s,{p:[],pq:[]})},depois(){focar()},
 palpite(i){if(s.done||repete(i))return;const c=M.calor(D,i,g.x).c;s.p.push([i,c]);if(c===100)return terminar(true);jogada();toast(M.faixa(c)+': '+c)},
 dizer(i){if(!s.done&&s.pq.length<2&&!s.pq.includes(i)&&s.p.some(x=>x[0]===i)){s.pq.push(i);jogada()}},
 melhor:()=>s.p.reduce((a,x)=>Math.max(a,x[1]),0),
 linha(x,cl){return linha(x,s.pq.includes(x[0])?'<small>'+esc((M.calor(D,x[0],g.x).m[0]||[0,'Nada em comum'])[1])+'</small>':(s.pq.length<2?botao('dizer','Por quê?','text es-pq','',x[0]):'')+lacuna(x[0]),cl)},
 // O último palpite fica no alto, para não se perder numa lista comprida; os outros vão do mais quente ao mais frio.
 tela(){
  if(s.done)return ['',chao(fimQuente())];const u=s.p.at(-1),r=peloCalor(s.p.slice(0,-1));
  return [marcas(['Palpites',s.p.length,'gema'],['Melhor',s.p.length?this.melhor():'–'],['“Por quê?”',2-s.pq.length])+campo('',u?'Outro palpite':'Chute qualquer jogador'),
   u?chao(quentes([this.linha(u,'novo')])+(r.length?'<div class="es-rola">'+quentes(r.map(x=>this.linha(x,'')))+'</div>':''),'es-lista'):chao('<div class="es-comeco"><i class="es-verso">?</i><p>Sem pista nenhuma. O primeiro nome é por sua conta.</p></div>')]
 },
 pontos:()=>s.p.length,quase(){return this.melhor()>=80},letreiro(){return s.win?''+s.p.length:'?'},
 resultado(){const n=s.p.length;return [s.win?n===1?'De primeira!':'Achou!':'Partida encerrada.',s.win?'Você achou em '+plural(n,'palpite','palpites')+'.':'O escondido era '+soNome(g.x)+'.']},
 partilha(){const n=s.p.length,q=s.p.slice(-10);return (s.win?'Achei em '+plural(n,'palpite','palpites'):'Desisti depois de '+plural(n,'palpite','palpites'))+(n?'\n'+(n>10?'… ':'')+q.map(x=>x[1]===100?'🎯':x[1]>=80?'🔥':x[1]>=60?'🟥':x[1]>=40?'🟧':x[1]>=20?'🟨':'🟦').join(''):'')}
});

// ---------- 53. Quente contra o Zé: este começa com um nome medido
const LANCES=16,contraZe=jogo('quente-contra-o-ze',true,n=>M.contra(D,n),{nome:'Quente contra o Zé',chamada:'Os dois veem tudo. Quem acha primeiro?',
 regra:'Um palpite você, um palpite o Seu Zé. <b>Os dois veem todas as temperaturas</b>, então cada nome seu também ajuda ele.',
 passos:['Há um jogador escondido. Cada nome dito marca de 0 a 99 o quanto se parece com ele.',COMO,'Você começa. O Seu Zé usa as mesmas temperaturas, mas faz a conta de cabeça e às vezes se engana.','Vence quem disser o escondido. Depois de oito palpites de cada um, ninguém leva.'],fonte:ESCONDIDO,
 // p: [jogador, calor, quem disse: 0 você, 1 o Seu Zé, 2 a saída]. lance par é a sua vez.
 inicio(){Object.assign(s,{p:[[g.ini,M.calor(D,g.ini,g.x).c,2]],lance:0})},depois(){if(s.lance%2)this.ze();else focar()},
 joga(i,q){const c=M.calor(D,i,g.x).c;s.p.push([i,c,q]);s.lance++;if(c===100)return terminar(!q);if(s.lance===LANCES)return terminar(false);jogada();if(!q)toast(M.faixa(c)+': '+c)},
 palpite(i){if(s.done||s.lance%2||repete(i))return;this.joga(i,0)},
 ze(){clearTimeout(this.pensa);this.pensa=espera(()=>{if(s.done||!(s.lance%2))return;this.joga(M.palpiteZe(D,g.x,s.p,g.n),1)},1300,true)},
 quem:x=>['Você','Seu Zé','Saída'][x[2]],
 tela(){
  if(s.done)return ['',chao(fimQuente(this.quem))];const u=s.p.at(-1),z=s.lance%2;
  return [marcas(['Seus palpites',8-Math.ceil(s.lance/2),'gema'],['Do Seu Zé',8-Math.floor(s.lance/2)])+campo('',z?'Vez do Seu Zé':'Sua vez: quem é?','',z),
   chao(ze(z?'Deixa eu ver…':u[2]===1?'Digo '+esc(soNome(u[0]))+'. Deu '+u[1]+'.':'Primeiro você. Eu aproveito.',z?'pensa':'normal')+'<div class="es-rola">'+quentes(peloCalor(s.p).map(x=>linha(x,'<small>'+this.quem(x)+'</small>'+lacuna(x[0]),x===u&&s.lance?'novo':'')))+'</div>','es-lista')]
 },
 pontos:()=>s.win?1:0,quase(){return s.p.some(x=>x[2]===0&&x[1]>=80)},letreiro(){return s.win?'Você':s.p.at(-1)[1]===100?'Seu Zé':'Ninguém'},
 resultado(){return [s.win?'Você viu primeiro!':s.desistiu?'Partida encerrada.':s.p.at(-1)[1]===100?'O Seu Zé matou.':'Ninguém achou.',s.win?'Com '+plural(Math.ceil(s.lance/2),'palpite','palpites')+(Math.ceil(s.lance/2)===1?' seu.':' seus.'):'O escondido era '+soNome(g.x)+'.']},
 partilha(){return (s.win?'Ganhei do Seu Zé':s.p.at(-1)[1]===100?'O Seu Zé achou antes':'Ninguém achou')+' em '+plural(s.lance,'palpite','palpites')+'\n'+s.p.slice(1).map(x=>(x[2]?'🧢':'🙂')+(x[1]===100?'🎯':x[1]>=60?'🟥':x[1]>=40?'🟧':x[1]>=20?'🟨':'🟦')).join(' ')}
});

Novos.juntar([ladoB,posicao,dueloDez,termometro,contraZe],'<h3>Duelo Lado B, Vale a Posição, Duelo dos Dez, Termômetro e Quente contra o Zé</h3><p>Os dados saem do banco europeu do site. No Duelo Lado B, a raridade é a posição na fila dos mais conhecidos entre as respostas certas, e nome em dúvida não vale ponto nem conta como erro. Em Vale a Posição e no Duelo dos Dez, cada lista tem um universo fechado: as 37 finais da Champions de 1990 a 2026, as semifinais e finais de Copa e Eurocopa do período, o pódio da Bola de Ouro ou os 22 titulares de uma partida. Partidas: Wikipédia, RSSSF e 11v11; valores e jogos de Champions: Transfermarkt, coleta de 2026. No Termômetro e no Quente contra o Zé, o calor sai dos clubes, das épocas, da posição, da idade e da seleção.</p>')
})();
