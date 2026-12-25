import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');
const indexPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexPath)) {
  throw new Error('dist/index.html not found. Run `npx expo export --platform web` first.');
}

// 1. Copy public PWA assets into dist/
if (fs.existsSync(publicDir)) {
  for (const file of fs.readdirSync(publicDir)) {
    fs.copyFileSync(path.join(publicDir, file), path.join(distDir, file));
  }
}

// 2. Ensure GitHub Pages does not ignore `_expo/` directory
fs.writeFileSync(path.join(distDir, '.nojekyll'), '');

// 3. Patch dist/index.html for GitHub Pages subpath + iOS/Android standalone PWA
let html = fs.readFileSync(indexPath, 'utf8');

html = html.replace('<html lang="en">', '<html lang="zh-Hant">');
html = html.replace(
  /<meta name="viewport"[^>]*>/,
  '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />',
);

// Convert root-relative Expo paths into relative paths so GitHub Pages subpath works
html = html.replaceAll('href="/favicon.ico"', 'href="./favicon.ico"');
html = html.replaceAll('src="/_expo/', 'src="./_expo/');
html = html.replaceAll('href="/_expo/', 'href="./_expo/');

const pwaHeadTags = `
    <meta name="theme-color" content="#1C1410" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="雙人象棋" />
    <meta name="mobile-web-app-capable" content="yes" />
    <link rel="manifest" href="./manifest.json" />
    <link rel="apple-touch-icon" href="./icon-192.png" />
    <style>
      body { background-color: #1C1410; overscroll-behavior: none; -webkit-tap-highlight-color: transparent; }
    </style>
`;

if (!html.includes('rel="manifest"')) {
  html = html.replace('</head>', `${pwaHeadTags}  </head>`);
}

const swScript = `
    <script>
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', function () {
          navigator.serviceWorker.register('./sw.js').catch(function () {});
        });
      }
    </script>
`;

if (!html.includes('serviceWorker.register')) {
  html = html.replace('</body>', `${swScript}  </body>`);
}

fs.writeFileSync(indexPath, html, 'utf8');
console.log('Prepared dist/ for GitHub Pages + PWA successfully.');
