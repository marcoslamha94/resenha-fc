// Stop da Resenha, Entrosamento, Envelope Fechado, Vestiário e Pirâmide (índices 44 a 48), sempre no fim da lista, para nenhum índice antigo mudar.
// Regras, sorteio, dificuldade e textos são os de zz_claude_prototipos_3, sem mudança. O sorteio (motores-cinco.js) e os dados de cada jogo só baixam quando ele é aberto.
// Aqui ficam a tela e a partida. Cada tela devolve duas partes: a barra de cima e a cena. O estilo está no zz_claude_cinco.css.
(()=>{
const {plural,botao,espera,redesenhar,salva,terminar,tremer,pendurar,cadaUm,arrastavel,relogio}=Novos.pecas;
let M=null,D=null,dona=null;
// Decisões do Marcos, de 24/12/2026: Pirâmide por posição, do 1º ao 10º, e não por fileira; dúvida que vale zero no Stop; passagens de gols contestadas fora do Envelope e da Pirâmide.
// Valem no treino já, e no desafio do dia a partir de 25/12/2026. As listas estão em zz_claude_novos/cinco-fora.js (zz_claude_gerar_cinco_fora.py); os dados dos jogos continuam inteiros.
const nova=()=>typeof mode==='undefined'||mode!=='dia'||dateKey()>='2026-12-25',FORA=()=>window.DADOS_NOVOS['cinco-fora'],filtrados={};
function dadosDe(id){
 const D=window.DADOS_NOVOS[id];if(id!=='envelope-fechado'||!nova())return D;
 return filtrados[id]??=(()=>{const f=new Set(FORA().envelope.map(x=>x[0]+x[1]));return {...D,gente:D.gente.filter(p=>!f.has(p[0]+p[4]))}})()
}
// A Pirâmide por posição tem sorteio próprio (motor-piramide-2.js), com mais distância entre um e o seguinte.
let exata=null;const motorDe=id=>id==='piramide'&&nova()?exata??=window.DADOS_NOVOS['motor-piramide-2'](M,FORA()):M;
// O treino usa números fora da faixa do calendário, como no protótipo: nunca repete o desafio de um dia.
const sorteio=(id,f)=>n=>{M=window.DADOS_NOVOS['motores-cinco'];D=dadosDe(id);const q=mode==='dia'?n:n+1e5,x=motorDe(id)[f](D,q);x.n=q;return x};
const jogo=(id,motor,o)=>Object.assign(o,{id,versao:1,toqueDoDedo:true,classe:'c5-jogo c5-'+id,arquivos:[id,'motores-cinco',...(/stop|envelope|piramide/.test(id)?['cinco-fora']:[]),...(id==='piramide'?['motor-piramide-2']:[])],sortear:sorteio(id,motor)});
// dona: a partida que está na tela. Quando ela troca, o que é só da tela recomeça.
const novaTela=f=>{if(dona!==s){dona=s;soltaMao();f?.()}};

// ---------- o que os cinco usam
const POSICAO={gol:'Goleiro',zag:'Zagueiro',lat:'Lateral',mei:'Meio-campo',ata:'Atacante'};
const NOPAIS={Argentina:'na Argentina',Uruguai:'no Uruguai',Paraguai:'no Paraguai',Espanha:'na Espanha','Itália':'na Itália',Portugal:'em Portugal',Inglaterra:'na Inglaterra','França':'na França',Alemanha:'na Alemanha',Turquia:'na Turquia','Rússia':'na Rússia','Ucrânia':'na Ucrânia','Japão':'no Japão',China:'na China','Coreia do Sul':'na Coreia do Sul','Arábia Saudita':'na Arábia Saudita','Emirados Árabes Unidos':'nos Emirados Árabes',Catar:'no Catar','México':'no México','Estados Unidos':'nos Estados Unidos'};
const FEMININO=new Set(['Ponte Preta','Chapecoense']),no=n=>(FEMININO.has(n)?'na ':'no ')+n,onde=([q,n])=>q==='p'?NOPAIS[n]:no(n);
const curto=n=>n==='Emirados Árabes Unidos'?'Emirados Árabes':n;
// Quem foi unido a outra ficha na base continua com o número antigo no sorteio; a foto, a idade e a ficha saem pelo número de hoje.
const hoje=id=>(typeof UNIDOS==='undefined'?0:UNIDOS[id])||id,idade=p=>p[2]?idadeDe(hoje(p[0]),p[2]):'';
const nasc=p=>p[2]?'<small class="nasc">'+idade(p)+'</small>':'',nomeCheio=p=>esc(p[1])+(p[2]?'<span> ('+idade(p)+')</span>':'');
const periodo=(a,b)=>a===b?''+a:a+' a '+(b||'hoje');   // b = 0: ainda está no clube
// Nome com palavra comprida sai um pouco menor, para não partir nem vazar do cartão.
const tamanho=n=>{const m=Math.max(...n.split(/[\s-]/).map(w=>w.length));return m>11?' longo2':m>8?' longo':''};
const eLista=l=>l.join(', ').replace(/, ([^,]*)$/,' e $1');
// Durante a partida, só o rosto: a camisa entrega o clube. Depois da resposta, a foto aberta.
const rosto=p=>foto(p[0],'jogo','h'),busto=p=>foto(p[0],'aberta','h');
// Emblemas: a função única do site. O nome do clube ou do país está sempre escrito perto.
const brasao=n=>'<span class="so-escudo" aria-hidden="true">'+clubeComEscudo(n,'')+'</span>',bandeira=n=>'<span class="so-bandeira" aria-hidden="true">'+comEmblema('pais',n,'')+'</span>';
const GLOBO='<span class="so-bandeira" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#1f4e9e"/><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-7 6-7 14 0 20 7-6 7-14 0-20" fill="none" stroke="#fff" stroke-width="1.6"/></svg></span>';
const marca=([q,n])=>q==='c'?brasao(n):q==='p'?bandeira(n):GLOBO;
const TM='https://www.transfermarkt.com/-/',FONTE=f=>typeof f==='number'?link(TM+'transfers/spieler/'+f,'Transfermarkt'):f?link(f,f.includes('wikidata')?'Wikidata':f.includes('wikipedia')?'Wikipédia':'fonte'):'',GOLS=f=>typeof f==='number'&&f?link(TM+'leistungsdatendetails/spieler/'+f,'fonte'):FONTE(f);
const urlDe=f=>typeof f==='number'?TM+'transfers/spieler/'+f:f;
const inteira=id=>isHB&&byId[hoje(id)]?'<p><button class="text" onclick="profile('+hoje(id)+')">Ver a carreira inteira</button></p>':'';
// Ficha com o que o jogo sabe do jogador. texto e fonte já chegam em HTML.
const fichaDe=(p,texto,fonte)=>openBox(esc(p[1]),fotoFicha(p[0],p[1],idade(p),'h')+'<p>'+texto+'</p>'+(fonte?'<p>Conferir: '+fonte+'.</p>':'')+inteira(p[0]));

// ---------- peças: tocar numa e depois no lugar, em qualquer ordem, ou arrastar. post[lugar] = peça ou null.
let mao=null,vaga=null;
function soltaMao(){mao=null;vaga=null}
function por(post,p,a){const b=post.indexOf(p),o=post[a];if(b===a)return;post[a]=p;if(b>=0)post[b]=o??null}
const tirar=(post,p)=>{const b=post.indexOf(p);if(b>=0)post[b]=null};
// Tocar de novo na peça já posta devolve ela. As duas dizem se algo mudou de lugar.
function tocaLugar(post,a){
 const p=post[a];if(mao==null){if(p!=null){mao=p;vaga=null}else vaga=vaga===a?null:a;return false}
 const q=mao;soltaMao();if(q===p)tirar(post,p);else por(post,q,a);return true
}
function tocaPeca(post,p){if(vaga!=null){const a=vaga;soltaMao();por(post,p,a);return true}mao=mao===p?null:p;return false}
const lugarDe=a=>'[data-a="lugar"][data-v="'+a+'"]';
const mudou=(x,a)=>{if(!x)return redesenhar();salva(a==null?undefined:lugarDe(a));if(a!=null)pendurar($(lugarDe(a)))};
const pecas=j=>cadaUm('#palco [data-peca]',b=>{const p=+b.dataset.peca;arrastavel(b,b,n=>b.contains(n)?null:n.closest('[data-lugar]')||(n.id==='palco'?n:null),a=>{soltaMao();j.soltar(p,a.dataset.lugar===undefined?-1:+a.dataset.lugar)})});
const naMao=(a,p)=>vaga===a||mao!=null&&mao===p?' c5-mao':'';
// Setas andam pelos lugares; o Enter, em cima de um botão, já é o clique dele.
function setas(e,n){const a=document.activeElement,v=a?.dataset?.a==='lugar'?+a.dataset.v:-1,d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();$(lugarDe(v<0?0:(v+d+n)%n))?.focus()}}
const emBotao=()=>/^(BUTTON|A|SUMMARY)$/.test(document.activeElement?.tagName);
const contagem=(n,um,varios)=>'<div class="c5-conta">'+placa(n)+'<span>'+(n===1?um:varios)+'</span></div>',fala=t=>'<p class="c5-fala" role="status">'+t+'</p>';

// ---------- 44. Stop da Resenha
const stop=jogo('stop-da-resenha','stop',{nome:'Stop da Resenha',unidade:0,medida:' pontos',
 chamada:'Uma letra, seis colunas e a hora de gritar.',
 regra:'Ache um jogador com a letra do dia para cada coluna e grite STOP quando quiser. <b>Cada coluna certa vale 10; a errada tira 10; os segundos que sobrarem entram na conta.</b> Meta: 70.',
 passos:['Uma coluna fica acesa. Toque nas letras até o nome aparecer e toque nele: a próxima coluna acende sozinha.','Cada nome só vale em uma coluna. Se ele servir em outra, mude de lugar: toque na outra coluna e escolha de novo.','O STOP abre com quatro colunas preenchidas. Os segundos só contam se quatro estiverem certas.','Só aparecem as letras que levam a alguém. Se o nome não estiver no banco, toque em “Não achei”: o tempo gasto com ele volta, até três vezes.','Se o banco não tiver como confirmar um nome, ele não tira ponto, e depois do STOP você pode trocar sem relógio.'],
 teclado:'No computador: digite o nome; Enter escolhe o primeiro da lista; Tab ou os números 1 a 6 mudam de coluna; Esc apaga.',
 fonte:'Vale quem tem vínculo com o clube, ou com um clube do país, registrado no banco. Só tira ponto quem tem carreira sem lacuna conhecida e nunca passou por lá.',
 inicio(){Object.assign(s,{ate:0,post:Array(6).fill(null),col:0,txt:'',desde:0,volta:3,fase:'espera',resto:0,troca:[]})},
 gente(){return g.gente??=g.nomes.filter(p=>!D.fora?.includes(p[0]))},
 rot:i=>D.tipos[g.colunas[i]],
 quem(i){return s.post[i]==null?null:this.porId(s.post[i])},
 porId(id){return g.nomes.find(p=>p[0]===id)},
 cheias:()=>s.post.filter(x=>x!=null).length,
 falta:()=>Math.max(0,Math.ceil((s.ate-Date.now())/1000)),
 // O banco tem um registro dele lá, sem jogo que prove: não soma nem tira.
 semProva:(p,t)=>nova()&&FORA().stop.some(([id,[q,n]])=>id===p[0]&&q===D.tipos[t][0]&&n===D.tipos[t][1]),
 vale(p,t){const v=M.vale(p,t);return v<0&&this.semProva(p,t)?0:v},
 prefixo:()=>M.norm(g.letra)+s.txt,
 // As letras e a busca usam os nomes e apelidos do protótipo; a tela mostra o nome do site.
 serve(p,t){return M.nomesDe(D,p).find(x=>M.norm(x).startsWith(t))},
 lista(){const t=this.prefixo();return this.gente().filter(p=>this.serve(p,t))},
 letras(){const t=this.prefixo(),c=new Set();for(const p of this.gente())for(const x of M.nomesDe(D,p)){const q=M.norm(x);if(q.startsWith(t)&&q[t.length])c.add(q[t.length])}return [...c].sort()},
 mostra(){const l=this.lista(),t=this.prefixo(),e=l.filter(p=>M.nomesDe(D,p).some(x=>M.norm(x)===t));return l.length<=8||t.length>=4?[...e,...l.filter(p=>!e.includes(p))].slice(0,10):e},
 barra(){
  if(s.done)return '';const q=this.cheias(),letra=placa(g.letra,'gema');
  if(s.fase==='espera')return '<div class="st-letra">'+letra+'<p>São seis colunas e '+M.RELOGIO+' segundos. O relógio só começa quando você quiser.</p></div>'+botao('comecarJa','Valendo!','primary');
  if(s.fase==='troca')return '<div class="st-letra">'+letra+'<p role="status">O relógio parou em '+s.resto+' s. O banco não tem como confirmar '+(s.troca.length===1?'a coluna acesa':'as colunas acesas')+'. Troque com calma ou deixe assim.</p></div>'+botao('fechar','Fechar a conta','primary');
  return '<div class="st-letra">'+letra+'<div class="st-relogio'+(this.falta()<=10?' acaba':'')+'" role="timer"><b id="st-seg">'+this.falta()+'</b><small>segundos</small></div><div class="st-cheias"><b>'+q+'</b><small>de 6 colunas</small></div></div>'+botao('stop',q<M.MINIMO_STOP?'STOP abre com '+M.MINIMO_STOP+' colunas':'STOP!','primary'+(q<M.MINIMO_STOP?'':' st-grita'),q<M.MINIMO_STOP?'disabled':'')
 },
 tela(){
  novaTela(()=>{this.pulou=false});const f=s.done;
  if(s.fase==='espera'&&!f)return [this.barra(),'<div class="c5-chao"><div class="st-colunas st-tampadas" aria-hidden="true">'+'<div class="st-coluna"><i>?</i></div>'.repeat(6)+'</div></div>'];
  const cols='<div class="st-colunas">'+g.colunas.map((t,i)=>{const p=this.quem(i),v=p?this.vale(p,t):null,tr=s.fase==='troca'&&s.troca.includes(i),cor=f?p?v>0?' certo':v<0?' errado':' neutro':' nada':'',pts=f?p&&v>0?'+10':p&&v<0?'−10':'0':'';
   return '<button class="st-coluna'+(!f&&s.col===i?' acesa':'')+cor+(p?' cheia':'')+'" data-a="'+(f?'ver':'coluna')+'" data-v="'+i+'"'+(!f&&s.fase==='troca'&&!tr||f&&!p?' disabled':'')+(f?'':' aria-pressed="'+(s.col===i)+'"')+'><span class="st-cab">'+marca(D.tipos[t])+'<em>'+esc(curto(D.tipos[t][1]))+'</em></span>'+(p?(f?busto:rosto)(p):'')+'<b class="'+(p?tamanho(p[1]).trim():'')+'">'+(p?esc(p[1]):f?'em branco':'')+'</b>'+(p?nasc(p):'')+(pts?'<strong>'+pts+'</strong>':'')+'</button>'}).join('')+'</div>';
  if(f){
   const ex=g.colunas.map((t,i)=>[t,this.gente().filter(x=>x[4].includes(t)&&x!==this.quem(i)).slice(0,3)]);
   return ['','<div class="c5-chao">'+cols+'<h3>Quem também servia</h3><div class="c5-lista">'+ex.map(([t,l])=>'<div class="c5-linha">'+marca(D.tipos[t])+'<b>'+l.map(p=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(urlDe(p[6]))+'">'+nomeCheio(p)+'</a>').join(', ')+'<small>'+esc(D.tipos[t][1])+'</small></b></div>').join('')+'</div><p class="c5-nota">Cada nome leva à ficha dele na fonte. Toque numa coluna para ver o que o banco diz da sua resposta.</p></div>']
  }
  const l=this.mostra(),n=this.lista().length,t=this.prefixo();
  const teclas='<div class="st-digita"><div class="st-visor" role="status"><span>'+g.letra+s.txt.toUpperCase()+'<i></i></span><small>'+(l.length?l.length===1?'Toque no nome':'Toque num dos nomes':n+' nomes. Mais uma letra')+'</small><button class="st-tecla st-apaga" data-a="apagar" aria-label="Apagar letra" '+(s.txt?'':'disabled')+'>⌫</button></div>'+
   (l.length?'<div class="st-nomes">'+l.map(p=>{const a=this.serve(p,t),igual=M.norm(p[1]).startsWith(t),ja=s.post.indexOf(p[0]);return '<button class="st-nome" data-a="pega" data-v="'+p[0]+'">'+rosto(p)+'<span><b>'+esc(igual?p[1]:a)+'</b><small>'+esc([igual?'':p[1],idade(p),p[2]?POSICAO[p[3]]||'':'',ja>=0?'está em '+curto(this.rot(ja)[1]):''].filter(Boolean).join(', '))+'</small></span></button>'}).join('')+'</div>':'')+
   '<div class="st-teclado">'+this.letras().map(q=>'<button class="st-tecla" data-a="tocou" data-v="'+(q.charCodeAt(0)-97)+'">'+q.toUpperCase()+'</button>').join('')+'</div>'+
   (s.fase==='valendo'&&s.txt?'<button class="text st-nao" data-a="naoAchei" '+(s.volta?'':'disabled')+'>Não achei meu nome'+(s.volta?'':' (acabaram as devoluções)')+'</button>':'')+'</div>';
  return [this.barra(),'<div class="c5-chao">'+cols+teclas+'</div>']
 },
 // O relógio é a hora marcada para acabar: recarregar a página não devolve tempo nem para a contagem.
 depois(){if(s.fase==='valendo'&&!s.done)relogio(setInterval(()=>{if(!s||s.fase!=='valendo'||s.done)return;const f=this.falta(),e=$('#st-seg');if(e&&e.textContent!==''+f){e.textContent=f;e.parentNode.classList.toggle('acaba',f<=10)}if(!f)this.stop(undefined,true)},200))},
 comecarJa(){if(s.fase!=='espera')return;s.fase='valendo';s.ate=Date.now()+M.RELOGIO*1000;salva('.st-coluna')},
 coluna(i){if(s.done||s.fase==='espera'||s.fase==='troca'&&!s.troca.includes(i))return;s.col=i;s.txt='';s.desde=0;salva()},
 tocou(v){this.letra(String.fromCharCode(97+v))},
 letra(q){if(s.fase!=='valendo'&&s.fase!=='troca')return;if(!this.letras().includes(q)){if(this.lista().length)this.semNome(g.letra+(s.txt+q).toUpperCase());return}if(!s.txt)s.desde=Date.now();s.txt+=q;salva()},
 apagar(){if(s.txt){s.txt=s.txt.slice(0,-1);salva()}},
 semNome(t){const d=this.devolve();s.txt='';s.desde=0;salva();toast('“'+t+'” não está no banco.'+(d?' Devolvi '+d+' s.':''))},
 naoAchei(){if(s.volta)this.semNome(g.letra+s.txt.toUpperCase())},
 // O tempo gasto com um nome que o banco não tem volta para o relógio.
 devolve(){if(s.fase!=='valendo'||!s.volta||!s.desde)return 0;const d=Math.min(10,Math.round((Date.now()-s.desde)/1000));s.ate+=d*1000;s.volta--;return d},
 pega(id){
  const p=this.porId(id);if(!p||s.done)return;const j=s.post.indexOf(p[0]);
  if(s.fase==='troca'&&j>=0&&j!==s.col)return toast('Esse nome já está em outra coluna.');
  if(j>=0)s.post[j]=null;const c=s.col;s.post[c]=p[0];s.txt='';s.desde=0;
  const v=(s.fase==='troca'?s.troca:[0,1,2,3,4,5]).filter(i=>s.post[i]==null);
  if(s.fase!=='troca'&&v.length)s.col=v.find(i=>i>s.col)??v[0];salva();pendurar($('[data-a="coluna"][data-v="'+c+'"]'));if(j>=0&&j!==c)toast(p[1]+' mudou de coluna.')
 },
 stop(_,acabou){
  if(s.fase!=='valendo'||!acabou&&this.cheias()<M.MINIMO_STOP)return;
  s.resto=acabou?0:this.falta();s.txt='';
  s.troca=g.colunas.map((t,i)=>s.post[i]!=null&&this.vale(this.quem(i),t)===0?i:-1).filter(i=>i>=0);
  if(s.troca.length&&this.contas().pontos<M.META_STOP){s.fase='troca';s.col=s.troca[0];return salva()}
  this.fechar()
 },
 fechar(){s.fase='fim';terminar(this.contas().pontos>=M.META_STOP)},
 contas(){const v=g.colunas.map((t,i)=>{const p=this.quem(i);return p?this.vale(p,t):0}),c=v.filter(x=>x>0).length,e=v.filter(x=>x<0).length;return {certas:c,erradas:e,pontos:Math.max(0,(c-e)*M.PONTO+(c>=M.MINIMO_STOP?s.resto:0))}},
 ver(i){
  const p=this.quem(i),t=g.colunas[i];if(!p)return;const v=this.vale(p,t),o=esc(onde(D.tipos[t]));
  fichaDe(p,v===2?'Tem jogo comprovado '+o+'.':v===1?'Tem vínculo '+o+' registrado no banco, sem jogo que prove. Na dúvida, valeu.':v===0&&this.semProva(p,t)?'O banco tem um registro dele '+o+', sem jogo que prove. Não somou nem tirou ponto.':v===0?'O banco não confirma passagem '+o+', mas a ficha dele tem lacuna. Não somou nem tirou ponto.':'Carreira sem lacuna conhecida, e nenhuma passagem '+o+'.',FONTE(p[6]))
 },
 tecla(e){
  const q=e.key,naBarra=document.activeElement?.closest?.('.crumb');
  if(naBarra&&(q==='Enter'||q==='Tab'||q===' '))return;
  if(s.fase==='espera'){if(q==='Enter'){e.preventDefault();this.comecarJa()}return}
  if(q==='Backspace'){e.preventDefault();return this.apagar()}
  if(q==='Escape'){s.txt='';s.desde=0;return salva()}
  if(q==='Tab'){e.preventDefault();const l=s.fase==='troca'?s.troca:[0,1,2,3,4,5],i=l.indexOf(s.col);return this.coluna(l[(i+(e.shiftKey?l.length-1:1))%l.length])}
  if(q==='Enter'){e.preventDefault();const l=this.mostra();if(l.length)return this.pega(l[0][0]);if(!s.txt)return s.fase==='troca'?this.fechar():this.stop();return}
  if(q>='1'&&q<='6')return this.coluna(+q-1);
  // Quem digita o nome inteiro começa pela letra do dia, que já está na tela: ela é pulada uma vez.
  const c=M.norm(q);if(q.length===1&&/^[a-z]$/.test(c)){e.preventDefault();if(!s.txt&&c===M.norm(g.letra)&&!this.pulou){this.pulou=true;return}this.pulou=!!s.txt;this.letra(c)}
 },
 sobra(c){return c.certas>=M.MINIMO_STOP?s.resto:0},
 frase(c){return plural(c.certas,'coluna certa','colunas certas')+(c.erradas?', '+plural(c.erradas,'errada','erradas'):'')+' e '+plural(this.sobra(c),'segundo','segundos')+'.'},
 pontos(){return this.contas().pontos},quase(){return this.pontos()>=M.META_STOP-10},letreiro(){return this.pontos()+' pontos'},
 resultado(){const c=this.contas();return s.win?[c.certas===6?'Stop completo!':'Stop na hora certa!',c.pontos+' pontos: '+this.frase(c)]:[s.desistiu?'Partida encerrada.':c.pontos>=M.META_STOP-10?'Faltou pouco.':'Hoje não deu.',c.pontos+' pontos, de '+M.META_STOP+': '+this.frase(c)]},
 partilha(){const c=this.contas();return 'Letra '+g.letra+': '+c.pontos+' pontos, com '+this.sobra(c)+' s de sobra\n'+g.colunas.map((t,i)=>{const p=this.quem(i);if(!p)return '⬜';const v=this.vale(p,t);return v>0?'🟩':v<0?'🟥':'⬜'}).join('')}
});

// ---------- 45. Entrosamento
const CARTOLA='https://github.com/henriquepgomide/caRtola';
const entrosamento=jogo('entrosamento','entrosa',{nome:'Entrosamento',unidade:10,
 chamada:'Dez linhas. Só acende quem já jogou junto.',
 regra:'Monte o time de sete. <b>Cada linha acende se os dois que ela liga já jogaram juntos.</b> Acenda as dez. As luzes só aparecem quando você apita.',
 passos:['São nove jogadores para sete posições: dois ficam no banco.','Arraste o jogador, ou toque nele e depois na posição.','Você tem três apitos. A cada apito, as dez linhas mostram se aquela dupla já jogou junto.','O que você testou fica anotado: se a mesma dupla cair em outra linha, a luz já aparece.','Quem tem mais linhas precisa ter jogado com mais gente. Qualquer time com as dez acesas vale.'],
 teclado:'No computador: teclas 1 a 9 pegam o jogador, setas andam pelas posições, Enter coloca e A apita.',
 fonte:'“Jogaram juntos” quer dizer mesma rodada do Brasileirão, pelo mesmo clube, de 2014 em diante (dados do caRtola). Nenhuma dupla do dia está em dúvida no banco. Seleção não conta.',
 inicio(){Object.assign(s,{post:Array(7).fill(null),apitos:[],sei:{}})},
 p:q=>D.gente[g.oito[q]],
 junto:(a,b)=>M.ligacao(D,g.oito[a],g.oito[b])===2,
 par:(a,b)=>Math.min(a,b)*9+Math.max(a,b),
 prova(a,b){const l=M.provaDe(D,g.oito[a],g.oito[b]),r=[];if(!l)return '';for(let q=2;q<l.length;q+=4)r.push(D.clubes[l[q]]+', '+periodo(l[q+1],l[q+2])+', '+plural(l[q+3],'rodada','rodadas'));return r.join('; ')},
 acesas(post){return g.forma.l.filter(([x,y])=>post[x]!=null&&post[y]!=null&&this.junto(post[x],post[y])).length},
 barra(){
  if(s.done)return '';const r=M.APITOS-s.apitos.length,u=s.apitos.at(-1),falta=s.post.filter(x=>x==null).length;
  return '<div class="c5-conta">'+placa(r)+'<span>'+(r===1?'apito':'apitos')+'</span>'+s.apitos.map(x=>placa(x+'<small>/10</small>','gema')).join('')+'</div>'+fala(u!=null?'<b>'+plural(u,'linha acesa','linhas acesas')+' de dez.</b> '+(r===1?'Último apito.':'Troque quem ficou no escuro.'):'Comece pela posição com mais linhas: é de quem jogou com mais gente.')+botao('apitar',falta?'Faltam '+falta:'Apitar','primary',falta?'disabled':'')
 },
 tela(){
  novaTela();
  const f=s.done,post=f&&!s.win?g.certos[0]:s.post,F=g.forma,Y=y=>50+(y-50)*.9;   // um pouco mais para dentro do campo: o cartão de baixo não sai dele
  const linhas=F.l.map(([x,y])=>{const a=post[x],b=post[y],q=a!=null&&b!=null?this.par(a,b):-1,e=f?(this.junto(a,b)?1:0):q>=0?s.sei[q]:undefined,[x1,y1]=F.xy[x],[x2,y2]=F.xy[y];return '<line class="'+(e===1?'acesa':e===0?'apagada':'')+'" x1="'+x1+'" y1="'+Y(y1)+'" x2="'+x2+'" y2="'+Y(y2)+'"/>'}).join('');
  const campo='<div class="en-campo"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+linhas+'</svg>'+F.xy.map(([x,y],i)=>{const q=post[i],n=F.l.filter(l=>l.includes(i)).length,p=q==null?null:this.p(q);
   return '<button class="en-pos'+(p?'':' vazia')+naMao(i,q)+'" style="left:'+x+'%;top:'+Y(y)+'%" data-lugar="'+i+'" '+(p&&!f?'data-peca="'+q+'"':'')+' data-a="lugar" data-v="'+i+'" aria-label="Posição '+(i+1)+', '+n+' linhas: '+(p?esc(p[1]):'vazia')+'">'+(p?(f?busto:rosto)(p)+'<span><b class="'+tamanho(p[1]).trim()+'">'+esc(p[1])+'</b>'+nasc(p)+'</span>':'<i>'+n+'<small>linhas</small></i>')+'</button>'}).join('')+'</div>';
  if(f)return ['','<div class="c5-chao">'+campo+'<p class="c5-nota">'+(s.win?'Seu time, com as dez linhas acesas.':'Um time que acendia as dez linhas.')+' Toque em um jogador para conferir a carreira.</p><h3>Onde jogaram juntos</h3><div class="c5-lista">'+F.l.map(([x,y])=>'<div class="c5-linha"><span class="en-par">'+busto(this.p(post[x]))+busto(this.p(post[y]))+'</span><b>'+nomeCheio(this.p(post[x]))+' e '+nomeCheio(this.p(post[y]))+'<small>'+esc(this.prova(post[x],post[y]))+'</small></b></div>').join('')+'</div><p class="c5-nota">Fonte das rodadas: '+link(CARTOLA,'caRtola')+'.</p></div>'];
  const sei=this.acesasJa();
  return [this.barra(),'<div class="c5-chao"><div class="c5-duas">'+campo+'<div class="c5-bandeja" data-lugar="-1">'+g.oito.map((_,q)=>{const u=s.post.includes(q),p=this.p(q);return '<button class="c5-peca'+(u?' usada':'')+(mao===q&&!u?' c5-mao':'')+tamanho(p[1])+'" data-a="pegar" data-v="'+q+'" '+(u?'disabled':'data-peca="'+q+'" aria-pressed="'+(mao===q)+'"')+'>'+rosto(p)+'<span><b>'+esc(p[1])+'</b>'+nasc(p)+'</span></button>'}).join('')+'</div></div>'+
   (sei.length?botao('duplas','Ver as duplas que já acenderam: '+sei.length,'text en-sabe'):'')+'</div>']
 },
 // A dupla que já acendeu fica anotada, sem dizer o clube: ele só aparece no fim.
 acesasJa:()=>Object.entries(s.sei).filter(([,v])=>v).map(([q])=>[Math.floor(q/9),q%9]),
 duplas(){openBox('Já jogaram juntos',this.acesasJa().map(([a,b])=>'<div class="row"><b>'+nomeCheio(this.p(a))+' e '+nomeCheio(this.p(b))+'</b></div>').join('')+'<p>O clube e as rodadas aparecem no fim.</p>')},
 depois(){if(!s.done)pecas(this)},
 lugar(v){if(s.done){const p=this.p((s.win?s.post:g.certos[0])[v]);return fichaDe(p,esc(POSICAO[p[3]]||'Jogador')+'.',FONTE(p[4]))}mudou(tocaLugar(s.post,v),v)},
 pegar(q){if(s.done||s.post.includes(q))return;const a=vaga;mudou(tocaPeca(s.post,q),a)},
 soltar(p,v){if(v<0)tirar(s.post,p);else por(s.post,p,v);mudou(true,v<0?null:v)},
 apitar(){
  if(s.done||s.post.includes(null))return;soltaMao();
  if(g.forma.l.every(([x,y])=>this.par(s.post[x],s.post[y]) in s.sei)&&this.acesas(s.post)<10)return toast('Você já sabe como ficam essas linhas. Troque alguém.');
  let q=0;for(const [x,y] of g.forma.l){const j=this.junto(s.post[x],s.post[y])?1:0;s.sei[this.par(s.post[x],s.post[y])]=j;q+=j}
  s.apitos.push(q);if(q===10)return terminar(true);if(s.apitos.length>=M.APITOS)return terminar(false);salva();$('.en-campo').classList.add('piscou')
 },
 tecla(e){
  const q=+e.key;if(q>=1&&q<=9){if(!s.post.includes(q-1)){mao=q-1;vaga=null;redesenhar()}return}
  if(e.key.toLowerCase()==='a')return this.apitar();setas(e,7)
 },
 melhor:()=>Math.max(0,...s.apitos),
 pontos(){return this.melhor()},quase(){return this.melhor()>=8},letreiro(){return this.melhor()+' de 10'},
 resultado(){const t=s.apitos.length,m=this.melhor();return s.win?[t===1?'Entrosados de primeira!':'Time entrosado!','Dez linhas acesas no '+t+'º apito.']:[s.desistiu?'Partida encerrada.':m>=8?'Faltou pouco.':'Hoje não deu.',t?'O melhor apito acendeu '+m+' de dez.':'Você não apitou.']},
 partilha(){return (s.win?'Dez linhas acesas em '+plural(s.apitos.length,'apito','apitos'):'Não acendi as dez')+'\n'+s.apitos.map(x=>'💡'.repeat(x)+'⚫'.repeat(10-x)).join('\n')}
});

