// Escudos dos dez sul-americanos. Ficam fora do clubes.js, que é refeito pelo importar_escudos.py e serve para nomear os clubes brasileiros.
// O último campo é o país: homônimo de outro país (Nacional do Paraguai, River Plate do Uruguai) não herda o escudo.
const ESCUDOS_SUL={"Boca Juniors":["../../escudos/zz_claude_sul_bocajuniors.svg","https://github.com/JoseArroyave/football-logos/blob/5ab11fed47427b3003f4b276554491fe683387b1/logos/argentina/Boca_Juniors.svg","Marca do clube · arquivo do football-logos.cc, sem licença livre confirmada","football-logos.cc","ARG"],"River Plate":["../../escudos/zz_claude_sul_riverplate.svg","https://github.com/JoseArroyave/football-logos/blob/5ab11fed47427b3003f4b276554491fe683387b1/logos/argentina/River_Plate.svg","Marca do clube · arquivo do football-logos.cc, sem licença livre confirmada","football-logos.cc","ARG"],"Independiente":["../../escudos/zz_claude_sul_independiente.svg","https://github.com/JoseArroyave/football-logos/blob/5ab11fed47427b3003f4b276554491fe683387b1/logos/argentina/Independiente.svg","Marca do clube · arquivo do football-logos.cc, sem licença livre confirmada","football-logos.cc","ARG"],"Racing":["../../escudos/zz_claude_sul_racing.svg","https://github.com/JoseArroyave/football-logos/blob/5ab11fed47427b3003f4b276554491fe683387b1/logos/argentina/Racing_Club.svg","Marca do clube · arquivo do football-logos.cc, sem licença livre confirmada","football-logos.cc","ARG"],"Estudiantes":["../../escudos/zz_claude_sul_estudiantes.svg","https://github.com/JoseArroyave/football-logos/blob/5ab11fed47427b3003f4b276554491fe683387b1/logos/argentina/Estudiantes_de_La_Plata.svg","Marca do clube · arquivo do football-logos.cc, sem licença livre confirmada","football-logos.cc","ARG"],"Peñarol":["../../escudos/zz_claude_sul_penarol.svg","https://github.com/JoseArroyave/football-logos/blob/5ab11fed47427b3003f4b276554491fe683387b1/logos/uruguay/Pe%C3%B1arol.svg","Marca do clube · arquivo do football-logos.cc, sem licença livre confirmada","football-logos.cc","URU"],"Nacional":["../../escudos/zz_claude_sul_nacional.svg","https://github.com/JoseArroyave/football-logos/blob/5ab11fed47427b3003f4b276554491fe683387b1/logos/uruguay/Nacional.svg","Marca do clube · arquivo do football-logos.cc, sem licença livre confirmada","football-logos.cc","URU"],"Olimpia":["../../escudos/zz_claude_sul_olimpia.svg","https://github.com/JoseArroyave/football-logos/blob/5ab11fed47427b3003f4b276554491fe683387b1/logos/paraguay/Olimpia.svg","Marca do clube · arquivo do football-logos.cc, sem licença livre confirmada","football-logos.cc","PAR"],"Colo-Colo":["../../escudos/zz_claude_sul_colocolo.png","https://github.com/JoseArroyave/football-logos/blob/5ab11fed47427b3003f4b276554491fe683387b1/logos/chile/Colo_Colo.svg","Marca do clube · arquivo do football-logos.cc, sem licença livre confirmada","football-logos.cc","CHI"],"Atlético Nacional":["../../escudos/zz_claude_sul_atleticonacional.svg","https://github.com/JoseArroyave/football-logos/blob/5ab11fed47427b3003f4b276554491fe683387b1/logos/colombia/Atl%C3%A9tico_Nacional.svg","Marca do clube · arquivo do football-logos.cc, sem licença livre confirmada","football-logos.cc","COL"]};
// Escudos com mais de 100 KB têm uma versão de 128 px. O clubes.js continua apontando para o arquivo original.
const LEVES={'../../escudos/3876.svg':'../../escudos/zz_claude_leve_3876.png','../../escudos/199.svg':'../../escudos/zz_claude_leve_199.png','../../escudos/csa.svg':'../../escudos/zz_claude_leve_csa.png','../../escudos/brasiliense.png':'../../escudos/zz_claude_leve_brasiliense.png'};
const escudoSul=(value,name)=>clubs[value]&&!GRADE_SUL.includes(value)?undefined:ESCUDOS_SUL[NOME_SUL[name]||name];
// Clubes do exterior e brasileiros menores: pelo código do clube na base ou, nas campanhas, por nome e país.
const foraDoLugar=(value,pais)=>{const f=typeof ESCUDOS_FORA==='undefined'?undefined:isHB&&clubs[value]?ESCUDOS_FORA.base[value]:ESCUDOS_FORA.campanhas[value+'|'+(pais||'')];return f&&'../../escudos/zz_claude_fora/'+f+'.webp'};
// Emblema de clube, liga, país ou seleção, sempre com o nome ao lado. É a função que todos os jogos usam. Como usar: zz_claude_emblemas/zz_claude_LEIAME.md.
// emblema('clube','c25') · emblema('clube','Nacional',{pais:'URU'}) · emblema('liga','Libertadores') · emblema('pais','Itália') · emblema('selecao','br',{rotulo:'Seleção Brasileira'})
// rotulo troca o texto; só a imagem: so:true. Sem emblema, sai só o nome. Só chame depois que o nome puder aparecer.
const EMB=typeof EMBLEMAS==='undefined'?{liga:{},pais:{},selecao:{},nomes:{},homonimos:{},base:{}}:EMBLEMAS;
const PASTA_EMB={liga:'zz_claude_ligas',pais:'zz_claude_paises',selecao:'zz_claude_selecoes'};
const ISO_SIGLA={ARG:'ar',BOL:'bo',BRA:'br',CHI:'cl',COL:'co',EQU:'ec',MEX:'mx',PAR:'py',PER:'pe',URU:'uy',VEN:'ve',USA:'us'};
const chaveEmblema=n=>String(n??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const codigoEmblema=(tipo,v)=>{const t=EMB[tipo],c=String(v??'');return t[c]?c:tipo!=='liga'&&t[c.toLowerCase()]?c.toLowerCase():tipo!=='liga'&&ISO_SIGLA[c]?ISO_SIGLA[c]:EMB.nomes[tipo==='liga'?'liga':'pais']?.[chaveEmblema(v)]};
const imagemEmblema=(src,classe,alt='')=>'<img width="28" height="28" class="badge-img'+(classe?' '+classe:'')+'" alt="'+esc(alt)+'" decoding="async" src="'+esc(src)+'" onerror="this.remove()">';
const baseClube=src=>{const b=EMB.base[src?.match(/zz_claude_fora\/(.+)\.webp$/)?.[1]];return b?'base-'+b:''};
// Clube pelo nome só vale se o nome for de um país só. Nome que existe em mais de um país precisa do país.
function codigoClube(v,pais){
 if(clubs[v])return v;
 const c=chaveEmblema(v),h=EMB.homonimos[c];
 return h?h[ISO_SIGLA[pais]||String(pais||'').toLowerCase()]:siglaPorNome.get(v)
}
function emblema(tipo,codigo,{rotulo,estilo='',pais='',so=false}={}){
 if(tipo==='clube'){
  const c=codigoClube(codigo,pais),nome=rotulo??(clubs[c]||codigo);
  if(!c)return clubeComEscudo(codigo,nome,estilo,pais);
  return clubeComEscudo(c,nome,estilo,pais)
 }
 const c=codigoEmblema(tipo,codigo);
 // Duas nacionalidades: as duas bandeiras, na ordem da base.
 if(!c&&tipo==='pais'&&String(codigo).includes(' / '))return String(codigo).split(' / ').map(p=>emblema('pais',p,{estilo,so})).join(' ');
 const d=c&&EMB[tipo][c],eCodigo=EMB[tipo][codigo]||tipo!=='liga'&&(ISO_SIGLA[codigo]||EMB[tipo][String(codigo).toLowerCase()]),nome=rotulo??(d&&eCodigo?d[0]:codigo);
 const img=d?imagemEmblema('../../escudos/'+PASTA_EMB[tipo]+'/'+(d[1]||c+'.webp'),(tipo==='pais'?'bandeira':'marca')+(d[2]?' base-'+d[2]:''),so?nome:''):'';
 return so?img:'<span class="emblema '+estilo+'">'+img+'<span>'+esc(nome)+'</span></span>'
}
// Bandeira do país do jogador, pelo número dele na base histórica. Elencando e caRtola têm outra numeração: lá não aparece. Sem nacionalidade cadastrada, não sai nada.
const bandeiras=id=>typeof NACIONALIDADES==='undefined'||!isHB||!NACIONALIDADES[id]?'':'<span class="bandeiras">'+NACIONALIDADES[id].split(' ').map(c=>emblema('pais',c,{so:true})).join('')+'</span>';
// Frase com o emblema antes. Sem emblema, fica só a frase.
const comEmblema=(tipo,codigo,html)=>emblema(tipo,codigo,{so:true}).replace(/ alt="[^"]*"/,' alt=""')+html;
// Cada sigla pertence à base escolhida. As campanhas usam os nomes dos clubes.
function clubeComEscudo(value, label, style='', pais=''){
 const name=clubs[value]||value;
 if(TIME.porNome.has(name)&&TIME.porNome.get(name)[4]!=='clube')return '<span class="club-badge '+style+'">'+TIME.selo(name)+'<span>'+esc(label??name)+'</span></span>';
 const canonical=name==='Red Bull Bragantino'?'Bragantino':name;
 const original=(ESCUDOS[canonical]||escudoSul(value,name))?.[0],src=LEVES[original]||original||foraDoLugar(value,pais)||TIME.arq(name)||TIME.semArquivo(name);
 const img=src?imagemEmblema(src,baseClube(src)):'';
 return '<span class="club-badge '+style+'">'+img+'<span>'+esc(label??name)+'</span></span>'
}
function creditosClubes(){
 return '<details class="credits"><summary>Escudos e créditos</summary><p>Os escudos identificam os clubes. A lista indica a procedência de cada arquivo e os créditos disponíveis.</p>'+Object.entries({...ESCUDOS,...ESCUDOS_SUL}).sort(([a],[b])=>a.localeCompare(b,'pt-BR')).map(([name,[src,url,rights,provider]])=>'<div class="row"><div>'+clubeComEscudo(name)+'<small>'+esc(rights)+'</small></div>'+link(url,provider==='Elencando'?'Elencando · fonte':'Fonte')+'</div>').join('')+(typeof ESCUDOS_FORA==='undefined'?'':'<div class="row"><div>Outros '+new Set([...Object.values(ESCUDOS_FORA.base),...Object.values(ESCUDOS_FORA.campanhas)]).size+' clubes, do exterior e do Brasil<small>Marca de cada clube. Quase todos os arquivos são do football-logos.cc, sem licença livre confirmada. '+(EMB.elencando||0)+' vieram do Elencando e '+(EMB.wikipedia||0)+' da Wikipédia, com a licença de cada um no cadastro</small></div>'+link('https://github.com/JoseArroyave/football-logos/tree/5ab11fed47427b3003f4b276554491fe683387b1/logos','Fonte')+'</div>')+'</details>'+creditosEmblemas()
}
function creditosEmblemas(){
 const n=t=>Object.keys(EMB[t]).length;if(!n('liga'))return '';
 const fl='https://github.com/JoseArroyave/football-logos/blob/5ab11fed47427b3003f4b276554491fe683387b1/logos/';
 return '<details class="credits"><summary>Ligas, competições, seleções e bandeiras</summary><p>Os emblemas identificam as competições e pertencem aos titulares. Os do Brasileirão e das outras ligas são os atuais, mesmo quando o jogo fala de um ano antigo. Nas Copas do Mundo, vale o emblema de cada edição.</p>'+
 Object.entries(EMB.liga).map(([c,d])=>'<div class="row"><div>'+emblema('liga',c).replace('decoding="async"','decoding="async" loading="lazy"')+'<small>football-logos.cc, sem licença livre confirmada</small></div>'+link(fl+d[3],'Fonte')+'</div>').join('')+
 '<div class="row"><div>'+n('selecao')+' seleções<small>Marca de cada federação. Arquivos do football-logos.cc, sem licença livre confirmada</small></div>'+link('https://github.com/JoseArroyave/football-logos/tree/5ab11fed47427b3003f4b276554491fe683387b1/logos','Fonte')+'</div><div class="row"><div>'+n('pais')+' bandeiras<small>Pacote flag-icons 7.9.0, de Panayiotis Lipiridis. Licença MIT</small></div>'+link('https://github.com/lipis/flag-icons','Fonte')+'</div></details>'
}
// Um seletor nativo preserva valor e eventos. O diálogo permite exibir imagens no celular.
function seletorClubes(id){
 const field=document.getElementById(id);
 if(!field||field.hidden)return;
 const wrap=document.createElement('button');
 wrap.type='button';wrap.className='club-select';wrap.setAttribute('aria-haspopup','dialog');
 const update=()=>{
  const op=field.selectedOptions[0];
  wrap.innerHTML=(field.value?clubeComEscudo(op.textContent):'<span>'+esc(op.textContent)+'</span>')+'<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  wrap.setAttribute('aria-label',field.getAttribute('aria-label')+' · '+op.textContent)
 };
 update();field.hidden=true;field.after(wrap);field.addEventListener('change',update);
 wrap.onclick=()=>{
  const options=[...field.options].filter(o=>o.value||id==='club');
  openBox(id==='club'?'Filtrar por clube':'Escolher campeão','<input type="search" placeholder="Buscar clube" aria-label="Buscar clube" id="team-search" autocomplete="off"><div class="team-options"></div>');
  const q=$('#team-search'),box=$('.team-options');
  function refresh(){
   const filtered=options.filter(o=>norm(o.text).includes(norm(q.value)));
   box.innerHTML=filtered.map(o=>'<button class="team-option" type="button" data-idx="'+o.index+'" '+(o.disabled?'disabled':'')+' aria-pressed="'+o.selected+'">'+(o.value?clubeComEscudo(o.text):esc(o.text))+(o.disabled?'<small>Já escolhido</small>':o.selected?icon('check'):'')+'</button>').join('')||'<p>Nenhum clube encontrado.</p>';
  }
  q.oninput=refresh;refresh();
  q.onkeydown=e=>{if(e.key==='Enter'||e.key==='ArrowDown'){e.preventDefault();const choices=box.querySelectorAll('button:enabled');if(choices.length===1&&e.key==='Enter')choices[0].click();else choices[0]?.focus()}};
  box.onclick=e=>{const op=e.target.closest('button[data-idx]');if(!op||op.disabled)return;field.selectedIndex=Number(op.dataset.idx);modal.close();field.dispatchEvent(new Event('change',{bubbles:true}));wrap.focus({preventScroll:true})};
  box.onkeydown=e=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return; e.preventDefault();const opts=[...box.querySelectorAll('button:enabled')],i=opts.indexOf(e.target);if(e.key==='ArrowUp'&&i===0){q.focus();return}opts[e.key==='Home'?0:e.key==='End'?opts.length-1:i+(e.key==='ArrowUp'?-1:1)]?.focus()};
  q.focus({preventScroll:true});
 }
}
