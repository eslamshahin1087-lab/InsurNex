# InsurNex Web/PWA

## Scope

InsurNex remains the existing React + Vite application. The PWA foundation uses the approved InsurNex identity and a privacy-safe service worker without replacing routes, authentication, Firestore rules, or Supabase storage.

## Brand assets and installability

The supplied transparent InsurNex shield logo is kept in `public/branding/insurnex-logo.png`. A matching shield mark is used in the application lockup and administrative navigation. The visual system uses deep navy, electric blue, cyan, and silver accents. The flattened icon-grid reference was not copied into the app because it includes a checkerboard background and baked-in labels; existing native interface icons follow the palette instead.

The web manifest provides 192×192 and 512×512 PNG launcher icons with maskable safe margins. The browser favicon, Apple touch icon, and social previews use the approved identity. The service worker precaches these public brand files and uses a new static cache version so older temporary assets are cleared.

## Offline and privacy behavior

The service worker caches only the manifest, approved brand assets, offline notice, and versioned Vite assets under `/assets/`. It does not cache navigation responses, authenticated HTML, Firebase/Supabase responses, client records, insurance policies, claims, medical reports, or uploaded documents. If navigation fails offline, the app shows a static notice explaining that a connection is required to access private data.

This is not an offline-first data mode. Authenticated operations still require connectivity and server-side authorization.

## Validation

Run:

```bash
npm run test:pwa
npm run lint
npm run build
```

On HTTPS, verify browser and Apple icons, social previews, installation, standalone launch, nested-route refresh, and offline privacy behavior. A successful build alone is not proof of production deployment or complete mobile acceptance.
