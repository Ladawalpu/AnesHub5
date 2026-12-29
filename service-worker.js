// © 2026 Puladawal S. (puladawal.s@gmail.com) — MNST Hospital. All Rights Reserved. Unauthorized copying, redistribution, or modification of this application is prohibited without written permission.

const CACHE_NAME = 'aneshub-cache-v43';
const ASSETS = [
  './index.html',
  './anesth-cal.html',
  './anesth-drugs.html',
  './cpr-protocol.html',
  './airway-tip.html',
  './pre-anes-guideline.html',
  './clinical-guide.html',
  './anesdose/index.html',
  './anesdose/icons/calc.svg',
  './icons/syringe.png',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './images/ekg/normal.jpg',
  './images/ekg/bradycardia.jpg',
  './images/ekg/tachycardia.jpg',
  './images/ekg/af.jpg',
  './images/ekg/flutter.jpg',
  './images/ekg/pvc.jpg',
  './images/ekg/svt.jpg',
  './images/ekg/vt.jpg',
  './images/ekg/vf.jpg',
  './images/ekg/asystole.jpg',
  './images/ekg/avb1.jpg',
  './images/ekg/avb2.jpg',
  './images/ekg/avb3.jpg',
  './images/ekg/hyperk.jpg',
  './images/ekg/hypok.jpg',
  './images/ekg/hypercalc.jpg',
  './images/ekg/hypocalc.jpg',
  './images/ekg/stemi.jpg',
  './images/ekg/stdep.jpg',
  './images/preop/mets.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // หน้า HTML (รวมหน้าที่เปิดใน iframe): ดึงจากเน็ตก่อน เพื่อให้เห็นเวอร์ชันล่าสุดทันที ถ้าออฟไลน์ค่อยใช้ cache
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' })
        .then((res) => {
          const resClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, resClone)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true }))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          const resClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, resClone)).catch(() => {});
          return res;
        })
        .catch(() => cached);
    })
  );
});
