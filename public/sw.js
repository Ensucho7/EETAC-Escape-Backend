"use strict";
// Service worker mínim: fa la web instal·lable. Sempre va a la xarxa (les dades són en directe).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
