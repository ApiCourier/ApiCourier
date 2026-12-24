import { fillBake } from './content/fill.mjs';
import { renderFaqJsonLd } from './content/faq.mjs';
import { renderHomePricing, renderHomeFaq, renderHomeSteps, renderHomeStepPanel } from './content/home.mjs';

// Un-built dev only: the build has already baked all of these into index.html.
fillBake('home-pricing', renderHomePricing);
fillBake('home-faq', renderHomeFaq);
fillBake('faq-jsonld', renderFaqJsonLd);
fillBake('home-steps', renderHomeSteps);
fillBake('home-step-panel', renderHomeStepPanel);

// "How it works": the steps are tabs for the screenshot beside them. Click or arrow keys select a
// step; nothing advances on its own. On phones the CSS shows each step's own screenshot instead.
function wireStepper() {
  const list = document.querySelector('[data-bake="home-steps"]');
  const panel = document.getElementById('step-panel');
  if (!list || !panel) return;
  const tabs = [...list.querySelectorAll('.step-btn')];
  if (!tabs.length) return;

  function select(tab, focus) {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      t.closest('.step').classList.toggle('is-active', on);
    }
    for (const img of panel.querySelectorAll('.step-shot')) {
      img.classList.toggle('is-active', img.dataset.step === tab.dataset.step);
    }
    panel.setAttribute('aria-labelledby', tab.id);
    if (focus) tab.focus();
  }

  for (const tab of tabs) tab.addEventListener('click', () => select(tab, false));
  list.addEventListener('keydown', (event) => {
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (step) {
      event.preventDefault();
      select(tabs[(current + step + tabs.length) % tabs.length], true);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      select(tabs[event.key === 'Home' ? 0 : tabs.length - 1], true);
    }
  });
  panel.setAttribute('aria-labelledby', tabs[0].id);
}

wireStepper();
