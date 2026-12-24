// Pricing tiles. Isomorphic: baked into index.html at build time and rendered in the
// browser for un-built dev. Every line here must be true of the shipped app; mark
// unbuilt items "Planned"; Team is "coming after 1.0" and Enterprise is sold by agreement.
//
// The home page (content/home.mjs) shows each plan's `button.checkout` when it has one:
// the launched site sells Pro directly, through the Stripe dialog in js/checkout.js,
// which only opens while the Stripe checkout flag (functions/_middleware.js) is on.

// Badge for unbuilt items. Pair it with icon: 'clock' so nothing unshipped wears a checkmark.
const PLANNED = ' <span class="ml-1 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 align-middle">Planned</span>';

export const pricingPlans = [
  {
    name: 'Free',
    description: 'The full API client, no strings attached',
    price: '$0',
    priceNote: 'Forever - No credit card',
    cardClass: 'glass rounded-2xl p-8 border border-slate-700/50',
    features: [
      { text: 'Unlimited workspaces, collections & environments', icon: 'check' },
      { text: 'HTTP/HTTPS, GraphQL, WebSocket, gRPC', icon: 'check' },
      { text: 'JavaScript & C# scripting in an isolated worker', icon: 'check' },
      { text: '<strong>NuGet packages</strong> from nuget.org in C# scripts', icon: 'check' },
      { text: 'OAuth 2.0, client certs, custom CA bundles', icon: 'check' },
      { text: '<strong>Smart Gateway</strong> - mock, proxy &amp; reject rules, unlimited', icon: 'check' },
      { text: 'Basic flows (sequential, up to 10 steps)', icon: 'check' },
      { text: 'Postman, Bruno, cURL & OpenAPI import', icon: 'check' },
      { text: '<strong>SQL queries (SQLite)</strong> - artifacts, mixed flows, scripts, schema drift', icon: 'check' },
      { text: 'CLI with JUnit XML output for CI/CD', icon: 'check' }
    ],
    button: {
      text: 'Get Started Free',
      href: '/download',
      className: 'block w-full rounded-full border border-slate-600 bg-slate-900 px-6 py-3 text-center text-sm font-semibold text-slate-200 hover:border-slate-400 hover:bg-slate-800 transition-all'
    }
  },
  {
    name: 'Pro',
    description: 'The power-user layer, still local, still offline-first',
    price: '$5',
    cadence: '/month',
    priceNote: 'or $50/year (save 17%)',
    cardClass: 'glass rounded-2xl p-8 border-2 border-apired/60 shadow-2xl shadow-apired/20 relative',
    badge: 'Most Popular',
    features: [
      { text: '<strong>Everything in Free, plus:</strong>', icon: 'check' },
      { text: '<strong>SQL network engines</strong> - adds Postgres, MSSQL &amp; MySQL on top of SQLite', icon: 'check' },
      { text: '<strong>Smart Gateway (advanced)</strong> - chaos injection, traffic recording, OpenAPI contract drift', icon: 'check' },
      { text: 'Schema registry (JSON schemas reusable across requests)' + PLANNED, icon: 'clock' },
      { text: 'Advanced flows - loops (while, for-each, fixed-count), retries, step guards &amp; unlimited steps per flow', icon: 'check' },
      { text: 'External secret managers (HashiCorp Vault, AWS Secrets Manager, Azure Key Vault)' + PLANNED, icon: 'clock' },
      { text: 'Private NuGet feeds for your own packages' + PLANNED, icon: 'clock' },
      { text: 'Visual Git UI - diff, stage, commit, branch management', icon: 'check' },
      { text: 'Perpetual fallback license (on payment for annual plans, after 12 consecutive paid months for monthly)', icon: 'check' }
    ],
    button: {
      text: 'Join Insider Waitlist',
      href: '#waitlist',
      checkout: { text: 'Purchase Pro', href: '#purchase' },
      className: 'block w-full rounded-full bg-gradient-to-r from-apired to-red-600 px-6 py-3 text-center text-sm font-bold text-white hover:shadow-lg hover:shadow-apired/40 transition-all glow-red'
    }
  },
  {
    name: 'Team',
    description: 'Your team\u2019s shared infrastructure',
    price: '$15',
    cadence: '/user/month',
    priceNote: 'Coming after 1.0 - monthly or annual billing',
    cardClass: 'glass rounded-2xl p-8 border border-slate-700/50',
    features: [
      { text: '<strong>Everything in Pro, plus:</strong>', icon: 'check' },
      { text: 'Shared environments with secret access control' + PLANNED, icon: 'clock' },
      { text: 'Shared schema registry - one source of truth' + PLANNED, icon: 'clock' },
      { text: 'Self-hostable Mock Gateway for the whole team' + PLANNED, icon: 'clock' },
      { text: 'Shared flow runs + team-wide result dashboard' + PLANNED, icon: 'clock' },
      { text: 'Real-time activity feed (SignalR-backed)' + PLANNED, icon: 'clock' },
      { text: 'Admin console - seat management &amp; offboarding' + PLANNED, icon: 'clock' },
      { text: 'Per-request comments &amp; flow-step annotations' + PLANNED, icon: 'clock' }
    ],
    button: {
      text: 'Tell me when it’s ready',
      href: '/contact?topic=team',
      className: 'block w-full rounded-full border border-slate-600 bg-slate-900 px-6 py-3 text-center text-sm font-semibold text-slate-200 hover:border-slate-400 hover:bg-slate-800 transition-all'
    }
  },
  {
    name: 'Enterprise',
    description: 'Team at scale, with governance and compliance',
    price: '$35',
    cadence: '/user/month',
    priceNote: 'Billed annually - terms by agreement',
    cardClass: 'glass rounded-2xl p-8 border border-slate-700/50',
    features: [
      { text: '<strong>Everything in Team, plus:</strong>', icon: 'check' },
      { text: 'SSO (SAML, Azure AD, Okta) + SCIM provisioning' + PLANNED, icon: 'clock' },
      { text: 'Audit logging, RBAC, compliance templates' + PLANNED, icon: 'clock' },
      { text: 'Self-hosted Team infrastructure option' + PLANNED, icon: 'clock' },
      { text: 'Workspace/environment DB snapshots' + PLANNED, icon: 'clock' },
      { text: 'SLAs, dedicated account manager, custom ToS/DPA, by agreement', icon: 'check' }
    ],
    button: {
      text: 'Talk to us',
      href: '/contact?topic=enterprise',
      className: 'block w-full rounded-full border border-slate-600 bg-slate-900 px-6 py-3 text-center text-sm font-semibold text-slate-200 hover:border-slate-400 hover:bg-slate-800 transition-all'
    }
  }
];

