function art(canvas,type){
let W=canvas.width=type==='hero'?540:100,H=canvas.height=type==='hero'?112:76,c=canvas.getContext('2d'),seed=9563;
const rnd=()=>((seed=seed*16807%2147483647)/2147483647),r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},l=(x,y,a,b,k,t=1)=>{let n=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let j=0;j<=n;j++)r(x+(a-x)*j/n,y+(b-y)*j/n,t,t,k)},e=(x,y,a,b,k)=>{for(let j=-b;j<=b;j++){let u=Math.round(a*Math.sqrt(1-j*j/b/b));r(x-u,y+j,u*2+1,1,k)}},p=(v,k)=>{for(let y=0;y<H;y++){let z=[];for(let a=0;a<v.length;a++){let [x1,y1]=v[a],[x2,y2]=v[(a+1)%v.length];if((y1>y)!=(y2>y))z.push(x1+(x2-x1)*(y-y1)/(y2-y1))}z.sort((a,b)=>a-b);for(let i=1;i<z.length;i+=2)r(z[i-1],y,Math.max(1,z[i]-z[i-1]),1,k)}};
const ink='#10243a',wh='#fffdec',gold='#ffce30',mint='#50e6ac';
if(type==='hero'){
let grad=c.createLinearGradient(0,0,0,78);['#419edd','#74d3f6','#ffe9a6','#ffb367'].forEach((k,i)=>grad.addColorStop(i/3,k));r(0,0,W,H,grad);
e(409,36,24,24,'#ffdc79');e(409,36,20,20,'#fff8bd');
for(let i=0;i<20;i++){let x=rnd()*W,y=4+rnd()*42;for(let j=0;j<5;j++)r(x+rnd()*24,y-j*2,Math.floor(rnd()*35)+4,2,j<1?'#ffe1a6':'#fff6d2')}
for(let [x,y] of [[369,19],[377,15],[381,22],[394,13],[453,26],[459,24]]){l(x-2,y-1,x,y,'#2e6373');l(x,y,x+2,y-1,'#2e6373')}
for(let x=0;x<W;x++){
 let y=54+Math.cos(x/17)*5+Math.sin(x/7)*2-21*Math.exp(-(((x-349)/20)**2))-28*Math.exp(-(((x-463)/11)**2))-16*Math.exp(-(((x-315)/26)**2));
 r(x,y,1,48,'#549fa1');r(x,y+8+3*Math.sin(x/6),1,45,'#2e8383');r(x,60+6*Math.sin(x/14)+2*Math.cos(x/4),1,39,'#216469')
}
for(let i=0;i<115;i++){let x=218+rnd()*329,y=48+rnd()*17,w=2+Math.floor(rnd()*5);r(x,y,w,25,'#40848b');r(x,y,w/2,24,'#89b7ac');for(let b=1;b<13;b+=3)r(x,y+b,1,1,wh)}
function tower(x,y,s){let sz=s?2:1;for(let j=0;j<2;j++){l(x-2+j*4,y,x-5+j*10,79,ink,2);l(x-1+j*4,y,x-4+j*10,79,'#62899a')}for(let k=y;k<64;k+=6){l(x-3,k,x+4,k+6,ink);l(x+4,k,x-3,k+6,ink)}
 r(x-13,y-8,29,15,ink);r(x-12,y-7,27,12,'#496378');for(let j=0;j<3;j++)for(let u=0;u<7;u++){r(x-11+u*4,y-6+j*4,3,3,'#ffe691');r(x-11+u*4,y-6+j*4,3,2,wh)}}
tower(303,24);tower(492,18);
for(let x=0;x<W;x++){
 let t=Math.abs(x-396)/150,y=58-19*t*t,b=85-10*t*t;
 r(x,y,1,48,'#0b3444');r(x,y,1,2,'#dbeada');r(x,y+2,1,3,'#84aab7');r(x,y+6,1,2,'#132d42');
 if(x%7===0)l(x,y+1,x+3,y+9,'#48677b');
 for(let j=y+9;j<b;j+=1.1)r(x,j,1,1,['#155b5c','#268774','#f7d958','#3ea689','#ecfcde','#112d45','#117769','#165965'][Math.floor(rnd()*8)]);
 r(x,y+15,1,2,'#0b3947');r(x,y+15,1,1,'#9dbeab');r(x,b-2,1,2,'#ffcb54');r(x,b,1,1,'#06444c')
}
e(396,106,181,21,'#7dd343');for(let i=0;i<12;i++)l(294+i*19,86,246+i*28,111,'#55b64f',8);
e(396,100,21,6,'#d9f3a0');e(396,100,19,5,'#65bc47');l(396,86,396,111,wh);l(299,87,493,87,'#d9f3a0');l(300,87,239,110,wh);l(493,87,539,108,wh);
for(let i=0;i<620;i++){let x=rnd()*W,y=108-24*Math.pow(Math.abs(x-402)/126,1.7)+11*rnd();let k=['#09293a','#10404a','#126950','#0b3443','#0d3941'][i%5];e(x,y,2,2,k);e(x,y+6,4,5,k);if(i%4===0)l(x,y+4,x-5,y-5,k,2)}
function flag(x,y,w,h,dir){l(x,y,x-dir*8,y+54,ink,2);for(let j=0;j<w;j++){let v=y+Math.sin(j/6)*3+j*.12,dx=x+j*dir;let green=j%30<17?'#008859':'#00af65';r(dx,v,1,h,green);let a=1-Math.abs(j-w/2)/(w*.43);if(a>0)r(dx,v+h/2-a*h*.39,1,h*.78*a,gold);if(Math.abs(j-w/2)<h*.21){let q=Math.sqrt((h*.21)**2-(j-w/2)**2);r(dx,v+h/2-q,1,2*q,'#15468a');r(dx,v+h/2,1,1,wh)}}}
flag(270,58,33,21,1);flag(528,44,48,30,-1);flag(470,77,26,16,-1);flag(327,83,23,14,1)
return}
function star(x,y,a,k){r(x-a,y,2*a+1,1,k);r(x,y-a,1,2*a+1,k);r(x-1,y-1,3,3,k)}
function ball(x,y,a=9){e(x,y,a+1,a+1,ink);e(x,y,a,a,'#aec7dc');e(x-1,y-2,a-1,a-2,wh);for(let j=0;j<5;j++){let t=j*Math.PI*2/5-1.55,u=Math.cos(t),v=Math.sin(t);l(x,y,x+u*a,y+v*a,ink);e(Math.round(x+u*(a-1)),Math.round(y+v*(a-1)),Math.floor(a*.24),Math.floor(a*.21),ink)}e(x,y,Math.round(a*.36),Math.round(a*.32),ink)}
function pin(x,y,k){p([[x-9,y+3],[x+10,y+3],[x,y+19]],ink);e(x,y,10,10,ink);e(x,y,8,8,k);p([[x-7,y+3],[x+8,y+3],[x,y+15]],k);e(x,y,4,4,ink);e(x,y,2,2,wh)}
e(50,66,31,3,'rgba(16,36,58,.20)');
function craque(x,y,cor,pele,cabelo){
 e(x,y+9,11,8,ink);r(x-11,y+8,23,8,ink);e(x,y+10,9,7,cor);r(x-9,y+10,19,4,cor);
 r(x-6,y+7,2,7,wh);r(x+5,y+7,2,7,wh);r(x-3,y+2,7,5,ink);r(x-2,y+3,5,3,pele);
 e(x,y-4,9,10,ink);e(x,y-4,7,8,pele);r(x-6,y-11,13,4,cabelo);r(x-7,y-9,3,5,cabelo);r(x+5,y-9,3,4,cabelo);
 r(x-4,y-4,2,2,ink);r(x+3,y-4,2,2,ink);r(x-1,y,3,1,ink)
}
function pergunta(x,y){
 r(x-5,y-8,10,3,wh);r(x-7,y-6,4,5,wh);r(x+4,y-6,4,7,wh);r(x,y-1,6,4,wh);r(x-2,y+1,4,5,wh);r(x-2,y+8,4,4,gold)
}
if(type===5){
 craque(26,30,mint,'#bb7242',ink);craque(74,30,mint,'#ffc58a','#854630');
 e(49,35,21,21,ink);e(49,35,18,18,'#41888d');e(49,35,16,16,'#bdebf1');e(49,35,14,14,ink);
 l(62,49,77,63,ink,7);l(64,51,77,63,gold,4);l(66,51,78,62,wh,1);
 pergunta(49,34);star(31,11,3,wh);star(70,10,4,gold);ball(28,55,9)
}
if(type===6){
 for(const [x,y,a,b] of [[28,23,70,23],[28,23,28,52],[70,23,70,52],[28,52,70,52]]){
  l(x-3,y-3,a-3,b-3,ink,7);l(x-1,y-1,a-1,b-1,wh,3)
 }
 for(const [x,y,t,h] of [[28,22,'#24c783','#0b8567'],[71,22,gold,'#d78021'],[28,52,'#b890ff','#815dc4'],[71,52,'#ff7559','#ca443e']]){
  r(x-12,y-12,25,26,ink);r(x-10,y-10,21,22,h);r(x-10,y-10,21,19,t);r(x-9,y-9,19,2,wh);
  e(x,y-3,4,4,ink);e(x,y+6,7,4,ink);r(x-7,y+7,15,3,h)
 }
 ball(49,37,12);star(10,34,3,wh);star(90,17,3,wh)
}
if(type===7){
 craque(25,43,gold,'#ffbc84','#713528');craque(75,43,mint,'#ad6038',ink);
 p([[30,58],[30,46],[37,41],[44,39],[38,32],[38,18],[44,12],[56,12],[62,18],[62,32],[56,39],[64,41],[71,46],[71,64],[30,64]],ink);
 r(33,48,4,12,'#415574');r(64,48,4,12,'#415574');r(42,19,3,7,'#415574');
 pergunta(50,28);star(21,18,4,wh);star(73,13,4,gold);ball(50,56,10)
}
if(type===0){
 r(22,10,54,56,ink);r(24,12,50,49,'#304667');r(25,13,48,47,'#d2ffe8');
 for(let i=0;i<9;i++){let x=25+i%3*16,y=13+Math.floor(i/3)*16;r(x,y,16,16,ink);r(x+1,y+1,14,14,[0,4,8].includes(i)?'#12ae77':'#8edcbd');r(x+1,y+1,14,2,'#dcffdb');r(x+1,y+13,14,2,'#529c91');if([0,4,8].includes(i)){l(x+3,y+7,x+6,y+10,wh,2);l(x+6,y+10,x+11,y+5,wh,2)}}
 ball(72,52,13);star(15,24,3,wh);star(82,17,4,gold)
}
if(type===1){
 const shirt=[[37,9],[44,9],[46,12],[54,12],[56,9],[63,9],[78,15],[86,30],[71,38],[67,33],[67,65],[33,65],[33,33],[29,38],[14,30],[22,15]];
 p(shirt,ink);p(shirt.map(([x,y])=>[50+(x-50)*.92,36+(y-36)*.91]),gold);
 p([[35,23],[40,34],[40,56],[61,56],[65,27],[65,62],[35,62]],'#ed8a25');r(37,11,5,3,wh);l(24,17,34,13,wh,2);l(60,12,75,18,wh,2);
 for(let i of [0,1]){let x=i?72:17;l(x,i?33:27,x+10,i?27:33,'#007956',3)}
 p([[39,10],[46,11],[54,11],[61,10],[58,17],[50,21],[42,17]],'#008856');p([[42,10],[58,10],[55,15],[50,17],[45,15]],ink);
 r(42,28,5,20,ink);r(39,30,5,4,ink);r(50,28,12,20,ink);r(54,32,4,12,gold);star(13,46,3,wh);star(79,13,3,wh)
}
if(type===2){
 for(let j=0;j<55;j+=5){let x=21+j,y=52+7*Math.sin(j*.18);l(x,y,x+2,52+7*Math.sin((j+2)*.18),ink,2)}
 pin(24,28,'#ff645b');pin(74,20,gold);ball(52,46,16);star(40,15,3,wh);star(79,48,3,wh)
}
if(type===3){
 for(let [x,y,k,d,m] of [[35,30,'#fc6859','#be3533','7'],[63,28,'#ffe245','#eb8b28','9'],[50,46,'#2dc698','#058c79','10']]){
 e(x,y,19,19,ink);e(x,y,17,17,d);e(x-1,y-2,16,14,k);e(x,y-1,12,12,ink);e(x,y-1,11,11,wh);r(x-11,y-12,6,2,wh);
 if(m==='10'){r(x-6,y-6,3,11,ink);r(x-8,y-5,3,2,ink);r(x-1,y-6,8,11,ink);r(x+2,y-4,2,7,wh)}
 else{r(x-5,y-7,10,3,ink);if(m==='7')l(x+3,y-4,x-2,y+4,ink,3);else{r(x-5,y-6,3,6,ink);r(x-5,y-1,10,3,ink);r(x+2,y-6,3,11,ink);r(x-4,y+4,8,2,ink)}}}
 star(17,51,3,wh);star(82,44,4,wh)
}
if(type===4){
 for(let x of [20,60]){r(x,14,20,17,ink);e(x+10,29,10,9,ink);e(x+10,29,8,7,gold);r(x+2,16,16,14,gold);e(x+10,28,5,5,ink);r(x+5,19,10,9,ink);r(x+7,21,6,8,'#ff9c74')}
 r(44,36,12,21,ink);r(46,38,8,17,gold);r(48,38,3,17,wh);
 for(let j=0;j<2;j++)p([[30+2*j,9+2*j],[70-2*j,9+2*j],[67-2*j,29],[62-2*j,38],[55-j,44-j],[45+j,44-j],[38+2*j,38],[33+2*j,29]],j?gold:ink);
 p([[61,14],[66,14],[63,30],[58,38],[52,41],[58,32]],'#e9861e');r(29,8,42,7,ink);r(31,10,38,3,'#ffe664');r(34,10,21,2,wh);l(36,17,39,29,wh,3);star(50,26,6,wh);r(38,51,24,6,ink);r(40,52,20,3,gold);r(34,56,32,10,ink);r(37,58,26,5,'#39465a');r(43,58,14,5,gold);star(12,30,3,wh);star(78,9,4,wh);star(74,45,3,gold)
}
}
