// Hors ligne : on sert la copie locale tout de suite, puis on la met à jour en arrière-plan.
// Une modification publiée apparaît donc à la deuxième ouverture de l'appli.
const PREFIXE="ml-chantier-", CACHE=PREFIXE+"v1";
const FICHIERS=["./","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FICHIERS)).then(()=>self.skipWaiting())));
// Ne supprime que les anciens caches de cette appli (les autres applis du même compte GitHub partagent le domaine)
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PREFIXE)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  const police=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(e.request.method!=="GET"||(u.origin!==location.origin&&!police))return;
  const cle=e.request.mode==="navigate"?"./":e.request;
  const reseau=caches.open(CACHE).then(c=>fetch(e.request,police?{}:{cache:"no-cache"}).then(async r=>{if(r.ok||r.type==="opaque")await c.put(cle,r.clone());return r}));
  e.waitUntil(reseau.catch(()=>{}));
  e.respondWith(caches.open(CACHE).then(c=>c.match(cle)).then(r=>r||reseau));
});
