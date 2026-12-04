import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path) => readFileSync(resolve(process.cwd(), path), 'utf8');
const manifest = JSON.parse(read('public/manifest.webmanifest'));
const html = read('index.html');
const entry = read('src/main.tsx');
const worker = read('public/sw.js');

assert.equal(manifest.display, 'standalone', 'PWA display mode remains configured');
assert.equal(manifest.start_url, '/', 'PWA start URL must remain at app root');
assert.equal(manifest.scope, '/', 'PWA scope must include app routes');
assert.equal(manifest.lang, 'ar', 'Manifest language must be Arabic');
assert.equal(manifest.dir, 'rtl', 'Manifest direction must be RTL');
assert.deepEqual(manifest.icons.map(({ sizes }) => sizes), ['192x192', '512x512'], 'manifest must provide standard launcher icon sizes');
for (const icon of manifest.icons) {
  assert.equal(icon.type, 'image/png', 'launcher icons must be PNG assets');
  assert.match(icon.purpose, /any/i, 'launcher icon must support normal use');
  assert.equal(existsSync(resolve(process.cwd(), 'public', icon.src.slice(1))), true, 'manifest icon file must exist: ' + icon.src);
}
assert.match(html, /<html lang="ar" dir="rtl">/, 'HTML document must be Arabic RTL');
assert.ok(html.includes('href="/manifest.webmanifest"'), 'HTML must link the web app manifest');
assert.ok(html.includes('href="/favicon.png"'), 'HTML must link the replacement favicon');
assert.ok(html.includes('href="/pwa-icon-192.png"'), 'HTML must link the Apple touch icon');
assert.ok(html.includes('og:image') && html.includes('twitter:image') && html.includes('pwa-icon-512.png'), 'social previews must use the new identity');
assert.match(html, /name="apple-mobile-web-app-title"\s+content="InsurNex"/, 'Apple standalone title must remain configured');
assert.match(entry, /navigator\.serviceWorker\.register\(['"]\/sw\.js['"]/, 'App entry must register the service worker');
assert.match(worker, /request\.mode === 'navigate'/, 'Worker must handle offline navigation');
assert.match(worker, /const CACHE_NAME = 'insurnex-static-v5'/, 'the cache version must clear previously cached assets');
for (const asset of ['favicon.png','pwa-icon-192.png','pwa-icon-512.png','branding/insurnex-logo.png','branding/insurnex-shield-mark.png']) assert.ok(worker.includes(asset), 'service worker must precache brand asset ' + asset);
assert.match(worker, /url\.pathname\.startsWith\('\/assets\/'\)/, 'Worker must restrict runtime caching to static Vite assets');
assert.match(worker, /fetch\(request\)\.catch/, 'Navigation must fail safely offline');
assert.doesNotMatch(worker, /firebaseapp\.com|supabase\.co|firestore\.googleapis\.com/, 'Worker must not target external data/API endpoints');
console.log('PWA shell, brand assets and offline privacy checks are defined.');
