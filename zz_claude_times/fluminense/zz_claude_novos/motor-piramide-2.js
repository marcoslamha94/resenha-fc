/* Pirâmide por posição, do 1º ao 10º, no modo clube (Fluminense). D.cats: [tipo, fim do título do tema, gente]; gente: [id, nome, ano se homônimo, posição, número ou nascimento, anos no Flu, endereço no DataFlu].
   A ordem inteira decide, então há uma distância mínima entre um e o seguinte. M: motores-cinco.js. */
(window.DADOS_NOVOS??={})['motor-piramide-2']=M=>{
const DEZ=10,DIST={gols:v=>Math.max(2,v*.12),jogos:v=>Math.max(5,v*.08),idade:()=>500};
const mistura=(a,r)=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const fila=(total,n,sal)=>mistura([...Array(total).keys()],M.sorte('fila2',sal))[(n+Math.floor(n/total))%total];
const num=(t,p)=>t==='idade'?-Date.parse(p[4])/864e5:p[4],prontos=new WeakMap();
// Para cada tema: quem pode entrar, do maior ao menor, e de quantos jeitos dá para completar os dez a partir de cada um.
function preparar(D){
 let m=prontos.get(D);if(m)return m;m=new Map();
 for(const [t,clube,gente] of D.cats){
  const l=gente.map(p=>{const a=num(t,p);return {p,lo:a,hi:a,a}}).sort((x,y)=>y.lo-x.lo||y.hi-x.hi||x.p[0]-y.p[0]);
  const cabe=(x,y)=>x.lo-y.hi>=DIST[t](y.hi),j=l.map(()=>[1]);
  for(let i=l.length-1;i>=0;i--)for(let k=1;k<DEZ;k++){let s=0;for(let q=i+1;q<l.length;q++)if(j[q][k-1]&&cabe(l[i],l[q]))s+=j[q][k-1];j[i][k]=s}
  if(!m.has(t))m.set(t,[]);m.get(t).push({t,clube,l,cabe,j,jeitos:l.reduce((s,_,i)=>s+j[i][DEZ-1],0)})
 }
 // Tema apertado, em que sairiam quase sempre os mesmos dez, fica de fora.
 for(const [t,l] of m)m.set(t,l.filter(c=>c.jeitos>=200));
 prontos.set(D,m);return m
}
function piramide(D,n){
 // de cada sete: três de gols, três de jogos e um de idade
 // Período curto pode não ter tema de idade (ou de gols): aí usa o tipo seguinte que tiver.
 const tem=x=>preparar(D).get(x)?.length,pede=['gols','jogos','idade','gols','jogos','gols','jogos'][n%7],t=[pede,'jogos','gols','idade'].find(tem);if(!t)throw Error('sem pirâmide no dia '+n);
 const cats=preparar(D).get(t),k=Math.floor(n/7)*(t==='idade'?1:3)+(n%7>4?2:n%7>2?1:0),c=cats[fila(cats.length,k,'pir'+t)],r=M.sorte('pir2',n);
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
return {piramide,temas:D=>[...preparar(D)].map(([t,l])=>[t,l.map(c=>[c.clube,c.jeitos])]),DIST,num}
};
