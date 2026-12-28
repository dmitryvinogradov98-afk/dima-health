
const CACHE_NAME = 'dima-health-v2.0';

const FILES = [
  './',
  './index.html',
  './manifest.json',
  './nutrition.js',
  './shopping.js',
  './calendar.js',
  './progress.js',
  './measurements.js',
  './photos.js',
  './macros.js',
  './foodcalculator.js',
  './products.js',
  './routine.js',
  './wellbeing.js',
  './weekly.js',
  './comparison.js',
  './backup.js',
  './recipe-macros.js',
  './food-editor.js',
  './interface.js'
];

self.addEventListener('install',event=>{

  event.waitUntil((async()=>{

    const cache = await caches.open(CACHE_NAME);

    await cache.addAll(
      FILES.map(path=>
        new Request(path,{cache:'reload'})
      )
    );

    await self.skipWaiting();

  })());
});

self.addEventListener('activate',event=>{

  event.waitUntil((async()=>{

    const names = await caches.keys();

    await Promise.all(

      names.filter(name=>
        name.startsWith('dima-health-') &&
        name!==CACHE_NAME
      ).map(name=>caches.delete(name))

    );

    await self.clients.claim();

  })());
});

self.addEventListener('fetch',event=>{

  const request = event.request;

  if(request.method!=='GET')return;

  const url = new URL(request.url);

  if(url.origin!==self.location.origin)return;

  if(!url.pathname.startsWith(
    new URL(self.registration.scope).pathname
  ))return;

  event.respondWith((async()=>{

    const cache = await caches.open(CACHE_NAME);

    try {

      const response = await fetch(
        request,{cache:'no-store'}
      );

      if(response.ok){

        try {

          await cache.put(
            request,response.clone()
          );

        } catch(e){}
      }

      return response;

    } catch(e){

      const saved = await cache.match(
        request,{ignoreSearch:true}
      );

      if(saved)return saved;

      if(request.mode==='navigate'){

        const fallback = await cache.match(
          './index.html'
        );

        if(fallback)return fallback;
      }

      return new Response(
        'Offline',
        {status:503}
      );
    }

  })());
});
