// 1x1 (pedido do Marcos, 24/12/2026): escolher um ou mais jogos, mandar o link e jogar o mesmo desafio que o rival, cada um no seu celular e na sua hora.
// As regras do placar estão no banco (zz_claude_2_duelos.sql): cada jogo vale um gol, de quem acertou ou, se os dois acertaram, do mais rápido.
const Duelo=(()=>{
// Modo resenha é jogo de roda e fica de fora.
const MAXIMO=9,podem=()=>DO_DIA;
const {ler,gravar,largar}=Conta,caixa=()=>'duelos.'+(Conta.dono||'solto');
// O que o banco disse por último, para abrir a partida sem esperar e para mostrar alguma coisa sem internet.
let vistos=ler(caixa())||{},naTela='',erro='',escolha=[],ocupado=false,copiado='';
const lembrar=d=>{if(!d?.id)return d;vistos[d.id]={...vistos[d.id],...d};const l=Object.keys(vistos);if(l.length>40)delete vistos[l[0]];gravar(caixa(),vistos);return d};
const nomeDe=x=>esc(x?.nome||'Sem nome'),svg=(x,forma='inteiro')=>Boneco.svg(Boneco.limpo(x?.boneco),forma,Boneco.nivelDe(Number(x?.total)||0),x?.nome||'');
const venceu=d=>Date.parse(d.prazo)<Date.now(),tempo=ms=>{const t=Math.round(ms/1000);return t<60?t+' s':Math.floor(t/60)+' min'+(t%60?' '+String(t%60).padStart(2,'0')+' s':'')};
const falta=d=>{const h=(Date.parse(d.prazo)-Date.now())/36e5;return h>=48?Math.floor(h/24)+' dias':h>=1?Math.floor(h)+(Math.floor(h)===1?' hora':' horas'):Math.max(1,Math.floor(h*60))+' min'};
const meusRestantes=d=>d.lado&&!d.fim&&!venceu(d)?d.jogos.filter((_,i)=>d.lances?.[i]?.eu?.ganhou==null):[];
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
 // Já jogada em outro aparelho, ou fora do prazo: só a página do duelo sabe contar.
 if((feito||d.fim||venceu(d))&&!guardada?.done)return null;
 return {id,ordem:n+1,semente:d.semente,dia:d.dia}
}
function abriu(){
 if(s.done)return;s.t0??=Date.now();s.digital??=digital(g).slice(0,40);
 const {id,ordem}=duelo;
 // Se o prazo acabou, ou se este jogo já foi feito em outro aparelho, a partida não começa.
 Conta.chamar('abrir_lance',{p_id:id,p_ordem:ordem,p_digital:s.digital}).then(()=>Conta.chamar('ver_duelo',{p_id:id})).then(d=>{
  lembrar(d);const feito=d?.lances?.[ordem-1]?.eu?.ganhou!=null;if(duelo?.id!==id||duelo.ordem!==ordem||s.done||!(feito||d.fim||venceu(d)))return;
  location.hash='duelo/'+id;setTimeout(()=>toast(feito?'Você já fez este jogo em outro aparelho.':'O prazo deste duelo acabou.','erro'),300)
 }).catch(()=>{})
}
const fila=()=>ler('lances.'+Conta.dono)||[];
function fim(){
 const x={p_id:duelo.id,p_ordem:duelo.ordem,p_ganhou:!!s.win,p_ms:Math.max(1000,Date.now()-(s.t0||Date.now())),p_digital:s.digital||''},d=vistos[duelo.id];
 gravar('lances.'+Conta.dono,[...fila(),x]);
 if(d?.lances?.[x.p_ordem-1]){d.lances[x.p_ordem-1].eu={ganhou:x.p_ganhou,ms:x.p_ms};lembrar(d)}
 mandar().then(d=>{
  if(k<0||!s?.done)return;const l=d?.lances?.[x.p_ordem-1],r=d?.lado===1?d.rival:d?.criador;
  toast(!d?'Resultado guardado. Ele sobe quando a internet voltar.':l?.gol==null?'Resultado mandado'+(r?' para '+r.nome:'')+'.':l.gol===d.lado?'Gol seu!':l.gol?'Gol de '+(r?.nome||'seu rival')+'.':'Ninguém marcou.')
 })
}
let mandando=null;
const mandar=()=>mandando||=(async()=>{
 let d=null;
 try{for(let l;(l=fila()).length;){d=lembrar(await Conta.chamar('fechar_lance',l[0]));gravar('lances.'+Conta.dono,fila().slice(1))}}catch{d=null}
 mandando=null;return d
})();
// No fim da partida: o próximo jogo do duelo, ou a página dele.
function botoesDoFim(){
 const d=vistos[duelo.id],i=d?.jogos.findIndex((j,n)=>n+1!==duelo.ordem&&d.lances?.[n]?.eu?.ganhou==null)??-1;
 return (i>=0?'<a class="primary" href="#'+slugs[d.jogos[i]]+'/duelo/'+duelo.id+'">Próximo jogo</a>':'')+'<a class="'+(i>=0?'':'primary')+'" href="#duelo/'+duelo.id+'">Ver o duelo</a>'
}

// ---------- telas
const linha=t=>'<p class="erro-duelo" role="alert">'+esc(t)+'</p>',jogoCurto=i=>'<span class="jogo-curto">'+logo(i)+'<b>'+games[i][0]+'</b></span>';
const PLACAR='Cada jogo vale um gol. Se só um acerta, o gol é dele. Se os dois acertam, é do mais rápido.',COMO='<ol class="como-duelo"><li>Escolha um ou mais jogos e mande o link.</li><li>Os dois recebem o mesmo desafio. Cada um joga na sua hora, em até 24 horas depois do aceite.</li><li>'+PLACAR+'</li></ol>';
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
const aqui=()=>location.hash.startsWith('#duelo');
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
 app.innerHTML='<div class="pagina-duelo hub"><h1>1 contra 1</h1><section id="meus-duelos">'+lista()+'</section><section class="novo-duelo"><h2>Novo desafio</h2>'+(Object.values(vistos).some(d=>d.lado)?'<details><summary>Como funciona</summary>'+COMO+'</details>':COMO)+
 '<div class="escolher-jogos">'+SETORES.map(x=>'<fieldset><legend>'+x.nome+'</legend><div>'+x.l.filter(i=>podem().includes(i)).map(i=>'<button data-j="'+i+'" aria-pressed="'+escolha.includes(i)+'">'+logo(i)+'<span>'+games[i][0]+'</span></button>').join('')+'</div></fieldset>').join('')+'</div>'+
 '<div class="barra-duelo"><span id="conta-escolha" role="status"></span><button class="light" onclick="Duelo.sortear()">Sortear 3</button><button class="primary" id="criar-duelo" onclick="Duelo.criar()">Criar desafio</button></div></section></div>';
 app.querySelector('.escolher-jogos').addEventListener('click',e=>{const b=e.target.closest('[data-j]');if(!b)return;const i=+b.dataset.j;if(escolha.includes(i))escolha=escolha.filter(x=>x!==i);else if(escolha.length>=MAXIMO)return toast('No máximo '+MAXIMO+' jogos por duelo.','erro');else escolha.push(i);marcar()});
 marcar()
}
function marcar(){
 app.querySelectorAll('[data-j]').forEach(b=>b.setAttribute('aria-pressed',escolha.includes(+b.dataset.j)));
 const n=escolha.length,c=document.getElementById('conta-escolha');if(!c)return;c.textContent=n===1?'1 jogo':n+' jogos';document.getElementById('criar-duelo').disabled=!n||ocupado
}
function sortear(){const l=[...podem()];escolha=Array.from({length:3},()=>l.splice(Math.floor(Math.random()*l.length),1)[0]);marcar();app.querySelector('[data-j="'+escolha[0]+'"]')?.scrollIntoView({block:'center',behavior:'smooth'})}
async function criar(jogos=escolha){
 if(ocupado||!jogos.length)return;ocupado=true;if(aqui())marcar();
 try{const id=await Conta.chamar('criar_duelo',{p_jogos:jogos});lembrar(await Conta.chamar('ver_duelo',{p_id:id}));escolha=[];location.hash='duelo/'+id}
 catch(e){toast(frase(e),'erro')}finally{ocupado=false;if(location.hash==='#duelo')marcar()}
}
const endereco=id=>location.origin+location.pathname.replace(/index\.html$/,'')+'#duelo/'+id;
const convite=d=>{const n=d.jogos.map(i=>games[i][0]),t=n.length>3?n.length+' jogos':n.length>1?n.slice(0,-1).join(', ')+' e '+n.at(-1):n[0];return 'Te desafio no Resenha FC: '+t+'. Aceita?'};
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
 const x=JSON.stringify([d,erro,Conta.dono,Math.floor(Date.now()/6e4)]);if(x===ultimo&&document.querySelector('.pagina-duelo.um'))return;ultimo=x;
 const parado=venceu(d),eu=d.lado===2?d.rival:d.criador,outro=d.lado===2?d.criador:d.rival,[ga,gb]=d.gols||[0,0],meus=d.lado===2?gb:ga,dele=d.lado===2?ga:gb,foco=document.activeElement?.id;
 let topo,corpo='';
 if(!d.lado){
  topo='<div class="campo-duelo"><div>'+svg(d.criador)+'<b>'+nomeDe(d.criador)+'</b><small>'+Boneco.NIVEIS[Boneco.nivelDe(Number(d.criador?.total)||0)][0]+'</small></div><div class="placar-duelo">x</div><div><span class="sem-rival">?</span><b>'+(d.aceito?'Outra pessoa':'Você')+'</b></div></div>';
  corpo=d.aceito?'<p>Este duelo já tem os dois jogadores.</p><p><a class="primary" href="#duelo">Criar o meu</a></p>':parado?'<p>Este desafio venceu. Peça outro link.</p>':'<h2>'+nomeDe(d.criador)+' te desafiou'+(d.jogos.length>1?' em '+d.jogos.length+' jogos':'')+'</h2>'+(Conta.logado?'<p><button class="primary" onclick="Duelo.aceitar(\''+d.id+'\')">Aceitar o desafio</button></p>':'<p><button class="primary" onclick="Conta.entrar();Duelo.entrando()">Entrar com o Google para aceitar</button></p><p id="entrando" role="status"></p>')+'<p>Os dois recebem o mesmo desafio, e você tem 24 horas depois de aceitar. '+PLACAR+'</p><ul class="jogos-do-duelo so-nomes">'+d.jogos.map(i=>'<li>'+jogoCurto(i)+'</li>').join('')+'</ul>'
 }else{
  topo='<div class="campo-duelo"><div>'+svg(eu)+'<b>'+nomeDe(eu)+'</b></div><div class="placar-duelo">'+(d.aceito?meus+' x '+dele:'x')+'</div><div>'+(outro?svg(outro)+'<b>'+nomeDe(outro)+'</b>':'<span class="sem-rival">?</span><b>'+(d.aceito?'Saiu':'Rival')+'</b>')+'</div></div>';
  const n=meusRestantes(d).length,rv=outro?nomeDe(outro):'o rival';
  corpo='<h2 class="situacao">'+(d.fim?meus>dele?'Você venceu o duelo!':dele>meus?rv+' venceu o duelo.':'Empate.':!d.aceito?parado?'Ninguém aceitou a tempo.':'Falta alguém aceitar.':n?n===1?'Falta 1 jogo seu.':'Faltam '+n+' jogos seus.':'Você já jogou tudo. Agora é com '+rv+'.')+'</h2><p>'+(d.fim?meus>dele?'Você ganha 50 pontos, em até 5 duelos por dia.':'':parado?'':d.aceito?'Acaba em '+falta(d)+'. Jogo que alguém não jogar conta como erro.':'O link vale por '+falta(d)+'. Você já pode ir jogando.')+'</p>'+
  (!d.aceito&&!parado?'<div class="mandar-link"><label for="link-duelo">Mande este link para o rival</label><input id="link-duelo" readonly value="'+esc(endereco(d.id))+'" onfocus="this.select()"><div><button class="primary" onclick="Duelo.mandarLink(\''+d.id+'\')">Mandar no WhatsApp</button><button class="light" onclick="Duelo.copiar(\''+d.id+'\')">Copiar</button></div><p id="recado-link" role="status">'+copiado+'</p></div>':'')+
  '<ul class="jogos-do-duelo">'+d.jogos.map((i,n)=>{const l=d.lances?.[n],pode=!d.fim&&!parado&&l?.eu?.ganhou==null,cl=l?.gol===d.lado?'gol-meu':l?.gol?'gol-dele':'';return '<li class="'+cl+'"><div class="meu">'+(pode?'<a class="primary" href="#'+slugs[i]+'/duelo/'+d.id+'">'+(l?.eu?'Continuar':'Jogar')+'</a>':celula(l,'eu')||'')+'</div>'+jogoCurto(i)+'<div class="dele">'+celula(l,'outro')+'</div>'+(l?.diferente?'<p>O site mudou entre um e outro, e os desafios saíram diferentes. Este jogo não vale gol.</p>':'')+'</li>'}).join('')+'</ul>'+
  (n&&!d.fim&&!parado?'<p class="relogio-corre">O relógio começa quando você abre o jogo e não para.</p>':'')+
  (d.fim||parado?'<p><button class="primary" onclick="Duelo.criar(['+d.jogos+'])">Desafiar de novo nos mesmos jogos</button></p>':'')
 }
 app.innerHTML='<div class="pagina-duelo um"><h1>1 contra 1</h1>'+topo+(erro?linha(erro):'')+'<section class="cartao-duelo">'+corpo+'</section><p><a href="#duelo">Todos os duelos</a></p></div>';
 if(foco)document.getElementById(foco)?.focus({preventScroll:true})
}
// O aviso da conta (sem internet, Google desligado) aparece aqui também.
function entrando(){const t=setInterval(()=>{const e=document.getElementById('entrando');if(!e||!aqui())return clearInterval(t);e.textContent=Conta.estado},300)}
function chegou(){vistos=ler(caixa())||{};ultimo='';if(Conta.logado&&fila().length)mandar();if(aqui()&&isHB)pagina(location.hash.slice(1).split('/')[1]);else if(Conta.logado)listar()}
function iniciar(){
 addEventListener('online',()=>{if(Conta.logado&&fila().length)mandar()});
 const olhar=()=>{if(!document.hidden&&/^#duelo\/./.test(location.hash)&&vistos[naTela]&&!vistos[naTela].fim&&!modal.open)buscar()};
 setInterval(olhar,12000);document.addEventListener('visibilitychange',olhar);
 addEventListener('hashchange',()=>{if(!aqui()){naTela='';ultimo='';if(document.title.startsWith('1 contra'))document.title='Resenha FC • Jogos de futebol brasileiro'}})
}
return {partida,abriu,fim,botoesDoFim,pagina,sortear,criar,aceitar,mandarLink,copiar,entrando,chegou,iniciar,aviso,_:{digital,mandar,fila,get vistos(){return vistos}}}
})();
