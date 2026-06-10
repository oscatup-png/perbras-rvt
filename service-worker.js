// ── Service Worker — Perbras RVT ──────────────────────────────
// Versão: incrementar ao atualizar o HTML para forçar novo cache
const CACHE = 'perbras-rvt-v1';

const FILES = [
  './Relatorio_Visita_Tecnica.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Instalação: guarda os arquivos em cache
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

// Ativação: remove caches antigos de versões anteriores
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Requisições: serve do cache primeiro (offline-first)
// Se não estiver em cache, tenta buscar na rede e salva para próxima vez
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        // Só salva respostas válidas (não erros)
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, clone));
        return response;
      }).catch(() => {
        // Sem rede e sem cache — retorna página offline genérica se necessário
        return new Response('Sem conexão. Abra o aplicativo novamente quando conectado.', {
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      });
    })
  );
});
