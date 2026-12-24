import { buildHeaderHTML, buildFooterHTML, DEFAULT_PAGE } from './site-chrome.mjs';
import { renderSignup } from './content/signup.mjs';
import { initCheckout } from './checkout.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

class SiteHeader extends HTMLElement {
  connectedCallback() {
    const page = this.dataset.page || DEFAULT_PAGE;

    // The build step bakes the header markup into the page for SEO. Only
    // render here when it's missing (local dev on un-built source).
    if (!this.firstElementChild) {
      this.innerHTML = buildHeaderHTML(page);
    }

    const menuToggle = this.querySelector('#mobileMenuToggle');
    const mobileMenu = this.querySelector('#mobileMenu');
    const iconMenu = this.querySelector('#iconMenu');
    const iconClose = this.querySelector('#iconClose');
    if (!menuToggle || !mobileMenu || !iconMenu || !iconClose) {
      return;
    }

    const setOpen = (open) => {
      mobileMenu.classList.toggle('hidden', !open);
      iconMenu.classList.toggle('hidden', open);
      iconClose.classList.toggle('hidden', !open);
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    };

    menuToggle.addEventListener('click', () => {
      setOpen(mobileMenu.classList.contains('hidden'));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileMenu.classList.contains('hidden')) {
        setOpen(false);
        menuToggle.focus();
      }
    });
  }
}

class SiteFooter extends HTMLElement {
  connectedCallback() {
    const page = this.dataset.page || DEFAULT_PAGE;

    // The build step bakes the footer markup into the page for SEO. Only
    // render here when it's missing (local dev on un-built source).
    if (!this.firstElementChild) {
      this.innerHTML = buildFooterHTML(page);
    }

    const year = this.querySelector('#year');
    if (year) {
      year.textContent = new Date().getFullYear();
    }
  }
}

customElements.define('site-header', SiteHeader);
customElements.define('site-footer', SiteFooter);

// Email signup (EmailOctopus). The copy is static HTML from content/signup.mjs;
// only the third-party form is injected at runtime.
class SiteSignup extends HTMLElement {
  connectedCallback() {
    if (!this.firstElementChild) {
      this.innerHTML = renderSignup();
    }

    const embedHost = this.querySelector('#signup-embed');
    if (embedHost && !embedHost.querySelector('script')) {
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://eomail5.com/form/86b619ea-e99c-11f0-9a7d-4f2173c7dfa7.js';
      script.dataset.form = '86b619ea-e99c-11f0-9a7d-4f2173c7dfa7';
      embedHost.appendChild(script);
    }
  }
}

customElements.define('site-signup', SiteSignup);

initCheckout();

// Reveal-on-scroll. The hidden starting state only applies when scripting is on and
// the visitor hasn't asked for reduced motion (see .fade-in-section in styles/site.css).
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

export function observeFadeIns(root = document) {
  root.querySelectorAll('.fade-in-section:not(.is-visible)').forEach((el) => observer.observe(el));
}

observeFadeIns();

// In-page anchors. The sticky-header offset comes from `scroll-margin-top` in CSS.
document.addEventListener('click', (event) => {
  const anchor = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
  const targetSelector = anchor?.getAttribute('href');
  // The skip link keeps its native behaviour so keyboard focus moves with it.
  if (!targetSelector || targetSelector === '#' || targetSelector === '#purchase' || anchor.classList.contains('skip-link')) {
    return;
  }

  const target = document.getElementById(targetSelector.slice(1));
  if (!target) {
    return;
  }

  event.preventDefault();
  target.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth' });
  history.pushState(null, '', targetSelector);
});
