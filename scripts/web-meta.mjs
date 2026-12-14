// Веб-нұсқаны iPhone «Басты экранға қосу» үшін баптайды:
// иконка, атау, толық экран режимі, manifest. Қолданылуы: node scripts/web-meta.mjs dist /kbm-live/
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
let base = process.argv[3] ?? '/';
if (!base.endsWith('/')) base += '/';

const manifest = {
  name: 'KBM Live — Қаражанбасмұнай',
  short_name: 'KBM Live',
  start_url: base,
  scope: base,
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#FFFFFF',
  theme_color: '#0A3A7E',
  lang: 'kk',
  icons: [
    { src: `${base}icon-192.png`, sizes: '192x192', type: 'image/png' },
    { src: `${base}icon-512.png`, sizes: '512x512', type: 'image/png' },
    { src: `${base}icon-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
writeFileSync(join(dist, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));

const tags = [
  `<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">`,
  `<link rel="manifest" href="${base}manifest.webmanifest">`,
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-title" content="KBM Live">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
  '<meta name="application-name" content="KBM Live">',
  '<style>html,body{background:#F3F6FB}</style>',
].join('\n');

const file = join(dist, 'index.html');
let html = readFileSync(file, 'utf8');
html = html.replace('<html lang="en">', '<html lang="kk">');
// iPhone-да төменгі «үй» сызығының астына мәзір кірмеуі үшін (safe-area)
html = html.replace('shrink-to-fit=no"', 'shrink-to-fit=no, viewport-fit=cover"');
if (!html.includes('apple-touch-icon')) html = html.replace('</head>', `${tags}\n</head>`);
writeFileSync(file, html);
console.log('web meta added, base =', base);
