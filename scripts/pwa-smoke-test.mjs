import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
assert.equal(manifest.icons?.length ?? 0, 0,
  'launcher icons stay omitted until replacement branding assets are supplied');

assert.match(html, /<html lang="ar" dir="rtl">/, 'HTML document must be Arabic RTL');
assert.match(html, /name="viewport"[^>]*viewport-fit=cover/,
  'Viewport must extend into safe areas on supported mobile devices');
assert.match(html, /rel="manifest"\s+href="\/manifest\.webmanifest"/,
  'HTML must link the web app manifest');
assert.doesNotMatch(html, /rel="(?:icon|apple-touch-icon)"/,
  'HTML must not reference removed favicon or launcher-icon files');
assert.doesNotMatch(html, /(?:og:image|twitter:image)/,
  'social metadata must not reference removed branding images');
assert.match(html, /name="apple-mobile-web-app-title"\s+content="InsurNex"/,
  'Apple standalone title must remain configured');
assert.match(entry, /navigator\.serviceWorker\.register\(['"]\/sw\.js['"]/,
  'App entry must register the service worker');
assert.match(worker, /request\.mode === 'navigate'/, 'Worker must handle offline navigation');
assert.match(worker, /const CACHE_NAME = 'insurnex-static-v4'/,
  'the cache version must clear previously cached brand assets');
assert.doesNotMatch(worker, /pwa-icon|favicon\.svg|\/branding\//,
  'service worker must not precache removed logo or icon assets');
assert.match(worker, /url\.pathname\.startsWith\('\/assets\/'\)/,
  'Worker must restrict runtime caching to static Vite assets');
assert.match(worker, /fetch\(request\)\.catch/,
  'Navigation must fail safely offline');
assert.doesNotMatch(worker, /firebaseapp\.com|supabase\.co|firestore\.googleapis\.com/,
  'Worker must not target external data/API endpoints');

console.log('PWA shell, offline privacy and removed-brand-reference checks are defined.');
