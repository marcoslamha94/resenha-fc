// Fotos dos jogadores. O índice (zz_claude_fotos.js) sai do zz_claude_ligar_fotos.py, que liga pelo identificador, nunca pelo nome.
// Antes da resposta, só o rosto: a camisa poderia entregar o clube.
const TEM_FOTOS=typeof FOTOS!=='undefined',CREDITOS_FOTOS={},EXT_FOTO=['webp','jpg','png'],BASE_FOTO=isHB?'h':isEl?'el':'ca';
// Cada base tem numeração própria. As fotos usam o número da base histórica.
// Estas fotos já nasceram em preto e branco (ou são desenho). Quem é dono delas aparece com a silhueta. A lista vem do índice (pb); a daqui só vale se o índice for antigo.
const SEM_COR=new Set(TEM_FOTOS&&FOTOS.pb||[2583,2630,2686,2704,2730,2817,2820,3174,3374,3407,3420,3442,3569,3679,4100,4192,4707,4763,5251,5552,6170,7129,7931,7994,8394,8867,9013,9515,10106,10159,10290,10370,10699]);
const numeroFoto=(id,base=BASE_FOTO)=>{if(base==='h')id=UNIDOS[id]||id;const h=!TEM_FOTOS?0:base==='h'?(FOTOS.h[id]?id:0):FOTOS[base][id]||0;return SEM_COR.has(h&&+(FOTOS.n[h]||h))?0:h};
const arquivoFoto=h=>'fotos/'+(FOTOS.n[h]||h)+'.'+EXT_FOTO[FOTOS.h[h][0]];
// Rostos sem fundo, recortados da foto atual pelo zz_claude_recortar_rostos.py. Ficam em outra pasta porque o app guarda a imagem antiga pelo endereço. A lista vem do índice (r2).
const ROSTO_NOVO=Object.fromEntries((TEM_FOTOS&&FOTOS.r2||[]).map(i=>[i,'v2/'+i]));
function semFoto(img){const el=img.parentElement;el.classList.remove('tem');img.remove()}
// modo "aberta": busto em cores, para quem já foi revelado. Modo "jogo": só o rosto, sem a camisa. Sempre em cores.
// Fotos em que a camisa tem cor, mas a pele quase não tem: só com o rosto, pareceriam em preto e branco. Durante a partida vale a silhueta. Hoje nenhuma: a do 2810 foi trocada por uma em cor (Lote 18).
const ROSTO_SEM_COR=new Set([]);
// recorte: [x, y, lado] no lugar do recorte do índice, para quem precisa de um rosto mais fechado.
function foto(id,modo='aberta',base,tamanho='',recorte){
 const n=numeroFoto(id,base),h=modo==='jogo'&&ROSTO_SEM_COR.has(n)?0:n,f=h?FOTOS.h[h]:[],c=h&&recorte||(modo==='aberta'?f.slice(2,5):f.slice(5));
 // data-j: de quem é, pelo número da base histórica. É por ele, e nunca pelo nome, que a bandeira encontra o jogador.
 const dono=(base||BASE_FOTO)==='h'&&id>0?' data-j="'+(UNIDOS[id]||id)+'"':'';
 if(c.length<3)return '<i class="retrato '+tamanho+'"'+dono+'></i>';
 const p=n=>+(n/c[2]*100).toFixed(1)+'%';
 return '<i class="retrato tem '+(modo==='jogo'?'so-rosto ':'')+tamanho+'"'+dono+'><img alt="" loading="lazy" decoding="async" draggable="false" src="'+arquivoFoto(h)+'" style="width:'+p(1000)+';height:'+p(f[1])+';left:'+p(-c[0])+';top:'+p(-c[1])+'" onerror="semFoto(this)"></i>'
}
// Foto e texto lado a lado, para as listas.
const pessoa=(id,texto,modo,base)=>'<div class="pessoa">'+foto(id,modo,base)+'<div>'+texto+'</div></div>';
// Alto da ficha: foto, dados e crédito. Foto com mais de uma pessoa em destaque, ou de longe, aparece inteira.
function fotoFicha(id,nome,texto='',base){
 const h=numeroFoto(id,base),f=h&&FOTOS.h[h],inteira=f&&f.length<5;
 const img=inteira?'<span class="retrato-inteiro"'+((base||BASE_FOTO)==='h'?' data-j="'+(UNIDOS[id]||id)+'"':'')+'><img alt="Foto de '+esc(nome)+'" decoding="async" src="'+arquivoFoto(h)+'" style="aspect-ratio:1000/'+f[1]+'" onerror="this.parentElement.remove()"></span>':foto(id,'aberta',base,'grande').replace('alt=""','alt="Foto de '+esc(nome)+'"').replace('loading="lazy" ','');
 if(h)creditoFoto(h);
 return '<div class="ficha-topo">'+img+'<div>'+(texto?'<p>'+texto+'</p>':'')+'<small class="credito-foto" '+(h?'data-foto="'+h+'">Foto':'>Sem foto na base')+'</small></div></div>'
}
const lotesFoto={};
function creditoFoto(h){
 const n=Math.floor(h/FOTOS.lote);
 (lotesFoto[n]??=new Promise((ok,erro)=>{const t=document.createElement('script');t.src='fotos/creditos/'+n+'.js';t.onload=ok;t.onerror=()=>{delete lotesFoto[n];erro()};document.head.append(t)})).then(()=>{
  const el=modal.querySelector('[data-foto="'+h+'"]'),c=CREDITOS_FOTOS[n]?.[h];if(!el||!c)return;
  const [fonte,url,direitos,licenca,autor]=c,recorte=FOTOS.h[h].length>=5&&licenca?' · recorte':'';
  el.innerHTML='Foto: '+(autor?esc(autor)+' · ':'')+link(url,fonte)+(direitos?' · '+(licenca?link(licenca,direitos):esc(direitos.replace(/\.$/,''))):'')+recorte
 }).catch(()=>{})
}
function fontesFotos(){
 if(!TEM_FOTOS)return '';
 return '<h3>Fotos dos jogadores</h3><p>'+fmt(FOTOS.total)+' fotos, ligadas pelo identificador do atleta em cada fonte: '+Object.entries(FOTOS.fontes).map(([n,v])=>n+' ('+fmt(v)+')').join(', ')+'. As do Elencando vêm, na maioria, dos sites oficiais dos clubes. A ficha de cada jogador traz a origem e os direitos da foto. '+fmt(FOTOS.livres)+' têm licença livre ou domínio público. As outras pertencem aos clubes, às ligas, aos fotógrafos e aos sites de origem.</p><p>Quem não tem foto aparece com uma silhueta. Durante a partida, a foto mostra só o rosto, para a camisa não entregar o clube.</p>'
}
