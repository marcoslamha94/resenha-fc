const atletasBR=BR.jogadores.map(([id,n,full,aliases,history])=>({id,n,full,history,keys:[n,full,...aliases].map(norm)}));
const atletaBR=Object.fromEntries(atletasBR.map(p=>[p.id,p]));
function novoDesafio(index,seed){
 if(index===7)return desafioColegas(seed);
 return conexoesNovas(random((seed*104729+index*7919)%2147483646))
}
function placarNovo(){
 if(k===6)return nfilled();
 return placarColegas()
}
function etapaNova(){
 if(k===6)return nfilled()+' de 4 grupos';
 return 'Rodada '+(s.tries.length+1)+' de '+g.clues.length
}
// O Infiltrado é uma variação da Peneira (zz_claude_peneira.js). O site.js só precisa que o nome exista.
function infiltrado(){return ''}
const tituloTema=d=>'<span class="tema">'+d.c.slice(0,4).map(c=>clubeComEscudo(c,'')).join('')+'<b>'+esc(d.t)+'</b></span>';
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
 if(hit<0&&temaEmComum(s.selection)){s.tries.push(key);save();return toast('Eles têm algo em comum, mas não é um dos quatro grupos. Não contou como erro.')}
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
 return colegas()
}
function buscarParceiro(q){return buscarColega(q)}
// Desafio do dia num formato curto, para o arquivo zz_claude_dias.js e para a partida salva. Guarda só códigos e IDs permanentes.
const chaveJogo=e=>[e.c,e.d,e.f,e.t].join('|');
function congelar(k,g){
 return [()=>[g.rows,g.cols],()=>chaveJogo(g),()=>[g.player.id,g.teams],()=>[g.teams,g.deck],()=>g.c+'|'+g.year,()=>[g.year,g.rounds.map(r=>[r.team,r.other,r.odd,r.ids])],()=>[g.groups.map(x=>[x.t,x.c,x.d,x.tipo,x.ids]),g.ids],()=>g.nova?congelarColegas(g):[g.target,g.clues.map(c=>c[0])]][k]()
}
// Devolve null se a base não tiver mais algum item. Ficha unida a outra segue pelo ID novo.
function hidratar(k,d){
 if(!d)return null;
 try{
  const id=x=>{const v=UNIDOS[x]||x;if(!byId[v]||RETIRADOS[v])throw 0;return v},cl=c=>{if(!clubs[c])throw 0;return c};
  if(k===0){const [rows,cols]=d.map(l=>l.map(cl)),lists=rows.flatMap(y=>cols.map(x=>cross(x,y)));return {rows,cols,lists}}
  if(k===1)return ESCALACOES.find(e=>chaveJogo(e)===d)||null;
  if(k===2){const player=byId[id(d[0])],teams=d[1].map(cl);return {player,teams,correct:[...new Set([player.id,...players.filter(p=>teams.every(t=>p.teams.includes(t))).map(p=>p.id)])]}}
  if(k===3)return {teams:d[0].map(cl),deck:d[1].map(x=>UNIDOS[x]||x).filter(x=>byId[x]&&!RETIRADOS[x])};
  if(k===4)return CAMPANHAS.find(x=>x.c+'|'+x.year===d)||null;
  if(k===5)return {year:d[0],rounds:d[1].map(([team,other,odd,ids])=>({team:cl(team),other:cl(other),odd:id(odd),ids:ids.map(id)}))};
  if(k===6)return {groups:d[0].map(([t,c,dif,tipo,ids])=>({t,c,d:dif,tipo,ids:ids.map(id)})),ids:d[1].map(id)};
  if(typeof d[0]==='string')return hidratarColegas(d);
  const [target,clues]=DUPLAS.find(x=>x[0]===d[0]);return {target,clues:d[1].map(x=>{const c=clues.find(y=>y[0]===x);if(!c)throw 0;return c})}
 }catch{return null}
}
