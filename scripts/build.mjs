// Static site build step.
//
// Cloudflare Pages serves raw files, so there is no runtime templating. This
// script:
//   1. Compiles the Tailwind input (styles/site.css) into src/css/styles.css,
//      and regenerates src/sitemap.xml + src/robots.txt.
//   2. Copies src/ to dist/.
//   3. Bakes the shared header/footer (src/js/site-chrome.mjs) into every page.
//   4. Bakes every `data-bake="<name>"` placeholder (pricing, FAQ, roadmap,
//      changelog, ...) using the renderers in src/js/content/bakers.mjs, so all
//      page copy exists in the raw HTML that search engines and link previews read.
//
// Source stays clean: pages keep empty <site-header>/<site-footer> tags and empty
// data-bake placeholders, which the browser fills in when running un-built source
// (`npm run dev`). The baked output is written to dist/, which is what Cloudflare
// publishes.
//
//   Build command:   npm run build   (after npm install)
//   Output (publish) directory: dist

import { cp, readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

import { buildHeaderHTML, buildFooterHTML } from '../src/js/site-chrome.mjs';
import { BAKERS } from '../src/js/content/bakers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');

const YEAR = String(new Date().getFullYear());

// Dev-only tooling that lives in src/ but should NOT be published.
const EXCLUDE_FROM_DIST = ['serve.js', 'generate-sitemap.js', 'package.json'];

function compileCss() {
  const cli = join(ROOT, 'node_modules', '@tailwindcss', 'cli', 'dist', 'index.mjs');
  // src/css/styles.css is committed, so a build without `npm install` still ships the
  // last compiled stylesheet instead of failing the deploy. Warn loudly either way.
  if (!existsSync(cli)) {
    console.warn('\n[build] WARNING: Tailwind is not installed (run `npm ci`). Using the committed src/css/styles.css as-is.\n');
    return;
  }
  execFileSync(process.execPath, [
    cli,
    '-i', join(ROOT, 'styles', 'site.css'),
    '-o', join(SRC, 'css', 'styles.css'),
    '--minify'
  ], { stdio: 'inherit', cwd: ROOT });
}

function getAttr(attrs, name) {
  const match = attrs.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`));
  return match ? match[1] : undefined;
}

function bakeChrome(html) {
  let result = html.replace(
    /<site-header\b([^>]*)>[\s\S]*?<\/site-header>/g,
    (_full, attrs) => {
      const page = getAttr(attrs, 'data-page');
      return `<site-header${attrs}>${buildHeaderHTML(page)}</site-header>`;
    }
  );

  result = result.replace(
    /<site-footer\b([^>]*)>[\s\S]*?<\/site-footer>/g,
    (_full, attrs) => {
      const page = getAttr(attrs, 'data-page');
      return `<site-footer${attrs}>${buildFooterHTML(page, { year: YEAR })}</site-footer>`;
    }
  );

  return result;
}

// Placeholders must be empty in source: <div data-bake="faq"></div>.
function bakeContent(html, file) {
  return html.replace(
    /<([a-z][a-z0-9-]*)(\s[^>]*?\bdata-bake="([\w-]+)"[^>]*)>\s*<\/\1>/g,
    (_full, tag, attrs, name) => {
      const baker = BAKERS[name];
      if (!baker) {
        throw new Error(`${file}: no baker registered for data-bake="${name}"`);
      }
      return `<${tag}${attrs}>${baker()}</${tag}>`;
    }
  );
}

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(full);
    } else {
      yield full;
    }
  }
}

function generateSitemap() {
  execFileSync(process.execPath, [join(SRC, 'generate-sitemap.js')], { stdio: 'inherit', cwd: ROOT });
}

async function main() {
  compileCss();
  generateSitemap();

  await rm(DIST, { recursive: true, force: true });
  await cp(SRC, DIST, { recursive: true });

  for (const name of EXCLUDE_FROM_DIST) {
    await rm(join(DIST, name), { force: true });
  }

  let count = 0;
  for await (const file of walk(DIST)) {
    if (!file.endsWith('.html')) continue;
    const original = await readFile(file, 'utf8');
    const baked = bakeContent(bakeChrome(original), file);
    if (baked !== original) {
      await writeFile(file, baked);
      count += 1;
    }
  }

  console.log(`Built ${count} page(s) into dist/`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
