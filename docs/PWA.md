# InsurNex Web/PWA

## Scope

InsurNex remains the existing React + Vite application. The PWA foundation uses install metadata and a privacy-safe service worker without replacing routes, authentication, Firestore rules, or Supabase storage.

## Branding and installability

The previous logo, favicon, social-preview art, and launcher-icon files have been removed while replacement branding is prepared. The manifest intentionally has no launcher icons, and the HTML no longer points to those files. Browser installation and home-screen icon behavior are therefore paused and must be rechecked after the new logo and derived icon sizes are added.

## Offline and privacy behavior

The service worker caches only the manifest, offline notice, and versioned Vite assets under `/assets/`. It does not cache navigation responses, authenticated HTML, Firebase/Supabase responses, client records, insurance policies, claims, medical reports, or uploaded documents. The static cache version is incremented so previously cached brand files are discarded. If navigation fails offline, the app shows a static notice explaining that a connection is required to access private data.

This is not an offline-first data mode. Authenticated operations still require connectivity and server-side authorization.

## Validation

Run:

```bash
npm run test:pwa
npm run lint
npm run build
```

After replacement branding is supplied and integrated, verify on HTTPS:
1. The manifest references valid 192×192 and 512×512 launcher icons.
2. Browser tab and Apple home-screen icons load successfully.
3. Social previews use the approved replacement art.
4. The browser offers **Install app** / **Add to Home Screen**, and the app opens in standalone display.
5. Login, protected routes, admin routes, and direct refresh on nested routes still work.
6. When offline, navigation shows the offline notice and no private records are exposed from cache.

Do not treat a successful build as proof of a production deployment or a complete mobile acceptance test.
