// Elencos de referência e registros por temporada são recortes distintos.
const gruposPorAno=new Map();
const ANO_ATUAL=isHB?Number(HB.gerado.slice(0,4)):2026,ANO_INICIAL=1998;
// Só vale quem esteve em um único clube no ano e o ano inteiro dentro de uma passagem confirmada.
function clubeNoAno(p,ano,rows){
 const cs=new Set(rows.map(r=>r.c));
 if(ano===ANO_ATUAL){p.atual.forEach(c=>cs.add(c));return cs.size===1&&p.atual.length===1?p.atual[0]:null}
 if(cs.size!==1)return null;
 return rows.some(r=>r.s&1&&(r.ini<ano&&(r.fim>ano||r.s&4)||r.ini===ano&&r.fim===ano))?rows[0].c:null
}
function elencoDoAno(ano){
 if(gruposPorAno.has(ano))return gruposPorAno.get(ano);
 const times={},apelidos=new Map(),lista=[];
 for(const p of isHB?players:[]){
  // Conta como homônimo quem esteve em qualquer clube naquele ano, mesmo fora do sorteio.
  const rows=p.carreira.filter(r=>r.ini<=ano&&r.fim>=ano);
  if(!rows.length&&!(ano===ANO_ATUAL&&p.atual.length))continue;
  const nome=norm(p.n);
  apelidos.set(nome,(apelidos.get(nome)||0)+1);
  const team=clubeNoAno(p,ano,rows);
  if(team&&!p.dup&&p.count>=30&&naGrade.has(team))lista.push({id:p.id,nome,team,peso:jogosNo(p,team)})
 }
 for(const p of isHB?[]:players){
  const rows=p.history.filter(h=>h[1]===ano);
  if(!rows.length)continue;
  const nome=norm(p.n);
  apelidos.set(nome,(apelidos.get(nome)||0)+1);
  if(new Set(rows.map(h=>h[0])).size!==1)continue;
  const team=rows[0][0];
  const peso=isEl?Number(p.paths[team]?.[2]||0):rows.reduce((sum,h)=>sum+h[3],0);
  lista.push({id:p.id,nome,team,peso})
 }
 for(const item of lista){
  if(apelidos.get(item.nome)!==1||!item.nome)continue;
  (times[item.team]??=[]).push(item)
 }
 const ranked=Object.entries(times).filter(([,ps])=>ps.length>=4).map(([team,ps])=>({
  team,ids:ps.sort((a,b)=>b.peso-a.peso||a.id-b.id).map(p=>p.id)
 }));
 gruposPorAno.set(ano,ranked);
 return ranked
}
const atletasBR=BR.jogadores.map(([id,n,full,aliases,history])=>({id,n,full,history,keys:[n,full,...aliases].map(norm)}));
const atletaBR=Object.fromEntries(atletasBR.map(p=>[p.id,p]));
// O Infiltrado na base histórica: ele já foi ou ainda vai ser do clube da rodada, mas naquele ano estava em outro.
// Pelo menos um dos três do clube tem menos jogos por ele que o infiltrado, e um joga no mesmo setor: nem a fama nem a posição entregam.
// Quem mal jogou não entra: são 20 jogos ou mais pelo clube, com média de oito por ano.
// A distância entre a passagem dele e o ano cai a cada rodada: de dois a seis anos, de um a quatro, um ou dois.
const DISTANCIA=[[2,6],[1,4],[1,2]],SETOR={gol:'gol',lat:'defesa',zag:'defesa',mei:'frente',ata:'frente'},setorDe=id=>SETOR[byId[id].pos[0]];
function passagemFora(p,team,ano){
 const la=p.carreira.filter(r=>r.c===team),aqui=p.carreira.filter(r=>r.ini<=ano&&r.fim>=ano);
 // Empréstimo fica de fora: emprestado ainda é do clube para muita gente. Vale o marcado na base e quem saiu e voltou em até dois anos.
 if(!la.length||DUVIDAS[p.id]?.includes(team)||la.some(r=>!(r.s&1)||r.ini<=ano&&r.fim>=ano)||aqui.some(r=>r.s&2)||!jogouMesmo(p,team))return 0;
 const antes=la.filter(r=>r.fim<ano).map(r=>ano-r.fim),depois=la.filter(r=>r.ini>ano).map(r=>r.ini-ano),a=Math.min(...antes),b=Math.min(...depois);
 return a<=2&&b<=2?0:Math.min(a,b)
}
const jogouMesmo=(p,c)=>{const l=p.carreira.filter(r=>r.c===c),j=jogosNo(p,c);return j>=20&&j>=8*l.reduce((n,r)=>n+r.fim-r.ini+1,0)};
function infiltradoDeEpoca(seed,evitar=new Set()){
 const rand=random((seed*104729+5*7919)%2147483646),year=ANO_INICIAL+daVez(ANO_ATUAL-ANO_INICIAL+1,seed,9173);
 const times=elencoDoAno(year).filter(t=>GRADE_BR.includes(t.team)).map(t=>({team:t.team,ids:t.ids.filter(id=>jogouMesmo(byId[id],t.team))})),fora=new Set(novoDesafio(6,seed).ids);
 const casos=times.flatMap(t=>times.filter(o=>o!==t).flatMap(o=>o.ids.map(id=>({t,o,id,dist:fora.has(id)||evitar.has(id)?0:passagemFora(byId[id],t.team,year)})).filter(x=>x.dist)));
 const doTime=(x,vistos)=>{
  const ids=mix(x.t.ids.filter(id=>!fora.has(id)&&!vistos.has(id)),rand),j=jogosNo(byId[x.id],x.t.team);
  const menos=ids.filter(id=>jogosNo(byId[id],x.t.team)<j),mesma=ids.filter(id=>setorDe(id)===setorDe(x.id));
  for(const a of menos)for(const b of mesma){
   const tres=[...new Set([a,b,...ids])].slice(0,3);
   if(tres.length===3&&[...tres,x.id].filter(id=>fama(byId[id])>=100).length>=2)return tres
  }
 };
 for(let i=0;i<40;i++){
  const rounds=[],clubes=new Set(),vistos=new Set();
  for(const [de,ate] of DISTANCIA.slice().reverse()){
   // Cada jogador tem a mesma chance, passe ele por dois ou por oito clubes.
   const servem=new Map();for(const x of mix(casos.filter(x=>x.dist>=de&&x.dist<=ate&&!clubes.has(x.t.team)&&!clubes.has(x.o.team)&&!vistos.has(x.id)),rand))servem.set(x.id,x);
   for(const x of mix([...servem.values()].sort((a,b)=>a.id-b.id),rand)){
    const tres=doTime(x,vistos);if(!tres)continue;
    clubes.add(x.t.team).add(x.o.team);[x.id,...tres].forEach(id=>vistos.add(id));
    rounds.unshift({team:x.t.team,other:x.o.team,odd:x.id,ids:mix([...tres,x.id],rand)});break
   }
  }
  if(rounds.length===3)return {year,rounds}
 }
 return null
}
function novoDesafio(index,seed,evitar){
 const rand=random((seed*104729+index*7919)%2147483646);
 if(index===7){
  if(colegasValendo(noTreino()?undefined:seed))return desafioColegas(seed);
  // Percorre todos os alvos antes de repetir um jogador.
  const [target,clues]=DUPLAS[(seed*37)%DUPLAS.length];
  return {target,clues:mix(clues,rand)}
 }
 if(index===6)return conexoesNovas(rand,new Set(infiltradoSimples(seed).rounds.flatMap(r=>r.ids)));
 if(!isHB)return infiltradoSimples(seed);
 // evitar: infiltrados dos últimos dias, do mais antigo ao mais novo, três por dia. O gerador dos dias manda; o treino, não.
 for(const n of evitar?[135,90,45]:[]){const v=infiltradoDeEpoca(seed,new Set(evitar.slice(-n)));if(v)return v}
 return infiltradoDeEpoca(seed)||infiltradoSimples(seed)
}
// O sorteio de antes, com alguém que nunca passou pelo clube: é o das outras duas bases, e o que separa os nomes de Conexões.
function infiltradoSimples(seed){
 const rand=random((seed*104729+5*7919)%2147483646);
 const year=isHB?ANO_INICIAL+daVez(ANO_ATUAL-ANO_INICIAL+1,seed,9173):isEl?2026:2018+daVez(8,seed,9173);
 // O Infiltrado usa só os 20 principais clubes.
 const times=mix(elencoDoAno(year).filter(t=>GRADE_BR.includes(t.team)),rand);
 const sortear=(time,n)=>mix(time.ids.slice(0,12),rand).slice(0,n);
 // O infiltrado nunca passou pelo clube da rodada, nem em outro ano.
 const passou=(id,c)=>byId[id].teams.includes(c)||!!DUVIDAS[id]?.includes(c),livres=times.slice(3);
 const rounds=times.slice(0,3).map(time=>{
  for(const other of livres){
   const odd=mix(other.ids.slice(0,12),rand).find(id=>!passou(id,time.team));if(!odd)continue;
   livres.splice(livres.indexOf(other),1);
   return {team:time.team,other:other.team,odd,ids:mix([...sortear(time,3),odd],rand)}
  }
  throw Error('Sem infiltrado')
 });
 return {year,rounds}
}
function placarNovo(){
 if(k===5)return Object.values(s.picks).filter((id,i)=>id===g.rounds[i].odd).length;
 if(k===6)return nfilled();
 return placarColegas()
}
function etapaNova(){
 if(k===5)return 'Rodada '+(s.off+1)+' de 3';
 if(k===6)return nfilled()+' de 4 grupos';
 return 'Rodada '+(s.tries.length+1)+' de '+g.clues.length
}
// Quando o infiltrado foi do clube da rodada, fora do ano perguntado. Vale a passagem mais próxima. Os dias publicados antes desta regra trazem gente que nunca passou por lá: sem frase.
function outraEpoca(p,team,quem){
 const l=isHB?p.carreira.filter(r=>r.c===team):[];if(!l.length)return '';
 const antes=Math.max(...l.filter(r=>r.fim<g.year).map(r=>r.fim)),depois=Math.min(...l.filter(r=>r.ini>g.year).map(r=>r.ini));
 const f=g.year-antes<=depois-g.year?'Jogou '+esc(noTime(clubs[team]))+' até '+antes+'.':(antes>0?'Voltou ':'Só chegou ')+(artigo(clubs[team])==='a'?'à ':'ao ')+esc(clubs[team])+' em '+depois+'.';
 return quem?quem+f[0].toLowerCase()+f.slice(1):' '+f
}
// Os quatro entram com a camisa do clube da rodada: um deles está disfarçado. Na resposta, ele aparece com a camisa verdadeira.
function infiltrado(){
 const marcas=i=>'<span class="marcas" role="img" aria-label="Rodada '+(i+1)+' de 3">'+g.rounds.map((d,n)=>'<i class="'+(s.picks[n]?s.picks[n]===d.odd?'acertou':'errou':n===i&&!s.done?'agora':'')+'"></i>').join('')+'</span>';
 const escudo=c=>clubeComEscudo(c,'').replace(/<span><\/span>/,'');
 const card=(d,i)=>{
  const choice=s.picks[i],show=s.done||!!choice,clube=esc(clubs[d.team]);
  const cells=d.ids.map(id=>{
   const odd=id===d.odd,veste=show&&odd?d.other:d.team,p=byId[id];
   const tag=show?(odd?'Infiltrado':id===choice?'Sou daqui!':'Do clube'):'';
   return '<button data-id="'+id+'" class="footballer '+(show?(odd?'right':id===choice?'miss':''):'')+'" onclick="'+(show?'fichaDoTime('+id+')':'apontar('+id+')')+'"><span class="boneco"><span class="corpo" style="background-image:url('+corpo(veste)+')">'+escudo(veste)+'</span><span class="cabeca">'+foto(id,'jogo')+'</span>'+(show&&odd?'<i class="cartao" aria-hidden="true"></i>':'')+'</span><b>'+esc(p.n)+'</b>'+(show?'<small>'+tag+'</small>':'')+'</button>'
  }).join('');
  const result=show?'<div class="verdict '+(choice===d.odd?'hit':'')+'"><b>'+(choice===d.odd?'Acertou!':choice?'Foi outro jogador.':'Sem palpite.')+'</b> '+esc(byId[d.odd].n)+' '+(isHB?'estava em outro clube em '+g.year+':':isEl?'está no elenco de referência de':'tem registro na Série A por')+' '+clubeComEscudo(d.other)+'.'+outraEpoca(byId[d.odd],d.team)+'</div>':'';
  const telao='<div class="telao">'+escudo(d.team)+'<h2>'+(show?clube+' <span>'+g.year+'</span>':'Quem não '+(isEl?'é':isHB?'era':'jogou')+' '+(isEl||isHB?doTime(clubs[d.team]).split(' ')[0]+' ':'no ')+'<em>'+clube+'</em>'+(isEl?'':' em '+g.year)+'?')+'</h2>'+marcas(i)+'</div>';
  return '<div class="lado-do-jogo">'+telao+result+(show?'<div class="controls"><button class="primary" onclick="seguirRodada()">'+(s.off===2?'Ver resultado':'Próxima rodada')+'</button></div>':'')+'</div><section class="round"><div class="estadio"><div class="torcida" style="background-image:url('+torcida()+')"></div><div class="outsiders">'+cells+'</div></div></section>'
 };
 // No fim, as três rodadas lado a lado: quem era o infiltrado e de onde ele veio.
 const resumo=(d,i)=>{
  const p=byId[d.odd],ok=s.picks[i]===d.odd;
  return '<section class="round resumo '+(ok?'acertou':'')+'"><h3>'+escudo(d.team)+'<span>'+esc(clubs[d.team])+(g.year?' '+g.year:'')+'</span></h3><button class="procurado" onclick="fichaDoTime('+d.odd+')">'+foto(d.odd)+'<b>'+esc(p.n)+'</b><small>'+(isHB?noTime(clubs[d.other]).replace(/^(\S+) .*/,'estava $1'):isEl?'é do':'jogou no')+' '+clubeComEscudo(d.other)+'</small>'+'</button><p><b>'+(ok?'Você pegou.':s.picks[i]?'Você apontou '+esc(byId[s.picks[i]].n)+'.':'Sem palpite.')+'</b> Do clube: '+d.ids.filter(id=>id!==d.odd).map(id=>'<button class="text" data-j="'+id+'" onclick="fichaDoTime('+id+')">'+esc(byId[id].n)+'</button>').join(', ')+'.'+outraEpoca(p,d.team,' O infiltrado ')+'</p></section>'
 };
 if(s.done)return '<div class="finais">'+g.rounds.map(resumo).join('')+'</div>';
 return card(g.rounds[s.off],s.off)
}
// O segundo toque de um toque duplo não abre a ficha por cima da resposta.
function fichaDoTime(id){if(!repetido('time'))profile(id)}
function apontar(id){
 if(s.done||s.picks[s.off]||!g.rounds[s.off].ids.includes(id))return;
 repetido('time');
 s.picks[s.off]=id;
 if(s.off===2)return finish(placarNovo()===3);
 save();render()
}
function seguirRodada(){
 if(s.done||!s.picks[s.off]||s.off>=2)return;
 s.off++;save();render()
}
// Bandeira do país ou emblema da competição do tema. Só entra depois que o grupo abre. "Futebol italiano" fala do país: vai a bandeira, não a Serie A.
const chaveDe=(o,v)=>Object.keys(o).find(k=>o[k]===v);
function emblemaDoTema(d){
 const f=d.t.match(/no futebol (.+)$/),n=d.tipo==='nacao'&&[0,d.t],c=d.tipo==='final'&&d.t.match(/: (.+) de \d{4}$/);
 const v=f&&typeof FUTEBOL!=='undefined'?['pais',chaveDe(FUTEBOL,f[1])]:n?['pais',chaveDe(GENTIO,n[1])]:c?['liga',chaveDe(COPAS,c[1])]:null;
 return v&&v[1]?'<span class="club-badge">'+comEmblema(...v,'')+'</span>':''
}
const tituloTema=(d,aberto)=>'<span class="tema">'+d.c.slice(0,4).map(c=>clubeComEscudo(c,'')).join('')+(aberto===true?emblemaDoTema(d):'')+'<b>'+esc(d.t)+'</b></span>';
function conexoes(){
 const selecionados=s.selection||[],ordem=s.order||g.ids;
 const encontrados=Object.keys(s.picks).map(Number);
 const linhas=[...encontrados,...(s.done?[0,1,2,3].filter(i=>!s.picks[i]):[])].map(i=>{
  const d=g.groups[i];
  return '<div class="joined color'+i+(s.done&&!s.picks[i]?' faltou':'')+'">'+tituloTema(d,true)+'<div class="integrantes">'+d.ids.map(id=>'<button onclick="profile('+id+')">'+foto(id)+'<span>'+esc(byId[id].n)+'</span></button>').join('')+'</div><small>'+(s.picks[i]?'Grupo encontrado':'Grupo revelado')+'</small></div>'
 }).join('');
 if(s.done)return '<div class="quadro">'+linhas+'</div>';
 const restantes=ordem.filter(id=>!encontrados.some(i=>g.groups[i].ids.includes(id)));
 const buttons=restantes.map(id=>'<button class="connect" data-id="'+id+'" aria-pressed="'+selecionados.includes(id)+'" onclick="alternar(this,'+id+')">'+foto(id,'jogo')+'<span>'+esc(byId[id].n)+'</span></button>').join('');
 const hint=s.hint?'<div class="teams-hint">'+g.groups.filter((_,i)=>!s.picks[i]).map(d=>tituloTema(d)).join('')+'</div>':'';
 return '<div class="lado-do-jogo"><div class="erros">'+placa(s.errors,'','gasto')+' de 4 erros</div><div class="controls group-actions"><button class="primary" id="group-submit" onclick="agrupar()" '+(selecionados.length!==4?'disabled':'')+'>Juntar ('+selecionados.length+' de 4)</button><button class="light" onclick="s.selection=[];save();render()">Soltar</button><button class="text" onclick="s.order=mix(s.order||g.ids,Math.random);save();render()">Misturar</button><button class="text" aria-expanded="'+!!s.hint+'" onclick="s.hint=!s.hint;s.ajuda=true;save();render()">'+(s.hint?'Ocultar temas':'Ver temas'+(s.ajuda?'':' (conta como ajuda)'))+'</button></div>'+hint+'</div><div class="quadro" style="--faltam:'+(4-encontrados.length)+'">'+linhas+'<div class="connect-grid">'+buttons+'</div></div>'
}
function alternar(button,id){
 if(s.done)return;
 const a=s.selection??=[];
 if(a.includes(id))a.splice(a.indexOf(id),1);
 else if(a.length<4)a.push(id);
 else return toast('Já são quatro. Solte um antes.');
 button.setAttribute('aria-pressed',String(a.includes(id)));
 const submit=$('#group-submit');submit.disabled=a.length!==4;
 submit.textContent='Juntar ('+a.length+' de 4)';save()
}
function agrupar(){
 if(s.done||s.selection?.length!==4)return;
 const key=s.selection.slice().sort((a,b)=>a-b).join(',');
 if(s.tries.includes(key))return toast('Você já testou esse grupo. Troque um nome.','erro');
 const matches=g.groups.map(d=>d.ids.filter(id=>s.selection.includes(id)).length);
 const hit=matches.indexOf(4);
 if(hit<0&&temaEmComum(s.selection)){s.tries.push(key);save();return toast('Eles têm algo em comum, mas não é o grupo de hoje. Não contou como erro.')}
 s.tries.push(key);s.selection=[];
 if(hit>=0)s.picks[hit]=true;else s.errors++;
 if(nfilled()===4||s.errors===4)return finish(nfilled()===4);
 save();render();
 toast(hit>=0?'Grupo fechado.':matches.includes(3)?'Três batem. Um não.':'Esses quatro não fecham.',hit>=0?'ok':'erro')
}
// Cinco rodadas. Em cada uma entra um companheiro e vale um chute. O próximo só aparece depois do chute ou do "Passar".
const figurinha=(classe,dentro,rotulo,nome)=>'<div class="figurinha '+classe+'">'+dentro+'<small>'+rotulo+'</small>'+(nome?'<b>'+nome+'</b>':'')+'</div>';
const BOLA='<svg class="bola" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#fbfff5" stroke="#09372f" stroke-width="2.5"/><path d="m20 12 7.6 5.5-2.9 9h-9.4l-2.9-9Z" fill="#09372f"/><path d="M20 12V3m7.6 14.5 8.4-3m-11.3 12 5.3 7.5m-14.7-7.5-5.3 7.5m2.400-16.5-8.4-3" stroke="#09372f" stroke-width="2.5"/></svg>';
function parceiros(){
 if(g.nova)return colegas();
 const nome=id=>esc(atletaBR[id].n),target=atletaBR[g.target],r=s.tries.length;
 if(s.done){
  const rows=g.clues.map(([id,team,year,round],i)=>'<div class="partner open"><span class="num">'+(i+1)+'</span>'+pessoa(id,'<b>'+nome(id)+'</b>','aberta','ca')+'<div class="proof">'+clubeComEscudo(BR.clubes[team])+link(BR.origem+year+'/rodada-'+round+'.csv',year+', rodada '+round)+'</div></div>').join('');
  const chutes=s.tries.filter(id=>id!==null).map(nome);
  return '<div class="sala fim-sala"><div class="tabelinha revelado '+(s.win?'ganhou':'')+'">'+figurinha('craque',foto(g.target,'aberta','ca'),'Jogou com os cinco')+
   '<div class="quem"><small>Jogador misterioso</small><h2>'+nome(g.target)+'</h2>'+(target.full===target.n?'':'<p>'+esc(target.full)+'</p>')+'<p>'+(s.win?'Você acertou na '+(r+1)+'ª rodada.':r>=5?'Os cinco chutes acabaram.':'Você parou na '+(r+1)+'ª rodada.')+(chutes.length?' Antes, chutou '+new Intl.ListFormat('pt-BR').format(chutes)+'.':'')+'</p></div></div>'+
   '<div class="antes"><h3 class="com-quem">Com quem ele jogou</h3>'+rows+'</div></div>'
 }
 const id=g.clues[r][0],marcas=[0,1,2,3,4].map(i=>'<i class="'+(i===r?'agora':i>r?'':s.tries[i]===null?'passou':'errou')+'"></i>').join('');
 const antes=s.tries.map((t,i)=>'<li>'+pessoa(g.clues[i][0],'<b>'+nome(g.clues[i][0])+'</b><small>'+(i+1)+'ª rodada</small>','jogo','ca')+'<span class="chute">'+(t===null?'Você passou':'Não é <b>'+nome(t)+'</b>')+'</span></li>').reverse().join('');
 return campoPalpite(r?'Quem jogou com os '+['','dois','três','quatro','cinco'][r]+'?':'Quem jogou com ele?','Seu chute da rodada',r<4?'<button class="light" onclick="palpiteParceiro(null)">Passar</button>':'')+
  '<div class="sala"><div class="tabelinha"><div class="tabelinha-topo"><span class="marcas" role="img" aria-label="Rodada '+(r+1)+' de 5">'+marcas+'</span><span class="vale">'+(r===4?'Último chute, 1 ponto':'Vale '+(5-r)+' pontos')+'</span></div><div class="dupla">'+
  figurinha('colega',foto(id,'jogo','ca'),'Jogou com ele',nome(id))+BOLA+figurinha('misterio','<span class="vulto" aria-hidden="true">?</span>','Jogador misterioso',r&&s.tries[r-1]!==null?nome(s.tries[r-1])+'? Não!':'Quem sou eu?')+'</div></div>'+
  (antes?'<div class="antes"><h3 class="com-quem">Também jogaram com ele</h3><ol class="passadas">'+antes+'</ol></div>':'')+'</div>'
}
function buscarParceiro(q){
 if(g.nova)return buscarColega(q);
 const term=norm(q);
 if(term.length<2)return mostrarLista('');
 const rank=p=>p.keys.includes(term)?0:p.keys.some(n=>n.startsWith(term))?1:2;
 const ps=atletasBR.filter(p=>p.history.some(h=>h[1]>=2023)&&p.keys.some(n=>n.includes(term))).sort((a,b)=>rank(a)-rank(b));
 mostrarLista(ps.slice(0,35).map(p=>'<button class="row" onclick="palpiteParceiro('+p.id+')" '+(s.tries.includes(p.id)?'disabled':'')+'>'+pessoa(p.id,'<b>'+esc(p.n)+'</b><small>'+esc(p.full)+'</small>','jogo','ca')+'<span>'+abbr[p.history.at(-1)[2]]+'</span></button>').join('')+(ps.length>35?'<p>Digite mais letras para refinar.</p>':ps.length?'':'<p>Nenhum atleta encontrado neste período.</p>'))
}
function palpiteParceiro(id){
 if(s.done||id===null&&s.tries.length>=4)return;
 if(id!==null&&s.tries.includes(id))return;
 if(id===null&&repetido('pista'))return;
 if(id!==null)focarCampo=true;
 if(id===g.target)return finish(true);
 s.tries.push(id);
 if(s.tries.length===5)return finish(false);
 // O aviso visual é a própria figurinha; esta linha é para leitores de tela.
 save();render();$('#feedback').innerHTML='<span class="so-leitor">'+(id===null?'':'Não é '+esc(atletaBR[id].n)+'. ')+'Entrou '+esc(atletaBR[g.clues[s.tries.length][0]].n)+'.</span>'
}
// Desafio do dia num formato curto, para o arquivo zz_claude_dias.js e para a partida salva. Guarda só códigos e IDs permanentes.
const chaveJogo=e=>[e.c,e.d,e.f,e.t].join('|');
function congelar(k,g){
 return [()=>[g.rows,g.cols],()=>chaveJogo(g),()=>[g.player.id,g.teams,...(g.anos?[g.anos]:[])],()=>[g.teams,g.deck],()=>g.c+'|'+g.year,()=>[g.year,g.rounds.map(r=>[r.team,r.other,r.odd,r.ids])],()=>[g.groups.map(x=>[x.t,x.c,x.d,x.tipo,x.ids]),g.ids],()=>g.nova?congelarColegas(g):[g.target,g.clues.map(c=>c[0])]][k]()
}
// Devolve null se a base não tiver mais algum item. Ficha unida a outra segue pelo ID novo.
function hidratar(k,d){
 if(!d)return null;
 try{
  const id=x=>{const v=UNIDOS[x]||x;if(!byId[v]||RETIRADOS[v])throw 0;return v},cl=c=>{if(!clubs[c])throw 0;return c};
  if(k===0){const [rows,cols]=d.map(l=>l.map(cl)),lists=rows.flatMap(y=>cols.map(x=>cross(x,y)));return {rows,cols,lists}}
  if(k===1)return ESCALACOES.find(e=>chaveJogo(e)===d)||null;
  if(k===2){const player=byId[id(d[0])],teams=d[1].map(cl);return {player,teams,...(d[2]?{anos:d[2]}:{}),correct:[...new Set([player.id,...players.filter(p=>teams.every(t=>p.teams.includes(t))).map(p=>p.id)])]}}
  if(k===3)return {teams:d[0].map(cl),deck:d[1].map(x=>UNIDOS[x]||x).filter(x=>byId[x]&&!RETIRADOS[x])};
  if(k===4)return CAMPANHAS.find(x=>x.c+'|'+x.year===d)||null;
  if(k===5)return {year:d[0],rounds:d[1].map(([team,other,odd,ids])=>({team:cl(team),other:cl(other),odd:id(odd),ids:ids.map(id)}))};
  if(k===6)return {groups:d[0].map(([t,c,dif,tipo,ids])=>({t,c,d:dif,tipo,ids:ids.map(id)})),ids:d[1].map(id)};
  if(typeof d[0]==='string')return hidratarColegas(d);
  const [target,clues]=DUPLAS.find(x=>x[0]===d[0]);return {target,clues:d[1].map(x=>{const c=clues.find(y=>y[0]===x);if(!c)throw 0;return c})}
 }catch{return null}
}
