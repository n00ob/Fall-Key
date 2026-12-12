
const C='fallkey-v12',APP=['./','./index.html','./manifest.json','./icon-180.png','./icon-512.png','./transkun.js'];

self.addEventListener('install',e=>{
    e.waitUntil(
        caches.open(C).then(c=>
            Promise.allSettled(
                APP.map(u=>c.add(new Request(u,{cache:'reload'})))
            )
        )
    );
    self.skipWaiting();
});

self.addEventListener('activate',e=>
    e.waitUntil(
        caches.keys()
        .then(ks=>Promise.all(
            ks.filter(k=>k!==C).map(k=>caches.delete(k))
        ))
        .then(()=>self.clients.claim())
    )
);

self.addEventListener('fetch',e=>{
    const r=e.request;
    if(r.method!=='GET')return;

    const same=new URL(r.url).origin===location.origin;

    if(same){
        e.respondWith(
            fetch(r,{cache:'no-cache'})
            .then(res=>{
                if(res.ok){
                    const cl=res.clone();
                    caches.open(C).then(c=>c.put(r,cl));
                }
                return res;
            })
            .catch(()=>caches.match(r))
        );
        return;
    }

    e.respondWith(
        caches.match(r).then(h=>
            h||fetch(r).then(res=>{
                if(res.ok){
                    const cl=res.clone();
                    caches.open(C).then(c=>c.put(r,cl)).catch(()=>{});
                }
                return res;
            })
        )
    );
});
