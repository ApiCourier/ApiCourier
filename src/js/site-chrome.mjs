// Isomorphic site chrome (header + footer).
//
// This module is the SINGLE SOURCE OF TRUTH for the navigation header and
// footer markup. It is imported in two places:
//   1. The browser (components.js) - for dev/no-build rendering + enhancement.
//   2. The Node build step (scripts/build.mjs) - to bake the markup directly
//      into each .html file so the internal links exist in the raw HTML that
//      search engines crawl on their first pass (SEO).
//
// The markup uses the plain-CSS classes in css/main.css (.nav, .footer, ...).
// Keep this file free of browser globals (window/document/customElements) at
// module scope so it can be imported by Node.

import { LINKS } from './content/links.mjs';
import { GITHUB_ICON_PATH, DISCORD_ICON_PATH } from './content/icons.mjs';

export const DEFAULT_PAGE = 'index';

// On the home page, section links stay in-page; everywhere else they point home.
function navItems(page) {
  const home = page === 'index' ? '' : '/';
  return [
    { key: 'features', label: 'Features', href: `${home}#features` },
    { key: 'pricing', label: 'Pricing', href: `${home}#pricing` },
    { key: 'roadmap', label: 'Roadmap', href: '/roadmap' },
    { key: 'changelog', label: 'Changelog', href: '/changelog' },
    { key: 'docs', label: 'Docs', href: LINKS.docs, external: true }
  ];
}

function externalAttrs(item) {
  return item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
}

function icon(path, size = 18) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
}

function renderLinks(items, activeKey) {
  return items
    .map((item) => {
      const current = activeKey === item.key ? ' aria-current="page"' : '';
      return `<a href="${item.href}"${current}${externalAttrs(item)}>${item.label}</a>`;
    })
    .join('');
}

export function buildHeaderHTML(page = DEFAULT_PAGE) {
  const activeKey = page === 'index' ? '' : page;
  const items = navItems(page);
  const brandHref = page === 'index' ? '#main' : '/';

  return `
      <a href="#main" class="skip-link">Skip to content</a>
      <header class="nav">
        <div class="wrap nav-inner">
          <a class="brand" href="${brandHref}">
            <img src="/images/apicourierlogo.svg" alt="" width="26" height="26" />
            <span>ApiCourier</span>
          </a>
          <nav class="nav-links" aria-label="Main">
            ${renderLinks(items, activeKey)}
          </nav>
          <div class="nav-actions">
            <a class="icon-link" href="${LINKS.github}" target="_blank" rel="noopener noreferrer" aria-label="ApiCourier on GitHub">${icon(GITHUB_ICON_PATH)}</a>
            <a class="btn btn-primary btn-sm nav-download" href="/download"${activeKey === 'download' ? ' aria-current="page"' : ''}>Download</a>
            <button id="mobileMenuToggle" type="button" class="nav-toggle"
                    aria-label="Open navigation" aria-expanded="false" aria-controls="mobileMenu">
              <svg id="iconMenu" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16"/></svg>
              <svg id="iconClose" class="hidden" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path stroke-linecap="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        </div>
        <nav id="mobileMenu" class="nav-mobile hidden" aria-label="Main">
          ${renderLinks(items, activeKey)}
          <a href="${LINKS.github}" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a class="btn btn-primary" href="/download">Download</a>
        </nav>
      </header>
    `;
}

export function buildFooterHTML(page = DEFAULT_PAGE, options = {}) {
  const activeKey = page === 'index' ? '' : page;
  const year = options.year || '';
  const home = page === 'index' ? '' : '/';

  const productLinks = [
    { key: 'features', label: 'Features', href: `${home}#features` },
    { key: 'pricing', label: 'Pricing', href: `${home}#pricing` },
    { key: 'download', label: 'Download', href: '/download' },
    { key: 'faq', label: 'FAQ', href: `${home}#faq` },
    { key: 'roadmap', label: 'Roadmap', href: '/roadmap' },
    { key: 'changelog', label: 'Changelog', href: '/changelog' }
  ];

  const resourceLinks = [
    { key: 'docs', label: 'Documentation', href: LINKS.docs, external: true },
    { key: 'github', label: 'GitHub', href: LINKS.github, external: true },
    { key: 'discord', label: 'Discord', href: LINKS.discord, external: true },
    { key: 'support', label: 'Support', href: '/support' },
    { key: 'billing', label: 'Manage billing', href: '/support#billing-management' },
    { key: 'contact', label: 'Contact', href: '/contact' }
  ];

  const legalLinks = [
    { key: 'privacy', label: 'Privacy Policy', href: '/privacy' },
    { key: 'terms', label: 'Terms of Service', href: '/terms' },
    { key: 'license', label: 'License', href: '/license' },
    { key: 'third-party-notices', label: 'Third-Party Notices', href: '/third-party-notices' }
  ];

  return `
      <footer class="footer">
        <div class="wrap footer-grid">
          <div>
            <a class="brand" href="/">
              <img src="/images/apicourierlogo.svg" alt="" width="22" height="22" />
              <span>ApiCourier</span>
            </a>
            <p class="footer-tag">The API client for .NET teams that checks what your API actually did.</p>
            <div class="footer-social">
              <a href="${LINKS.github}" target="_blank" rel="noopener noreferrer" aria-label="GitHub">${icon(GITHUB_ICON_PATH)}</a>
              <a href="${LINKS.discord}" target="_blank" rel="noopener noreferrer" aria-label="Discord">${icon(DISCORD_ICON_PATH)}</a>
            </div>
          </div>
          <nav aria-label="Product">
            <h2>Product</h2>
            ${renderLinks(productLinks, activeKey)}
          </nav>
          <nav aria-label="Resources">
            <h2>Resources</h2>
            ${renderLinks(resourceLinks, activeKey)}
          </nav>
          <nav aria-label="Legal">
            <h2>Legal</h2>
            ${renderLinks(legalLinks, activeKey)}
          </nav>
        </div>
        <div class="wrap footer-base">&copy; <span id="year">${year}</span> ApiCourier LLC. Built by developers, for developers.</div>
      </footer>
    `;
}