const SEM_BRIGA=' Nos gols, fica de fora a passagem em que a Wikipédia em português dá 5 ou mais acima.';
// ---------- 46. Envelope Fechado
const FAIXA=['fino','médio','gordo'];
const envelope=jogo('envelope-fechado','envelope',{nome:'Envelope Fechado',unidade:0,medida:' gols',
 chamada:'Cem moedas contra um rival que compra mal.',
 regra:'Divida 100 moedas. <b>O maior lance leva o jogador; ganha quem somar mais gols.</b> O rival tem 200.',
 passos:['Os gols são os que cada um fez naquele clube. Eles só aparecem no fim.','Três lances do rival estão à mostra. Dos outros três você vê a grossura do envelope: fino vai de 1 a 20 moedas, médio de 21 a 40, gordo de 41 a 70.','Os seis lances dele somam 200, sempre. Faça a conta do que sobra.','Empate no lance fica com o rival. Uma moeda a mais já leva.','Perdeu na primeira? Os envelopes já estão abertos e você sabe a soma de gols de cada lado. Dá para refazer a proposta uma vez.'],
 teclado:'No computador: teclas 1 a 6 escolhem o jogador, setas mudam o lance (com Shift, de 10 em 10), C cobre o lance à mostra e Enter abre os envelopes.',
 fonte:()=>'Gols e jogos: só número firme no banco, de passagens iniciadas desde 2003 e já encerradas, somando todas as competições que o Transfermarkt registra.'+(nova()?SEM_BRIGA:''),
 inicio(){Object.assign(s,{lances:Array(6).fill(0),rodadas:[],vez:0})},
 soma:l=>l.reduce((a,b)=>a+b,0),
 ganhou(l){const [a,b]=M.placarEnv(g,l);return a>b},
 visto(i){return g.abertos.includes(i)||s.rodadas.length>0&&this.abrindo==null||this.abrindo!=null&&(this.abrindo>=i||s.rodadas.length>1)||s.done},
 barra(){
  if(s.done)return '';if(this.abrindo!=null)return fala('<b>Abrindo os envelopes…</b>');
  const u=s.rodadas.at(-1),fe=[0,1,2,3,4,5].filter(i=>!g.abertos.includes(i)),resto=M.RIVAL-this.soma(g.abertos.map(i=>g.lances[i])),resta=M.MOEDAS-this.soma(s.lances);
  const cofre='<div class="ev-cofre"><span>Suas moedas</span>'+placa(resta,resta?'gema':'','ev-resta')+'<div class="ev-barra"><i style="width:'+resta+'%"></i></div></div>',ab=botao('fechar',(u?'Última proposta':'Abrir os envelopes')+(resta&&resta<100?' (sobram '+resta+')':''),'primary',resta===M.MOEDAS?'disabled':'');
  if(!u)return cofre+fala(M.PROPOSTAS+' propostas. À mostra, o rival gastou '+(M.RIVAL-resto)+'. <b>Sobram '+resto+' moedas nos outros '+fe.length+' envelopes.</b>')+ab;
  const [a,b]=M.placarEnv(g,u);return cofre+fala('<b>Você somou '+a+' gols e o rival, '+b+'.</b> Agora os lances dele estão todos à mostra. É a última proposta.')+ab
 },
 tela(){
  novaTela(()=>{this.abrindo=null;this.comTeclas=false});
  const f=s.done,ab=this.abrindo!=null,l=f||ab?s.rodadas.at(-1)||s.lances:s.lances,resta=M.MOEDAS-this.soma(s.lances);
  const linhas=g.seis.map((p,i)=>{
   const v=this.visto(i),r=g.lances[i],fx=M.faixa(r),meu=l[i]>r,res=f||ab&&this.abrindo>=i,x=esc(p[1]);
   const env='<div class="ev-env '+(v?'aberto':'f'+fx)+'"><small>Rival</small>'+(v?'<b>'+r+'</b>':'<svg viewBox="0 0 44 34" aria-hidden="true"><path d="M3 '+(24-fx*7)+'h38v'+(7+fx*7)+'H3z" fill="#cbb88a"/><path d="M3 4h38v22H3z" fill="#f3e6bf" stroke="#8d7a4b" stroke-width="1.5"/><path d="M3 4l19 13L41 4" fill="none" stroke="#8d7a4b" stroke-width="1.5"/></svg><em>'+FAIXA[fx]+' <br>'+M.FAIXAS[fx].join(' a ')+'</em>')+'</div>';
   const eu='<div class="ev-meu"><small>Você</small><b>'+l[i]+'</b></div>',passo=(a,t,d,dis)=>'<button class="ev-passo" data-a="'+a+'" data-v="'+i+'" aria-label="'+d+' '+x+'" '+(dis?'disabled':'')+'>'+t+'</button>';
   return '<div class="ev-oferta'+(res?meu?' minha':' dele':'')+(!f&&s.vez===i&&this.comTeclas?' escolhida':'')+'" data-i="'+i+'"><div class="ev-quem pessoa"><span class="ev-cara">'+(f?busto:rosto)(p)+'</span><div><b>'+x+'</b>'+nasc(p)+'<small class="ev-clube">'+brasao(p[4])+'<span>'+esc(p[4]+', '+p[7])+'</span></small><small>'+esc((POSICAO[p[3]]?POSICAO[p[3]]+', ':'')+p[5]+' jogos')+'</small></div></div>'+env+eu+(f?'<div class="ev-gols"><b>'+p[6]+'</b><small>gols</small></div>':res?'<div class="ev-gols"><b>'+(meu?'Seu':'Dele')+'</b></div>':'')+(f||ab?'':'<div class="ev-regua">'+passo('menos','−','Tirar uma moeda de',!s.lances[i])+'<input type="range" min="0" max="100" value="'+s.lances[i]+'" id="ev-r'+i+'" data-i="'+i+'" aria-label="Lance em '+x+'">'+passo('mais','+','Pôr uma moeda em',!resta)+'<button class="ev-cobre" data-a="cobrir" data-v="'+i+'" '+(v&&s.lances[i]!==r+1&&resta+s.lances[i]>r?'':'disabled')+'>'+(v?'Cobrir: '+(r+1):'Cobrir')+'</button></div>')+(f?'<span class="ev-fonte">'+GOLS(p[8])+'</span>':'')+'</div>'}).join('');
  if(!f)return [this.barra(),'<div class="c5-chao"><div class="ev-ofertas">'+linhas+'</div></div>'];
  const [a,b]=M.placarEnv(g,l),m=g.melhor;
  return ['','<div class="c5-chao"><div class="ev-final"><span>Você '+placa(a,'gema')+'</span><span>Rival '+placa(b)+'</span></div><div class="ev-ofertas ev-fim">'+linhas+'</div><p class="c5-nota">A melhor compra com 100 moedas era '+eLista(g.seis.filter((_,i)=>m[1]>>i&1).map(p=>esc(p[1])))+': '+m[0]+' gols por '+m[2]+' moedas.</p></div>']
 },
 depois(){
  // Recarregou enquanto os envelopes abriam: a proposta já valeu.
  if(!s.done&&this.abrindo==null&&s.rodadas.length&&(this.ganhou(s.rodadas.at(-1))||s.rodadas.length>=M.PROPOSTAS))return espera(()=>terminar(this.ganhou(s.rodadas.at(-1))),0);
  cadaUm('.ev-regua input',r=>{
   r.addEventListener('input',()=>{const i=+r.dataset.i,max=M.MOEDAS-this.soma(s.lances)+s.lances[i],v=Math.min(max,+r.value);if(+r.value!==v)r.value=v;s.lances[i]=v;s.vez=i;this.numeros()});
   r.addEventListener('change',()=>salva())})
 },
 // Com a régua na mão, só os números mudam: refazer a tela tiraria a régua de quem arrasta.
 numeros(){const resta=M.MOEDAS-this.soma(s.lances);$('#ev-resta').textContent=resta;$('.ev-barra i').style.width=resta+'%';cadaUm('.ev-oferta',o=>{o.querySelector('.ev-meu b').textContent=s.lances[+o.dataset.i]});save()},
 poe(i,v){if(this.abrindo!=null||s.done)return;const max=M.MOEDAS-this.soma(s.lances)+s.lances[i];s.lances[i]=Math.max(0,Math.min(max,v));s.vez=i;salva()},
 mais(i){this.poe(i,s.lances[i]+1)},menos(i){this.poe(i,s.lances[i]-1)},cobrir(i){this.poe(i,g.lances[i]+1)},
 fechar(){
  if(s.done||this.abrindo!=null||!this.soma(s.lances))return;
  if(s.rodadas[0]&&s.rodadas[0].every((x,i)=>x>g.lances[i]===s.lances[i]>g.lances[i]))return toast('Você levaria os mesmos jogadores de antes. Mude a proposta.');
  s.rodadas.push(s.lances.slice());this.abrindo=-1;salva();
  const passo=()=>{this.abrindo++;if(this.abrindo<6){redesenhar();espera(passo,420);return}
   this.abrindo=null;const w=this.ganhou(s.rodadas.at(-1));if(w||s.rodadas.length>=M.PROPOSTAS)return terminar(w);salva()};
  espera(passo,350)
 },
 tecla(e){
  if(this.abrindo!=null)return;const q=+e.key,p=e.shiftKey?10:1;
  if(q>=1&&q<=6){this.comTeclas=true;s.vez=q-1;return redesenhar()}
  if(/^Arrow/.test(e.key)){e.preventDefault();this.comTeclas=true;return this.poe(s.vez,s.lances[s.vez]+(/Right|Up/.test(e.key)?p:-p))}
  if(e.key.toLowerCase()==='c'&&this.visto(s.vez))return this.cobrir(s.vez);
  if(e.key==='Enter'&&!emBotao()){e.preventDefault();this.fechar()}
 },
 somas:()=>M.placarEnv(g,s.rodadas.at(-1)||s.lances),
 pontos(){return s.rodadas.length?this.somas()[0]:0},quase(){const [a,b]=this.somas();return s.rodadas.length>0&&b-a<=20},letreiro(){return s.rodadas.length?this.somas().join(' a '):'Fechado'},
 resultado(){const [a,b]=this.somas(),t='Seu time fez '+a+' gols; o do rival, '+b+'.';return s.win?[s.rodadas.length===1?'Comprou bem de primeira!':'Virou na última proposta!',t]:[s.desistiu?'Partida encerrada.':'O rival comprou melhor.',s.rodadas.length?t:'Você não abriu os envelopes.']},
 partilha(){return (s.win?'Ganhei do rival na '+(s.rodadas.length===1?'primeira proposta':'última proposta'):'Perdi para o rival')+'\n'+s.rodadas.map(l=>{const [a,b]=M.placarEnv(g,l);return '✉️ '+a+' x '+b+' em gols, '+plural(l.filter((x,i)=>x>g.lances[i]).length,'jogador','jogadores')}).join('\n')}
});

