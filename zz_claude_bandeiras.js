// Bandeira da nacionalidade ao lado do nome do jogador, em todos os jogos, na ficha e no acervo. A função bandeiras(id) está em escudos.js.
// Como acha o nome: toda foto traz o número do jogador (data-j). A partir dela, dentro do mesmo cartão, procura o texto que é o nome desse número na base. Jogo novo que use foto() já ganha a bandeira. Nome sem foto: ponha data-j no próprio elemento do nome.
// Onde a bandeira daria a resposta, ela espera. Jogo novo com segredo de país: ponha a regra dele em ESPERA.
const ESPERA=(()=>{
 const PAIS=new Set(['país de origem','Copa do Mundo','liga do exterior','clube do exterior','clube e país','clube daqui e de lá','cidade natal','outra seleção']);
 const tema=i=>PAIS.has(window.DADOS_NOVOS?.['motores-infiltrado']?.TEMAS?.[i]?.ch),fim=()=>!!s.done;
 // Cada regra diz se já pode mostrar. el é a foto; quem não está aqui mostra sempre.
 return {
  carreira:fim,companheiros:fim,
  // Na Peneira, que divide o endereço com O Infiltrado, só no fim: há régua de Copa do Mundo pelo Brasil.
  infiltrado:()=>!nv||fim(),
  conexoes:el=>!!el.closest('.joined'),
  // A pergunta é um país: quem jogou na Itália?
  'campo-minado':()=>fim()||g.q?.[0]!=='p',
  // Tema de país ou de estrangeiro: só quando a rodada fecha.
  duvido:el=>fim()||s.fase==='placar'||!['cp','cg'].includes(g.rodadas?.[s.i]?.tema?.[0]),
  'quantos-sao':()=>fim()||!g.l&&!tema(g.t),'agente-duplo':()=>fim()||!tema(g.a)&&!tema(g.b),
  // O tema é o segredo.
  'tema-secreto':el=>fim()||!!el.closest('[data-a="prova"]'),
  portaria:()=>fim()||!g.blocos?.some(b=>tema(b.t)),
  // As frases da mesa falam de país e de seleção.
  coletiva:el=>fim()||!!el.closest('[data-a="prova"]'),
  'modo-resenha':fim,
  // Entre os pedidos há "jogou na Itália" e "é estrangeiro".
  'o-professor-quer':fim,'troca-de-figurinha':fim,
  // Quando a cobrança pede um país, a bandeira espera o chute.
  'bate-onde':()=>fim()||s.aberto==null||!g.cantos[s.aberto][s.vez[s.aberto]].pede.some(([t])=>t>=DADOS_NOVOS['bate-onde'].clubes.length),
  // Um bilhete fala do estrangeiro, e outro pode falar de um país: a bandeira só entra com a resposta.
  vestiario:fim,
  // Duas das seis colunas são países: a bandeira ao lado do nome daria a dica.
  'stop-da-resenha':fim,
  // Há pedidos de nacionalidade ("é argentino"): a bandeira só aparece quando a rodada fecha.
 'duelo-lado-b':()=>fim()||s.fase==='mostra',
 // Na casa do campo só cabe o nome.
  'cerca-lourenco':el=>!el.closest('.dz-cel')
 }
})();
const semAcentoB=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
// Põe a bandeira presa à última palavra do nome, para as duas quebrarem de linha juntas. É bdi, e não span, para não pegar os estilos que os jogos dão aos seus spans.
function prender(no,b){
 const t=no.data,fim=t.trimEnd(),i=fim.lastIndexOf(' ')+1,x=document.createElement('bdi');x.className='nome-band';x.textContent=fim.slice(i);x.insertAdjacentHTML('beforeend',b);
 no.data=t.slice(0,i);no.after(x);if(fim.length<t.length)x.after(t.slice(fim.length));return x
}
function porBandeiras(raiz){
 if(typeof NACIONALIDADES==='undefined'||!isHB||!raiz?.querySelectorAll)return;
 const naTela=app.contains(raiz),regra=naTela&&k>=0?ESPERA[slugs[k]]:null;
 for(const el of [...(raiz.matches?.('[data-j]')?[raiz]:[]),...raiz.querySelectorAll('[data-j]')]){
  if(el.dataset.ok||el.closest('#results,.lista-palpite,.dica-vaga'))continue;
  const id=+el.dataset.j,b=bandeiras(id),p=byId[id];if(!b||!p){el.dataset.ok=1;continue}
  if(regra&&!regra(el))continue;
  // O nome está no mesmo cartão da foto; na ficha, é o título da janela.
  const casa=!el.matches('.retrato,.retrato-inteiro')?el:el.closest('.ficha-topo')?modal:el.closest('button,li,.pessoa,.cartao-f,.carta-f,.vaga-f,.cromo,.torcedor,.peso,.procurado,.figurinha,.partner,.ficha-ze,.bg-pessoa,.vagas-p>span,.carta,.quem')||el.parentElement;
  const w=document.createTreeWalker(casa,NodeFilter.SHOW_TEXT),nome=semAcentoB(p.n);let no=null;
  while(w.nextNode()){const x=w.currentNode;if(semAcentoB(x.data)===nome&&!x.parentElement.closest('.nome-band,.bandeiras,script,style')){no=x;break}}
  if(!no)continue;
  el.dataset.ok=1;const x=prender(no,b),c=casa===modal?modal:casa,r=x.getBoundingClientRect(),q=c.getBoundingClientRect();
  // Casa estreita: a bandeira desce para a linha de baixo em vez de sair do cartão.
  // Vale também para o nome cortado com reticências dentro do cartão: sem isso, a bandeira aparecia pela metade.
  const m=x.parentElement,corta=m.clientWidth&&m.scrollWidth>m.clientWidth&&getComputedStyle(m).textOverflow==='ellipsis';
  if(r.width&&(corta||r.right>q.right-1||r.left<q.left+1))x.classList.add('solta');
  acomodar(x)
 }
}
// A bandeira empurrou o ano, o clube ou o próprio nome para fora do cartão? A letra do nome diminui até caber.
function acomodar(x){
 const c=x.closest('.partner')||x.closest('button,li,.pessoa,.cartao-f,.cromo,.carta,.torcedor,.ga-gente'),n=x.parentElement;if(!c||n.tagName==='H2'||c.closest('dialog'))return;
 const partes=[...n.parentElement.querySelectorAll('b,small,span,em,.nome-band')].filter(e=>!e.closest('.bandeiras')&&e.textContent.trim()),sobra=()=>{const q=c.getBoundingClientRect();return q.height&&partes.some(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&(r.bottom>q.bottom+1||r.top<q.top-1||r.right>q.right+1||r.left<q.left-1)})};
 const antes=n.style.fontSize;for(let t=parseFloat(getComputedStyle(n).fontSize);t>11&&sobra();t-=.5)n.style.fontSize=t-.5+'px';
 // Não era culpa do nome: ele volta ao tamanho de antes.
 if(sobra())n.style.fontSize=antes
}
// As letras do site podem chegar depois do primeiro desenho, e o nome muda de largura.
document.fonts?.ready.then(()=>document.querySelectorAll('.nome-band').forEach(acomodar));
// Trechos que os jogos trocam sem refazer a tela, e as janelas.
if(isHB)new MutationObserver(l=>{const v=new Set();for(const m of l)for(const n of m.addedNodes)if(n.nodeType===1&&n.isConnected)v.add(n);v.forEach(porBandeiras)}).observe(document.body,{childList:true,subtree:true});