function renderCheckIcon() {
  return `
    <svg class="h-5 w-5 text-emerald-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
    </svg>
  `;
}

function renderClockIcon(iconClass) {
  const className = iconClass || 'text-slate-600';
  return `
    <svg class="h-5 w-5 ${className} flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  `;
}

function renderPricingFeature(feature) {
  const icon = feature.icon === 'clock' ? renderClockIcon(feature.iconClass) : renderCheckIcon();
  const itemClass = feature.itemClass ? ` ${feature.itemClass}` : '';
  return `
    <li class="flex items-start gap-2${itemClass}">
      ${icon}
      <span>${feature.text}</span>
    </li>
  `;
}

export function renderPricingCard(plan) {
  const badge = plan.badge
    ? `
      <div class="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-apired to-red-600 px-4 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-lg">
        ${plan.badge}
      </div>
    `
    : '';

  const priceBlock = plan.cadence
    ? `
      <div class="flex items-baseline gap-2">
        <div class="text-4xl font-black text-slate-50">${plan.price}</div>
        <div class="text-sm text-slate-400">${plan.cadence}</div>
      </div>
    `
    : `<div class="text-4xl font-black text-slate-50">${plan.price}</div>`;

  const priceNote = plan.priceNote
    ? `<div class="text-xs text-slate-500 mt-1">${plan.priceNote}</div>`
    : '';

  const features = plan.features.map((feature) => renderPricingFeature(feature)).join('');

  return `
    <div class="${plan.cardClass} pricing-card" data-pricing-card="true">
      ${badge}
      <div class="mb-6">
        <h3 class="text-2xl font-bold text-slate-50">${plan.name}</h3>
        <p class="mt-2 text-sm text-slate-400">${plan.description}</p>
      </div>
      <div class="mb-6">
        ${priceBlock}
        ${priceNote}
      </div>
      <ul class="space-y-3 mb-8 text-sm text-slate-300 pricing-card-features">
        ${features}
      </ul>
      <a href="${plan.button.href}" class="${plan.button.className} pricing-card-cta"${plan.button.checkout ? ' data-checkout-cta="true"' : ''}>
        ${plan.button.text}
      </a>
    </div>
  `;
}

export function renderPricingCards() {
  return pricingPlans.map((plan) => renderPricingCard(plan)).join('');
}

export const PRO_CHECKOUT_BUTTON = pricingPlans.find((plan) => plan.button.checkout).button.checkout;
