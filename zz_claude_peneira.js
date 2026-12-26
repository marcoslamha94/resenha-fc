// Peneira: dez jogadores, um número de cada um e uma régua que sobe três vezes. Entrou no lugar do Infiltrado (índice 5) na base histórica, em 24/12/2026.
// O treino já é dela. No desafio do dia ela vale a partir de 25/12/2026: até 24/12, e nas bases Elencando e caRtola, continua O Infiltrado, no desafios.js. Quem diz qual é o jogo é o formato do desafio (ANTIGA, no site.js).
// Regras, sorteio e textos são os da versão B de zz_claude_melhorias\infiltrado. Os dados (zz_claude_novos/peneira.js) só baixam quando o jogo abre; quem gera é o zz_claude_gerar_peneira.cjs.
// ---------- sorteio, em funções puras: a página, o gerador dos dias e os testes usam o mesmo trecho.
const MotorPeneira=(()=>{
function semente(...v){let h=2166136261;for(const x of v){const s=String(x)+'|';for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}}return h>>>0}
function sorte(...v){let a=semente(...v);return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mistura(a,r){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function pesado(l,f,r){let q=0;const p=l.map(x=>q+=Math.max(0,f(x)));if(!q)return null;const t=r()*q;return l[p.findIndex(x=>x>=t)]}
// PARTES: quantos dos dez caem em cada subida e quantos ficam.
const VIDAS=4,SUBIDAS=3,NOMES=10,PARTES=[[3,3,2,2],[2,3,3,2],[3,2,2,3],[2,3,2,3],[2,2,3,3],[3,2,3,2],[4,2,2,2],[2,4,2,2],[1,3,3,3],[3,3,3,1],[2,2,4,2],[4,3,2,1],[1,4,3,2]];
const TIPOS={gols:3,jogos:3,valor:2.4,clubes:1.2,copas:1,prata:1};
let D=null;
const preparar=d=>{D=d};
const nome=j=>D.jog[j][0],ano=j=>D.jog[j][1],pos=j=>D.jog[j][2],fama=j=>D.jog[j][4],LINHA={gol:0,zag:1,lat:2,mei:3,ata:4};
// Parecidos: idade, posição e fama próximas. É o que faz os dez se confundirem.
const perto=(a,b)=>Math.exp(-(((ano(a)-ano(b))/4.5)**2))*(pos(a)===pos(b)?1:Math.abs(LINHA[pos(a)]-LINHA[pos(b)])===1?.6:.3)*Math.exp(-Math.abs(Math.log(fama(a)/fama(b)))*1.5);
const peso=j=>Math.min(900,fama(j))**.8,chave=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const parte=(R,c,v)=>{ // 0, 1 e 2: cai naquela subida; 3: fica; -1: perto demais da régua
 const f=R.k==='clubes'?1:0;
 for(let i=0;i<3;i++){const abaixo=R.x?v<c[i]:f?v<=c[i]-2:v<=.75*c[i],acima=R.x?v>=c[i]:f?v>=c[i]+1:v>=1.1*c[i];if(abaixo)return i;if(!acima)return -1}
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
// Sorteio solto: o treino, com a semente da partida, e os dias depois do calendário, com o número do dia.
function treino(n){
 for(let z=0;z<900;z++){
  const r=sorte('treino','B',n,z),k=pesado([...new Set(D.reguas.map(x=>x.k))],x=>TIPOS[x],r),l=D.reguas.map((_,i)=>i).filter(i=>D.reguas[i].k===k),b=peneira(l[Math.floor(r()*l.length)],r,new Set());if(b)return b
 }
 throw Error('sem treino')
}
// O dia: do calendário, que começa em D.desde; depois do último, o sorteio com o número do dia. Devolve o que se guarda: [régua, cortes, jogadores].
const doDia=n=>D.b[n-Math.round(Date.parse(D.desde)/864e5)]||solto(n),solto=n=>{const x=treino(n);return [x.R,x.c,x.ids]};
return {preparar,parte,peneira,valor,caiEm,treino,doDia,solto,VIDAS,SUBIDAS,NOMES,get D(){return D}}
})();
const Peneira=(()=>{
const M=MotorPeneira,{plural,botao,salva,terminar,virar,tremer,cadaUm}=Novos.pecas,dados=()=>window.DADOS_NOVOS.peneira;
// Recorte antigo em preto e branco (Jamelli) ou pálido demais: vale o rosto da foto colorida de hoje.
const SEM_RECORTE=new Set([5251,2545,5821,6061,8412]);let comRecorte=null;
const FONTE='Números de gols, jogos e valores vêm do Transfermarkt, conferidos com a Wikipédia. Bolas de Prata e Copas, das listas já conferidas do Grid Brasil. Valores em euros da época. Número perto do limite da régua não entra.';
const jg=j=>dados().jog[j],nome=j=>esc(jg(j)[0]),POS={gol:'goleiro',zag:'zagueiro',lat:'lateral',mei:'meio-campo',ata:'atacante'},ficha=j=>[POS[jg(j)[2]],idadeDe(j,jg(j)[1])].filter(Boolean).join(', ');
// Durante a partida, só o rosto recortado, em cor: a camisa e o fundo entregariam o clube. Sem recorte, o rosto da foto; sem foto em cor, a silhueta.
const rosto=j=>!numeroFoto(j,'h')?'<i class="retrato"></i>':(comRecorte??=new Set(dados().rosto)).has(j)&&!SEM_RECORTE.has(j)?'<i class="retrato tem recorte"><img alt="" decoding="async" draggable="false" src="zz_claude_rostos/'+(typeof ROSTO_NOVO!=='undefined'&&ROSTO_NOVO[j]||j)+'.webp" onerror="semFoto(this)"></i>':foto(j,'jogo','h').replace(/ data-j="\d+"/,'');
const aberta=j=>foto(j,'aberta','h');
const LINKS=[t=>'https://www.transfermarkt.com.br/-/transfers/spieler/'+t,t=>'https://www.transfermarkt.com.br/-/leistungsdatendetails/spieler/'+t,t=>'https://www.transfermarkt.com.br/-/profil/spieler/'+t];
const url=(j,u)=>typeof u==='string'?u:jg(j)[3]?LINKS[u](jg(j)[3]):'';
// Escudo pela função única do site. É o do assunto da régua, que já está escrito na tela. O número é o do clube no banco.
const TIMES={1:'Flamengo',97:'Fluminense',49:'Vasco',85:'Botafogo',56:'Corinthians',60:'Palmeiras',9:'São Paulo',18:'Santos',32:'Grêmio',55:'Internacional',5:'Cruzeiro',10:'Atlético-MG',141:'Bahia',83:'Vitória',80:'Sport',12:'Athletico-PR',27:'Coritiba',78:'Fortaleza',177:'Ceará',124:'Goiás',262:'Náutico'};
const emblemas=e=>e?e.slice(1).map(c=>{const x=siglaDe(TIMES[c]);return x?emblema('clube',x,{rotulo:''}).replace(/<span><\/span>/,''):''}).join(''):'';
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
 passos:['Dez jogadores, um número de cada um e uma régua.','Marque todos os que ficam abaixo da régua e toque em Conferir. Ninguém diz quantos são.','Tirar quem passava ou deixar quem não passava custa uma vida. Depois a régua sobe, com os que ficaram.','Passe pelas três subidas com pelo menos uma vida para vencer.'],
 teclado:'No teclado: 1 a 9 e 0 marcam, Enter no botão confere, C também.',
 // O desafio fica guardado na partida (s.d). No dia, vem do arquivo dos dias; se não estiver lá, do calendário do jogo.
 sortear(n){
  M.preparar(dados());const x=mode==='dia'?diaFixo(key.slice(0,10))?.[5]:null;
  s.d??=mode!=='dia'?M.solto(n):x&&!ANTIGA[5](x)?x:M.doDia(n);return {R:s.d[0],c:s.d[1],ids:s.d[2]}
 },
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
 curto(v,cheio){const q=this.regua().k,u={gols:['gol','gols'],jogos:['jogo','jogos'],copas:['Copa','Copas'],prata:['Bola de Prata','Bolas de Prata'],clubes:['clube','clubes']}[q];return u?(v||(q==='copas'||q==='prata'?'Nenhuma':0))+' '+u[v>1||!v&&q!=='copas'&&q!=='prata'?1:0]:'€ '+String(v).replace('.',',')+(cheio?v===1?' milhão':' milhões':' mi')},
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
Novos.trocar(5,jogo);
Novos.juntar([],'<h3>Peneira</h3><p>'+FONTE+' São 608 jogadores e 44 réguas, tirados de uma cópia do banco de 22/12/2026. No fim da partida, cada jogador mostra o número, a prova e o link da fonte.</p>');
return jogo
})();
