// Três bases: histórica (padrão), Elencando e caRtola. A escolha vem do endereço.
const pedida=typeof location==='undefined'?'':location.search;
const isHB=typeof HB!=='undefined'&&!/base=(cartola|elencando)/.test(pedida);
const isEl=!isHB&&typeof EL!=='undefined'&&!pedida.includes('base=cartola'), source=isEl?EL:BR;
const clubs=isHB?Object.fromEntries(HB.clubes.map(c=>[c[0],c[1]])):source.clubes, roles={nd:'Sem posição',gol:'Goleiro',lat:'Lateral',zag:'Zagueiro',mei:'Meia',ata:'Atacante'};
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]/g,'');
const players=isHB?lerHistorica():source.jogadores.map(([id,n,full,aliases,history,paths,uid])=>({id,n,full,aliases,history,paths,uid,keys:[n,full,...aliases].map(norm),roster:[...new Set(history.map(h=>h[0]))],teams:isEl?Object.keys(paths):[...new Set(history.map(h=>h[0]))],count:isEl?Object.keys(paths).length*12:history.reduce((a,h)=>a+h[3],0)})).sort((a,b)=>b.count-a.count);
// Base histórica: cada passagem é [clube, início, fim, jogos, sinais]. Fim 0 = ainda no clube.
// Sinais: 1 confirmada, 2 empréstimo, 4 atual, 8 Wikipedia, 16 Transfermarkt, 32 BeSoccer, 64 caRtola.
function lerHistorica(){
 const cs=HB.clubes,ultimo=Number(HB.gerado.slice(0,4));
 return HB.jogadores.map(([id,n,f,a,ano,cargos,q,dup,atual,linhas,wiki,tm,bs])=>{
  const full=f||n,aliases=a||[],carreira=linhas.map(l=>({c:cs[l[0]][0],ini:l[1],fim:l[2]||ultimo,jogos:l[3],s:l[4]}));
  const teams=[...new Set(carreira.map(r=>r.c))];
  return {id,n,full,aliases,ano,q,dup,carreira,teams,roster:teams,history:[],wiki,tm,bs,
   atual:atual.map(i=>cs[i][0]),pos:cargos?cargos.split(','):[],
   pistas:[...new Set(linhas.filter(l=>cs[l[0]][2]&2).map(l=>cs[l[0]][0]))],
   keys:[n,full,...aliases].map(norm),
   count:linhas.reduce((t,l)=>t+(cs[l[0]][2]&1?l[3]:0),0)}
 }).sort((a,b)=>b.count-a.count||a.id-b.id)
}
const posicoes=p=>isHB?p.pos:[...new Set(p.history.map(h=>h[2]))].filter(r=>r!=='nd');
const jogosNo=(p,t)=>isHB?p.carreira.reduce((n,r)=>n+(r.c===t?r.jogos:0),0):p.history.reduce((n,h)=>n+(h[0]===t?h[3]:0),0);
// Só vai a sorteio quem tem carreira sem lacuna conhecida e sem suspeita de cadastro duplicado.
const sorteavel=p=>!isHB||!p.dup&&(p.q==='A'||p.q==='B');
const byId=Object.fromEntries(players.map(p=>[p.id,p]));
// Ficha unida a outra: o número antigo abre a ficha certa. Ficha retirada da base: só o nome, para uma partida salva não quebrar.
// As duas listas vêm do zz_claude_gerar_base_site.py. Nenhuma entra em busca ou sorteio.
const UNIDOS=isHB&&HB.unidos||{},RETIRADOS=isHB&&HB.retirados||{};
for(const a in UNIDOS)if(!byId[a]&&byId[UNIDOS[a]])byId[a]=byId[UNIDOS[a]];
for(const a in RETIRADOS)byId[a]??={id:+a,n:RETIRADOS[a],full:RETIRADOS[a],aliases:[],ano:0,q:'E',dup:1,carreira:[],teams:[],roster:[],history:[],wiki:0,tm:0,bs:0,atual:[],pos:[],pistas:[],keys:[norm(RETIRADOS[a])],count:0};
const pool=isHB?HB.clubes.filter(c=>c[2]&1).map(c=>c[0]).sort():Object.keys(clubs).filter(c=>players.filter(p=>p.roster.includes(c)).length>=(isEl?12:70)),historical=isHB?pool:isEl?Object.keys(clubs).filter(c=>players.filter(p=>p.teams.includes(c)).length>=43):pool;
// Listas usadas no Grid Brasil e em O Infiltrado. Para mudar, basta trocar os nomes.
const PRINCIPAIS_BR=["Real Madrid","Barcelona","Manchester United","Liverpool","Milan","Juventus","Bayern de Munique","Chelsea","Arsenal","Inter de Milão","Manchester City","PSG","Atlético de Madrid","Borussia Dortmund","Tottenham","Roma","Napoli","Ajax","Porto","Benfica","Lazio","Valencia","Sevilla","Monaco","Lyon","Marseille","Bayer Leverkusen","Sporting","Fiorentina","Newcastle"];
const PRINCIPAIS_SUL=[];
const siglaPorNome=new Map();for(const c in clubs)if(!siglaPorNome.has(clubs[c]))siglaPorNome.set(clubs[c],c);
const siglaDe=n=>siglaPorNome.get(n),GRADE_BR=PRINCIPAIS_BR.map(siglaDe).filter(Boolean);
// Na base, alguns nomes levam o país ou a cidade para não se confundirem com homônimos.
const NOME_SUL={'Racing Club (Avellaneda)':'Racing','Nacional (Uruguai)':'Nacional'};
const GRADE_SUL=isHB?PRINCIPAIS_SUL.map(n=>siglaDe(Object.keys(NOME_SUL).find(x=>NOME_SUL[x]===n)||n)).filter(Boolean):[];
const pairs={},naGrade=new Set(historical),cruzam=new Set([...historical,...GRADE_BR,...GRADE_SUL]);
for(const p of players){const ts=isHB?p.teams.filter(t=>cruzam.has(t)):p.teams;for(const a of ts)for(const b of ts)if(a!==b)(pairs[a+b]??=[]).push(p.id)}
const cross=(a,b)=>pairs[a+b]||[];
// Por onde andei?: na base histórica, a carreira inteira, passagem por passagem, na ordem, a partir de quem revelou o jogador. Quem saiu e voltou tem o clube de novo (pedido do Marcos em 25/12/2026; no dia 25, cada clube saía uma vez só, e antes eram seis clubes). São no mínimo seis clubes diferentes. Nas outras bases, quatro clubes.
// Time B, sub-23 e reservas contam junto com o principal, e o clube que a base tem com dois nomes conta uma vez só.
// Um dos clubes está sempre entre os 12 grandes do Brasil.
const GRANDES12=new Set(PRINCIPAIS_BR.slice(0,12).map(siglaDe));
const MIN_CLUBES=4,MAX_CLUBES=15,clubeUnico=t=>norm(clubs[t].replace(/ (B|II|U23|Reservas)$|^Jong |-2(?= )/g,'').split(' ').filter(x=>!/^(AC|EC|FC|SC)$/.test(x)).join(' ').replace(/y/gi,'i'))||t;
const quantosClubes=p=>new Set(p.teams.map(clubeUnico)).size;
// Quem revelou: a primeira passagem profissional. Se ela é um empréstimo, vale o dono dele na mesma época; sem dono registrado, não dá para saber.
// Dono estrangeiro de quem ficou emprestado no Brasil é o comprador, e não quem revelou: Philippe Coutinho começa no Vasco, e não na Inter.
const BRASILEIROS=new Set(isHB?HB.clubes.filter(c=>c[2]&4).map(c=>c[0]):[]);
function quemRevelou(p){
 const a=p.carreira[0];if(!(a.s&2))return a;
 const dono=p.carreira.filter(r=>!(r.s&2)&&r.ini<=a.ini).sort((x,y)=>y.fim-x.fim)[0];
 return dono&&BRASILEIROS.has(a.c)&&!BRASILEIROS.has(dono.c)?a:dono||a
}
// Os clubes da carreira em que há jogo registrado, cada um uma vez, na ordem em que ele chegou. O time B conta com o principal e aparece com o nome de quem teve mais jogos.
function clubesDaCarreira(p){
 const a=quemRevelou(p),m=new Map();for(const t of [a.c,...p.teams]){const c=clubeUnico(t);if(!m.has(c)||jogosNo(p,t)>jogosNo(p,m.get(c)))m.set(c,t)}
 return [...m.values()]
}
// As passagens, uma a uma: [clube, ano em que chegou, ano em que saiu]. Vêm prontas de zz_claude_passagens.js, com as datas do banco. Sem o arquivo, vale cada clube uma vez.
const passagensDe=p=>isHB&&typeof PASSAGENS!=='undefined'&&PASSAGENS[p.id]||null;
const caminho=p=>passagensDe(p)?.map(x=>x[0])||clubesDaCarreira(p);
const MAX_PASSAGENS=isHB&&typeof PASSAGENS!=='undefined'?Math.max(...Object.values(PASSAGENS).map(l=>l.length)):15;
// Dois clubes de mesmo nome na mesma época (Guarani e Guarani-RS, Botafogo e Botafogo-SP) costumam ser um só, trocado em uma das fontes.
const nomeSemLugar=t=>norm(clubs[t].replace(/ \(.*\)$|-[A-Z]{2}$| Futebol Clube$/g,''));
const temGemeo=p=>p.carreira.some((a,i)=>p.carreira.some((b,j)=>j>i&&clubeUnico(a.c)!==clubeUnico(b.c)&&nomeSemLugar(a.c)===nomeSemLugar(b.c)&&a.ini<=b.fim&&b.ini<=a.fim));
// O começo tem de ser firme: estreia antes dos 22 anos (depois disso, é provável que falte o primeiro clube) e registrada em duas fontes, ou na Wikipédia.
const comecoFirme=p=>{const r=quemRevelou(p);return !!r&&p.ano>0&&r.ini-p.ano<22&&(!!(r.s&8)||[16,32,64].filter(b=>r.s&b).length>1)};
// Só jogador conhecido, em atividade ou aposentado (pedido do Marcos em 24/12/2026): a lista vem de zz_claude_conhecidos.js, na ordem da fama, e já foi conferida no banco. Sem o arquivo, vale a regra de antes.
const CONHECIDOS=isHB&&typeof CAMINHO_CONHECIDOS!=='undefined'?new Map(CAMINHO_CONHECIDOS.map((id,i)=>[id,i])):null;
const routePool=isHB?players.filter(p=>(CONHECIDOS?CONHECIDOS.has(p.id)&&!p.dup:p.count>=100&&sorteavel(p))&&p.teams.length>=MIN_CLUBES&&p.teams.some(t=>GRANDES12.has(t))&&!temGemeo(p)&&p.teams.every(t=>/[a-z]/i.test(clubs[t]))&&clubesDaCarreira(p).length>=MIN_CLUBES&&clubesDaCarreira(p).length<=MAX_CLUBES):players.filter(p=>p.teams.length>=4&&p.count>=35);
function random(seed){let v=(seed%2147483646)+1;return ()=>((v=v*16807%2147483647)/2147483647)}
function mix(a,rand){const b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function valid(p,team,role){return isHB?p.teams.includes(team)&&(!role||p.pos.includes(role)):p.history.some(h=>h[0]===team&&(!role||h[2]===role))}
function solve(lists,taken=[]){
 const owner=new Map(taken.map(x=>[x,-1]));
 function place(i,seen){for(let id of lists[i]){if(seen.has(id))continue;seen.add(id);let prev=owner.get(id);if(prev===undefined||prev>=0&&place(prev,seen)){owner.set(id,i);return true}}return false}
 if(!lists.every((_,i)=>place(i,new Set())))return null;
 const ans=[];owner.forEach((i,id)=>{if(i>=0)ans[i]=id});return ans
}
// Fama: jogos somados nos 12 grandes. Conhecido é quem tem 100 ou mais.
const fama=p=>isHB?p.carreira.reduce((n,r)=>n+(GRANDES12.has(r.c)?r.jogos:0),0):p.count;
const casas=new Map();
// Casa boa: respostas suficientes e, na base histórica, pelo menos um jogador conhecido.
function casaBoa(x,y,min){
 const c=x+'|'+y;if(!casas.has(c)){const l=cross(x,y);casas.set(c,[l.length,!isHB||l.some(id=>fama(byId[id])>=100)])}
 const [n,conhecido]=casas.get(c);return n>=min&&conhecido
}
// Linhas e colunas saem dos 20 principais clubes do Brasil. Na base histórica entra um sul-americano por dia, sempre cruzado com
// brasileiros: a base só conhece quem passou pelo Brasil. Só vai a sorteio o sul-americano com pelo menos três casas boas.
const MIN_CASA=5,sulDoGrid=()=>GRADE_SUL.filter(x=>GRADE_BR.filter(y=>casaBoa(x,y,MIN_CASA)).length>=3);
function grid(seed){
 const rand=random(seed),disponiveis=sulDoGrid(),sul=disponiveis.length?1:0,virada=rand()<.5;
 for(const min of isHB?[MIN_CASA,4,3]:[4,3,2,1])for(let i=0;i<400;i++){
  const fora=mix(disponiveis,rand).slice(0,sul),rows=mix(GRADE_BR,rand).filter(y=>fora.every(x=>casaBoa(x,y,min))).slice(0,3);
  const casa=mix(GRADE_BR,rand).filter(x=>!rows.includes(x)&&rows.every(y=>casaBoa(x,y,min))).slice(0,3-sul);
  if(rows.length<3||fora.length+casa.length<3)continue;
  const cols=mix([...fora,...casa],rand),[l,c]=virada?[cols,rows]:[rows,cols];
  const lists=l.flatMap(y=>c.map(x=>cross(x,y)));
  if(solve(lists))return {rows:l,cols:c,lists}
 }
 throw Error('Sem grade')
}
// Por onde andei?: sete faixas de fama, uma por dia da semana. Segunda sai da mais conhecida e domingo da menos conhecida.
// Cada faixa só repete um jogador depois de passar por todos.
let faixas;
function daFaixa(seed,usados=new Set()){
 if(!faixas){const l=routePool.slice().sort((a,b)=>CONHECIDOS?CONHECIDOS.get(a.id)-CONHECIDOS.get(b.id):fama(b)-fama(a)||b.count-a.count||a.id-b.id),n=l.length/7;faixas=Array.from({length:7},(_,i)=>mix(l.slice(Math.round(i*n),Math.round((i+1)*n)),random(5003+i*977)))}
 const segunda=seed+3,f=faixas[segunda%7],q=Math.floor(segunda/7);
 for(let i=0;i<f.length;i++){const p=f[(q+i)%f.length];if(!usados.has(p.id))return p}
 return f[q%f.length]
}
function puzzle(k,seed,usados){
 if(k>=5)return novoDesafio(k,seed,usados);
 if(k===1||k===4)return sorteioClassico(k,seed);
 const rand=random(seed*23+711);
 if(k===0)return grid(seed*7919%2147483646);
 if(k===2){
  const player=daFaixa(seed,usados);
  if(isHB){const teams=caminho(player),anos=passagensDe(player)?.map(x=>[x[1],x[2]]);return {player,teams,...(anos?{anos}:{}),correct:[...new Set([player.id,...players.filter(p=>teams.every(t=>p.teams.includes(t))).map(p=>p.id)])]}}
  // Nas outras bases, quatro clubes da carreira, na ordem em que ele jogou neles.
  const quando=t=>isEl?Number(player.paths[t]?.[0])||9999:Math.min(...player.history.filter(h=>h[0]===t).map(h=>h[1]));
  const teams=mix(player.teams,rand).slice(0,4).sort((a,b)=>quando(a)-quando(b));
  return {player,teams,correct:players.filter(p=>teams.every(t=>p.teams.includes(t))).map(p=>p.id)}
 }
 if(k===3){
  const teams=mix(pool,rand).slice(0,12);
  const lists=teams.map(t=>players.filter(p=>valid(p,t)&&!(isHB&&p.dup)).sort((a,b)=>jogosNo(b,t)-jogosNo(a,t)).slice(0,14).map(p=>p.id));
  const deck=mix([...new Set(lists.flatMap(list=>mix(list,rand).slice(0,4)))],rand);
  const reserve=mix([...new Set(lists.flat())].filter(id=>!deck.includes(id)),rand);
  deck.push(...reserve);
  return {teams,deck}
 }
}
function search(q){
 const term=norm(q);if(!term)return [];
 // Quatro filas, da melhor para a pior: nome igual, começa pelo nome, começa por apelido ou nome completo, contém.
 const filas=[[],[],[],[]];
 for(const p of players){const ks=p.keys;if(ks.some(x=>x.includes(term)))filas[ks.includes(term)?0:ks[0].startsWith(term)?1:ks.some(x=>x.startsWith(term))?2:3].push(p)}
 return filas.flat()
}
// A idade de hoje no lugar do ano de nascimento. id: o número na base histórica; o dia vem do zz_claude_nascimentos.js. Sem o dia, sobra o ano, e a idade fica entre duas. Quem a base dá como falecido aparece com os anos de vida.
const SEM_DIAS=typeof NASCIMENTOS==='undefined';
const nascido=id=>{const t=SEM_DIAS?'':NASCIMENTOS.dias.slice(id*3,id*3+3).trim();return t?new Date(Date.UTC(1900,0,1)+parseInt(t,36)*864e5).toISOString().slice(0,10):''};
function idadeDe(id,ano){
 const n=nascido(id),m=!SEM_DIAS&&NASCIMENTOS.mortes[id],h=typeof dateKey==='undefined'?new Date().toISOString().slice(0,10):dateKey();
 if(m)return (n.slice(0,4)||ano)+' a '+m.slice(0,4);
 if(n)return h.slice(0,4)-n.slice(0,4)-(h.slice(5)<n.slice(5)?1:0)+' anos';
 return ano?h.slice(0,4)-ano-1+' ou '+(h.slice(0,4)-ano)+' anos':''
}
