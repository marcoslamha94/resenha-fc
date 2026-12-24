/* Pirâmide por posição, do 1º ao 10º (pedido do Marcos em 24/12/2026). Vale no treino, e no desafio do dia a partir de 25/12/2026.
   Como agora a ordem inteira decide, a distância entre um e o seguinte ficou maior, e quem a Wikipédia conta diferente só entra se a ordem valer pelas duas contas.
   M: motores-cinco.js. F: cinco-fora.js. Devolve o mesmo formato de M.piramide. */
(window.DADOS_NOVOS??={})['motor-piramide-2']=(M,F)=>{
const DEZ=10,DIST={gols:v=>Math.max(2,v*.12),jogos:v=>Math.max(5,v*.08),valor:v=>v*.25,idade:()=>500};
const FORA=new Set(F.piramide.map(x=>x[0]+x[1])),OUTRA=new Map(F.outra.map(x=>[x[0]+x[1]+x[2],x[3]]));
const mistura=(a,r)=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const fila=(total,n,sal)=>mistura([...Array(total).keys()],M.sorte('fila2',sal))[(n+Math.floor(n/total))%total];
const num=(t,p)=>t==='idade'?-Date.parse(p[4])/864e5:p[4],prontos=new WeakMap();
// Para cada tema: quem pode entrar, do maior ao menor, e de quantos jeitos dá para completar os dez a partir de cada um.
function preparar(D){
 let m=prontos.get(D);if(m)return m;m=new Map();
 for(const [t,clube,gente] of D.cats){
  const l=gente.filter(p=>t!=='gols'||!FORA.has(p[0]+clube)).map(p=>{const a=num(t,p),b=OUTRA.get(p[0]+clube+t)??a;return {p,lo:Math.min(a,b),hi:Math.max(a,b),a}}).sort((x,y)=>y.lo-x.lo||y.hi-x.hi||x.p[0]-y.p[0]);
  const cabe=(x,y)=>x.lo-y.hi>=DIST[t](y.hi),j=l.map(()=>[1]);
  for(let i=l.length-1;i>=0;i--)for(let k=1;k<DEZ;k++){let s=0;for(let q=i+1;q<l.length;q++)if(j[q][k-1]&&cabe(l[i],l[q]))s+=j[q][k-1];j[i][k]=s}
  if(!m.has(t))m.set(t,[]);m.get(t).push({t,clube,l,cabe,j,jeitos:l.reduce((s,_,i)=>s+j[i][DEZ-1],0)})
 }
 // Tema apertado, em que sairiam quase sempre os mesmos dez, fica de fora.
 for(const [t,l] of m)m.set(t,l.filter(c=>c.jeitos>=200));
 prontos.set(D,m);return m
}
function piramide(D,n){
 // de cada sete dias: três de gols, dois de jogos, um de idade e um de valor
 const t=['gols','jogos','idade','gols','jogos','valor','gols'][n%7],cats=preparar(D).get(t),k=Math.floor(n/7)*(t==='gols'?3:t==='jogos'?2:1)+(n%7>4?2:n%7>2?1:0),c=cats[fila(cats.length,k,'pir'+t)],r=M.sorte('pir2',n);
 for(let u=0;u<200;u++){
  const dez=[];let de=-1;
  for(let f=DEZ-1;f>=0;f--){
   const op=[];let s=0;for(let q=de+1;q<c.l.length;q++)if(c.j[q][f]&&(de<0||c.cabe(c.l[de],c.l[q])))op.push([q,s+=c.j[q][f]]);
   const x=r()*s;de=op.find(o=>x<o[1])[0];dez.push(c.l[de])
  }
  if(new Set(dez.map(x=>M.norm(M.velho(D,x.p)))).size<DEZ)continue;
  const chega=mistura([...dez.keys()],r);
  return {tipo:t,clube:c.clube,chegada:chega.map(i=>dez[i].p),ordem:dez.map((_,i)=>chega.indexOf(i))}
 }
 throw Error('sem pirâmide no dia '+n)
}
return {piramide,temas:D=>[...preparar(D)].map(([t,l])=>[t,l.map(c=>[c.clube,c.jeitos])]),DIST,OUTRA,num}
};
