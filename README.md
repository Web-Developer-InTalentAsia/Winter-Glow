# Winter Glow

A Christmas photo greeting card studio built with React, TypeScript, and Vite.

## Features

- Four red, black, and green Christmas card templates
- Upload a photo or capture one with your camera
- Automatic background removal with original/cutout switching
- Personal messages and signatures
- Download a 1200 x 1600 PNG or share the card
- Responsive Christmas studio with custom 3D artwork

## Run locally

Requires Node.js 22 or newer.

```sh
npm install --legacy-peer-deps
npm run dev
```

Open http://localhost:3000. Camera access requires localhost or HTTPS.
Background removal downloads its model on first use and requires an internet connection.

If Windows command scripts fail because the folder name contains `&`, run Vite directly:

```sh
node ./node_modules/vite/bin/vite.js --host 0.0.0.0 --port 3000
```

## Checks and production build

```sh
node ./node_modules/typescript/bin/tsc --noEmit
node ./node_modules/vite/bin/vite.js build
```

Deploy the generated `dist` directory. For background-removal performance, configure hosting with these response headers:

```text
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

## Dependencies

Background removal uses `@imgly/background-removal`, distributed under AGPL-3.0; review its license before distributing or deploying the application.
