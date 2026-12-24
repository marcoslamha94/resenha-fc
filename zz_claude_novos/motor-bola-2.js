/* Bola da Vez por gols, a pedido do Marcos em 24/12/2026: a branca bate primeiro em quem tem mais gols na carreira. Escrito à mão; o motores-doze.js continua igual ao protótipo.
   A mesa que traz os gols de cada um (o quarto número da bola) segue a regra nova; a que não traz, dos dias até 24/12/2026, segue a do preço.
   Entre um e o seguinte, a diferença é de pelo menos 15% e de 12 gols: um erro pequeno na conta não troca a ordem. */
(window.DADOS_NOVOS??={})["motor-bola-2"]=(M,GOLS)=>{
'use strict';
const O=M.G['bola-da-vez'],{J,W,H}={J:M.J,W:O.W,H:O.H},POCO=Object.keys(GOLS).map(Number).filter(i=>J[i]?.[12]&&J[i][11]<600);
return {...O,GOLS,POCO,
 separados:l=>l.every((x,i)=>!i||l[i-1]-x>=Math.max(12,.15*l[i-1])),
 gera(r,h,fora=new Set()){for(;;){
  const l=r.tira(POCO.filter(i=>!fora.has(i)),7).sort((a,b)=>GOLS[b]-GOLS[a]);if(!this.separados(l.map(i=>GOLS[i])))continue;
  const b=[{id:0,x:W/2,y:H-90}];for(const id of r.mistura(l)){let x,y;do{x=42+r()*(W-84);y=44+r()*(H-240)}while(b.some(o=>Math.hypot(o.x-x,o.y-y)<54||Math.abs(o.x-x)<88&&Math.abs(o.y-y)<40));b.push({id,x:Math.round(x),y:Math.round(y)})}
  return{b:b.map(o=>o.id?[o.id,o.x,o.y,GOLS[o.id]]:[0,o.x,o.y])}}},
 ini(d){const s=O.ini(d);s.b.forEach((o,i)=>{if(d.b[i][3]!=null)o.g=d.b[i][3]});return s},
 vez(s){const l=s.b.filter(o=>o.id&&o.on);return l[0]?.g==null?O.vez(s):l.sort((a,b)=>b.g-a.g)[0]}}
};
