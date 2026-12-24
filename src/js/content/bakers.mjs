// Registry of build-time renderers for `data-bake="<name>"` placeholders.
// scripts/build.mjs fills each placeholder with the matching function's output so
// the content is in the raw HTML. In the browser, pages call fillBake() with the same
// functions, which only renders when the placeholder is still empty (un-built dev).

import { renderPricingCards } from './pricing.mjs';
import { renderFaq, renderFaqJsonLd } from './faq.mjs';
import { renderWorkflowSteps, renderWorkflowDemo } from './workflow.mjs';
import { renderSignup } from './signup.mjs';
import { renderChangelog } from './releases.mjs';
import { renderRoadmapLanes, renderRoadmapFilters, renderShipped, renderExploring } from './roadmap.mjs';
import { renderHomePricing, renderHomeFaq, renderHomeSteps, renderHomeStepPanel } from './home.mjs';

export const BAKERS = {
  pricing: renderPricingCards,
  faq: renderFaq,
  'faq-jsonld': renderFaqJsonLd,
  'workflow-steps': () => renderWorkflowSteps(),
  'workflow-demo': () => renderWorkflowDemo(),
  signup: renderSignup,
  changelog: renderChangelog,
  'roadmap-lanes': renderRoadmapLanes,
  'roadmap-filters': renderRoadmapFilters,
  'roadmap-shipped': renderShipped,
  'roadmap-exploring': renderExploring,
  'home-pricing': renderHomePricing,
  'home-faq': renderHomeFaq,
  'home-steps': renderHomeSteps,
  'home-step-panel': renderHomeStepPanel
};
