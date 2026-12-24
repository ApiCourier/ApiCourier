// Table of contents: marks the link for the section being read with aria-current="true".
// The TOC itself is static HTML, so pages read and jump fine without this script.
(() => {
  const links = Array.from(document.querySelectorAll('.toc a[href^="#"]'));
  if (!links.length) return;

  const targets = links
    .map((link) => ({ link, el: document.getElementById(decodeURIComponent(link.hash.slice(1))) }))
    .filter((t) => t.el);
  if (!targets.length) return;

  let current = null;
  let queued = false;
  // While a clicked link scrolls (components.js smooth-scrolls in-page anchors), keep it marked.
  let pinnedUntil = 0;

  function update() {
    queued = false;
    if (Date.now() < pinnedUntil) return;
    const line = 120;
    let active = targets[0];
    for (const t of targets) {
      if (t.el.getBoundingClientRect().top - line <= 0) active = t;
      else break;
    }
    // At the bottom of the page the last short sections can never reach the line.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      active = targets[targets.length - 1];
    }
    if (active === current) return;
    if (current) current.link.removeAttribute('aria-current');
    active.link.setAttribute('aria-current', 'true');
    current = active;
  }

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  // A clicked link is the reader's intent, even when the section can't scroll to the line.
  links.forEach((link) => link.addEventListener('click', () => {
    const t = targets.find((x) => x.link === link);
    if (!t) return;
    pinnedUntil = Date.now() + 1500;
    if (current) current.link.removeAttribute('aria-current');
    link.setAttribute('aria-current', 'true');
    current = t;
  }));

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('scrollend', () => { pinnedUntil = Math.min(pinnedUntil, Date.now() + 50); });
  window.addEventListener('resize', queue);
  update();
})();
