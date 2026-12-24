// Boneco, pontos e login (pedido do Marcos, 24/12/2026).
// Sem login, tudo fica neste aparelho. Com login, o boneco e os pontos vão para a conta, e o que foi feito sem internet sobe depois.
// A chave abaixo é a pública do Supabase, feita para ficar no código do site: sozinha, ela não lê nem muda nada. Quem protege é o zz_claude_1_contas.sql.
const Conta=(()=>{
const SERVIDOR='https://hkvnianijiivdqrscemg.supabase.co',CHAVE='sb_publishable_0VuyuGJi5M8wSLY5i3Sg6Q_BTlaRyri';
// A forma do boneco no site: 'inteiro', 'botao' ou 'figurinha'.
const FORMA='inteiro',PEQUENO=FORMA==='inteiro'?'rosto':FORMA;
const PONTOS=[['Ganhar um desafio do dia',100],['Jogar um desafio do dia até o fim e perder',20],['Completar um grupo de jogos no dia',50],['Ganhar um treino, até 10 por dia',10],['Cada dia seguido jogando, até 7 dias','10 a 70']];
const PREMIO=['Todo mundo começa aqui.','A bola no pé.','A munhequeira.','A estrela no peito.','A braçadeira de capitão.','A chuteira dourada.','A bola dourada.','A coroa. Poucos chegam.'];
const CORES=['Branco','Preto','Vermelho','Amarelo','Azul','Verde','Grená','Laranja','Roxo','Azul-claro','Rosa','Cinza'],CABELOS=['Preto','Castanho-escuro','Castanho','Loiro-escuro','Loiro','Grisalho','Ruivo'],PELES=['mais clara','clara','morena clara','morena','escura','mais escura'];
const CAMPOS=[['corte','Cabelo',Boneco.CORTES],['cabelo','Cor do cabelo',Boneco.CABELOS,CABELOS],['pele','Pele',Boneco.PELES,PELES],['cara','Cara',Boneco.CARAS],['barba','Barba',Boneco.BARBAS],['extra','Acessório',Boneco.EXTRAS],['camisa','Camisa',Boneco.CAMISAS],['cor1','Cor da camisa',Boneco.CORES,CORES],['cor2','Segunda cor',Boneco.CORES,CORES],['calcao','Calção',Boneco.CORES,CORES],['chuteira','Chuteira',Boneco.CORES,CORES]];

// ---------- o que fica neste aparelho. Cada conta tem a sua gaveta; sem conta, a gaveta é a vazia.
const CAIXA='resenha.conta.',nada={};
const ler=c=>{try{return JSON.parse(localStorage.getItem(CAIXA+c))}catch{return nada[c]??null}},gravar=(c,v)=>{nada[c]=v;try{localStorage.setItem(CAIXA+c,JSON.stringify(v))}catch{}},largar=c=>{delete nada[c];try{localStorage.removeItem(CAIXA+c)}catch{}};
const gaveta=u=>u?'.'+u:'';
let dono=ler('dono')||'',pt,eu;
// base: a soma que o banco informou. fila: o que ainda não subiu. sabe: o que já subiu nos últimos dias, para não contar em dobro.
const abrirGaveta=()=>{const p=ler('pontos'+gaveta(dono)),b=ler('boneco'+gaveta(dono));pt={base:Number(p?.base)||0,fila:p?.fila||{},sabe:p?.sabe||{}};eu={nome:b?.nome||'',o:Boneco.limpo(b?.o||Boneco.PADRAO),muda:!!b?.muda}};
const guardarPontos=()=>gravar('pontos'+gaveta(dono),pt),guardarBoneco=()=>gravar('boneco'+gaveta(dono),eu);
abrirGaveta();
// ras: o que está na tela do boneco. Só vira o boneco de verdade no botão Salvar (pedido do Marcos, 24/12/2026).
let ras={nome:eu.nome,o:eu.o};
const igual=()=>ras.nome===eu.nome&&JSON.stringify(ras.o)===JSON.stringify(eu.o),largarRascunho=()=>{ras={nome:eu.nome,o:eu.o}};

// ---------- pontos. A mesma conta está no banco (somar_pontos).
const valor=(m,v)=>m[0]==='d'?v>0?100:20:m[0]==='g'?50:m[0]==='t'?Math.min(v,10)*10:Math.min(v,7)*10;
const total=()=>pt.base+Object.entries(pt.fila).reduce((t,[m,v])=>t+Math.max(0,valor(m,v)-(m in pt.sabe?valor(m,pt.sabe[m]):0)),0);
const tem=m=>Math.max(pt.fila[m]??-1,pt.sabe[m]??-1);
function marcar(marcas){let mudou=false;for(const [m,v] of Object.entries(marcas))if(v>tem(m)){pt.fila[m]=v;mudou=true}if(mudou)guardarPontos();return mudou}
const vespera=d=>new Date(Date.parse(d+'T12:00:00Z')-864e5).toISOString().slice(0,10);
const seguidos=(dias,d)=>{let n=0;while(n<7&&dias.has(d)){n++;d=vespera(d)}return n};
const grupoFechado=(d,x)=>{const l=x.l.filter(i=>!foraDoDia(i));return l.length>=5&&l.every(i=>get(d+'.'+i)?.done)};
const diasJogados=()=>new Set(Object.keys(get('hist')||{}).map(c=>c.slice(0,10)));
// Quem já jogava antes do boneco leva os pontos dos desafios do dia que estão no histórico, uma vez só.
function trazerHistorico(){
 if(!isHB||ler('historico'))return;
 const hist=get('hist')||{},m={},dias=diasJogados();
 for(const [c,x] of Object.entries(hist))if(/^\d{4}-\d\d-\d\d\.\d{1,2}$/.test(c))m['d:'+c]=x.win?1:0;
 for(const d of dias){m['s:'+d]=seguidos(dias,d);SETORES.forEach((x,n)=>{if(grupoFechado(d,x))m['g:'+d+'.'+n]=1})}
 marcar(m);gravar('historico',1)
}
function fimDeJogo(){
 if(duelo||adversarios())return;
 const antes=total(),nivel=Boneco.nivelDe(antes),m={};
 if(mode==='dia'){
  if(!contaNoDia())return;
  const d=key.slice(0,10),n=SETORES.findIndex(x=>x.l.includes(k));m['d:'+d+'.'+k]=s.win?1:0;
  if(n>=0&&grupoFechado(d,SETORES[n]))m['g:'+d+'.'+n]=1;
  if(d===dateKey())m['s:'+d]=seguidos(diasJogados().add(d),d)
 }else{if(!s.win)return;const c='t:'+dateKey(),n=Math.max(0,tem(c));if(n>=10)return;m[c]=n+1}
 if(!marcar(m))return;
 const agora=total(),novo=Boneco.nivelDe(agora),falta=Boneco.NIVEIS[novo+1];
 // O carimbo de ganhou ou perdeu passa primeiro.
 setTimeout(()=>{if(k>=0&&s?.done)toast('+'+(agora-antes)+' pontos. '+(novo>nivel?'Você subiu para '+Boneco.NIVEIS[novo][0]+'!':falta?'Faltam '+fmt(falta[1]-agora)+' para '+falta[0]+'.':''),novo>nivel?'nivel':'')},500);
 topo();enviar()
}

// ---------- conta. A biblioteca do Supabase só é baixada por quem entra.
let cliente=null,chegando=null,sessao=null,estado='',enviando=false,saindo=false;
const baixar=()=>chegando||=new Promise((ok,ruim)=>{if(window.supabase)return ok();const e=document.createElement('script');e.src='zz_claude_supabase.js';e.onload=ok;e.onerror=()=>{chegando=null;e.remove();ruim(new Error('sem rede'))};document.head.append(e)}).then(()=>{
 cliente=window.supabase.createClient(SERVIDOR,CHAVE,{auth:{flowType:'pkce',storageKey:CAIXA+'login',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 // Nada de esperar o banco dentro do aviso: a biblioteca trava se ele for chamado daqui.
 cliente.auth.onAuthStateChange((e,x)=>setTimeout(()=>{sessao=x;if(x)chegou(x);else if(e==='SIGNED_OUT'&&dono&&!saindo){estado='Sua entrada venceu. Entre de novo para os pontos subirem.';mostrar()}},0));
});
async function pedir(f,p){const {data,error}=await cliente.rpc(f,p);if(error)throw error;return data}
const endereco=()=>location.origin+location.pathname.replace(/index\.html$/,'');
async function entrar(){
 if(!igual())salvar();
 estado='Abrindo a página do Google.';mostrar();
 try{
  const r=await fetch(SERVIDOR+'/auth/v1/settings',{headers:{apikey:CHAVE}});if(!r.ok)throw new Error('servidor');
  if(!(await r.json()).external?.google){estado='A entrada com o Google ainda não está ligada. Volte daqui a pouco: seu boneco e seus pontos ficam guardados neste aparelho.';return mostrar()}
  await baixar();try{sessionStorage.setItem(CAIXA+'volta',location.hash||'#boneco')}catch{}
  const {error}=await cliente.auth.signInWithOAuth({provider:'google',options:{redirectTo:endereco(),queryParams:{prompt:'select_account'}}});if(error)throw error
 }catch{estado='Não deu para falar com o servidor. Confira a internet e tente de novo. Seus pontos continuam neste aparelho.';mostrar()}
}
let recebendo='';
async function chegou(x){
 const u=x.user.id;if(recebendo===u)return;recebendo=u;estado='';const limpo=igual();
 if(dono!==u){
  // O que foi feito sem conta neste aparelho passa para a conta de quem entrou. O que é de outra conta fica na gaveta dela.
  const solto=dono?null:pt,meu=dono?null:eu;dono=u;gravar('dono',u);abrirGaveta();
  if(solto){for(const [m,v] of Object.entries(solto.fila))if(v>tem(m))pt.fila[m]=v;largar('pontos')}
  if(meu&&meu.nome+JSON.stringify(meu.o)!==JSON.stringify(Boneco.limpo({}))&&!eu.nome&&JSON.stringify(eu.o)===JSON.stringify(Boneco.limpo({}))){eu={...meu,muda:true}}
  largar('boneco');guardarPontos();guardarBoneco();if(limpo)largarRascunho()
 }
 mostrar();
 try{
  const c=await pedir('minha_conta');if(dono!==u)return;
  pt.base=Number(c.total)||0;guardarPontos();
  const parado=igual();if(c.nome&&!(eu.muda&&ler('editou.'+u))){eu={nome:c.nome==='Sem nome'?'':c.nome,o:Boneco.limpo(c.boneco),muda:false};guardarBoneco()}
  else{if(!eu.nome){eu.nome=String(x.user.user_metadata?.given_name||x.user.user_metadata?.full_name||x.user.user_metadata?.name||'').trim().split(/\s+/)[0].slice(0,14)}eu.muda=true;guardarBoneco();await subirBoneco()}
  if(parado)largarRascunho();estado='';await enviar()
 }catch(e){estado=/find the function|schema cache|PGRST202/i.test((e.message||'')+(e.code||''))?'A conta entrou, mas o banco ainda não foi preparado. Seus pontos ficam neste aparelho até lá.':'Você entrou, mas o servidor não respondeu. Os pontos sobem quando ele voltar.'}
 finally{recebendo='';mostrar(true);if(typeof Duelo!=='undefined')Duelo.chegou()}
}
async function enviar(){
 if(enviando||!sessao||!cliente||sessao.user.id!==dono)return;enviando=true;const u=dono;
 try{
  if(eu.muda)await subirBoneco();
  for(let l;(l=Object.entries(pt.fila).slice(0,400)).length;){
   const t=await pedir('somar_pontos',{p_marcas:Object.fromEntries(l)});if(dono!==u)break;
   const ontem=vespera(dateKey());pt.base=Number(t)||0;
   for(const [m,v] of l){if(pt.fila[m]===v)delete pt.fila[m];pt.sabe[m]=v}
   for(const m of Object.keys(pt.sabe))if(m.slice(2,12)<ontem)delete pt.sabe[m];
   guardarPontos()
  }
  if(estado.startsWith('Sem resposta'))estado=''
 }catch{estado='Sem resposta do servidor. Os pontos sobem depois.'}
 finally{enviando=false;topo();pintar()}
}
async function subirBoneco(){const v=JSON.stringify([eu.nome,eu.o]);await pedir('salvar_boneco',{p_nome:eu.nome,p_boneco:eu.o});if(JSON.stringify([eu.nome,eu.o])===v){eu.muda=false;largar('editou.'+dono);guardarBoneco()}}
async function sair(){
 estado='Saindo.';mostrar();await enviar();saindo=true;
 try{await cliente?.auth.signOut({scope:'local'})}catch{}
 saindo=false;fechou('Você saiu. O boneco e os pontos estão guardados na sua conta.')
}
function fechou(t){sessao=null;dono='';largar('dono');abrirGaveta();largarRascunho();estado=t;mostrar(true);if(typeof Duelo!=='undefined')Duelo.chegou()}
function perguntarApagar(){openBox('Apagar a conta?','<p>Somem de vez o boneco, os pontos e o seu cadastro no Resenha FC. Não dá para desfazer. Os resultados dos jogos deste aparelho continuam aqui.</p><div class="between"><button class="light" onclick="modal.close()">Manter a conta</button><button class="primary" onclick="modal.close();Conta.apagar()">Apagar a conta</button></div>')}
async function apagar(){
 estado='Apagando.';mostrar();const u=dono;
 try{await pedir('apagar_conta');saindo=true;try{await cliente.auth.signOut({scope:'local'})}catch{}saindo=false;largar('pontos.'+u);largar('boneco.'+u);largar('editou.'+u);fechou('Conta apagada.')}
 catch{estado='Não deu para apagar agora. Tente de novo daqui a pouco.';mostrar()}
}

// ---------- telas
const nome=()=>eu.nome||'Meu boneco',nivel=()=>Boneco.nivelDe(total());
function topo(){
 const a=document.getElementById('meu-boneco');if(!a)return;const n=nivel();
 a.innerHTML=Boneco.svg(eu.o,PEQUENO,n,'','aria-hidden="true"')+'<span><b>'+esc(nome())+'</b><small>'+Boneco.NIVEIS[n][0]+', '+fmt(total())+'</small></span>';
 a.setAttribute('aria-label','Meu boneco: '+Boneco.NIVEIS[n][0]+', '+fmt(total())+' pontos')
}
function pintar(){
 const p=document.getElementById('palco-boneco');if(!p)return;
 const n=nivel(),t=total(),[, de]=Boneco.NIVEIS[n],seg=Boneco.NIVEIS[n+1],parte=seg?(t-de)/(seg[1]-de)*100:100;
 p.innerHTML=Boneco.svg(ras.o,FORMA,n,ras.nome||'Meu boneco');
 document.getElementById('ficha-boneco').innerHTML='<h2>'+esc(ras.nome||'Sem apelido')+'</h2><p><b class="placa gema">'+fmt(t)+'</b> <span>'+(t===1?'ponto':'pontos')+'<br>Nível '+Boneco.NIVEIS[n][0]+'</span></p><div class="barra-nivel" role="progressbar" aria-label="Caminho até o próximo nível" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(parte)+'"><i style="width:'+parte.toFixed(1)+'%"></i></div><p class="falta">'+(seg?'Faltam '+fmt(seg[1]-t)+' para '+seg[0]+'. O prêmio: '+PREMIO[n+1][0].toLowerCase()+PREMIO[n+1].slice(1):'Você chegou ao topo.')+'</p>';
 for(const b of document.querySelectorAll('.editor [data-k]'))b.setAttribute('aria-pressed',String(String(ras.o[b.dataset.k])===b.dataset.v));
 const g=document.getElementById('salvar-boneco'),limpo=igual();g.querySelector('.primary').disabled=limpo;g.querySelector('.light').hidden=limpo;g.classList.toggle('limpo',limpo);if(!limpo)recado('Você ainda não salvou.');
 document.querySelectorAll('.lista-niveis li').forEach((l,i)=>{l.className=i<n?'passou':i===n?'agora':'';l.toggleAttribute('aria-current',i===n)})
}
const blocoConta=()=>'<h2>'+(dono?'Sua conta':'Leve para qualquer celular')+'</h2>'+(dono?
 '<p>'+(sessao?.user?.email?'Você entrou com '+esc(sessao.user.email)+'.':'Conta ligada neste aparelho.')+'</p>':'<p>Sem entrar, o boneco e os pontos ficam só neste aparelho.</p>')+
 (estado?'<p class="estado-conta" role="status">'+esc(estado)+'</p>':'')+
 '<div class="botoes-conta">'+(dono?(sessao?'<button class="light" onclick="Conta.sair()">Sair</button><button class="text" onclick="Conta.perguntarApagar()">Apagar a conta</button>':'<button class="primary" onclick="Conta.entrar()">Entrar de novo</button>'):'<button class="primary" onclick="Conta.entrar()">Entrar com o Google</button>')+'<a href="#privacidade">O que fica guardado</a></div>';
function mostrar(tudo){topo();const b=document.getElementById('bloco-conta');if(b)b.innerHTML=blocoConta();if(tudo&&b){const c=document.getElementById('nome-boneco'),n=document.getElementById('numero-boneco');if(document.activeElement!==c)c.value=ras.nome;if(document.activeElement!==n)n.value=ras.o.numero;pintar()}}
const recado=t=>{const r=document.getElementById('recado-boneco');if(r)r.textContent=t};
async function salvar(){
 if(igual())return;
 eu={...eu,nome:ras.nome,o:ras.o,muda:true};if(dono)gravar('editou.'+dono,1);guardarBoneco();topo();pintar();
 const fala=t=>{recado(t);toast(t)};if(!dono)return fala('Salvo neste aparelho.');
 recado('Salvando.');await enviar();fala(eu.muda?'Salvo aqui. Sobe para a conta quando o servidor responder.':'Salvo na sua conta.')
}
function desfazer(){largarRascunho();document.getElementById('nome-boneco').value=ras.nome;document.getElementById('numero-boneco').value=ras.o.numero;pintar();recado('')}
// Saiu da página sem salvar: avisa, e o rascunho continua lá até recarregar.
addEventListener('hashchange',e=>{if(/#boneco$/.test(e.oldURL)&&!igual())setTimeout(()=>toast('Você não salvou as mudanças do boneco.','erro'),300)});
function escolher(b){const v=b.dataset.v;ras.o=Boneco.limpo({...ras.o,[b.dataset.k]:/^\d+$/.test(v)?+v:v});pintar()}
function sortear(){ras.o=Boneco.limpo(Boneco.sorteia());document.getElementById('numero-boneco').value=ras.o.numero;pintar()}
function escrever(c){if(c.id==='nome-boneco')ras.nome=c.value.replace(/[<>&"\\]/g,'').replace(/\s+/g,' ').trim().slice(0,14);else{const n=parseInt(c.value,10);if(!(n>=0&&n<=99))return;ras.o={...ras.o,numero:n}}pintar()}
function pagina(){
 app.innerHTML='<div class="pagina-boneco"><h1>Meu boneco</h1><section class="mostra" aria-label="Seu boneco"><div id="palco-boneco"></div><div class="lado-boneco"><div id="ficha-boneco"></div><div id="salvar-boneco"><button class="primary" onclick="Conta.salvar()">Salvar</button><button class="light" onclick="Conta.desfazer()">Desfazer</button><p id="recado-boneco" role="status"></p></div></div></section><section class="cartao-conta" id="bloco-conta" aria-label="Conta">'+blocoConta()+'</section>'+
 '<section class="editor" aria-label="Mudar o boneco"><div class="nome-e-numero"><label>Nome<input id="nome-boneco" maxlength="14" autocomplete="off" value="'+esc(ras.nome)+'" placeholder="Seu apelido" oninput="Conta.escrever(this)"></label><label>Número<input id="numero-boneco" type="number" inputmode="numeric" min="0" max="99" value="'+ras.o.numero+'" oninput="Conta.escrever(this)"></label><button class="primary" onclick="Conta.sortear()">Sortear</button></div>'+
 CAMPOS.map(([c,t,l,nomes])=>'<fieldset><legend>'+t+'</legend><div>'+(nomes?l.map((cor,i)=>'<button class="cor" data-k="'+c+'" data-v="'+i+'" style="--cor:'+cor+'" aria-label="'+t+': '+nomes[i].toLowerCase()+'" title="'+nomes[i]+'"></button>').join(''):Object.entries(l).map(([v,n])=>'<button data-k="'+c+'" data-v="'+v+'">'+n+'</button>').join(''))+'</div></fieldset>').join('')+'</section>'+
 '<section class="regras-pontos"><h2>Níveis</h2><ol class="lista-niveis">'+Boneco.NIVEIS.map(([n,p],i)=>'<li><b>'+n+'</b><span>'+fmt(p)+'</span><small>'+PREMIO[i]+'</small></li>').join('')+'</ol><h2>Como somar pontos</h2><table>'+PONTOS.map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</table></section></div>';
 app.querySelector('.editor').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)escolher(b)});pintar()
}
function privacidade(){
 app.innerHTML='<section class="panel privacidade"><h1>Privacidade</h1><p>Dá para jogar tudo sem conta. Nesse caso, o que você joga fica só no seu aparelho.</p>'+
 '<h3>Se você entrar com o Google</h3><p>O Google informa o seu e-mail, o seu nome e o endereço da sua foto. O site usa o e-mail só para saber que é você, sugere o seu primeiro nome como apelido e não mostra a foto. Junto, ficam guardados o seu boneco, o apelido, os pontos, quais desafios valeram esses pontos e os seus duelos de 1x1.</p>'+
 '<h3>Onde fica</h3><p>No banco de dados do Resenha FC, no serviço Supabase, em São Paulo. A sua entrada fica salva neste navegador até você sair.</p>'+
 '<h3>Quem vê</h3><p>Só você vê o seu e-mail. No 1x1, quem recebe o seu link vê o seu apelido, o boneco e o nível, e o rival vê também se você acertou e em quanto tempo. Quem cuida do Resenha FC tem acesso ao banco para manter o serviço. Nada é vendido, e não há anúncio nem rastreador.</p>'+
 '<h3>Como apagar</h3><p>Em Meu boneco, toque em Apagar a conta. O cadastro, o boneco, os pontos e os duelos que você criou somem na hora.</p>'+
 '<h3>Menores de 13 anos</h3><p>Joguem sem conta, ou peçam a um responsável para entrar com a dele.</p><p><a href="#boneco">Voltar ao boneco</a></p></section>'
}
// ---------- ao abrir o site
function iniciar(){
 trazerHistorico();topo();
 const q=new URLSearchParams(location.search),voltou=q.has('code')||q.has('error');
 if(voltou){let h='#boneco';try{h=sessionStorage.getItem(CAIXA+'volta')||h;sessionStorage.removeItem(CAIXA+'volta')}catch{}
  if(q.has('error')){estado='A entrada com o Google não terminou. Tente de novo.';history.replaceState(null,'',endereco()+h);route()}else if(location.hash!==h)location.hash=h}
 if(dono||q.has('code')){if(q.has('code')){estado='Entrando.';mostrar()}baixar().then(()=>q.has('code')&&cliente.auth.getSession().then(({data})=>{if(!data.session&&!dono){estado='A entrada com o Google não terminou. Tente de novo.';mostrar()}})).catch(()=>{estado='Sem internet. Os pontos sobem depois.';mostrar()})}
 addEventListener('online',()=>{if(dono&&!cliente)baixar().catch(()=>{});else enviar()})
}
// ---------- para o modo 1x1
// Chama uma função do banco. Sem conta, só as que o banco deixa (ver_duelo).
async function chamar(f,p){
 if(!dono){const r=await fetch(SERVIDOR+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:CHAVE,'content-type':'application/json'},body:JSON.stringify(p||{})});if(!r.ok)throw Object.assign(new Error((await r.json().catch(()=>({}))).message||'servidor'),{resposta:r.status});return r.json()}
 if(!cliente)await baixar();
 if(!sessao){const {data}=await cliente.auth.getSession();sessao=data.session}
 if(!sessao)throw new Error('sem login');
 return pedir(f,p)
}
return {fimDeJogo,pagina,privacidade,entrar,sair,apagar,perguntarApagar,sortear,escrever,salvar,desfazer,iniciar,total,topo,chamar,ler,gravar,largar,get dono(){return dono},get logado(){return !!dono},get estado(){return estado},
 // Para os testes.
 _:{marcar,valor,seguidos,enviar,get pt(){return pt},get eu(){return eu},get dono(){return dono}}}
})();
