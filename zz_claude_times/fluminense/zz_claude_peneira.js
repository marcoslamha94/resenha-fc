// Peneira no modo clube: dez jogadores do Flu, um número de cada um (jogos, gols ou temporadas) e uma régua que sobe três vezes.
// No treino há uma segunda opção, O Infiltrado: quatro nomes do Flu e um ano; um deles não era daquele time. As duas dividem o índice 5.
// Os dados (zz_claude_novos/peneira.js) só baixam quando o jogo abre; quem gera é o ger/g_a.cjs.
// ---------- sorteio, em funções puras: a página, o gerador dos dias e os testes usam o mesmo trecho.
const MotorPeneira=(()=>{
function semente(...v){let h=2166136261;for(const x of v){const s=String(x)+'|';for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}}return h>>>0}
function sorte(...v){let a=semente(...v);return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mistura(a,r){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function pesado(l,f,r){let q=0;const p=l.map(x=>q+=Math.max(0,f(x)));if(!q)return null;const t=r()*q;return l[p.findIndex(x=>x>=t)]}
// PARTES: quantos dos dez caem em cada subida e quantos ficam.
const VIDAS=4,SUBIDAS=3,NOMES=10,PARTES=[[3,3,2,2],[2,3,3,2],[3,2,2,3],[2,3,2,3],[2,2,3,3],[3,2,3,2],[4,2,2,2],[2,4,2,2],[1,3,3,3],[3,3,3,1],[2,2,4,2],[4,3,2,1],[1,4,3,2]];
const TIPOS={gols:3,jogos:3,anos:1};
let D=null;
const preparar=d=>{D=d};
const nome=j=>D.jog[j][0],ano=j=>D.jog[j][1],pos=j=>D.jog[j][2],fama=j=>D.jog[j][4],LINHA={gol:0,zag:1,lat:2,mei:3,ata:4};
// Parecidos: idade, posição e fama próximas. É o que faz os dez se confundirem.
const perto=(a,b)=>Math.exp(-(((ano(a)-ano(b))/4.5)**2))*(pos(a)===pos(b)?1:Math.abs(LINHA[pos(a)]-LINHA[pos(b)])===1?.6:.3)*Math.exp(-Math.abs(Math.log(fama(a)/fama(b)))*1.5);
const peso=j=>Math.min(900,fama(j))**.8,chave=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const parte=(R,c,v)=>{ // 0, 1 e 2: cai naquela subida; 3: fica; -1: perto demais da régua
 for(let i=0;i<3;i++){const abaixo=R.x?v<c[i]:v<=.75*c[i],acima=R.x?v>=c[i]:v>=1.1*c[i];if(abaixo)return i;if(!acima)return -1}
 return 3
};
function peneira(i,r,fora){
 const R=D.reguas[i];
 for(const c of mistura(R.c,r)){
  const g=[[],[],[],[]];for(const x of R.v){const p=parte(R,c,x[1]);if(p>=0&&!fora.has(x[0]))g[p].push(x)}
  for(const q of mistura(PARTES,r)){
   if(q.some((n,k)=>g[k].length<n))continue;
   for(let z=0;z<20;z++){
    const v=new Set(),ids=[];let bom=true;const eixo=pesado(g[3],x=>peso(x[0]),r);
    for(let k=3;k>=0&&bom;k--)for(let n=0;n<q[k];n++){const x=k===3&&!n?eixo:pesado(g[k].filter(y=>!v.has(chave(nome(y[0])))),y=>peso(y[0])*(.03+perto(y[0],eixo[0])),r);if(!x||v.has(chave(nome(x[0])))){bom=false;break}v.add(chave(nome(x[0])));ids.push(x[0])}
    if(bom)return {R:i,c,ids:mistura(ids,r)}
   }
  }
 }
 return null
}
const valor=(g,j)=>D.reguas[g.R].v.find(x=>x[0]===j),caiEm=(g,j)=>parte(D.reguas[g.R],g.c,valor(g,j)[1]);
// O treino, com a semente da partida.
function treino(n){
 for(let z=0;z<900;z++){
  const r=sorte('treino','B',n,z),k=pesado([...new Set(D.reguas.map(x=>x.k))],x=>TIPOS[x],r),l=D.reguas.map((_,i)=>i).filter(i=>D.reguas[i].k===k),b=peneira(l[Math.floor(r()*l.length)],r,new Set());if(b)return b
 }
 throw Error('sem treino')
}
// O que se guarda: [régua, cortes, jogadores].
const solto=n=>{const x=treino(n);return [x.R,x.c,x.ids]};
return {preparar,parte,peneira,valor,caiEm,treino,solto,VIDAS,SUBIDAS,NOMES,get D(){return D}}
})();
const Peneira=(()=>{
const M=MotorPeneira,{plural,botao,salva,terminar,virar,tremer,cadaUm}=Novos.pecas,dados=()=>window.DADOS_NOVOS.peneira;
const FONTE='Jogos e gols pelo Fluminense vêm do DataFlu, que é a fonte de cada linha do resultado. Nos totais grandes, quem fica perto demais da régua não entra.';
const jg=j=>dados().jog[j],nome=j=>esc(jg(j)[0]),POS={gol:'goleiro',zag:'zagueiro',lat:'lateral',mei:'meio-campo',ata:'atacante'},ficha=j=>[POS[jg(j)[2]],idadeDe(j,jg(j)[1])].filter(Boolean).join(', ');
// Durante a partida, só o rosto.
const rosto=j=>foto(j,'jogo','h').replace(/ data-j="\d+"/,'');
const aberta=j=>foto(j,'aberta','h');
const url=(j,u)=>u||urlFlu(j),emblemas=e=>e?clubeComEscudo(siglaDe(e)||e,'').replace(/<span><\/span>/,''):'';
// "1 gols em 6 jogos" está assim nos dados; na tela, sai no singular.
const texto=t=>String(t).replace(/\b1 gols\b/,'1 gol').replace(/\b1 jogos\b/,'1 jogo').replace(/^1 clubes\b/,'1 clube');
// ---------- a prova de cada um
let fichas=[];const guarda=(...x)=>fichas.push(x)-1;
function prova(j,selo,cor,txt,u,t){
 const l=url(j,u);
 openBox(nome(j),fotoFicha(j,jg(j)[0],esc(ficha(j).replace(/^./,c=>c.toUpperCase())),'h')+'<p>'+(selo?'<span class="selo-inf '+cor+'">'+selo+'</span> ':'')+esc(t)+'</p><p><b class="iv-prova">'+esc(texto(txt))+'</b></p>'+(l?'<p>'+link(l,'Conferir na fonte')+'</p>':'')+(byId[j]?'<p><button class="text" onclick="profile('+j+')">Ver a carreira inteira</button></p>':''))
}
const linhaFim=(j,{selo,cor='',txt,u,ficou,k})=>'<div class="iv-linha '+(ficou?'era':'')+'"><button class="iv-quem" data-a="prova" data-v="'+k+'">'+aberta(j)+'<span><b data-j="'+j+'">'+nome(j)+'</b>'+(selo?'<em class="selo-inf '+cor+'">'+selo+'</em>':'')+'<small>'+esc(texto(txt))+'</small></span></button>'+(url(j,u)?'<a class="iv-fonte" target="_blank" rel="noopener noreferrer" href="'+esc(url(j,u))+'" aria-label="Fonte de '+nome(j)+'">Fonte</a>':'')+'</div>';
const jogo={arquivos:['peneira'],fonte:FONTE,id:'peneira',nome:'Peneira',versao:1,unidade:0,classe:'iv iv-b',
 chamada:'A régua sobe três vezes. Tire quem não passa.',
 regra:'A régua sobe três vezes. A cada subida, marque quem não passa e confira. Cada engano custa uma vida, e são quatro.',
 passos:['Dez jogadores do Flu, um número de cada um e uma régua.','Marque todos os que ficam abaixo da régua e toque em Conferir. Ninguém diz quantos são.','Tirar quem passava ou deixar quem não passava custa uma vida. Depois a régua sobe, com os que ficaram.','Passe pelas três subidas com pelo menos uma vida para vencer.'],
 teclado:'No teclado: 1 a 9 e 0 marcam, Enter no botão confere, C também.',
 modos:[['normal','Peneira'],['infiltrado','O Infiltrado']],
 sortear(n){M.preparar(dados());s.d??=M.solto(n);return {R:s.d[0],c:s.d[1],ids:s.d[2]}},
 inicio(){Object.assign(s,{sel:[],log:[],f:'marca'})},
 // Tudo sai do registro: o que foi marcado em cada subida.
 conta(ate=s.log.length){
  let vivos=[...g.ids],vidas=M.VIDAS;const passos=[];
  for(let n=0;n<ate;n++){const cai=vivos.filter(j=>M.caiEm(g,j)===n),m=s.log[n],demais=m.filter(j=>!cai.includes(j)),falta=cai.filter(j=>!m.includes(j));vidas-=demais.length+falta.length;passos.push({cai,m,demais,falta,certos:m.filter(j=>cai.includes(j))});vivos=vivos.filter(j=>!cai.includes(j))}
  return {vivos,vidas:Math.max(0,vidas),passos}
 },
 regua:()=>dados().reguas[g.R],
 corte(n){return this.curto(g.c[n],1)},
 placa(n){const R=this.regua();return '<div class="iv-regua" role="status"><div class="iv-assunto">'+emblemas(R.e)+'<b>'+esc(R.r)+'</b></div><div class="iv-corte"><small>'+(n?'A régua subiu para':'A régua começa em')+'</small><strong>'+esc(this.corte(n))+'</strong></div><ol class="iv-degraus" aria-hidden="true">'+[0,1,2].map(i=>'<li class="'+(i<n?'foi':i===n?'agora':'')+'">'+(i<=n?esc(this.corte(i)):'?')+'</li>').join('')+'</ol></div>'},
 tela(){
  fichas=[];const R=this.regua();
  if(s.done){
   const c=this.conta(),v=j=>M.valor(g,j),ordem=[...g.ids].sort((a,b)=>v(b)[1]-v(a)[1]),sel=j=>{for(const p of c.passos){if(p.demais.includes(j))return ['Tirou cedo','errado'];if(p.falta.includes(j))return ['Escapou','errado'];if(p.certos.includes(j))return ['Você tirou','certo']}return ['','']};
   return ['','<div class="iv-fim"><section class="iv-bloco largo"><h3>'+emblemas(R.e)+'<b>'+esc(R.r)+'</b>'+botao('copiar','Copiar resultado','light iv-copiar')+'</h3><p class="iv-nota">A régua passou por '+[0,1,2].map(n=>this.corte(n)).join(', ')+'.</p><div class="iv-duas">'+ordem.map(j=>{const [,,txt,u]=v(j),q=M.caiEm(g,j),[selo,cor]=sel(j);return linhaFim(j,{selo:selo||(q===3?'Ficou':''),cor,txt:txt+'. '+(q===3?'Passou por todas':'Caía na '+(q+1)+'ª'),u,ficou:q===3,k:guarda(j,selo,cor,txt,u,R.r)})}).join('')+'</div></section></div>']
  }
  const ver=s.f==='ver',n=ver?s.log.length-1:s.log.length,antes=this.conta(n),c=this.conta(),p=ver?c.passos[n]:null,vivo=new Set(antes.vivos),fim=c.vidas<=0||s.log.length>=M.SUBIDAS;
  const vidas='<span class="iv-vidas" role="img" aria-label="'+plural(c.vidas,'vida','vidas')+'">'+[0,1,2,3].map(i=>'<i class="'+(i<c.vidas?'':'foi')+'"></i>').join('')+'</span>';
  const fala=ver?(p.demais.length+p.falta.length?plural(p.certos.length,'certo','certos')+'. '+plural(p.demais.length+p.falta.length,'engano','enganos')+'.':p.cai.length===1?'Só caía um, e você achou.':'Limpou! Caíam '+p.cai.length+'.'):s.sel.length?plural(s.sel.length,'marcado','marcados')+' para sair':'Quem não chega lá?';
  return ['<div class="iv-mesa">'+vidas+'<p class="iv-fala" role="status">'+fala+'</p>'+(ver?botao('sobe',fim?'Ver o resultado':'Subir a régua','primary','id="sobe"'):botao('confere','Conferir','primary','id="confere" '+(s.sel.length?'':'aria-disabled="true"')))+'</div>',
   '<div class="iv-campo">'+this.placa(n)+'<div class="iv-dez">'+g.ids.map(j=>{
    const [,val,txt,u]=M.valor(g,j),fora=!vivo.has(j),cai=p?.cai.includes(j),dem=p?.demais.includes(j),mostra=fora||cai||(ver&&fim);
    const cl=fora?'fora':cai?'cai '+(p.falta.includes(j)?'escapou':'bom'):dem?'passa':s.sel.includes(j)?'marcado':'';
    const small=mostra?esc(this.curto(val)):dem?'Passa!':ver?'Fica':ficha(j);
    return '<button class="iv-nome '+cl+'" data-a="'+(mostra?'numero':'marca')+'" data-v="'+j+'" '+(mostra?'':ver?'disabled':'aria-pressed="'+s.sel.includes(j)+'"')+'>'+rosto(j)+'<b>'+nome(j)+'</b><small>'+small+'</small></button>'}).join('')+'</div></div>']
 },
 // O número com a unidade: 1 gol, 2 gols, € 30 milhões.
 curto(v,cheio){const q=this.regua().k,u={gols:['gol','gols'],jogos:['jogo','jogos'],anos:['temporada','temporadas']}[q];return v+' '+u[v===1?0:1]},
 prova(k){const x=fichas[k];if(x&&s.done)prova(...x)},
 // Quem já caiu mostra o número. A foto aberta, a prova e a fonte ficam para o fim.
 numero(j){if(!s.done)toast(jg(j)[0]+': '+this.curto(M.valor(g,j)[1],1))},
 marca(j){if(s.f!=='marca'||s.done||!this.conta().vivos.includes(j))return;s.sel=s.sel.includes(j)?s.sel.filter(x=>x!==j):[...s.sel,j];salva()},
 confere(){if(s.f!=='marca'||s.done)return;if(!s.sel.length)return toast('Marque quem fica abaixo da régua. Em toda subida cai pelo menos um.');s.log.push([...s.sel]);s.sel=[];s.f='ver';salva('#sobe');let n=0;cadaUm('.iv-nome.cai',b=>virar(b,n++*60));cadaUm('.iv-nome.passa,.iv-nome.escapou',b=>tremer(b))},
 sobe(){if(s.f!=='ver')return;const c=this.conta();if(c.vidas<=0||s.log.length>=M.SUBIDAS)return terminar(c.vidas>0);s.f='marca';salva('.iv-nome[aria-pressed]');virar(app.querySelector('.iv-corte'))},
 tecla(e){if(e.repeat)return;const q=e.key.toLowerCase();if(q==='c'&&s.f==='marca')return this.confere();if(/^\d$/.test(q)&&s.f==='marca'){const j=g.ids[q==='0'?9:+q-1];j&&this.marca(j)}},
 pontos(){return this.conta().vidas},quase(){return !s.desistiu&&s.log.length===M.SUBIDAS},letreiro(){const v=this.conta().vidas;return s.win?plural(v,'vida','vidas'):s.log.length+'ª subida'},
 erros(){return this.conta().passos.reduce((a,p)=>a+p.demais.length+p.falta.length,0)},
 resultado(){const n=this.erros();return s.win?[n?'Passou pela peneira.':'Peneira perfeita.',(n?plural(n,'engano','enganos'):'Nenhum engano')+' em três subidas.']:[s.desistiu?'Você desistiu.':'A peneira te pegou.',s.log.length?plural(n,'engano','enganos')+' até a '+s.log.length+'ª subida.':'Nenhuma subida conferida.']},
 // Sem nome de jogador e sem o assunto da régua: quem recebe ainda vai jogar.
 partilha(){return this.conta().passos.map(p=>p.demais.length+p.falta.length?'🟨'.repeat(Math.min(3,p.demais.length+p.falta.length)):'🟩').join(' ')+(s.win?' passou com '+plural(this.conta().vidas,'vida','vidas'):' parou na '+Math.max(1,s.log.length)+'ª subida')},
 async copiar(){
  const t='Peneira, '+(key.startsWith('treino')?'treino':key.slice(0,10).split('-').reverse().join('/'))+'\n'+this.partilha().trim()+'\nResenha FC';let ok=false;
  try{await navigator.clipboard.writeText(t);ok=true}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}
  if(ok)toast('Resultado copiado.');else openBox('Copie daqui','<textarea class="iv-copia" readonly rows="4">'+esc(t)+'</textarea>')
 }
};

// ---------- O Infiltrado: três rodadas. Em cada uma, um ano e quatro jogadores do Flu; um deles não jogou naquele ano.
const epocaDe=id=>periodosNoFlu(id),jogosEm=(id,y)=>FLU.f[id][3].find(a=>a[0]===y)?.[1]||0;
const infil={arquivos:['peneira'],id:'infiltrado',nome:'O Infiltrado',versao:'inf1',unidade:3,classe:'jogo5 inf-flu',modos:jogo.modos,
 fonte:'Um jogador era do Flu num ano quando entrou em campo pelo clube naquele ano. Os números são do DataFlu, e a ficha de cada um está no resultado.',
 chamada:'Quatro do Flu. Um não era daquele ano.',
 regra:'Os quatro jogaram no Flu, mas um deles não jogou no ano do telão. Aponte o infiltrado. São três rodadas.',
 passos:['O telão mostra um ano. Entram quatro jogadores com a camisa do Flu.','Os quatro jogaram no Flu em alguma época, mas um deles não entrou em campo naquele ano. Toque nele.','A cada rodada o infiltrado jogou em um ano mais perto. Acerte as três para vencer.'],
 teclado:'No teclado: 1 a 4 apontam, Enter no botão segue.',
 sortear(n){const l=dados().inf;s.d??=[n%l.length];return {rounds:l[s.d[0]].map(([year,odd,ids])=>({year,odd,ids}))}},
 inicio(){Object.assign(s,{r:0,esc:[]})},
 certos:()=>s.esc.filter((id,i)=>id===g.rounds[i].odd).length,
 tela(){
  const F=clubeComEscudo('FLU','').replace(/<span><\/span>/,'');
  if(s.done)return ['','<div class="finais">'+g.rounds.map((d,i)=>{const ok=s.esc[i]===d.odd,outro=s.esc[i];return '<section class="round resumo '+(ok?'acertou':'')+'"><h3>'+F+'<span>Flu de '+d.year+'</span></h3><button class="procurado" data-a="ficha" data-v="'+d.odd+'">'+foto(d.odd)+'<b>'+esc(byId[d.odd].n)+'</b><small>No Flu em '+epocaDe(d.odd)+'</small></button><p><b>'+(ok?'Você pegou.':outro?'Você apontou '+esc(byId[outro].n)+'.':'Sem palpite.')+'</b> Jogaram em '+d.year+': '+d.ids.filter(id=>id!==d.odd).map(id=>'<button class="text" data-a="ficha" data-v="'+id+'">'+esc(byId[id].n)+'</button> ('+plural(jogosEm(id,d.year),'jogo','jogos')+')').join(', ')+'. '+link(urlFlu(d.odd),'Conferir no DataFlu')+'</p></section>'}).join('')+'</div>'];
  const d=g.rounds[s.r],c=s.esc[s.r],show=!!c;
  const marcas='<span class="marcas" role="img" aria-label="Rodada '+(s.r+1)+' de 3">'+g.rounds.map((x,n)=>'<i class="'+(s.esc[n]?s.esc[n]===x.odd?'acertou':'errou':n===s.r?'agora':'')+'"></i>').join('')+'</span>';
  const cells=d.ids.map(id=>{const odd=id===d.odd;return '<button data-id="'+id+'" class="footballer '+(show?odd?'right':id===c?'miss':'':'')+'" data-a="'+(show?'ficha':'apontar')+'" data-v="'+id+'"><span class="boneco"><span class="corpo" style="background-image:url('+corpo('FLU')+')">'+F+'</span><span class="cabeca">'+foto(id,'jogo')+'</span>'+(show&&odd?'<i class="cartao" aria-hidden="true"></i>':'')+'</span><b>'+esc(byId[id].n)+'</b>'+(show?'<small>'+(odd?'Infiltrado':plural(jogosEm(id,d.year),'jogo','jogos'))+'</small>':'')+'</button>'}).join('');
  return ['<div class="telao">'+F+'<h2>'+(show?'Flu <span>'+d.year+'</span>':'Quem não era do <em>Flu</em> de '+d.year+'?')+'</h2>'+marcas+'</div>'+(show?'<div class="verdict '+(c===d.odd?'hit':'')+'" role="status"><b>'+(c===d.odd?'Acertou!':'Foi outro.')+'</b> '+esc(byId[d.odd].n)+' jogou no Flu em '+epocaDe(d.odd)+'.</div><div class="controls"><button class="primary" id="segue" data-a="segue">'+(s.r===2?'Ver resultado':'Próxima rodada')+'</button></div>':''),
   '<section class="round"><div class="estadio"><div class="torcida" style="background-image:url('+torcida()+')"></div><div class="outsiders">'+cells+'</div></div></section>']
 },
 apontar(id){if(s.done||s.esc[s.r]||repetido('time')||!g.rounds[s.r].ids.includes(id))return;s.esc[s.r]=id;repetido('time');salva('#segue')},
 segue(){if(s.done||!s.esc[s.r])return;if(s.r>=2)return terminar(this.certos()===3);s.r++;salva()},
 ficha(id){if(!repetido('time'))profile(id)},
 tecla(e){if(e.repeat)return;const id=/^[1-4]$/.test(e.key)&&g.rounds[s.r].ids[e.key-1];if(id)this.apontar(id)},
 pontos(){return this.certos()},quase(){return this.certos()===2},letreiro(){return this.certos()+' de 3'},
 resultado(){const n=this.certos();return s.win?['Ninguém te engana.','Três infiltrados, três cartões.']:n===2?['Um passou batido.','Você pegou 2 dos 3 infiltrados.']:['Hoje não deu.',n?'Você pegou 1 dos 3 infiltrados.':'Os três passaram pela sua porta.']},
 partilha(){return g.rounds.map((d,i)=>s.esc[i]===d.odd?'🟩':'⬜').join('')}
};
// O índice 5 responde pela variação escolhida. O nível volta a "normal" sozinho quando a pessoa sai do jogo.
const daVez5=()=>nivel==='infiltrado'?infil:jogo;
Novos.trocar(5,new Proxy({},{get:(_,p)=>daVez5()[p],has:(_,p)=>p in daVez5()}));
Novos.juntar([],'<h3>Peneira e O Infiltrado</h3><p>'+FONTE+' No Infiltrado, vale quem entrou em campo pelo Flu naquele ano.</p>');
document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="zz_claude_grupo_a.css">');
return {jogo,infil,M}
})();
