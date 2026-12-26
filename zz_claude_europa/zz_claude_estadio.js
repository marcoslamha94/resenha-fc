// O Infiltrado: torcida e corpos em pixel art, nas cores de cada clube. São uniformes genéricos, sem marca nem modelo oficial.
// [desenho, cores da camisa, cor do calção]
const UNIFORMES={"Real Madrid":["lisa",["#f7f7f2","#c9b26a"],
 "#f7f7f2"],
 "Barcelona":["listras",["#a50044","#1c3f94"],
 "#1c3f94"],
 "Manchester United":["lisa",["#d3131a","#f7f7f2"],
 "#f7f7f2"],
 "Liverpool":["lisa",["#c8102e","#f7f7f2"],
 "#c8102e"],
 "Milan":["listras",["#c8152d","#17181c"],
 "#f7f7f2"],
 "Juventus":["listras",["#f7f7f2","#17181c"],
 "#f7f7f2"],
 "Bayern de Munique":["lisa",["#d3131a","#f7f7f2"],
 "#d3131a"],
 "Chelsea":["lisa",["#1d47b0","#f7f7f2"],
 "#1d47b0"],
 "Arsenal":["lisa",["#d3131a","#f7f7f2"],
 "#f7f7f2"],
 "Inter de Milão":["listras",["#1a5fc0","#17181c"],
 "#17181c"],
 "Manchester City":["lisa",["#7ab8e6","#f7f7f2"],
 "#f7f7f2"],
 "PSG":["lisa",["#12264f","#d6202c"],
 "#12264f"],
 "Atlético de Madrid":["listras",["#d3131a","#f7f7f2"],
 "#1d47b0"],
 "Borussia Dortmund":["lisa",["#fbd914","#17181c"],
 "#17181c"],
 "Tottenham":["lisa",["#f7f7f2","#12264f"],
 "#12264f"],
 "Roma":["lisa",["#8e1f2f","#f0a81c"],
 "#8e1f2f"],
 "Napoli":["lisa",["#2b9ad6","#f7f7f2"],
 "#f7f7f2"],
 "Ajax":["tricolor",["#f7f7f2","#d3131a","#f7f7f2"],
 "#f7f7f2"],
 "Porto":["listras",["#1d47b0","#f7f7f2"],
 "#1d47b0"],
 "Benfica":["lisa",["#d3131a","#f7f7f2"],
 "#f7f7f2"],
 "Lazio":["lisa",["#8fc7ea","#f7f7f2"],
 "#f7f7f2"],
 "Valencia":["lisa",["#f7f7f2","#17181c"],
 "#17181c"],
 "Sevilla":["lisa",["#f7f7f2","#d3131a"],
 "#f7f7f2"],
 "Monaco":["lisa",["#d3131a","#f7f7f2"],
 "#f7f7f2"],
 "Lyon":["lisa",["#f7f7f2","#1d47b0"],
 "#f7f7f2"],
 "Marseille":["lisa",["#f7f7f2","#5bb4e5"],
 "#f7f7f2"],
 "Bayer Leverkusen":["lisa",["#d3131a","#17181c"],
 "#17181c"],
 "Sporting":["deitadas",["#0a7a45","#f7f7f2"],
 "#17181c"],
 "Fiorentina":["lisa",["#5b2d8e","#f7f7f2"],
 "#5b2d8e"],
 "Newcastle":["listras",["#17181c","#f7f7f2"],
 "#17181c"]};
const uniforme=c=>UNIFORMES[clubs[c]||c]||['lisa',['#177857','#f7f7f2'],'#f7f7f2'],TINTA='#10243a',desenhos=new Map();
function emPixels(nome,w,h,pintar){
 if(!desenhos.has(nome)){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');pintar((a,b,l,t,cor)=>{x.fillStyle=cor;x.fillRect(a,b,l,t)});desenhos.set(nome,c.toDataURL())}
 return desenhos.get(nome)
}
// Corpo de 36 × 40 pontos, em dois quadros: parado e passo.
function corpo(clube){
 const [tipo,cor,calcao]=uniforme(clube);
 const ponto=(x,y)=>tipo==='listras'?cor[Math.floor((x+1)/3)%2]:tipo==='tricolor'?[cor[0],cor[0],cor[1],cor[2],cor[2],cor[1]][(x+2)%6]:tipo==='deitadas'?cor[Math.floor((y+1)/4)%cor.length]:tipo==='faixa'?Math.abs(x-8-(y-9)*.95)<2.6?cor[1]:cor[0]:tipo==='peito'?y>=8&&y<10?cor[1]:y>=11&&y<13?cor[2]:cor[0]:cor[0];
 return emPixels('corpo '+(clubs[clube]||clube),72,40,r=>[0,36].forEach((o,passo)=>{
  const p=(x,y,l,t,c)=>r(o+x,y,l,t,c),alt=passo?4:0;
  // contorno
  p(8,1,20,22,TINTA);p(3,3,6,18-passo,TINTA);p(27,3,6,18+passo-1,TINTA);p(8,21,20,8,TINTA);p(10,28,7,11-alt,TINTA);p(19,28,7,11,TINTA);p(8,36-alt,9,4,TINTA);p(19,36,9,4,TINTA);
  // camisa, mangas, calção, meias e chuteiras
  for(let y=2;y<21;y++)for(let x=0;x<18;x++)p(9+x,y,1,1,ponto(x,y));
  const manga=['listras','tricolor','peito','faixa','lisa'].includes(tipo)?()=>cor[0]:y=>ponto(0,y);
  for(let y=4;y<20;y++){if(y<20-passo)p(4,y,4,1,manga(y));if(y<19+passo)p(28,y,4,1,manga(y))}
  p(4,17-passo,4,2,cor[1]);p(28,17,4,2,cor[1]);p(14,2,8,2,tipo==='lisa'?cor[1]:cor[cor.length-1]===cor[0]?cor[1]:cor[1]);
  p(9,19,18,1,'#0000002e');p(24,4,3,15,'#00000024');
  p(9,22,18,6,calcao);p(17,25,2,4,TINTA);p(24,22,3,6,'#00000024');
  p(11,29,5,7-alt,cor[0]);p(20,29,5,7,cor[0]);p(11,30,5,1,cor[1]);p(20,30,5,1,cor[1]);
  p(9,37-alt,7,2,'#f7f7f2');p(20,37,7,2,'#f7f7f2')
 }))
}
// Arquibancada cheia, em dois tons do próprio gramado, para não disputar atenção com os quatro jogadores.
function torcida(){
 let n=77;const sorte=()=>(n=n*16807%2147483647)/2147483647;
 return emPixels('torcida',190,56,r=>{
  r(0,0,190,56,'#24592e');
  for(let l=0;l<8;l++)for(let i=0;i<48;i++){const x=i*4+(l%2?2:0)-1,y=l*7+Math.floor(sorte()*2);if(sorte()<.9){r(x,y+3,4,4,'#1e4d27');r(x+1,y,2,3,'#1e4d27')}}
 })
}
