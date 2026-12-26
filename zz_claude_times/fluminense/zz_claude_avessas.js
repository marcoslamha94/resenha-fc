// Grid às Avessas e Bate Onde? (índices 30 e 31), sempre no fim da lista, para nenhum índice antigo mudar.
// Modo clube: as regras são as do site; os clubes viraram critérios do Flu (TIME) e os dados saem de ger/g_c.cjs. O sorteio (motores-avessas.js) e os dados de cada jogo só baixam quando ele é aberto.
// Aqui ficam a tela e a partida. Cada tela devolve duas partes: a barra de cima e a cena. O estilo está no zz_claude_avessas.css.
(()=>{
const {plural,botao,espera,redesenhar,salva,terminar,tremer,pendurar,anima,cadaUm,arrastavel,relogio}=Novos.pecas;
let M=null,D=null,dona=null;
// O treino usa números fora da faixa do calendário, como no protótipo: nunca repete o desafio de um dia.
const sorteio=(id,f)=>n=>{M=window.DADOS_NOVOS['motores-avessas'];D=window.DADOS_NOVOS[id];const q=mode==='dia'?n:n+1e5,x=M[f](D,q);x.n=q;return x};
const jogo=(id,motor,o)=>Object.assign(o,{id,versao:1,toqueDoDedo:true,arquivos:[id,'motores-avessas'],sortear:sorteio(id,motor)});
// dona: a partida que está na tela. Quando ela troca, o que é só da tela recomeça.
const novaTela=f=>{if(dona!==s){dona=s;f()}};

// ---------- o que os dois usam
const POSICAO={gol:'Goleiro',zag:'Zagueiro',lat:'Lateral',mei:'Meio-campo',ata:'Atacante'};
// Técnico leva "Téc." no rótulo curto, para não parecer jogador (Edinho, Cuca).
const curto=n=>(TIME.porNome.get(n)?.[4]==='tecnico'?'Téc. ':'')+n;
// Depois de "não", o rótulo começa em minúscula: não com Fred, não lateral.
const nega=n=>/^(companheiro|posicao|marca|origem|decada)$/.test(TIME.porNome.get(n)?.[4])?n[0].toLowerCase()+n.slice(1):curto(n);
// Ajuste do modo clube: rótulo comprido quebra em duas linhas.
document.head.insertAdjacentHTML('beforeend','<style>.novos.avessas .ga-ponta .nao-era{color:#a3201a;text-align:center;line-height:1.05}.novos.avessas .ga-peca small{white-space:normal;text-align:center;line-height:1;overflow-wrap:break-word;max-width:100%}.novos.avessas .ga-peca small.muito{font-size:12.5px}@media(max-width:760px){.novos.avessas .ga-peca small.muito{font-size:8.6px;letter-spacing:-.3px}}</style>');
const nasc=p=>p[2]?'<small class="nasc">'+idadeDe(p[0],p[2])+'</small>':'',nomeCheio=p=>esc(p[1])+(p[2]?'<span> ('+idadeDe(p[0],p[2])+')</span>':'');
// Nome com palavra comprida sai um pouco menor, para não partir nem vazar do cartão.
const tamanho=n=>{const m=Math.max(...n.split(/[\s-]/).map(w=>w.length));return m>11?' longo2':m>8?' longo':''};
const eLista=l=>l.join(', ').replace(/, ([^,]*)$/,' e $1');
// Durante a partida, só o rosto: a camisa entrega o clube. Depois da resposta, a foto aberta.
const rosto=id=>foto(id,'jogo','h'),busto=id=>foto(id,'aberta','h');
// Emblemas: a função única do site. O nome do clube ou do país está sempre escrito perto ou no aria-label do botão.
const brasao=n=>'<span class="so-escudo" aria-hidden="true">'+clubeComEscudo(n,'')+'</span>',bandeira=n=>'<span class="so-bandeira" aria-hidden="true">'+comEmblema('pais',n,'')+'</span>';
// p[8]: [ano, jogos, gols]; p[9]: conquistas. pedidos: os critérios do desafio, para mostrar quais a pessoa cumpre.
function fichaCarreira(p,pedidos){
 const j=p[8].reduce((a,x)=>a+x[1],0),o=p[8].reduce((a,x)=>a+x[2],0),tem=[...new Set(pedidos)].filter(t=>p[4].includes(t));
 openBox(esc(p[1]),fotoFicha(p[0],p[1],esc((POSICAO[p[3]]||'Jogador')+(p[2]?', '+idadeDe(p[0],p[2]):'')),'h')+'<p><b>'+plural(j,'jogo','jogos')+' e '+plural(o,'gol','gols')+'</b> pelo Flu.</p>'+(tem.length?'<p>Neste desafio: '+tem.map(t=>esc(TIME.frase(D.clubes[t]))).join('; ')+'.</p>':'')+(p[9].length?'<p>Conquistas: '+p[9].map(esc).join(', ')+'.</p>':'')+
  p[8].map(([a,x,y])=>'<div class="row"><b>'+a+'</b><span>'+plural(x,'jogo','jogos')+(y?', '+plural(y,'gol','gols'):'')+'</span></div>').join('')+
  '<p>Conferir no '+link(p[6],'DataFlu')+'.</p>'+(isHB&&byId[p[0]]?'<p><button class="text" onclick="profile('+p[0]+')">Ver a carreira inteira</button></p>':''))
}
// O navegador do celular pode engolir o primeiro toque depois de um arrasto. Aqui o toque vale quando o dedo sai, e o clique que vier depois não conta de novo.
let dedo=null,feito=false;
// Vale para os jogos com toqueDoDedo (estes dois e os do zz_claude_doze.js).
const meu=()=>k>=0&&nv&&s&&!s.espera&&!!Novos.LISTA[k-Novos.PRIMEIRO]?.toqueDoDedo;
addEventListener('pointerdown',e=>{dedo=null;feito=false;if(e.pointerType!=='touch'||!meu())return;const el=e.target.closest?.('#app [data-a]');if(el)dedo={el,x:e.clientX,y:e.clientY,id:e.pointerId}},true);
addEventListener('pointerup',e=>{const d=dedo;if(!d||e.pointerId!==d.id)return;dedo=null;if(!meu()||!d.el.isConnected||d.el.disabled||Math.hypot(e.clientX-d.x,e.clientY-d.y)>8)return;d.el.click();feito=true});
addEventListener('pointercancel',()=>dedo=null);
// Vale em qualquer lugar da página: se o toque abriu a ficha, o clique cairia no fundo da janela e a fecharia. Clique do teclado (detail 0) passa.
addEventListener('click',e=>{if(feito&&e.isTrusted&&e.detail){feito=false;e.preventDefault();e.stopImmediatePropagation()}},true);

// ---------- 30. Grid às Avessas
// Peças: tocar no escudo e na ponta, em qualquer ordem, ou arrastar. s.post[ponta] = escudo ou null.
let mao=null,vaga=null;
const soltaMao=()=>{mao=null;vaga=null};
function por(post,p,a){const b=post.indexOf(p),o=post[a];if(b===a)return;post[a]=p;if(b>=0)post[b]=o??null}
const tirar=(post,p)=>{const b=post.indexOf(p);if(b>=0)post[b]=null};
const TECLAS='1234567890-=';
const avessas=jogo('grid-as-avessas','grid',{nome:'Grid às Avessas',unidade:6,classe:'avessas',
 chamada:'Os jogadores estão lá. Falta o que eles têm em comum.',
 regra:'Os jogadores já estão no lugar. <b>Pendure o selo certo na ponta de cada corda</b>: ele vale para os três daquela corda.',
 passos:['Cada jogador está em duas cordas: a que vai para a direita e a que desce. Os dois selos valem para ele.','O selo pode ser um ano, uma década, um título, um técnico, um companheiro, uma posição, uma marca ou outro clube por onde a pessoa passou.','São doze selos para seis pontas. Seis sobram, e muita gente da grade cumpre algum deles.','Arraste o selo, ou toque nele e depois na ponta.','Só dá para conferir com as seis pontas cheias, e são duas conferências. Se errar a primeira, os selos certos ficam presos, em verde, e os errados voltam para a bandeja.'],
 teclado:'No computador: as teclas 1 a 9, 0, hífen e igual pegam o selo, setas andam pelas pontas, Enter pendura e C confere.',
 fonte:'Tudo é sobre o Flu de '+TIME.ini+' a '+TIME.fim+', com dados do DataFlu e fichas de jogo. Os totais de jogos e gols contam todos os anos da pessoa no clube. “Com Fred” quer dizer que os dois estiveram em campo no mesmo jogo. Só entra quem não tem dúvida em nenhum dos doze selos, por isso existe um único arranjo certo.',
 inicio(){Object.assign(s,{post:Array(6).fill(null),testes:[]})},
 clubeDe:e=>D.clubes[g.escudos[e]],
 trava:v=>s.testes.length>0&&s.testes.at(-1).l[v]===g.certo[v],
 acertos:l=>l.filter((e,v)=>e===g.certo[v]).length,
 onde:v=>v<3?'Linha '+(v+1):'Coluna '+(v-2),
 barra(){
  const t=s.testes,r=M.TENTA_GRID-t.length,falta=s.post.filter(x=>x==null).length;
  return '<div class="ga-placar">'+placa(r)+'<span>'+(r===1?'conferência':'conferências')+'</span></div><p class="ga-fala" role="status">'+(t.length?'<b>'+(t[0].ok?plural(t[0].ok,'selo certo, preso','selos certos, presos')+' em verde.</b>':'Nenhum selo estava no lugar.</b>')+' Em vermelho, onde você errou e o que tinha posto.':'Comece por quem ficou pouco tempo no Flu: para ele servem poucos selos.')+'</p>'+botao('conferir',falta?'Faltam '+falta:'Conferir','primary',falta?'disabled':'')
 },
 tela(){
  novaTela(soltaMao);
  const f=s.done,post=f&&!s.win?g.certo:s.post,ult=s.testes[0];
  const ponta=v=>{
   const e=post[v],n=e==null?'':this.clubeDe(e),era=f?s.post[v]:ult?ult.l[v]:null,pre=!f&&this.trava(v),bom=(f||ult)&&era===g.certo[v],mal=(f||ult)&&!bom&&era!=null;
   return '<div class="ga-lugar" data-lugar="'+v+'" style="grid-area:'+(v<3?v+1:4)+'/'+(v<3?4:v-2)+'"><button class="ga-ponta'+(e==null?' vazia':'')+(vaga===v||mao!=null&&mao===e?' na-mao-ga':'')+(bom?' bom':mal?' ruim':'')+(pre?' presa':'')+'" data-a="lugar" data-v="'+v+'"'+(e!=null&&!f&&!pre?' data-peca="'+e+'"':'')+(f?' disabled':'')+' aria-label="'+esc(this.onde(v)+': '+(n||'vazia')+(pre?', certo':mal?', você errou com '+this.clubeDe(era):''))+'">'+(e!=null?brasao(n)+'<small>'+esc(curto(n))+'</small>':'<i>?</i>'+(mal?'<small class="nao-era">não é '+esc(nega(this.clubeDe(era)))+'</small>':''))+(mal?'<span class="ga-antes" title="Você errou com '+esc(this.clubeDe(era))+'">'+brasao(this.clubeDe(era))+'</span>':'')+'</button></div>'
  };
  const casas=g.casas.map((p,c)=>'<'+(f?'button data-a="ficha" data-v="'+c+'"':'div')+' class="ga-gente'+tamanho(p[1])+'" style="grid-area:'+(Math.floor(c/3)+1)+'/'+(c%3+1)+'">'+(f?busto:rosto)(p[0])+'<span><b>'+esc(p[1])+'</b>'+nasc(p)+'</span></'+(f?'button':'div')+'>').join('');
  const varal='<div class="ga-varal">'+['l1','l2','l3','c1','c2','c3'].map(x=>'<i class="ga-corda '+x+'"></i>').join('')+casas+[0,1,2,3,4,5].map(ponta).join('')+'</div>';
  if(f){
   const sobra=[...g.escudos.keys()].filter(e=>!g.certo.includes(e)).map(e=>esc(curto(this.clubeDe(e))));
   return ['','<div class="ga-fim">'+varal+'<p class="ga-nota">'+(s.win?'':'Este é o arranjo certo. Em verde, o que você acertou; em vermelho, onde errou, com o seu selo riscado. ')+'Sobravam '+eLista(sobra)+'. Toque em um jogador para ver a carreira e a fonte.</p>'+this.erros()+'</div>']
  }
  return [this.barra(),'<div class="ga-duas">'+varal+'<div class="ga-bandeja" data-lugar="-1">'+g.escudos.map((_,e)=>{const u=s.post.includes(e),n=this.clubeDe(e);return '<button class="ga-peca'+(u?' usada':'')+(mao===e&&!u?' na-mao-ga':'')+'" data-a="pegar" data-v="'+e+'" '+(u?'disabled':'data-peca="'+e+'" aria-pressed="'+(mao===e)+'"')+' aria-label="'+esc(n)+'">'+brasao(n)+'<small'+(curto(n).length>16?' class="cheio muito"':n.length>9?' class="cheio"':'')+'>'+esc(curto(n))+'</small></button>'}).join('')+'</div></div>']
 },
 // No fim, cada ponta errada com o motivo.
 erros(){
  const l=[0,1,2,3,4,5].filter(v=>s.post[v]!=null&&s.post[v]!==g.certo[v]);if(!l.length)return '';
  return '<h3>Onde você errou</h3><div class="av-lista">'+l.map(v=>{const c=g.escudos[s.post[v]],n=D.clubes[c],q=[0,1,2].map(i=>g.casas[v<3?v*3+i:i*3+v-3]).filter(p=>!p[4].includes(c)).map(nomeCheio);
   return '<div class="av-linha errado"><span class="ga-antes solto">'+brasao(n)+'</span><b>'+this.onde(v)+': você pôs '+esc(curto(n))+'<small>'+(q.length?'Não vale para '+eLista(q)+'.':'Vale para os três, mas com ele os outros selos não fecham.')+'</small></b><em>Era '+esc(curto(this.clubeDe(g.certo[v])))+'</em></div>'}).join('')+'</div>'
 },
 depois(){
  if(s.done)return;
  cadaUm('.ga-duas [data-peca]',b=>{const p=+b.dataset.peca;arrastavel(b,b,n=>b.contains(n)?null:n.closest('[data-lugar]')||(n.id==='palco'?n:null),a=>this.soltar(p,a.dataset.lugar===undefined?-1:+a.dataset.lugar))})
 },
 // Toque numa ponta ou num escudo, em qualquer ordem. Tocar de novo no escudo já pendurado devolve ele.
 lugar(v){
  if(s.done)return;if(this.trava(v))return toast('Esse já está certo.');
  const p=s.post[v];if(mao==null){if(p!=null){mao=p;vaga=null}else vaga=vaga===v?null:v;return redesenhar()}
  const q=mao;soltaMao();if(q===p)tirar(s.post,p);else por(s.post,q,v);this.pos(v)
 },
 pegar(e){if(s.done||s.post.includes(e))return;if(vaga!=null){const v=vaga;soltaMao();por(s.post,e,v);return this.pos(v)}mao=mao===e?null:e;redesenhar()},
 soltar(p,v){soltaMao();if(v>=0&&this.trava(v)){redesenhar();return toast('Esse já está certo.')}if(v<0)tirar(s.post,p);else por(s.post,p,v);this.pos(v)},
 pos(v){salva(v>=0?'[data-a="lugar"][data-v="'+v+'"]':undefined);if(v>=0&&s.post[v]!=null)pendurar($('[data-a="lugar"][data-v="'+v+'"]'))},
 ficha(c){fichaCarreira(g.casas[c],g.escudos)},
 conferir(){
  if(s.done||s.post.includes(null))return;soltaMao();
  if(s.testes[0]&&s.testes[0].l.join()===s.post.join())return toast('É o mesmo arranjo de antes. Mude algum selo.');
  const ok=this.acertos(s.post);s.testes.push({l:s.post.slice(),ok});
  if(ok===6)return terminar(true);if(s.testes.length>=M.TENTA_GRID)return terminar(false);
  s.post=s.post.map((e,v)=>e===g.certo[v]?e:null);salva();cadaUm('.ga-ponta.ruim',tremer);toast(ok?ok+' de 6 no lugar':'Nenhum no lugar')
 },
 tecla(e){
  const q=TECLAS.indexOf(e.key),a=document.activeElement,v=a?.dataset?.a==='lugar'?+a.dataset.v:-1;
  if(q>=0){if(!s.post.includes(q)){mao=q;vaga=null;redesenhar()}return}
  if(e.key.toLowerCase()==='c')return this.conferir();
  const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();$('[data-a="lugar"][data-v="'+(v<0?0:(v+d+6)%6)+'"]')?.focus()}
 },
 pontos(){return this.acertos(s.post)},quase(){return this.acertos(s.post)>=4},letreiro(){return this.acertos(s.post)+' de 6'},
 resultado(){const t=s.testes.length,ok=this.acertos(s.post);return s.win?[t===1?'De primeira!':'Fechou na segunda.','Os seis selos no lugar'+(t===1?', sem pista nenhuma.':'.')]:[s.desistiu?'Partida encerrada.':ok>=4?'Faltou pouco.':'Hoje não deu.','Você deixou '+plural(ok,'selo','selos')+' no lugar, de 6.']},
 partilha(){return (s.win?'Seis selos no lugar em '+plural(s.testes.length,'conferência','conferências'):'Fiquei em '+this.acertos(s.post)+' de 6')+'\n'+s.testes.map(t=>'🟨'.repeat(t.ok)+'⬛'.repeat(6-t.ok)).join('\n')}
});

// ---------- 31. Bate Onde?
// Goleiro em pixel, do protótipo.
function goleiroPixel(cv,h){
 const c=cv.getContext('2d'),r=(x,y,w,z,q)=>{c.fillStyle=q;c.fillRect(x,y,w,z)},T='#1c1416',P='#c68a5c',L='#ffc31f',V='#c92a17';c.clearRect(0,0,44,40);
 r(17,4,10,11,T);r(18,6,8,8,P);r(18,4,8,3,T);r(20,8,1,2,T);r(24,8,1,2,T);
 if(h==='triste')r(20,12,5,1,T);else if(h==='pega'){r(20,11,5,2,'#fff')}else r(21,12,3,1,T);
 r(13,14,18,13,T);r(14,15,16,11,V);r(20,15,4,11,'#e2523f');r(14,26,16,6,T);r(15,26,14,5,'#1f4e9e');
 r(15,31,5,7,T);r(24,31,5,7,T);r(16,31,3,5,'#fbfaf3');r(25,31,3,5,'#fbfaf3');r(13,37,7,2,T);r(24,37,7,2,T);
 if(h==='normal'){r(9,15,5,10,T);r(10,16,3,8,V);r(30,15,5,10,T);r(31,16,3,8,V);r(8,24,6,6,T);r(9,25,4,4,L);r(30,24,6,6,T);r(31,25,4,4,L)}
 else if(h==='triste'){r(10,16,4,13,T);r(11,17,2,10,V);r(30,16,4,13,T);r(31,17,2,10,V);r(9,28,6,5,T);r(10,29,4,3,L);r(29,28,6,5,T);r(30,29,4,3,L)}
 else{r(4,13,10,5,T);r(5,14,9,3,V);r(30,13,10,5,T);r(30,14,9,3,V);r(1,7,7,8,T);r(2,8,5,6,L);r(36,7,7,8,T);r(37,8,5,6,L)}
}
const CANTO=['No meio','Rasteiro','No ângulo'],SETA=['⬇️','↙️','↗️'];
// Desde 24/12/2026 no dia, e já no treino, a pedido do Marcos: 15 segundos por cobrança, contados de quando os nomes aparecem.
const TEMPO_BO=15000,comTempo=()=>!(mode==='dia'&&key.slice(0,10)<'2026-12-24');
const penal=jogo('bate-onde','bate',{nome:'Bate Onde?',unidade:0,medida:' gols',classe:'bate-onde',
 chamada:'Escolha o canto antes de ver os nomes.',
 regra:'Escolha o canto antes de ver os nomes. <b>É gol se você tocar em quem serve naquele canto; no ângulo, vale dois.</b> Cada batida põe mais dois nomes no canto. São <b>15 segundos</b> por cobrança.',
 passos:['O rival já bateu os cinco pênaltis dele. Faça mais gols do que ele.','Cada canto mostra o que pede e quantos nomes vão aparecer. Só um deles serve.','O meio pede uma coisa sobre o jogador no Flu; o rasteiro, duas; o ângulo, três. Os outros nomes falham em uma só. No ângulo, o gol vale dois.','Bateu num canto, ele fica mais difícil: entram mais dois nomes, e o pedido muda. Embaixo está o que vem depois. Planeje a ordem.','Uma vez por jogo, dá para fazer a paradinha: você já viu os nomes, desiste e troca de canto.','São 15 segundos por cobrança, contados de quando os nomes aparecem. Zerou, o goleiro pegou.','Empatou em cinco, vai para as alternadas: o rival bate primeiro.'],
 teclado:'No computador: 1, 2 e 3 escolhem o canto; depois, os números escolhem o nome e P faz a paradinha.',
 fonte:'Todos passaram pelo Flu entre '+TIME.ini+' e '+TIME.fim+'. Anos, jogos, gols e títulos são do DataFlu; companheiro e técnico, das fichas de jogo. O nome certo cumpre tudo com prova, e os outros com certeza falham em pelo menos uma condição.',
 inicio(){Object.assign(s,{vez:[0,0,0],lances:[],aberto:null,parou:null,ult:null})},
 gols:()=>s.lances.reduce((a,x)=>a+(x[3]?M.VALE[x[0]]:0),0),
 extra:()=>s.lances.length>=5,
 // Quantas alternadas do rival já aparecem.
 alternadas(){return Math.max(0,s.lances.length-5+(this.extra()&&!s.done?1:0))},
 rival(){return g.rival.reduce((a,b)=>a+b,0)+g.alt.slice(0,this.alternadas()).reduce((a,b)=>a+b,0)},
 q:(c,v)=>g.cantos[c][v],
 nomes:(c,v)=>M.alvos(g,g.n,c,v),
 // Cada condição é [critério, tem de cumprir (1) ou não pode cumprir (0)].
 frase(pede){const o=pede.map(([t,sim])=>esc(TIME.frase(D.clubes[t],!sim))),e=t=>/^jogou com (?!o técnico)/.test(t);for(let i=o.length-1;i;i--)if(e(o[i])&&e(o[i-1]))o[i]=o[i].slice(10);const u=o.pop();return o.length?o.join(', ')+(pede.at(-1)[1]?' e ':', mas ')+u:u},
 marca([t,sim]){const m=brasao(D.clubes[t]);return sim?m:'<span class="bo-nunca">'+m+'</span>'},
 marcas(pede){return '<span class="bo-marcas">'+pede.map(x=>this.marca(x)).join('')+'</span>'},
 pedidos(pede){return '<span class="bo-pede">'+pede.map(x=>'<span>'+this.marca(x)+'<b>'+(x[1]?esc(curto(D.clubes[x[0]])):'<i>não</i> '+esc(nega(D.clubes[x[0]])))+'</b></span>').join('')+'</span>'},
 // Por que o nome não servia: a primeira condição em que ele com certeza falha.
 falha(p,pede){const c=pede.find(c=>M.cumpre(p,c)===0);return c?esc(TIME.frase(D.clubes[c[0]],!!c[1])):''},
 fala(u){const x=this.q(u[0],u[1]),p=this.nomes(u[0],u[1])[u[2]];if(u[2]<0)return '<b>O tempo acabou!</b> Era '+esc(x.certo[1])+'.';return u[3]?'<b>'+(u[0]===2?'Golaço! Vale dois.':'Gol!')+'</b> '+esc(x.certo[1])+' '+this.frase(x.pede)+'.':'<b>Defendeu!</b> '+esc(p[1])+' '+this.falha(p,x.pede)+'. Era '+esc(x.certo[1])+'.'},
 barra(){
  const e=this.alternadas(),n=5+e,u=s.ult,bolas=l=>'<span class="bo-bolas">'+Array.from({length:n},(_,i)=>'<i class="'+(l[i]==null?'':l[i]>1?'gol dois':l[i]?'gol':'fora')+'"></i>').join('')+'</span>';
  const lado=(t,x,l,cor)=>'<div role="img" aria-label="'+t+': '+x+(x===1?' gol':' gols')+'"><small>'+t+'</small>'+placa(x,cor)+bolas(l)+'</div>';
  return '<div class="bo-duelo">'+lado('Você',this.gols(),s.lances.map(x=>x[3]?M.VALE[x[0]]:0),'gema')+lado('Rival',this.rival(),[...g.rival,...g.alt.slice(0,e)],'')+'</div>'+(s.done?'':'<p class="bo-fala" role="status">'+(u?this.fala(u)+' ':'')+(this.extra()?(g.alt[s.lances.length-5]?'Alternadas: o rival fez. Com um, segue; no ângulo, você ganha.':'Alternadas: o rival perdeu. Faça e ganhe.'):u?'':'Com '+(this.rival()+1)+' gols você ganha direto; com '+this.rival()+', vai para as alternadas.')+'</p>'+(s.aberto!=null&&!s.parou?botao('paradinha','Paradinha: trocar de canto'):''))
 },
 tela(){
  novaTela(()=>{this.bola=null});
  if(s.done)return [this.barra(),'<div class="bo-fim"><h3>Suas cobranças</h3>'+(s.lances.length?'<div class="av-lista">'+s.lances.map(([c,v,i,ok])=>{const x=this.q(c,v),l=this.nomes(c,v);return '<button class="av-linha '+(ok?'certo':'errado')+'" data-a="ficha" data-v="'+(c*100+v)+'">'+this.marcas(x.pede)+busto(x.certo[0])+'<b>'+nomeCheio(x.certo)+'<small>'+CANTO[c]+', '+l.length+' nomes: '+this.frase(x.pede)+(ok?'':i<0?'. O tempo acabou':'. Você foi de '+nomeCheio(l[i])+', que '+this.falha(l[i],x.pede))+'</small></b><em>'+(ok?c===2?'Vale 2':'Gol':'Defendeu')+'</em></button>'}).join('')+'</div><p class="ga-nota">Toque numa cobrança para ver a carreira e a fonte.</p>':'<p class="ga-nota">Você não bateu nenhuma.</p>')+'</div>'];
  const a=s.aberto,b=this.bola,gol='<div class="bo-gol'+(a!=null?' mirando':'')+'"><div class="bo-rede" aria-hidden="true"></div><canvas class="bo-goleiro'+(b?' pula'+b[0]:'')+'" width="44" height="40" aria-hidden="true"></canvas>'+(b?'<i class="bo-bola b'+b[0]+(b[1]?' dentro':' pega')+'" aria-hidden="true"></i>':'');
  if(a==null)return [this.barra(),gol+'<div class="bo-cantos">'+[0,1,2].map(c=>{const v=s.vez[c],q=M.quantos(c,v),p=s.parou&&s.parou[0]===c&&s.parou[1]===v,x=this.q(c,v).pede,y=this.q(c,v+1).pede,um=t=>curto(D.clubes[t[0][0]]);
   return '<button class="bo-canto c'+c+(p?' visto':'')+'" data-a="canto" data-v="'+c+'" '+(b?'disabled':'')+' aria-label="'+CANTO[c]+': '+this.frase(x)+', '+q+' nomes'+(c===2?', vale dois':'')+(p?', você já viu':'')+'. Depois: '+this.frase(y)+', '+M.quantos(c,v+1)+' nomes"><em>'+CANTO[c]+(c===2?' <u>vale 2</u>':'')+'</em>'+(x.length>1?this.pedidos(x):'<span class="bo-clube">'+this.marca(x[0])+'<b>'+esc(um(x))+'</b></span>')+'<strong>'+q+' nomes</strong>'+(p?'<small>você já viu</small>':'')+'<span class="bo-depois"><small>Depois vem</small>'+(y.length>1?this.pedidos(y):'<span class="bo-prox">'+this.marca(y[0])+'<b>'+esc(um(y))+'</b></span>')+'<small>'+M.quantos(c,v+1)+' nomes</small></span></button>'}).join('')+'</div></div>'];
  // A pergunta fica grande, em cima dos nomes, até o chute.
  const x=this.q(a,s.vez[a]).pede,l=this.nomes(a,s.vez[a]);
  return [this.barra(),gol+'<div class="bo-pergunta'+(x.length>1?' tripla':'')+'" role="status">'+this.marcas(x)+'<p><small>'+CANTO[a]+(a===2?', vale dois':'')+', '+l.length+' nomes. Só um serve.</small><b>Quem '+this.frase(x)+'?</b></p>'+(comTempo()?'<strong class="bo-seg" id="bo-seg" role="timer" aria-label="segundos">'+this.seg()+'</strong><span class="bo-relogio" aria-hidden="true"><i></i></span>':'')+'</div><div class="bo-nomes n'+l.length+'">'+l.map((p,i)=>'<button class="bo-nome'+tamanho(p[1])+'" data-a="chutar" data-v="'+i+'">'+rosto(p[0])+'<span><b>'+esc(p[1])+'</b>'+nasc(p)+'</span></button>').join('')+'</div></div>']
 },
 depois(){
  const c=$('.bo-goleiro');if(c)goleiroPixel(c,this.bola?this.bola[1]?'triste':'pega':s.aberto!=null?'pronto':'normal');
  if(s.aberto!=null&&!s.done&&!this.bola&&comTempo())this.contar();
  // Recarregou no meio da última cobrança: ela já estava decidida.
  if(!s.done&&!this.bola&&s.lances.length){const f=this.fim();if(f!=null)espera(()=>terminar(f===1),0)}
 },
 // O relógio da cobrança. Com uma janela aberta ou a aba escondida, ele espera.
 seg:()=>Math.max(0,Math.ceil((s.resta??TEMPO_BO)/1000)),
 contar(){
  s.resta??=TEMPO_BO;let ant=performance.now(),grava=0;const b=$('.bo-relogio i');if(b)b.style.transform='scaleX('+s.resta/TEMPO_BO+')';
  relogio(setInterval(()=>{
   const t=performance.now(),d=Math.min(400,t-ant);ant=t;if(s.done||s.aberto==null||this.bola||modal.open||document.hidden)return;
   s.resta-=d;grava+=d;if(s.resta<=0)return this.chutar(-1);if(grava>900){grava=0;save()}
   const n=$('#bo-seg'),b=$('.bo-relogio i'),x=''+this.seg();if(n&&n.textContent!==x){n.textContent=x;n.classList.toggle('acaba',s.resta<=5000)}if(b)b.style.transform='scaleX('+s.resta/TEMPO_BO+')'
  },100))
 },
 canto(c){if(s.done||s.aberto!=null||this.bola)return;s.aberto=c;s.ult=null;s.resta=TEMPO_BO;salva('.bo-nome')},
 paradinha(){if(s.aberto==null||s.parou||s.done)return;const c=s.aberto;s.parou=[c,s.vez[c]];s.aberto=null;salva('.bo-canto[data-v="'+c+'"]');toast('Paradinha! Escolha outro canto.')},
 chutar(i){
  const c=s.aberto;if(c==null||s.done||this.bola)return;const v=s.vez[c],p=this.nomes(c,v)[i];if(!p&&i!==-1)return;const ok=!!p&&p[0]===this.q(c,v).certo[0],u=[c,v,i,ok?1:0];
  s.lances.push(u);s.vez[c]++;s.aberto=null;s.ult=u;const f=this.fim();this.bola=[c,ok];salva();
  espera(()=>{this.bola=null;if(f!=null)return terminar(f===1);redesenhar('.bo-canto[data-v="'+c+'"]')},f==null?1050:1500)
 },
 // null = segue; 1 = ganhou; 0 = perdeu
 fim(){
  const n=s.lances.length,eu=this.gols(),r=g.rival.reduce((a,b)=>a+b,0);
  if(n<=5){if(eu>r)return 1;if(eu+2*(5-n)<r)return 0;return n<5||eu===r?null:0}
  const u=s.lances.at(-1),f=u[3]?M.VALE[u[0]]:0,o=g.alt[n-6];if(f>o)return 1;if(f<o)return 0;return n>=M.FUNDO?0:null
 },
 ficha(a){const x=this.q(Math.floor(a/100),a%100);fichaCarreira(x.certo,x.pede.map(c=>c[0]))},
 tecla(e){const q=+e.key;if(s.aberto==null){if(q>=1&&q<=3)this.canto(q-1)}else if(q>=1&&q<=9)this.chutar(q-1);else if(e.key.toLowerCase()==='p')this.paradinha()},
 pontos(){return this.gols()},quase(){return this.rival()-this.gols()<=1},letreiro(){return this.gols()+' a '+this.rival()},
 resultado(){const eu=this.gols(),r=this.rival(),a=s.lances.length>5?' nas alternadas':'';return s.win?[s.lances.every(x=>x[3])?'Não perdeu nenhum!':'Classificado!',eu+' a '+r+a+'.']:[s.desistiu?'Partida encerrada.':'O goleiro levou a melhor.',eu+' a '+r+' para o rival'+a+'.']},
 partilha(){return (s.win?'Ganhei':'Perdi')+' por '+this.gols()+' a '+this.rival()+(s.lances.length>5?' nas alternadas':'')+'\n'+s.lances.map(x=>(x[3]?x[0]===2?'⚽⚽':'⚽':'🧤')+SETA[x[0]]).join(' ')}
});
Novos.juntar([avessas,penal],'<h3>Grid às Avessas e Bate Onde?</h3><p>Só com quem jogou no Fluminense de '+TIME.ini+' a '+TIME.fim+'. No lugar dos clubes entram critérios: década, ano, título, técnico, companheiro, posição, marca, origem e os outros clubes grandes da carreira. Anos, jogos, gols e títulos são do DataFlu; companheiro e técnico só contam com ficha de jogo que prove. Quem está em dúvida num critério não aparece naquele desafio.</p>')
})();
