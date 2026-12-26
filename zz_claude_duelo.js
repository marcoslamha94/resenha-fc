// 1x1 (pedido do Marcos, 24/12/2026): escolher um ou mais jogos, mandar o link e jogar o mesmo desafio que o rival, cada um no seu celular e na sua hora.
// As regras do placar estão no banco (zz_claude_2_duelos.sql): cada jogo vale um gol, de quem acertou ou, se os dois acertaram, do mais rápido.
const Duelo=(()=>{
// Modo resenha é jogo de roda e fica de fora.
const MAXIMO=9,podem=()=>DO_DIA;
const {ler,gravar,largar}=Conta,caixa=()=>'duelos.'+(Conta.dono||'solto');
// O que o banco disse por último, para abrir a partida sem esperar e para mostrar alguma coisa sem internet.
let vistos=ler(caixa())||{},naTela='',erro='',escolha=[],ocupado=false,copiado='',juntos=false,limite=120;
const lembrar=d=>{if(!d?.id)return d;vistos[d.id]={...vistos[d.id],...d};const l=Object.keys(vistos);if(l.length>40)delete vistos[l[0]];gravar(caixa(),vistos);return d};
const nomeDe=x=>esc(x?.nome||'Sem nome'),svg=(x,forma='inteiro')=>Boneco.svg(Boneco.limpo(x?.boneco),forma,Boneco.nivelDe(Number(x?.total)||0),x?.nome||'');
const venceu=d=>Date.parse(d.prazo)<Date.now(),tempo=ms=>{const t=Math.round(ms/1000);return t<60?t+' s':Math.floor(t/60)+' min'+(t%60?' '+String(t%60).padStart(2,'0')+' s':'')};
const falta=d=>{const h=(Date.parse(d.prazo)-Date.now())/36e5;return h>=48?Math.floor(h/24)+' dias':h>=1?Math.floor(h)+(Math.floor(h)===1?' hora':' horas'):Math.max(1,Math.floor(h*60))+' min'};
const meusRestantes=d=>d.limite?d.lado&&d.aceito&&!d.fim&&!venceu(d)?[0]:[]:d.lado&&!d.fim&&!venceu(d)?d.jogos.filter((_,i)=>d.lances?.[i]?.eu?.ganhou==null):[];
const vezMinha=()=>Object.values(vistos).filter(d=>d.lado&&d.aceito&&meusRestantes(d).length).length;
const aviso=()=>{const n=Conta.logado?vezMinha():0;return n?'<i class="aviso-duelo" title="Duelos esperando você">'+n+'</i>':''};
// Quem fala com o banco: um pedido que falhou vira frase, nunca silêncio.
const frase=e=>/muitos duelos/.test(e.message)?'Você já criou 30 duelos hoje. Tente amanhã.':/PGRST202|find the function|schema cache/i.test((e.code||'')+(e.message||''))||e.resposta===404?'O modo 1x1 ainda não foi ligado no banco.':/sem login/.test(e.message)?'Sua entrada venceu. Entre de novo na página do boneco.':'Não deu para falar com o servidor. Confira a internet e tente de novo.';

// ---------- a partida
// O número que diz se os dois receberam o mesmo desafio.
function digital(x){
 const vis=new Set(),t=JSON.stringify(x,(c,v)=>{if(typeof v==='function')return undefined;if(v instanceof Set)return [...v];if(v instanceof Map)return [...v];if(v&&typeof v==='object'){if(vis.has(v))return '~';vis.add(v)}return v})||'';
 let a=0x811c9dc5,b=0x1000193;for(let i=0;i<t.length;i++){a=Math.imul(a^t.charCodeAt(i),16777619)>>>0;b=Math.imul(b+t.charCodeAt(i),2654435761)>>>0}
 return versao(k)+'|'+a.toString(36)+b.toString(36)
}
function partida(id,i){
 const d=vistos[id],n=d?.jogos?.indexOf(i)??-1;if(!isHB||!Conta.logado||!d?.lado||n<0||!d.semente)return null;
 const feito=d.lances?.[n]?.eu?.ganhou!=null,guardada=get('duelo.'+id+'.'+i);
 // Ao vivo, só abre o jogo da vez, dentro do tempo dele.
 if(d.limite&&!guardada?.done&&(d.rodada!==n+1||!d.largada||agora(d)>=fimDaRodada(d)))return null;
 // Já jogada em outro aparelho, ou fora do prazo: só a página do duelo sabe contar.
 if((feito||d.fim||venceu(d))&&!guardada?.done)return null;
 return {id,ordem:n+1,semente:d.semente,dia:d.dia,vivo:!!d.limite}
}
function abriu(){
 if(s.done)return;if(duelo.vivo){const d=vistos[duelo.id];s.t0=Date.parse(d.largada)-(d.desvio||0);acordada()}s.t0??=Date.now();s.digital??=digital(g).slice(0,40);
 const {id,ordem}=duelo;
 // Se o prazo acabou, ou se este jogo já foi feito em outro aparelho, a partida não começa.
 Conta.chamar('abrir_lance',{p_id:id,p_ordem:ordem,p_digital:s.digital}).then(()=>Conta.chamar('ver_duelo',{p_id:id})).then(d=>{
  lembrar(d);const feito=d?.lances?.[ordem-1]?.eu?.ganhou!=null;if(duelo?.id!==id||duelo.ordem!==ordem||s.done||!(feito||d.fim||venceu(d)))return;
  location.hash='duelo/'+id;setTimeout(()=>toast(feito?'Você já fez este jogo em outro aparelho.':'O prazo deste duelo acabou.','erro'),300)
 }).catch(()=>{})
}
const fila=()=>ler('lances.'+Conta.dono)||[];
function fim(){
 const x={p_id:duelo.id,p_ordem:duelo.ordem,p_ganhou:!!s.win,p_ms:Math.max(1000,Math.round(Date.now()-(s.t0||Date.now()))),p_digital:s.digital||''},d=vistos[duelo.id];
 gravar('lances.'+Conta.dono,[...fila(),x]);
 if(d?.lances?.[x.p_ordem-1]){d.lances[x.p_ordem-1].eu={ganhou:x.p_ganhou,ms:x.p_ms};lembrar(d)}
 if(duelo.vivo){pintarFim();return mandar().then(()=>pulso())}
 mandar().then(d=>{
  if(k<0||!s?.done)return;const l=d?.lances?.[x.p_ordem-1],r=d?.lado===1?d.rival:d?.criador;
  toast(!d?'Resultado guardado. Ele sobe quando a internet voltar.':l?.gol==null?'Resultado mandado'+(r?' para '+r.nome:'')+'.':l.gol===d.lado?'Gol seu!':l.gol?'Gol de '+(r?.nome||'seu rival')+'.':'Ninguém marcou.')
 })
}
let mandando=null,recusas=0;
const mandar=()=>mandando||=(async()=>{
 let d=null;
 try{for(let l;(l=fila()).length;){d=lembrar(await Conta.chamar('fechar_lance',l[0]));gravar('lances.'+Conta.dono,fila().slice(1));recusas=0}}
 catch(e){d=null;
  // Sem rede, o resultado espera. Recusado pelo banco cinco vezes, sai da fila para não prender os outros.
  if(e?.code&&++recusas>=5){recusas=0;gravar('lances.'+Conta.dono,fila().slice(1))}}
 mandando=null;return d
})();
// No fim da partida: o próximo jogo do duelo, ou a página dele.
function botoesDoFim(){
 if(duelo.vivo){setTimeout(pintarFim,0);return '<div id="fim-vivo" role="status"></div>'}
 const d=vistos[duelo.id],i=d?.jogos.findIndex((j,n)=>n+1!==duelo.ordem&&d.lances?.[n]?.eu?.ganhou==null)??-1;
 return (i>=0?'<a class="primary" href="#'+slugs[d.jogos[i]]+'/duelo/'+duelo.id+'">Próximo jogo</a>':'')+'<a class="'+(i>=0?'':'primary')+'" href="#duelo/'+duelo.id+'">Ver o duelo</a>'
}

// ---------- telas
const linha=t=>'<p class="erro-duelo" role="alert">'+esc(t)+'</p>',jogoCurto=i=>'<span class="jogo-curto">'+logo(i)+'<b>'+games[i][0]+'</b></span>';
const PLACAR='Cada jogo vale um gol. Se só um acerta, o gol é dele. Se os dois acertam, é do mais rápido.',COMO='<ol class="como-duelo"><li>Escolha um ou mais jogos e mande o link.</li><li>Os dois recebem o mesmo desafio. Dá para jogar ao vivo, com relógio, ou cada um na sua hora, em até 24 horas depois do aceite.</li><li>'+PLACAR+'</li></ol>';
function pagina(id){
 naTela=id||'';copiado='';erro='';document.title='1 contra 1 • Resenha FC';
 if(!isHB){app.innerHTML='<section class="panel"><h1>1 contra 1</h1><p>O 1x1 usa a base histórica.</p><p><a class="primary" href="?base=historica#duelo'+(id?'/'+encodeURIComponent(id):'')+'">Abrir com a base histórica</a></p></section>';return}
 if(id){if(!/^[0-9a-f]{12}$/.test(id))return naoAchei();vistos[id]?verDuelo(vistos[id]):carregando();return buscar()}
 entrada();if(Conta.logado)listar()
}
const carregando=()=>{app.innerHTML='<section class="pagina-duelo"><h1>1 contra 1</h1><p role="status">Procurando o duelo.</p></section>'};
const naoAchei=()=>{app.innerHTML='<section class="pagina-duelo"><h1>1 contra 1</h1><p role="alert">Este duelo não existe. Confira se o link chegou inteiro.</p><p><a class="primary" href="#duelo">Criar um duelo</a></p></section>'};
async function buscar(){
 const id=naTela;if(!id)return;
 try{if(Conta.logado&&fila().length)await mandar();const d=await Conta.chamar('ver_duelo',{p_id:id});if(naTela!==id||!aqui())return;erro='';if(!d)return naoAchei();lembrar(d);verDuelo(d)}
 catch(e){if(naTela!==id||!aqui())return;erro=frase(e);if(vistos[id])verDuelo(vistos[id]);else app.innerHTML='<section class="pagina-duelo"><h1>1 contra 1</h1>'+linha(erro)+'<p><button class="primary" onclick="Duelo.pagina(\''+id+'\')">Tentar de novo</button></p></section>'}
}
const aqui=()=>/^#duelo(\/|$)/.test(location.hash);
async function listar(){
 try{const l=await Conta.chamar('meus_duelos');if(!Array.isArray(l))return;const antes=vistos;vistos={};for(const d of [...l].reverse())vistos[d.id]={...antes[d.id],...d};gravar(caixa(),vistos);erro='';
  // Partidas de duelos que já saíram da lista não ficam no navegador.
  try{for(const c of Object.keys(localStorage)){const m=c.match(/duelo\.([0-9a-f]{12})\.\d+$/);if(m&&c.startsWith(prefixo)&&!vistos[m[1]])localStorage.removeItem(c)}}catch{}
 }catch(e){erro=frase(e)}
 if(location.hash==='#duelo'){const m=document.getElementById('meus-duelos');if(m)m.innerHTML=lista()}
 else if(k<0&&document.body.dataset.tela==='inicio'){const b=document.querySelector('.ir-ao-duelo');if(b)b.innerHTML='1x1'+aviso()}
}
const situacao=d=>{
 const r=d.lado===1?d.rival:d.criador,n=meusRestantes(d).length,[a,b]=d.gols||[0,0],eu=d.lado===1?a:b,ele=d.lado===1?b:a;
 if(d.fim)return [eu>ele?'ganhou':ele>eu?'perdeu':'igual',eu>ele?'Você venceu':ele>eu?'Você perdeu':'Empate'];
 if(d.limite&&!venceu(d))return d.aceito?['vez','Ao vivo. Entre na sala']:['espera','Ao vivo. Esperando alguém aceitar'];
 if(!d.aceito)return venceu(d)?['igual','O link venceu']:['espera',n?'Mande o link e jogue':'Esperando alguém aceitar'];
 if(venceu(d))return ['igual','Prazo encerrado'];
 return n?['vez',n===1?'Falta 1 jogo seu':'Faltam '+n+' jogos seus']:['espera','Esperando '+(r?r.nome:'o rival')]
};
const lista=()=>{
 const l=Object.values(vistos).filter(d=>d.lado).reverse().sort((a,b)=>(situacao(b)[0]==='vez')-(situacao(a)[0]==='vez'));
 return (erro?linha(erro):'')+(l.length?'<h2>Seus duelos</h2><ul class="lista-duelos">'+l.map(d=>{const r=d.lado===1?d.rival:d.criador,[cl,t]=situacao(d),[a,b]=d.gols||[0,0];return '<li><a href="#duelo/'+d.id+'" class="'+cl+'">'+(r?svg(r,'rosto'):'<span class="sem-rival" aria-hidden="true">?</span>')+'<span><b>'+(r?nomeDe(r):d.aceito?'O rival saiu':'Sem rival ainda')+'</b><small>'+esc(t)+(d.fim||venceu(d)?'':'. Acaba em '+falta(d)+'.')+'</small></span>'+(d.aceito?'<strong>'+(d.lado===1?a+' x '+b:b+' x '+a)+'</strong>':'')+'</a></li>'}).join('')+'</ul>':'')
};
function entrada(){
 if(!Conta.logado){app.innerHTML='<div class="pagina-duelo"><h1>1 contra 1</h1><section class="cartao-duelo">'+COMO+'<p>Para o rival saber que é você, precisa entrar.</p><p><button class="primary" onclick="Conta.entrar();Duelo.entrando()">Entrar com o Google</button></p><p id="entrando" role="status"></p></section></div>';return}
 app.innerHTML='<div class="pagina-duelo hub"><h1>1 contra 1</h1><section id="meus-duelos">'+lista()+'</section><section class="novo-duelo"><h2>Novo desafio</h2>'+(Object.values(vistos).some(d=>d.lado)?'<details><summary>Como funciona</summary>'+COMO+'</details>':COMO)+'<div class="quando"><div role="group" aria-label="Quando jogar"><button data-q="0">Cada um na sua hora</button><button data-q="1">Ao vivo, juntos</button></div><div id="tempo-vivo" role="group" aria-label="Tempo de cada jogo"><span>Tempo de cada jogo</span>'+[60,120,180,300].map(t=>'<button data-t="'+t+'">'+t/60+' min</button>').join('')+'</div><p id="explica-quando"></p></div>'+
 '<div class="escolher-jogos">'+SETORES.map(x=>'<fieldset><legend>'+x.nome+'</legend><div>'+x.l.filter(i=>podem().includes(i)).map(i=>'<button data-j="'+i+'" aria-pressed="'+escolha.includes(i)+'">'+logo(i)+'<span>'+games[i][0]+'</span></button>').join('')+'</div></fieldset>').join('')+'</div>'+
 '<div class="barra-duelo"><span id="conta-escolha" role="status"></span><button class="light" onclick="Duelo.sortear()">Sortear 3</button><button class="primary" id="criar-duelo" onclick="Duelo.criar()">Criar desafio</button></div></section></div>';
 app.querySelector('.escolher-jogos').addEventListener('click',e=>{const b=e.target.closest('[data-j]');if(!b)return;const i=+b.dataset.j;if(escolha.includes(i))escolha=escolha.filter(x=>x!==i);else if(escolha.length>=MAXIMO)return toast('No máximo '+MAXIMO+' jogos por duelo.','erro');else escolha.push(i);marcar()});
 app.querySelector('.quando').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.q)juntos=b.dataset.q==='1';else limite=+b.dataset.t;marcar()});
 marcar()
}
function marcar(){
 if(!app.querySelector('.quando'))return;
 app.querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.q==='1')===juntos));app.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.t===limite));
 document.getElementById('tempo-vivo').hidden=!juntos;document.getElementById('explica-quando').textContent=juntos?'Os dois ficam com a tela aberta. O mesmo jogo começa na mesma hora nos dois celulares, com relógio.':'Cada um joga quando puder, em até 24 horas depois do aceite.';
 app.querySelectorAll('[data-j]').forEach(b=>b.setAttribute('aria-pressed',escolha.includes(+b.dataset.j)));
 const n=escolha.length,c=document.getElementById('conta-escolha');if(!c)return;c.textContent=n===1?'1 jogo':n+' jogos';document.getElementById('criar-duelo').disabled=!n||ocupado
}
function sortear(){const l=[...podem()];escolha=Array.from({length:3},()=>l.splice(Math.floor(Math.random()*l.length),1)[0]);marcar();app.querySelector('[data-j="'+escolha[0]+'"]')?.scrollIntoView({block:'center',behavior:'smooth'})}
async function criar(jogos=escolha,t=juntos?limite:null){
 if(ocupado||!jogos.length)return;ocupado=true;if(aqui())marcar();
 try{const id=await Conta.chamar('criar_duelo',t?{p_jogos:jogos,p_limite:t}:{p_jogos:jogos});lembrar(await Conta.chamar('ver_duelo',{p_id:id}));escolha=[];location.hash='duelo/'+id}
 catch(e){toast(frase(e),'erro')}finally{ocupado=false;if(location.hash==='#duelo')marcar()}
}
const endereco=id=>location.origin+location.pathname.replace(/index\.html$/,'')+'#duelo/'+id;
const convite=d=>{const n=d.jogos.map(i=>games[i][0]),t=n.length>3?n.length+' jogos':n.length>1?n.slice(0,-1).join(', ')+' e '+n.at(-1):n[0];return 'Te desafio no Resenha FC'+(d.limite?', ao vivo':'')+': '+t+'. '+(d.limite?'Bora agora?':'Aceita?')};
async function mandarLink(id){
 const d=vistos[id],url=endereco(id);
 if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{return await navigator.share({title:'Resenha FC',text:convite(d),url})}catch(e){if(e.name==='AbortError')return}
 open('https://wa.me/?text='+encodeURIComponent(convite(d)+' '+url),'_blank','noopener')
}
async function copiar(id){const c=document.getElementById('link-duelo');try{await navigator.clipboard.writeText(endereco(id));copiado='Link copiado.'}catch{c?.select();copiado='Selecione o link e copie.'}const r=document.getElementById('recado-link');if(r)r.textContent=copiado}
async function aceitar(id){
 if(ocupado)return;ocupado=true;try{const d=lembrar(await Conta.chamar('aceitar_duelo',{p_id:id}));if(naTela===id)verDuelo(d)}catch(e){erro=frase(e);if(naTela===id)verDuelo(vistos[id])}ocupado=false
}
const celula=(l,q)=>{const x=l?.[q];return !x?'<span class="nada">'+(q==='eu'?'':'Ainda não')+'</span>':x.ganhou==null?'<span class="nada">'+(q==='eu'?'Começou':x.feito?'Já jogou':'Jogando')+'</span>':'<span class="'+(x.ganhou?'certo':'errado')+'"><b>'+(x.ganhou?'Acertou':'Errou')+'</b>'+(x.ganhou&&x.ms?'<small>'+tempo(x.ms)+'</small>':'')+'</span>'};
let ultimo='';
function verDuelo(d){
 // O link traz um jogo que este app ainda não tem: ele está desatualizado.
 if(d.jogos.some(i=>!games[i])){app.innerHTML='<section class="pagina-duelo"><h1>1 contra 1</h1><p role="alert">Este duelo tem um jogo novo, e o seu app está desatualizado.</p><p><button class="primary" onclick="location.reload()">Atualizar</button></p></section>';return}
 const x=JSON.stringify([d,erro,Conta.dono,Math.floor(Date.now()/6e4)]);if(x===ultimo&&document.querySelector('.pagina-duelo.um'))return;ultimo=x;
 const parado=venceu(d),eu=d.lado===2?d.rival:d.criador,outro=d.lado===2?d.criador:d.rival,[ga,gb]=d.gols||[0,0],meus=d.lado===2?gb:ga,dele=d.lado===2?ga:gb,foco=document.activeElement?.id;
 let topo,corpo='';
 if(!d.lado){
  topo='<div class="campo-duelo"><div>'+svg(d.criador)+'<b>'+nomeDe(d.criador)+'</b><small>'+Boneco.NIVEIS[Boneco.nivelDe(Number(d.criador?.total)||0)][0]+'</small></div><div class="placar-duelo">x</div><div><span class="sem-rival">?</span><b>'+(d.aceito?'Outra pessoa':'Você')+'</b></div></div>';
  corpo=d.aceito?'<p>Este duelo já tem os dois jogadores.</p><p><a class="primary" href="#duelo">Criar o meu</a></p>':parado?'<p>Este desafio venceu. Peça outro link.</p>':'<h2>'+nomeDe(d.criador)+' te desafiou'+(d.jogos.length>1?' em '+d.jogos.length+' jogos':'')+'</h2>'+(Conta.logado?'<p><button class="primary" onclick="Duelo.aceitar(\''+d.id+'\')">Aceitar o desafio</button></p>':'<p><button class="primary" onclick="Conta.entrar();Duelo.entrando()">Entrar com o Google para aceitar</button></p><p id="entrando" role="status"></p>')+'<p>'+(d.limite?'É ao vivo: os dois jogam ao mesmo tempo, com '+d.limite/60+' min para cada jogo. Aceite só quando puder jogar agora. ':'Os dois recebem o mesmo desafio, e você tem 24 horas depois de aceitar. ')+PLACAR+'</p><ul class="jogos-do-duelo so-nomes">'+d.jogos.map(i=>'<li>'+jogoCurto(i)+'</li>').join('')+'</ul>'
 }else{
  topo='<div class="campo-duelo"><div>'+svg(eu)+'<b>'+nomeDe(eu)+'</b></div><div class="placar-duelo">'+(d.aceito?meus+' x '+dele:'x')+'</div><div>'+(outro?svg(outro)+'<b>'+nomeDe(outro)+'</b>':'<span class="sem-rival">?</span><b>'+(d.aceito?'Saiu':'Rival')+'</b>')+'</div></div>';
   if(d.limite&&!d.fim&&!parado&&d.aceito)return sala(d,topo);
  const n=meusRestantes(d).length,rv=outro?nomeDe(outro):'o rival';
  corpo='<h2 class="situacao">'+(d.fim?meus>dele?'Você venceu o duelo!':dele>meus?rv+' venceu o duelo.':'Empate.':!d.aceito?parado?'Ninguém aceitou a tempo.':'Falta alguém aceitar.':n?n===1?'Falta 1 jogo seu.':'Faltam '+n+' jogos seus.':'Você já jogou tudo. Agora é com '+rv+'.')+'</h2><p>'+(d.fim?meus>dele?'Você ganha 50 pontos, em até 5 duelos por dia.':'':parado?'':d.aceito?'Acaba em '+falta(d)+'. Jogo que alguém não jogar conta como erro.':d.limite?'É ao vivo, com '+d.limite/60+' min para cada jogo. Deixe esta tela aberta: quando o rival aceitar, ela avisa.':'O link vale por '+falta(d)+'. Você já pode ir jogando.')+'</p>'+
  (!d.aceito&&!parado?'<div class="mandar-link"><label for="link-duelo">Mande este link para o rival</label><input id="link-duelo" readonly value="'+esc(endereco(d.id))+'" onfocus="this.select()"><div><button class="primary" onclick="Duelo.mandarLink(\''+d.id+'\')">Mandar no WhatsApp</button><button class="light" onclick="Duelo.copiar(\''+d.id+'\')">Copiar</button></div><p id="recado-link" role="status">'+copiado+'</p></div>':'')+
  '<ul class="jogos-do-duelo">'+d.jogos.map((i,n)=>{const l=d.lances?.[n],pode=!d.limite&&!d.fim&&!parado&&l?.eu?.ganhou==null,cl=l?.gol===d.lado?'gol-meu':l?.gol?'gol-dele':'';return '<li class="'+cl+'"><div class="meu">'+(pode?'<a class="primary" href="#'+slugs[i]+'/duelo/'+d.id+'">'+(l?.eu?'Continuar':'Jogar')+'</a>':celula(l,'eu')||'')+'</div>'+jogoCurto(i)+'<div class="dele">'+celula(l,'outro')+'</div>'+(l?.diferente?'<p>O site mudou entre um e outro, e os desafios saíram diferentes. Este jogo não vale gol.</p>':'')+'</li>'}).join('')+'</ul>'+
  (n&&!d.limite&&!d.fim&&!parado?'<p class="relogio-corre">O relógio começa quando você abre o jogo e não para.</p>':'')+
  (d.fim||parado?'<p><button class="primary" onclick="Duelo.criar(['+d.jogos+'],'+(d.limite||null)+')">Desafiar de novo nos mesmos jogos</button></p>':'')
 }
 app.innerHTML='<div class="pagina-duelo um"><h1>1 contra 1</h1>'+topo+(erro?linha(erro):'')+'<section class="cartao-duelo">'+corpo+'</section><p><a href="#duelo">Todos os duelos</a></p></div>';
 if(foco)document.getElementById(foco)?.focus({preventScroll:true})
}
// ---------- ao vivo (pedido do Marcos, 24/12/2026). O banco dá a largada e guarda a hora dela; os dois celulares perguntam a cada segundo e meio.
const agora=d=>Date.now()+(d.desvio||0),fimDaRodada=d=>Date.parse(d.largada)+d.limite*1000,relogio=ms=>{const t=Math.max(0,Math.ceil(ms/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const rivalDe=d=>(d.lado===2?d.criador:d.rival)||{nome:'Rival'},golsDe=d=>{const [a,b]=d.gols||[0,0];return d.lado===2?[b,a]:[a,b]};
// O duelo ao vivo que está na tela: a sala ou uma partida dele.
const emCena=()=>duelo?.vivo?duelo.id:naTela&&aqui()&&vistos[naTela]?.limite&&vistos[naTela].lado&&!vistos[naTela].fim&&!venceu(vistos[naTela])?naTela:'';
let batendo=false,mudos=0,melhor={},prontos={},seguinte=null,cortina=null,luz=null;
// A tela não apaga enquanto a pessoa espera ou joga ao vivo.
const acordada=async()=>{if(luz&&!luz.released||!navigator.wakeLock)return;try{luz=await navigator.wakeLock.request('screen')}catch{}};
async function pulso(){
 const id=emCena();if(!id||batendo||document.hidden||!Conta.logado)return;batendo=true;
 try{
  if(fila().length)await mandar();
  const a=Date.now(),d=await Conta.chamar('sala_duelo',{p_id:id,p_pronto:prontos[id]||0,p_leve:!!vistos[id]?.rival}),b=Date.now();
  if(d){
   // A diferença entre os relógios sai da resposta que voltou mais depressa.
   if(d.agora&&(!melhor[id]||b-a<=melhor[id].ida))melhor[id]={ida:b-a,desvio:Math.round(Date.parse(d.agora)-(a+b)/2)};
   const chegou=!vistos[id]?.aceito&&d.aceito;d.desvio=melhor[id]?.desvio||0;mudos=0;lembrar(d);if(chegou)navigator.vibrate?.(200);if(emCena()===id||d.fim)reagir(vistos[id])
  }
 }catch{mudos++;pintarFim();pintarSelo()}
 batendo=false
}
const feitoPorMim=(d,r)=>d.lances?.[r-1]?.eu?.ganhou!=null||!!get('duelo.'+d.id+'.'+d.jogos[r-1])?.done;
function reagir(d){
 const naPartida=duelo?.id===d.id&&duelo.ordem===d.rodada&&k>=0;
 if(d.rodada>0&&!d.fim&&!naPartida&&!feitoPorMim(d,d.rodada)&&agora(d)<fimDaRodada(d))return largar_(d);
 if(duelo?.vivo){pintarSelo();pintarFim()}else if(naTela===d.id&&aqui())verDuelo(d)
}
// A cortina: os dois veem a contagem e o jogo só abre na hora marcada. Nenhum relógio do jogo corre por baixo dela.
function largar_(d){
 if(cortina)return;const i=d.jogos[d.rodada-1],r=rivalDe(d),abre=()=>{cortina?.remove();cortina=null;app.inert=false;location.hash=slugs[i]+'/duelo/'+d.id};
 if(i>=8||novoEm(i,undefined)||i===0||i===3||i===5||i===4)Novos.preparar(i);
 if(agora(d)>=Date.parse(d.largada))return abre();
 modal.close();app.inert=true;navigator.vibrate?.(100);
 cortina=document.createElement('div');cortina.className='cortina-duelo';cortina.setAttribute('role','alert');
 cortina.innerHTML='<div>'+logo(i)+'<b>'+games[i][0]+'</b><p>Jogo '+d.rodada+' de '+d.jogos.length+', contra '+nomeDe(r)+'. '+d.limite/60+' min no relógio.</p><strong></strong></div>';document.body.append(cortina);
 const conta=()=>{if(!cortina)return;const f=Date.parse(d.largada)-agora(vistos[d.id]);if(f<=0)return abre();cortina.querySelector('strong').textContent=Math.ceil(f/1000);setTimeout(conta,Math.min(100,f))};conta()
}
// Cinco vezes por segundo: o relógio da partida e o tempo esgotado.
function tique(){
 if(!duelo?.vivo||k<0||!s||s.espera)return;const d=vistos[duelo.id];if(!d?.largada||d.rodada!==duelo.ordem&&!s.done)return;
 pintarSelo();
 if(!s.done&&agora(d)>=fimDaRodada(d)){
  modal.close();
  // Quem já tinha vencido e seguia jogando fica com a vitória.
  if(nv&&Novos.fimAntes()){s.parou=1;return finish(true)}
  s.estourou=1;s.desistiu=1;finish(false)
 }else if(s.done&&seguinte&&document.getElementById('conta-vivo'))document.getElementById('conta-vivo').textContent=Math.max(0,Math.ceil((seguinte.hora-Date.now())/1000))
 if(s.done&&seguinte&&Date.now()>=seguinte.hora)pronto(seguinte.id,seguinte.r)
}
const comoVaiORival=d=>{const x=d.do_outro;return x?x.ganhou?['certo','acertou em '+tempo(x.ms)]:['errado','errou']:d.sumiu>10?['sumiu','sem sinal']:['joga','jogando']};
function selo(){return duelo.vivo?'<span class="selo-vivo"><b id="relogio-vivo" role="timer" aria-label="Tempo"></b><span id="rival-vivo"></span></span>':'<b class="selo-duelo">1x1</b>'}
function pintarSelo(){
 const r=document.getElementById('relogio-vivo');if(!r)return;const d=vistos[duelo.id],f=fimDaRodada(d)-agora(d),t=relogio(f);if(r.textContent!==t)r.textContent=t;r.classList.toggle('acabando',f<15000);
 const e=document.getElementById('rival-vivo'),[cl,x]=mudos>2?['sumiu','você está sem internet']:comoVaiORival(d),n=nomeDe(rivalDe(d))+': '+x;if(e.dataset.x!==n){e.dataset.x=n;e.className=cl;e.title=rivalDe(d).nome+': '+x;e.innerHTML=svg(rivalDe(d),'rosto')+'<em>'+n+'</em>'}
}
function pintarFim(){
 const e=document.getElementById('fim-vivo');if(!e||!s?.done||!duelo?.vivo)return;const d=vistos[duelo.id],r=duelo.ordem,rv=nomeDe(rivalDe(d)),[a,b]=golsDe(d),l=d.lances?.[r-1],fechou=d.rodada>r||d.rodada===r&&d.fechada&&l?.eu?.ganhou!=null&&l?.gol!=null||d.fim;let h;
 if(!fechou){const x=comoVaiORival(d);h='<p>'+(mudos>2?'Sem internet. O resultado sobe quando ela voltar.':d.do_outro?'Fechando o placar.':x[0]==='sumiu'?rv+' está sem sinal. O tempo dele continua correndo.':'Esperando '+rv+' terminar.')+'</p>'}
 else{
  const gol=l?.gol===d.lado?'Gol seu!':l?.gol?'Gol de '+rv+'.':'Ninguém marcou.';h='<p><b>'+gol+'</b> <span class="placar-vivo">'+a+' x '+b+'</span></p>';
  if(d.fim)h+='<a class="primary" href="#duelo/'+d.id+'">Ver o placar final</a>';
  else if((prontos[d.id]||0)>r)h+='<p>'+(d.sumiu>10?rv+' está sem sinal.':'Esperando '+rv+'.')+'</p>'+(d.sumiu>60?'<button class="light" onclick="Duelo.encerrar(\''+d.id+'\')">Encerrar o duelo</button>':'');
  else{if(seguinte?.id!==d.id||seguinte.r!==r+1)seguinte={id:d.id,r:r+1,hora:Date.now()+9000};h+='<button class="primary" onclick="Duelo.pronto(\''+d.id+'\','+(r+1)+')">Próximo jogo em <span id="conta-vivo">'+Math.max(0,Math.ceil((seguinte.hora-Date.now())/1000))+'</span></button>'}
 }
 const y=h.replace(/(id="conta-vivo">)\d+/,'$1');if(e.dataset.x!==y){e.dataset.x=y;e.innerHTML=h}
}
function pronto(id,r){prontos[id]=r;seguinte=null;acordada();if(duelo?.vivo)pintarFim();else if(vistos[id])verDuelo(vistos[id]);pulso()}
async function encerrar(id){try{lembrar(await Conta.chamar('encerrar_duelo',{p_id:id}));location.hash==='#duelo/'+id?verDuelo(vistos[id]):location.hash='duelo/'+id}catch(e){toast(frase(e),'erro')}}
// A sala: quem está, quem já disse que pode ir, e o placar até aqui.
function sala(d,topo){
 const rv=nomeDe(rivalDe(d)),r=d.rodada||0,eu=(prontos[d.id]||0)>r,fora=d.sumiu==null||d.sumiu>10,jogados=d.lances?.filter(l=>l.eu?.ganhou!=null).length||0;
 const x='<h2 class="situacao">'+(eu?fora?rv+' não está na sala.':'Esperando '+rv+' ficar pronto.':fora?rv+' ainda não está na sala.':d.pronto_outro?rv+' está pronto. Só falta você.':rv+' está na sala.')+'</h2><p>'+(r?'Já '+(jogados===1?'foi 1 jogo':'foram '+jogados+' jogos')+' de '+d.jogos.length+'. ':'')+'São '+d.limite/60+' min para cada jogo. Quando os dois estiverem prontos, a contagem começa.</p>'+
  '<p>'+(eu?'<button class="primary" disabled>Você está pronto</button>':'<button class="primary" id="estou-pronto" onclick="Duelo.pronto(\''+d.id+'\','+(r+1)+')">Estou pronto</button>')+(d.sumiu>60?' <button class="light" onclick="Duelo.encerrar(\''+d.id+'\')">Encerrar o duelo</button>':'')+'</p>'+
  '<ul class="jogos-do-duelo">'+d.jogos.map((i,n)=>{const l=d.lances?.[n],cl=l?.gol===d.lado?'gol-meu':l?.gol?'gol-dele':'';return '<li class="'+cl+'"><div class="meu">'+(l?.eu?.ganhou!=null?celula(l,'eu'):'')+'</div>'+jogoCurto(i)+'<div class="dele">'+(l?.outro?.ganhou!=null?celula(l,'outro'):'')+'</div></li>'}).join('')+'</ul>';
 const foco=document.activeElement?.id;app.innerHTML='<div class="pagina-duelo um"><h1>1 contra 1 ao vivo</h1>'+topo+'<section class="cartao-duelo">'+x+'</section><p><a href="#duelo">Todos os duelos</a></p></div>';if(foco)document.getElementById(foco)?.focus({preventScroll:true});acordada()
}
// O aviso da conta (sem internet, Google desligado) aparece aqui também.
function entrando(){const t=setInterval(()=>{const e=document.getElementById('entrando');if(!e||!aqui())return clearInterval(t);e.textContent=Conta.estado},300)}
function chegou(){vistos=ler(caixa())||{};ultimo='';if(Conta.logado&&fila().length)mandar();if(aqui()&&isHB)pagina(location.hash.slice(1).split('/')[1]);else if(Conta.logado)listar()}
function iniciar(){
 addEventListener('online',()=>{if(Conta.logado&&fila().length)mandar()});
 const olhar=()=>{if(!document.hidden&&/^#duelo\/./.test(location.hash)&&vistos[naTela]&&!vistos[naTela].fim&&!emCena()&&!modal.open)buscar()};
 setInterval(olhar,12000);setInterval(pulso,1500);setInterval(tique,200);document.addEventListener('visibilitychange',olhar);
 addEventListener('hashchange',()=>{if(!aqui()){naTela='';ultimo='';if(document.title.startsWith('1 contra'))document.title='Resenha FC • Jogos de futebol brasileiro'}})
}
return {selo,pronto,encerrar,partida,abriu,fim,botoesDoFim,pagina,sortear,criar,aceitar,mandarLink,copiar,entrando,chegou,iniciar,aviso,_:{digital,mandar,fila,get vistos(){return vistos}}}
})();
