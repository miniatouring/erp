self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

function zielImBereich(ziel) {
  const bereich = self.registration.scope;
  const standard = new URL('./#pl', bereich).href;
  try {
    const z = new URL(ziel || './#pl', bereich).href;
    return z.startsWith(bereich) ? z : standard;
  } catch (fehler) { return standard; }
}

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (fehler) { d = { text: e.data ? e.data.text() : '' }; }
  const titel = d.titel || 'MINIATOURING – Produktion';
  const ziel = zielImBereich(d.ziel);
  e.waitUntil(self.registration.showNotification(titel, {
    body: d.text || 'Neue Meldung aus der Produktion',
    tag: d.tag || undefined,
    renotify: !!d.tag,
    requireInteraction: d.art === 'kontrolle' || d.art === 'freischalten',
    data: { ziel },
    lang: 'de',
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const ziel = zielImBereich(e.notification.data && e.notification.data.ziel);
  e.waitUntil((async () => {
    const bereich = self.registration.scope;
    const fenster = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const pl = fenster.find((f) => {
      try { return f.url.startsWith(bereich) && new URL(f.url).hash.toLowerCase() === '#pl'; } catch (fehler) { return false; }
    });
    if (pl) {
      try { await pl.focus(); } catch (fehler) {  }
      return;
    }
    await self.clients.openWindow(ziel);
  })());
});
