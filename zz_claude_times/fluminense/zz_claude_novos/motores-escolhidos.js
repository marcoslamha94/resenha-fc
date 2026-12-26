/* Modo clube (Fluminense): Duelo Lado B, os dez mais, Termômetro e Quente contra o Zé, com critérios do Flu no papel dos clubes. */
(window.DADOS_NOVOS??={})["motores-escolhidos"]=(()=>{
// Motores dos cinco protótipos. Funções puras: o mesmo número gera sempre o mesmo desafio. A tela e os robôs usam este arquivo.
const M=(()=>{
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[Łł]/g,'l').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function semente(...v){let h=2166136261;for(const x of v){const s=String(x)+'|';for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}}return h>>>0}
function sorte(...v){let a=semente(...v);return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mistura(a,r){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const escolhe=(a,r)=>a[Math.floor(r()*a.length)];
const memo=new WeakMap(),prep=(D,k,f)=>{let m=memo.get(D);if(!m)memo.set(D,m={});return m[k]??=f()};
// gente: [id, nome, ano, posição, período no Flu, fama, anos em que jogou, conquistas, outros nomes, fonte, jogos, gols, estrangeiro]
// crit: [chave, rótulo, frase, tipo, quem cumpre, quem está em dúvida]; os números são posições em gente
const indice=D=>prep(D,'ind',()=>D.gente.map(p=>({n:' '+norm(p[1]),t:' '+norm(p[1])+' '+norm(p[8]||'')})));
// Cada pedaço digitado precisa começar uma palavra do nome ou do apelido. Entre homônimos, o mais conhecido vem antes.
function buscar(D,t,max=7){
 const q=norm(t);if(q.replace(/ /g,'').length<3)return [];const w=q.split(' '),I=indice(D),r=[];
 I.forEach((x,i)=>{if(w.every(k=>x.t.includes(' '+k)))r.push([i,(60+D.gente[i][5])*(x.n===' '+q?1.4:x.n.startsWith(' '+q+' ')?1.2:w.every(k=>x.n.includes(' '+k))?1:.45)])});
 return r.sort((a,b)=>b[1]-a[1]).slice(0,max).map(x=>x[0])
}

// ---------- Lado B
// Um pedido é {t, sim, tal}: quem cumpre com prova e quem talvez cumpra. Quem está em dúvida não vale ponto nem conta como erro.
const doCrit=(D,i)=>prep(D,'crit'+i,()=>({s:new Set(D.crit[i][4]),t:new Set(D.crit[i][5])}));
function junta(a,b){const sim=new Set,tal=new Set;for(const i of [...a.s,...a.t]){const x=a.s.has(i),y=b.s.has(i);if(x&&y)sim.add(i);else if((x||a.t.has(i))&&(y||b.t.has(i)))tal.add(i)}return {sim,tal}}
// Uma época, um título, um técnico ou um companheiro cruzado com posição, marca, origem ou outro clube. E companheiro com companheiro.
const QUANDO=['decada','ano','titulo','tecnico','companheiro'],COMO=['posicao','marca','origem','clube'];
const pedidos=D=>prep(D,'pedidos',()=>{
 const r=[],col=new Set(D.colide.map(x=>x.join('|')));
 D.crit.forEach((a,i)=>D.crit.forEach((b,j)=>{
  const duplaC=a[3]==='companheiro'&&b[3]==='companheiro'&&i<j;if(!duplaC&&!(QUANDO.includes(a[3])&&COMO.includes(b[3]))||col.has(Math.min(i,j)+'|'+Math.max(i,j)))return;
  const x=junta(doCrit(D,i),doCrit(D,j)),v=[...x.sim].sort((p,q)=>D.gente[q][5]-D.gente[p][5]);if(v.length<12||v.filter(k=>k<D.conhecidos).length<8)return;
  // dúvida demais deixa o pedido sem graça: metade das respostas não valeria
  if(x.tal.size>v.length)return;const t=a[2]+' e '+(duplaC?b[2].replace('jogou com ',''):b[2]);
  r.push({t:t[0].toUpperCase()+t.slice(1),...x,v,tipo:duplaC?'dupla':a[3],cs:[a[1],b[1]],regra:v.length+' jogadores servem pelos dados do DataFlu, de '+TIME.ini+' a '+TIME.fim+'.'+(x.tal.size?' Outros '+x.tal.size+' ficam em dúvida e não contam.':'')})
 }));
 return r
});
// Raridade: a posição na fila de fama entre as respostas certas daquele pedido.
const NIVEIS=[[.12,1,'Óbvia'],[.3,2,'Boa'],[.55,4,'Rara'],[.8,7,'Lado B'],[1.01,10,'Baú']];
const nivel=(q,i)=>{const p=q.v.indexOf(i);return p<0?null:NIVEIS.findIndex(x=>(p+.5)/q.v.length<x[0])};
const julga=(q,i)=>q.sim.has(i)?'sim':q.tal.has(i)?'talvez':'nao';
function pedidosDe(D,n,sal,k,min=0,max=420){const r=sorte(sal,n),P=pedidos(D).filter(q=>q.v.length>=min&&q.v.length<=max),tipos=mistura([...QUANDO,'dupla'].filter(t=>P.some(q=>q.tipo===t)),r),out=[];
 for(let u=0;out.length<k;u++){const q=escolhe(P.filter(x=>x.tipo===tipos[out.length%tipos.length]),r);if(!out.includes(q)&&(u>200||!out.some(o=>o.cs.some(c=>q.cs.includes(c)))))out.push(q)}return out}
// Seu Zé tira um nível por rodada; fala a verdade em três de cada quatro.
function duelo(D,n){const r=sorte('duelo',n);return {q:pedidosDe(D,n,'dueloq',5,15).map(q=>{const nv=[0,1,1,2,2,2,3,3,4][Math.floor(r()*9)],c=q.v.filter(i=>nivel(q,i)===nv&&i<D.conhecidos+150),i=c.length?escolhe(c,r):q.v[Math.floor(q.v.length*.2)],verdade=r()<.75,forte=nivel(q,i)>=2;return {...q,ze:i,fala:forte===verdade}})}}

// ---------- Os Dez Mais
const lista=(D,n,v)=>D.listas[prep(D,'filaListas',()=>mistura([...D.listas.keys()],sorte('listas')))[(n*3+v)%D.listas.length]];
// Linha que um jogador ocupa: a primeira livre com o mesmo número dele. Empatados no décimo lugar disputam a mesma vaga.
function vaga(l,feitos,i){const x=l.l.find(y=>y[0]===i);if(!x)return -1;for(let k=0;k<10;k++)if(l.l[k][1]===x[1]&&feitos[k]==null)return k;return -2}
const naLista=(l,i)=>l.l.some(x=>x[0]===i);

// Vez do Seu Zé: lembra mais fácil dos primeiros da lista e às vezes se engana. Devolve a linha ou -1.
function zeDez(D,l,feitos,r){const L=[...Array(10).keys()].filter(k=>feitos[k]==null);if(!L.length||r()<.3)return -1;const p=L.map(k=>11-k),t=p.reduce((a,b)=>a+b,0);let x=r()*t;for(let i=0;i<L.length;i++)if((x-=p[i])<=0)return L[i];return L[0]}

// ---------- Tá Quente
const VIZ={'gol':[],'zag':['lat'],'lat':['zag','mei'],'mei':['lat','ata'],'ata':['mei']};
const eLista=l=>l.join(', ').replace(/, ([^,]*)$/,' e $1');
// anos seguidos viram um período: 2009 a 2012
const faixas=l=>{const g=[];for(const y of l){const u=g[g.length-1];if(u&&y-u[1]===1)u[1]=y;else g.push([y,y])}return eLista(g.map(([a,b])=>a===b?''+a:a+' a '+b))};
const perto=(a,b)=>Math.min(a,b)/Math.max(a,b,1);
// Calor de 0 a 99 e os motivos, do mais forte ao mais fraco: [pontos, frase]
function calor(D,a,b){
 if(a===b)return {c:100,m:[]};const p=D.gente[a],q=D.gente[b],m=[],js=p[6].filter(y=>q[6].includes(y));
 if(js.length)m.push([js.length>2?36:js.length>1?31:25,'No Flu nos mesmos anos: '+faixas(js)]);
 else{const d=Math.min(...p[6].map(x=>Math.min(...q[6].map(y=>Math.abs(x-y)))));if(d<6)m.push([d<3?12:6,'No Flu com '+d+(d>1?' anos':' ano')+' de distância'])}
 if(p[3]&&q[3]){if(p[3]===q[3])m.push([20,'Mesma posição']);else if(VIZ[p[3]].includes(q[3]))m.push([8,'Posição vizinha'])}
 const t=p[7].filter(x=>q[7].includes(x));if(t.length)m.push([Math.min(18,8+5*t.length),(t.length>1?'Conquistas em comum: ':'Conquista em comum: ')+eLista(t.map(x=>D.titulos[x]))]);
 const j=perto(p[10],q[10]);if(j>=.4)m.push([Math.round(12*(j-.4)/.6)||1,'Jogos pelo Flu parecidos']);
 const g=perto(p[11]+3,q[11]+3);if(g>=.5)m.push([Math.round(7*(g-.5)/.5)||1,'Gols pelo Flu parecidos']);
 if(p[12]&&q[12])m.push([6,'Os dois são estrangeiros']);
 m.sort((x,y)=>y[0]-x[0]);return {c:Math.min(99,m.reduce((s,x)=>s+x[0],0)),m}
}
const segredos=D=>prep(D,'segredos',()=>D.gente.map((p,i)=>i).filter(i=>i<D.segredos&&D.gente[i][3]&&D.gente[i][2]));
const fila=(D,sal,n)=>{const L=prep(D,'fs'+sal,()=>mistura(segredos(D),sorte('segredo',sal)));return L[n%L.length]};
const termometro=(D,n)=>({x:fila(D,'t',n)});   // sem nome de saída: a pessoa começa do zero
const FAIXAS=[[80,'Fervendo'],[60,'Quente'],[40,'Morno'],[20,'Frio'],[0,'Gelado']],faixa=c=>c===100?'É ele':FAIXAS.find(f=>c>=f[0])[1];
// Seu Zé lembra das contas só por alto: guarda quem combina com os palpites da mesa, com folga, e às vezes chuta.
function palpiteZe(D,x,feitos,n,erro=11){
 const r=sorte('ze',n,feitos.length),ja=new Set(feitos.map(f=>f[0])),L=segredos(D).filter(i=>!ja.has(i));let c=L.filter(i=>feitos.every(f=>Math.abs(calor(D,f[0],i).c-f[1])<=erro+6*r()));
 if(!c.length)c=L;if(r()<.25){const m=feitos.reduce((a,b)=>b[1]>a[1]?b:a);const v=L.filter(i=>calor(D,m[0],i).c>=30);if(v.length)c=v}return escolhe(c,r)
}
const contra=(D,n)=>{const x=fila(D,'z',n+17),t=mistura(segredos(D).filter(i=>i!==x),sorte('zi',n));return {x,ini:t.find(i=>{const k=calor(D,i,x).c;return k>=15&&k<=35})}};
return {norm,sorte,mistura,escolhe,buscar,pedidos,NIVEIS,nivel,julga,duelo,lista,vaga,naLista,zeDez,calor,faixa,segredos,termometro,contra,palpiteZe,doCrit}
})();
return M
})();
