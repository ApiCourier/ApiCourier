// Home page sections: pricing plans, FAQ and the "How it works" stepper.
// Isomorphic: scripts/build.mjs bakes each into index.html (see bakers.mjs), and js/home.js
// fills any placeholder still empty when running un-built source. The data stays single-sourced
// in pricing.mjs, faq.mjs, and workflow.mjs; only the markup lives here.

import { pricingPlans } from './pricing.mjs';
import { FAQ_ITEMS } from './faq.mjs';
import { WORKFLOW_STEPS } from './workflow.mjs';

// pricing.mjs embeds a Tailwind-styled "Planned" badge in each unbuilt item's text; mark those
// items with the site's own tag instead and keep the words.
const PLANNED_BADGE = /\s*<span class="[^"]*">Planned<\/span>/;

function renderPlan(plan) {
  const featured = Boolean(plan.badge);
  const items = plan.features.map((feature) => {
    const planned = feature.icon === 'clock' || PLANNED_BADGE.test(feature.text);
    const text = feature.text.replace(PLANNED_BADGE, '');
    return `<li class="${planned ? 'planned' : ''}">${text}${planned ? ' <span class="tag">Planned</span>' : ''}</li>`;
  }).join('');
  // The launched site sells Pro directly: a plan with a checkout button shows it ("Purchase Pro",
  // #purchase), which opens the Stripe dialog from js/checkout.js.
  const button = plan.button.checkout ?? plan.button;
  return `
    <article class="plan${featured ? ' plan-featured' : ''}">
      ${featured ? `<span class="plan-badge">${plan.badge}</span>` : ''}
      <h3>${plan.name}</h3>
      <p class="plan-desc">${plan.description}</p>
      <p class="plan-price">${plan.price}${plan.cadence ? `<span>${plan.cadence}</span>` : ''}</p>
      <p class="plan-note">${plan.priceNote}</p>
      <a class="btn ${featured ? 'btn-primary' : 'btn-ghost'} plan-btn" href="${button.href}">${button.text}</a>
      <ul class="plan-list">${items}</ul>
    </article>`;
}

export function renderHomePricing() {
  return pricingPlans.map(renderPlan).join('');
}

export function renderHomeFaq() {
  return FAQ_ITEMS.map((item) => `
    <details class="faq-item">
      <summary>${item.question}</summary>
      <div class="faq-answer"><p>${item.answer}</p></div>
    </details>`).join('');
}

// One real window screenshot per step (native title bar, tabs on the right). Keyed by step number
// so the copy in workflow.mjs and the pictures stay paired if steps are reordered.
const STEP_SHOTS = {
  '1': { src: '/images/app/import.png', alt: 'The ApiCourier import dialog with an OpenAPI 3.0 spec loaded: Storefront API, 11 operations in 4 folders, bearer auth, ready to import.' },
  '2': { src: '/images/app/tests.png', alt: 'A C# post-response script in ApiCourier with the console below listing each test that passed: Returns 200, Only electronics come back, Every product has a price.' },
  '3': { src: '/images/app/git.png', alt: 'The ApiCourier Git panel reviewing a change to a request file: a new C# test that every listed product is in stock, with a commit message ready.' }
};

export function renderHomeSteps() {
  return WORKFLOW_STEPS.map((step, index) => {
    const selected = index === 0;
    const shot = STEP_SHOTS[step.number];
    return `
    <li class="step${selected ? ' is-active' : ''}" role="presentation">
      <button type="button" class="step-btn" role="tab" id="step-tab-${step.number}"
              aria-selected="${selected}" aria-controls="step-panel" tabindex="${selected ? 0 : -1}"
              data-step="${step.number}">
        <span class="step-num">${step.number}</span>
        <span class="step-text">
          <span class="step-title">${step.title}</span>
          <span class="step-desc">${step.description}</span>
        </span>
      </button>
      ${shot ? `<img class="step-shot-inline shot" src="${shot.src}" alt="${shot.alt}" width="1600" height="1000" loading="lazy" />` : ''}
    </li>`;
  }).join('');
}

export function renderHomeStepPanel() {
  return WORKFLOW_STEPS.map((step, index) => {
    const shot = STEP_SHOTS[step.number];
    return shot
      ? `<img class="step-shot${index === 0 ? ' is-active' : ''}" data-step="${step.number}" src="${shot.src}" alt="${shot.alt}" width="1600" height="1000"${index === 0 ? '' : ' loading="lazy"'} />`
      : '';
  }).join('');
}
