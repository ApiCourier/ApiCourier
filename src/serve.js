const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || 8080;
// Serve src/ by default (client-rendered dev). Pass a directory to serve the
// baked build instead, e.g. `node src/serve.js dist` to preview what Cloudflare
// publishes.
const root = process.argv[2] ? path.resolve(process.argv[2]) : __dirname;
const workerBaseUrl = (process.env.APICOURIER_WORKER_BASE_URL || '').trim();
// Same env var name functions/_middleware.js reads in prod. Without it runtimeConfig.checkoutUrl is
// empty and the purchase modal short-circuits to "Checkout is temporarily unavailable" — which
// looks like a broken button rather than missing local config.
const checkoutUrl = (process.env.APICOURIER_CHECKOUT_URL || '').trim();

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function injectRuntimeConfig(html) {
  // LOCAL DEV ONLY. Mirrors functions/_middleware.js so the Stripe
  // checkout flow — feature-flagged off by default — can be exercised via `npm run dev`.
  // Defaults to checkout ENABLED locally; override with env vars if needed. In prod
  // Cloudflare Pages runs _middleware.js instead, so this file is never used there.
  const runtimeConfig = {
    workerBaseUrl,
    checkoutUrl,
    featureFlags: {
      stripeCheckout: process.env.APICOURIER_FEATURE_STRIPE_CHECKOUT !== 'false',
      portalTurnstile: process.env.APICOURIER_FEATURE_PORTAL_TURNSTILE === 'true'
    },
    turnstile: {
      portalSiteKey: (process.env.APICOURIER_TURNSTILE_PORTAL_SITE_KEY || '').trim()
    }
  };
  const runtimeConfigScript = `<script>window.__APICOURIER_RUNTIME_CONFIG__=${JSON.stringify(runtimeConfig)};</script>`;
  if (!html.includes('</head>')) {
    return `${runtimeConfigScript}${html}`;
  }

  return html.replace('</head>', `${runtimeConfigScript}\n</head>`);
}

function sendNotFound(res) {
  // Match Cloudflare Pages: serve the site's 404 page with a real 404 status.
  fs.readFile(path.join(root, '404.html'), (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(404, { 'Content-Type': contentTypes['.html'] });
    res.end(Buffer.from(injectRuntimeConfig(data.toString('utf-8')), 'utf-8'));
  });
}

function serveFile(candidates, res) {
  const [current, ...remaining] = candidates;

  fs.readFile(current, (err, data) => {
    if (err) {
      if (remaining.length > 0) {
        return serveFile(remaining, res);
      }
      sendNotFound(res);
      return;
    }

    const ext = path.extname(current);
    const contentType = contentTypes[ext] || 'application/octet-stream';
    const payload = ext === '.html' ? Buffer.from(injectRuntimeConfig(data.toString('utf-8')), 'utf-8') : data;
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(payload);
  });
}

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }
  const safePath = urlPath === '/' ? '/index.html' : urlPath;
  const filePath = path.resolve(root, `.${path.posix.normalize(safePath)}`);

  // Never serve anything outside the served directory (e.g. /../../secret).
  if (!filePath.startsWith(root + path.sep)) {
    sendNotFound(res);
    return;
  }

  // Match Cloudflare Pages behavior: if the request has no extension and the
  // exact file doesn't exist, fall back to `<path>.html`. Lets extensionless
  // links like /terms and /privacy work locally the same way they do in prod.
  const candidates = path.extname(filePath)
    ? [filePath]
    : [filePath, `${filePath}.html`];

  serveFile(candidates, res);
});

server.listen(port, () => {
  console.log(`Serving ${root} at http://localhost:${port}`);
});