// ---------- 47. Vestiário
const vestiario=jogo('vestiario','vestiario',{nome:'Vestiário',unidade:4,
 chamada:'Quatro bilhetes, cinco armários.',
 regra:'Cada jogador tem o seu armário. <b>Siga os quatro bilhetes do roupeiro</b> e ponha os cinco no lugar.',
 passos:['Os bilhetes falam da carreira: clube, país, quem é estrangeiro e quem fica do lado de quem.','Arraste o jogador para o armário, ou toque nele e depois no armário.','“Quem jogou” quer dizer que só um dos cinco jogou ali. “Alguém que jogou” avisa que há mais de um.','São duas tentativas. Se errar a primeira, você fica sabendo quantos bilhetes batem.','Toque num bilhete para riscar o que já resolveu.'],
 teclado:'No computador: teclas 1 a 5 pegam o jogador, setas andam pelos armários, Enter guarda e T tranca.',
 fonte:'Jogo profissional comprovado no banco. Só entram carreiras sem lacuna conhecida e sem vínculo duvidoso com os clubes e países dos bilhetes. Existe uma única ordem certa.',
 inicio(){Object.assign(s,{post:Array(5).fill(null),testes:[],risco:[]})},
 tipos:p=>p[0]==='lado'||p[0]==='antes'?[p[1],p[2]]:[p[1]],
 texto(p){
  const [q,a,b]=p,T=D.tipos[a],gr=T[0]==='g',n=M.bits(g.quem[a]),J='<b>'+esc(gr?'':onde(T))+'</b>',arm='<b>armário\u00a0'+(b+1)+'</b>';
  const quem=t=>D.tipos[t][0]==='g'?'<b>o estrangeiro</b>':'quem jogou <b>'+esc(onde(D.tipos[t]))+'</b>',X=x=>x.replace(/^(<b>)?(.)/,(_,h,c)=>(h||'')+c.toUpperCase());
  if(q==='esta')return n===1?X(quem(a))+' está no '+arm+'.':'No '+arm+' está '+(gr?'<b>um estrangeiro</b>.':'alguém que jogou '+J+'.');
  if(q==='naoesta')return 'Quem está no '+arm+' '+(gr?'<b>não é estrangeiro</b>.':'<b>nunca</b> jogou '+J+'.');
  const dois=gr?'<b>Os dois estrangeiros</b>':'Os dois que jogaram '+J;
  if(q==='vizinhos')return dois+' são <b>vizinhos</b>.';if(q==='separados')return dois+' <b>não são vizinhos</b>.';if(q==='pontas')return (gr?'<b>Nenhum estrangeiro</b>':'Nenhum dos que jogaram '+J)+' está nas <b>pontas</b>.';
  if(q==='ponta')return X(quem(a))+' está numa das <b>pontas</b>.';
  if(q==='lado')return X(quem(a))+' é <b>vizinho</b> de '+quem(b)+'.';
  return X(quem(a))+' está <b>mais à esquerda</b> do que '+quem(b)+'.'
 },
 batem:l=>g.pistas.map(p=>M.bate5(p,l,g.quem)),
 barra(){
  if(s.done)return '';const r=M.CHAVES-s.testes.length,u=s.testes.at(-1),falta=s.post.filter(x=>x==null).length;
  return contagem(r,'tentativa','tentativas')+fala(u?'<b>'+(u.ok?plural(u.ok,'bilhete bate','bilhetes batem')+' de quatro.':'Nenhum bilhete bate.')+'</b> Você tinha posto: '+u.l.map(i=>esc(g.cinco[i][1])).join(', ')+'.':'Quatro bilhetes, uma única ordem.')+botao('trancar',falta?'Faltam '+falta:'Trancar os armários','primary',falta?'disabled':'')
 },
 tela(){
  novaTela();
  const f=s.done,post=f?g.certo:s.post,ok=f&&!s.post.includes(null)?this.batem(s.post):null;
  const bil='<ul class="ve-bilhetes">'+g.pistas.map((p,i)=>{const r=s.risco.includes(i)&&!f;return '<li><'+(f?'div':'button')+' class="ve-bilhete'+(r?' riscado':'')+'"'+(f?'':' data-a="riscar" data-v="'+i+'" aria-pressed="'+r+'"')+'><span class="ve-marcas">'+this.tipos(p).map(t=>marca(D.tipos[t])).join('')+'</span><span class="ve-texto">'+this.texto(p)+'</span>'+(ok?'<em>'+(ok[i]?'✓':'✕')+'</em>':'')+'</'+(f?'div':'button')+'></li>'}).join('')+'</ul>';
  const arm='<div class="ve-armarios">'+post.map((q,a)=>{const p=q!=null?g.cinco[q]:null,c=f&&s.post[a]===q;
   return '<button class="ve-armario'+(p?' cheio':'')+naMao(a,q)+(f?c?' bom':' ruim':'')+'" data-lugar="'+a+'" data-a="lugar" data-v="'+a+'" aria-label="Armário '+(a+1)+': '+(p?esc(p[1]):'vazio')+'"><span class="ve-num">'+(a+1)+'</span><span class="ve-grelha"></span>'+(p?'<span class="ve-cracha'+tamanho(p[1])+'" '+(f?'':'data-peca="'+q+'"')+'>'+(f?busto:rosto)(p)+'<b>'+esc(p[1])+'</b>'+nasc(p)+'</span>':'<span class="ve-cabide"></span>')+'</button>'}).join('')+'</div>';
  if(f)return ['','<div class="c5-chao">'+arm+bil+'<h3>Por que só fecha assim</h3><div class="c5-lista">'+g.certo.map((q,a)=>{const p=g.cinco[q],ts=[...new Set(g.pistas.flatMap(this.tipos))].filter(t=>g.quem[t]>>q&1);return '<button class="c5-linha" data-a="ficha" data-v="'+q+'">'+placa(a+1)+busto(p)+'<b>'+nomeCheio(p)+'<small>'+(ts.length?ts.map(t=>D.tipos[t][0]==='g'?'Estrangeiro':'Jogou '+esc(onde(D.tipos[t]))).join('. ')+'.':'Nada do que os bilhetes citam: entra por eliminação.')+'</small></b><em>Carreira</em></button>'}).join('')+'</div><p class="c5-nota">Toque num nome para ver a carreira e a fonte.</p></div>'];
  return [this.barra(),'<div class="c5-chao">'+bil+arm+'<div class="c5-bandeja" data-lugar="-1">'+g.cinco.map((p,q)=>{const u=s.post.includes(q);return '<button class="c5-peca'+(u?' usada':'')+(mao===q&&!u?' c5-mao':'')+tamanho(p[1])+'" data-a="pegar" data-v="'+q+'" '+(u?'disabled':'data-peca="'+q+'" aria-pressed="'+(mao===q)+'"')+'>'+rosto(p)+'<span><b>'+esc(p[1])+'</b>'+nasc(p)+'</span></button>'}).join('')+'</div></div>']
 },
 depois(){if(!s.done)pecas(this)},
 lugar(a){if(s.done)return this.ficha(g.certo[a]);mudou(tocaLugar(s.post,a),a)},
 pegar(q){if(s.done||s.post.includes(q))return;const a=vaga;mudou(tocaPeca(s.post,q),a)},
 soltar(p,a){if(a<0)tirar(s.post,p);else por(s.post,p,a);mudou(true,a<0?null:a)},
 riscar(i){if(s.done)return;const q=s.risco.indexOf(i);q<0?s.risco.push(i):s.risco.splice(q,1);salva()},
 ficha(q){
  const p=g.cinco[q];openBox(esc(p[1]),fotoFicha(p[0],p[1],esc((POSICAO[p[3]]||'Jogador')+(p[2]?', '+idade(p):'')),'h')+'<p>Clubes com jogo comprovado no banco:</p>'+
   p[8].map(([a,b,c,pais])=>'<div class="row"><b>'+emblema('clube',c,{rotulo:c,pais:pais?codigoEmblema('pais',pais)||pais:'BRA'})+(pais?' <small>'+comEmblema('pais',pais,esc(pais))+'</small>':'')+'</b><span>'+periodo(a,b)+'</span></div>').join('')+(p[6]?'<p>Conferir: '+FONTE(p[6])+'.</p>':'')+inteira(p[0]))
 },
 trancar(){
  if(s.done||s.post.includes(null))return;soltaMao();
  if(s.testes[0]&&s.testes[0].l.join()===s.post.join())return toast('É a mesma ordem de antes. Mude alguém de lugar.');
  const ok=this.batem(s.post).filter(Boolean).length;s.testes.push({l:s.post.slice(),ok});
  if(ok===4)return terminar(true);if(s.testes.length>=M.CHAVES)return terminar(false);salva();tremer($('.ve-armarios'))
 },
 tecla(e){
  const q=+e.key;if(q>=1&&q<=5){if(!s.post.includes(q-1)){mao=q-1;vaga=null;redesenhar()}return}
  if(e.key.toLowerCase()==='t')return this.trancar();setas(e,5)
 },
 certos:()=>s.testes.at(-1)?.ok||0,
 pontos(){return this.certos()},quase(){return this.certos()===3},letreiro(){return s.win?'Em ordem':this.certos()+' de 4'},
 resultado(){const t=s.testes.length,ok=this.certos();return s.win?[t===1?'Abriu de primeira!':'Vestiário em ordem.','Os cinco no armário certo'+(t===1?', sem errar.':', na segunda tentativa.')]:[s.desistiu?'Partida encerrada.':ok===3?'Faltou um bilhete.':'Virou bagunça.',t?plural(ok,'bilhete batia','bilhetes batiam')+' de quatro. Veja a ordem certa.':'Veja a ordem certa.']},
 partilha(){return (s.win?'Vestiário em ordem na '+(s.testes.length===1?'primeira':'segunda'):'Deixei o vestiário bagunçado')+'\n'+s.testes.map(t=>'🔓'.repeat(t.ok)+'🔒'.repeat(4-t.ok)).join('\n')}
});

