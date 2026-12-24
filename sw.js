/* A lista é gerada por pwa_build.py. O escopo separa instalações no mesmo domínio. */
importScripts('./pwa-lista.js');
const raiz = self.registration.scope;
const prefixo = 'resenha-fc:' + new URL(raiz).pathname + ':';
const principal = prefixo + 'app-' + self.PACOTE.versao;
const imagens = prefixo + 'midia-' + self.PACOTE.versao;
const index = new URL('index.html',raiz).href;
// O servidor redireciona index.html para a raiz. Uma resposta redirecionada
// no cache não pode atender a uma navegação iniciada pelo ícone do app.
const arquivos = new Set(self.PACOTE.arquivos.map(path => path==='index.html' ? raiz : new URL(path,raiz).href));

// Não ativar uma versão incompleta. Completa, ela assume na hora (pedido do Marcos, 24/12/2026): quem está jogando continua na página aberta, e a próxima visita, o F5 ou o botão Atualizar já trazem a nova.
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache = await caches.open(principal);
 const fila = Array.from(arquivos);
 async function baixar() {
  while (fila.length) {
   const url = fila.shift();
   const r = await fetch(url,{cache:'no-cache',credentials:'same-origin'});
   if (!r.ok || (url===raiz ? r.redirected : /text\/html/i.test(r.headers.get('content-type')||'')))
    throw new Error('Arquivo ausente no pacote: '+url);
   await cache.put(url,r);
  }
 }
 await Promise.all(Array.from({length:5},baixar));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const chaves = await caches.keys();
 await Promise.all(chaves.filter(key=>key.startsWith(prefixo)&&key!==principal&&key!==imagens).map(key=>caches.delete(key)));
 await self.clients.claim();
})()));

async function pacote(url) {
 const cache = await caches.open(principal);
 const salvo = await cache.match(url);
 if (salvo) return salvo;
 const r = await fetch(url,{cache:'no-cache'});
 if(r.ok) await cache.put(url,r.clone()).catch(()=>{});
 return r;
}

// Fotos, escudos e créditos são guardados à medida que aparecem. O limite só
// vale para esta mídia. O histórico das partidas continua no armazenamento local.
let pendentes=0,limpeza=Promise.resolve();
async function gravar(cache,req,r) {
 await cache.put(req,r);
 if(++pendentes<32)return;
 pendentes=0;
 limpeza=limpeza.catch(()=>{}).then(async()=>{
  const keys=await cache.keys();
  if(keys.length>480)await Promise.all(keys.slice(0,keys.length-448).map(k=>cache.delete(k)));
 });
 await limpeza;
}
self.addEventListener('fetch', event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(raiz)||req.headers.has('range'))return;
 const url=new URL(req.url);
 url.search='';url.hash='';
 if(req.mode==='navigate'&&(url.href===raiz||url.href===index)) {
  event.respondWith(pacote(raiz));
 }else if(arquivos.has(url.href)){
  event.respondWith(pacote(url.href));
 }else if(/^(escudos|fotos|zz_claude_rostos)\//.test(url.href.slice(raiz.length))&&(req.destination==='image'||req.destination==='script')){
  const salvar=[];
  const resposta=(async()=>{
   const cache=await caches.open(imagens);
   const anterior=await cache.match(req);
   if(anterior)return anterior;
   const r=await fetch(req);
   if(r.ok && !r.redirected && /^(image\/|(?:text|application)\/javascript)/i.test(r.headers.get('content-type')||''))salvar.push(gravar(cache,req,r.clone()));
   return r;
  })();
  event.respondWith(resposta);
  event.waitUntil(resposta.then(()=>Promise.all(salvar)).catch(()=>{}));
 }
});