// ---------- 48. Pirâmide
// Desde 23/12/2026, só ganha com os dez certos, em até três conferências. Cada conferência diz quantos estão errados e pinta de verde quem está certo.
// De 25/12/2026 em diante, e no treino, certo é a posição exata, do 1º ao 10º. Até 24/12, era a fileira. casa(v): o que se cobra do lugar v.
const TENTA=3,casa=v=>nova()?v:M.ANDAR[v],arrumacao=l=>nova()?l.join():[[0,1],[1,3],[3,6],[6,10]].map(([a,b])=>l.slice(a,b).sort((x,y)=>x-y).join()).join('|'),certoE=()=>nova()?'na posição certa':'na fileira certa';
const piramide=jogo('piramide','piramide',{nome:'Pirâmide',unidade:10,
 get chamada(){return nova()?'Dez nomes, do 1º ao 10º, um por vez.':'Dez nomes, quatro fileiras, um por vez.'},
 get regra(){return nova()?'Dez jogadores entram um de cada vez. <b>Ponha cada um na posição certa, do 1º ao 10º.</b> O tema diz quem é o 1º. Só ganha com os dez certos, em até três conferências.':
  'Dez jogadores entram um de cada vez. <b>Ponha cada um na fileira certa: os maiores números ficam em cima.</b> Só ganha com os dez certos, em até três conferências.'},
 get passos(){return nova()?['O tema está no alto e diz quem é o 1º. Os blocos são numerados: o 1º é o topo, e o 10º é o último da base.','O próximo só aparece quando você coloca o atual. Deixe espaço para quem ainda não chegou.','Mudou de ideia? Arraste, ou toque em dois lugares para trocar.','Com os dez no lugar, confira. Quem está na posição certa fica verde, e o jogo diz quantos estão na errada.','Você tem três conferências e só ganha com os dez na posição exata.','Uma vez por jogo, antes de a pirâmide ficar completa, a ajuda diz quantos já estão na posição certa.']:
  ['O tema do dia está no alto. No topo cabe um; depois, dois, três e quatro.','O próximo só aparece quando você coloca o atual. Deixe espaço para quem ainda não chegou.','Mudou de ideia? Arraste, ou toque em dois lugares para trocar.','Com os dez no lugar, confira. Quem está na fileira certa fica verde, e o jogo diz quantos estão na errada.','Você tem três conferências e só ganha com os dez certos. Vale a fileira: a ordem dentro dela não importa.','Uma vez por jogo, antes de a pirâmide ficar completa, a ajuda diz quantos já estão na fileira certa.']},
 teclado:'No computador: teclas 1 a 9 escolhem o lugar, e 0 é o 10º; A pede ajuda e Enter confere.',
 fonte:()=>'Gols e jogos: só número firme no banco, de passagens iniciadas desde 2003 e já encerradas.'+(nova()?SEM_BRIGA:'')+' Valores: transferência mais cara registrada no Transfermarkt, em euros da época.',
 inicio(){Object.assign(s,{post:Array(10).fill(null),dica:null,testes:[]})},
 atual(){for(let q=0;q<10;q++)if(!s.post.includes(q))return q;return null},
 tema(){const c=g.clube,p=c?(FEMININO.has(c)?'pela ':'pelo ')+c:'';return {gols:'Gols '+p,jogos:'Jogos '+p,idade:'Do mais velho ao mais novo',valor:'Transferência mais cara'}[g.tipo]},
 topo:()=>(nova()?{gols:'1º: quem fez mais gols',jogos:'1º: quem jogou mais',idade:'1º: o mais velho',valor:'1º: o mais caro'}:{gols:'Mais gols em cima',jogos:'Mais jogos em cima',idade:'Mais velho em cima',valor:'Mais caro em cima'})[g.tipo],
 // No tema de idade, nada que lembre a idade aparece antes do fim.
 nasc:p=>g.tipo==='idade'?'':nasc(p),
 // Na transferência, de onde para onde desde a chegada; o valor só aparece no fim.
 rota(p,ano){if(g.tipo!=='valor')return '';const m=p[5].match(/^(\d+): (.*) para (.*)$/);return m?'<small class="pi-rota">'+(ano?m[1]+': ':'')+'<span>'+esc(m[2])+'</span> → <span>'+esc(m[3])+'</span></small>':''},
 num(p){const v=p[4];return g.tipo==='idade'?v.split('-').reverse().join('/')+', '+idadeDe(hoje(p[0]),+v.slice(0,4)):g.tipo==='valor'?'€ '+(v>=1e6?(v/1e6).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mi':Math.round(v/1e3)+' mil'):v+(g.tipo==='gols'?' gols':' jogos')},
 fonteDe:p=>g.tipo==='gols'||g.tipo==='jogos'?GOLS(p[6]):FONTE(p[6]),
 andar:q=>casa(g.ordem.indexOf(q)),
 certo(v){return s.post[v]!=null&&this.andar(s.post[v])===casa(v)},
 certos(){return s.post.filter((_,v)=>this.certo(v)).length},
 barra(){
  if(s.done)return '';const n=s.post.filter(x=>x!=null).length;
  return '<div class="pi-tema">'+(g.clube?brasao(g.clube):'')+'<div><b>'+esc(this.tema())+'</b><small>'+this.topo()+'</small></div></div>'+(s.testes.length?fala('<span class="pi-erros">'+this.placarErros()+'</span>'):s.dica?fala('<b>Na hora da ajuda, '+plural(s.dica[0],'estava','estavam')+' '+certoE()+'</b>, de '+s.dica[1]+'.'):n>2&&n<10?botao('pedir','Ajuda: quantos estão certos? (1)','text pi-ajuda'):'')
 },
 // Quem uma conferência já mostrou que é deste lugar. Saiu dele, perde o verde.
 verde(v){const x=s.post[v];return x!=null&&this.certo(v)&&s.testes.some(t=>casa(t.l.indexOf(x))===casa(v))},
 // Quantos estavam errados em cada conferência e quantas chances restam.
 placarErros(){
  const t=s.testes.map(x=>10-x.ok),n=t.at(-1),r=TENTA-t.length,igual=arrumacao(s.testes.at(-1).l)===arrumacao(s.post);
  return '<b>'+n+(igual?' estão':' estavam')+(nova()?' na posição errada':' na fileira errada')+(igual?'':' na última conferência')+'.</b>'+(t.length>1?' Antes, '+t[0]+'.':'')+' '+(r===1?'Última chance.':'Restam '+r+' chances.')
 },
 tela(){
  novaTela();
  const f=s.done,at=this.atual();let v=0;
  const pir='<div class="pi-pir">'+[1,2,3,4].map(q=>'<div class="pi-andar a'+q+'">'+Array.from({length:q},()=>{const i=v++,x=s.post[i],p=x!=null?g.chegada[x]:null;
   return '<button class="pi-bloco'+(p?' cheio':'')+naMao(i,x)+(f?this.certo(i)?' bom':' ruim':this.verde(i)?' bom':'')+'" data-lugar="'+i+'" '+(p&&!f?'data-peca="'+x+'"':'')+' data-a="lugar" data-v="'+i+'"'+(f&&!p?' disabled':'')+' aria-label="'+(nova()?i+1+'º lugar: ':q+'ª fileira: ')+(p?esc(p[1])+(!f&&this.verde(i)?', '+certoE():''):'vazio')+'">'+(nova()&&p?'<em class="pi-n">'+(i+1)+'º</em>':'')+(p?(f?busto:rosto)(p)+'<span><b class="'+tamanho(p[1]).trim()+'">'+esc(p[1])+'</b>'+this.nasc(p)+this.rota(p)+'</span>':'<i>'+(nova()?i+1+'º':['Topo','2ª','3ª','Base'][q-1])+'</i>')+'</button>'}).join('')+'</div>').join('')+'</div>';
  if(f)return ['','<div class="c5-chao"><h3>'+esc(this.tema())+'</h3>'+pir+'<h3>A ordem certa</h3><div class="c5-lista">'+g.ordem.map((x,i)=>{const p=g.chegada[x],j=s.post.indexOf(x),ok=j>=0&&casa(j)===casa(i);return '<div class="c5-linha '+(ok?'certo':'errado')+'">'+placa(nova()?i+1+'º':M.ANDAR[i]+1+'ª')+busto(p)+'<b>'+(g.tipo==='idade'?esc(p[1]):nomeCheio(p))+(p[5]?'<small>'+esc(p[5])+'</small>':'')+'</b><em>'+(ok?'✓ ':'✕ ')+esc(this.num(p))+' '+this.fonteDe(p)+'</em></div>'}).join('')+'</div></div>'];
  const p=at!=null?g.chegada[at]:null;
  return [this.barra(),'<div class="c5-chao">'+pir+(p?'<div class="pi-chega"><small>Jogador '+(at+1)+' de 10</small><button class="c5-peca'+(mao===at?' c5-mao':'')+tamanho(p[1])+'" data-peca="'+at+'" data-a="pegar" data-v="'+at+'" aria-pressed="'+(mao===at)+'">'+rosto(p)+'<span><b>'+esc(p[1])+'</b>'+this.nasc(p)+this.rota(p,1)+'</span></button><small>Toque num bloco para colocar</small></div>':'<div class="pi-chega">'+botao('conferir','Conferir a pirâmide','primary')+'<small>'+(TENTA-s.testes.length===1?'Última chance':TENTA-s.testes.length+' chances')+'</small></div>')+'</div>']
 },
 depois(){if(!s.done)pecas(this)},
 // Pelo teclado, o foco fica onde estava: assim o Enter confere, em vez de pegar o bloco.
 lugar(v,tecla){
  if(s.done){const x=s.post[v];if(x==null)return;const p=g.chegada[x];return fichaDe(p,esc(this.tema())+': '+esc(this.num(p))+(p[5]?' ('+esc(p[5])+')':'')+(nova()?'. Era o '+(this.andar(x)+1)+'º.':'. Era da '+(this.andar(x)+1)+'ª fileira.'),this.fonteDe(p))}
  const at=this.atual();
  // Bloco vazio, sem ninguém na mão: vai quem acabou de chegar.
  if(mao==null&&s.post[v]==null&&at!=null){vaga=null;s.post[v]=at;return mudou(true,tecla?null:v)}
  // Tocar duas vezes no mesmo bloco só desfaz a escolha; ninguém volta para a fila.
  if(mao!=null&&mao===s.post[v]){soltaMao();return redesenhar()}
  if(mao!=null&&mao===at&&s.post[v]!=null)return this.ocupado();
  mudou(tocaLugar(s.post,v),tecla?null:v)
 },
 ocupado(){soltaMao();redesenhar();toast('Esse bloco está ocupado. Escolha um vazio ou troque antes.')},
 pegar(q){if(s.done)return;mao=mao===q?null:q;redesenhar()},
 soltar(p,v){if(v<0)return redesenhar();if(!s.post.includes(p)&&s.post[v]!=null)return this.ocupado();por(s.post,p,v);mudou(true,v)},
 pedir(){if(s.dica||s.done||!s.post.includes(null))return;s.dica=[this.certos(),s.post.filter(x=>x!=null).length];salva()},
 conferir(){
  if(s.done||s.post.includes(null))return;soltaMao();
  if(s.testes.some(t=>arrumacao(t.l)===arrumacao(s.post))){redesenhar();return toast('Você já conferiu essa pirâmide. Mude alguém de '+(nova()?'lugar.':'fileira.'))}
  const ok=this.certos();s.testes.push({l:s.post.slice(),ok});
  if(ok===10)return terminar(true);if(s.testes.length>=TENTA)return terminar(false);salva();tremer($('.pi-pir'))
 },
 tecla(e){
  const q=e.key==='0'?10:+e.key;if(q>=1&&q<=10)return this.lugar(q-1,true);
  if(e.key.toLowerCase()==='a'&&s.post.filter(x=>x!=null).length>2)return this.pedir();
  if(e.key==='Enter'&&!emBotao()){e.preventDefault();this.conferir()}
 },
 pontos(){return this.certos()},quase(){return this.certos()>=8},letreiro(){return this.certos()+' de 10'},
 resultado(){
  const n=this.certos(),t=s.testes?.length;return s.win&&n===10?[t===1?'Pirâmide perfeita!':t===TENTA?'Na última! Que sufoco!':'Pirâmide de pé!','Dez de dez na '+['','primeira','segunda','terceira'][t||1]+' conferência'+(s.dica?', com ajuda':'')+'.']:
   s.win?['Ficou de pé.',n+' de 10 '+certoE()+'.']:[s.desistiu?'Partida encerrada.':n>=8?'Faltou pouco.':'A pirâmide caiu.',n+' de 10 '+certoE()+'. Para ganhar, eram os dez.']
 },
 partilha(){let v=0;return this.tema()+': '+this.certos()+' de 10'+(s.dica?', com ajuda':'')+(s.testes?.length?', '+plural(s.testes.length,'conferência','conferências'):'')+'\n'+[1,2,3,4].map(q=>' '.repeat((4-q)*2)+Array.from({length:q},()=>this.certo(v++)?'🟩':'🟥').join('')).join('\n')}
});
// Partida de treino aberta no sorteio ou na regra velha recomeça.
Object.defineProperty(envelope,'versao',{get:()=>nova()?2:1});
Object.defineProperty(piramide,'versao',{get:()=>nova()?3:2});
Novos.juntar([stop,entrosamento,envelope,vestiario,piramide],'<h3>Stop da Resenha, Entrosamento, Envelope Fechado, Vestiário e Pirâmide</h3><p>Estes cinco usam sempre os próprios dados, tirados da base histórica em 21/12/2026. No Stop, vale quem tem vínculo registrado com o clube ou com um clube do país, e só tira ponto quem tem a carreira sem lacuna conhecida. No Entrosamento, “jogaram juntos” é a mesma rodada do Brasileirão pelo mesmo clube, de 2014 em diante, nos dados do '+'<a target="_blank" rel="noopener noreferrer" href="'+CARTOLA+'">caRtola</a>'+'. No Envelope Fechado e na Pirâmide, gols e jogos são os de passagens começadas desde 2003 e já encerradas, em todas as competições que o Transfermarkt registra; quando outra fonte traz número maior, o vínculo fica de fora. Os valores de transferência são do Transfermarkt, em euros da época. No Vestiário, só entra quem não tem vínculo duvidoso com o que os bilhetes pedem.</p>')
})();
