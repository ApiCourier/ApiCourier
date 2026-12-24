// Roadmap: Now / Next / Later lanes plus a "shipped" summary. The data here is rendered
// by js/pages.js on roadmap.html, which also adds the area filter.
//
// Keep this honest: "now" is being built, "next" is committed after 1.0, "later" is
// the direction, "exploring" is not a promise. When something ships, delete it here
// and add it to releases.mjs.

import { LINKS } from './links.mjs';

export const AREAS = {
  scripting: { label: 'Scripting', className: 'area-scripting' },
  sql: { label: 'SQL & flows', className: 'area-sql' },
  gateway: { label: 'Smart Gateway', className: 'area-gateway' },
  platform: { label: 'Platform', className: 'area-platform' },
  team: { label: 'Team', className: 'area-team' }
};

export const LANES = [
  // Add the next thing being built here. The page hides a lane that has no items.
  {
    id: 'now',
    title: 'Now',
    subtitle: 'Being built right now',
    items: []
  },
  {
    id: 'next',
    title: 'Next',
    subtitle: 'Committed, coming after 1.0',
    items: [
      { area: 'gateway', title: 'Replay & mocks from captures', text: 'Turn recorded HAR/YAML traffic into mock rules in one step, and replay captures against a service.' },
      { area: 'gateway', title: 'Full body-schema contract checks', text: 'Contract drift today checks operations, status codes and content types. Next: validate response bodies against your OpenAPI schemas.' },
      { area: 'gateway', title: 'HIPAA & GDPR redaction packs', text: 'Drop-in redaction rules for gateway captures and logs, joining the PCI pack that ships today.' },
      { area: 'scripting', title: 'Schema registry', text: 'Define JSON schemas once and reuse them across requests, flows and gateway rules.' },
      { area: 'platform', title: 'External secret managers', text: 'Resolve <code>{{vault:...}}</code> references from HashiCorp Vault, AWS Secrets Manager and Azure Key Vault.' },
      { area: 'sql', title: 'Data-driven runs', text: 'Run a collection or flow once per row of a CSV or JSON file.' }
    ]
  },
  {
    id: 'later',
    title: 'Later',
    subtitle: 'Where we’re heading',
    items: [
      { area: 'team', title: 'Team workspaces', text: 'Shared environments with secret access control, a shared schema registry, team-wide flow results and per-request comments.' },
      { area: 'team', title: 'Enterprise controls', text: 'SSO (SAML, Entra ID, Okta), SCIM provisioning, audit logging and role-based access.' },
      { area: 'gateway', title: 'GraphQL gateway', text: 'Mock by operation name, validate against your SDL and record live traffic, with the same pipeline as REST.' },
      { area: 'gateway', title: 'Shadow mode', text: 'Proxy to the real service while evaluating mocks in parallel, and get a report of where they diverge.' },
      { area: 'gateway', title: 'Stateful mock scenarios', text: 'Mocks that remember: "the third call returns 429, then recovers after 30 seconds".' },
      { area: 'sql', title: 'Flow branching & scheduling', text: 'If/else paths between flow steps, and flows that run on a schedule.' },
      { area: 'sql', title: 'API + database diff view', text: 'A side-by-side view of the rows an API call added, changed or removed.' },
      { area: 'platform', title: 'Capability marketplace', text: 'Install third-party importers, scripting engines, gateway actions and redaction packs, with a developer SDK.' }
    ]
  }
];

export const EXPLORING = [
  'Load and performance testing',
  'A VS Code extension',
  'Scheduled monitoring and alerts',
  'Insomnia import',
  'A browser-based version',
  'gRPC client streaming'
];

// What has already shipped, by area. Counted from the release history so the
// numbers stay true.
export const SHIPPED = [
  { area: 'scripting', points: ['C# on Roslyn in an isolated worker', 'JavaScript on V8', 'NuGet packages', 'Vault access from scripts'] },
  { area: 'sql', points: ['SQLite, Postgres, SQL Server, MySQL', 'Mixed HTTP + SQL flows', 'Loops, retries and step guards (Pro)', 'Schema drift on result sets'] },
  { area: 'gateway', points: ['Mock, proxy and reject rules', 'C# and JS gateway scripts', 'Chaos, recording, contract drift (Pro)', 'PCI redaction pack'] },
  { area: 'platform', points: ['Windows, macOS and Linux', 'Signed in-app updates', 'Encrypted secrets vault', 'CLI for CI with JUnit output', 'MCP server for AI agents, with secret values masked'] }
];

function plain(html) {
  return html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s*\(Pro\)/g, '').trim();
}

// "Discuss" opens a new GitHub issue already titled "<Area> - <Item>" (e.g. "Smart Gateway -
// Replay & mocks from captures"), so every roadmap conversation says exactly which item it is
// about. The body carries the lane and description, then asks what the reader would use it for.
export function roadmapIssueUrl(item, lane) {
  const area = AREAS[item.area]?.label ?? item.area;
  const title = `${area} - ${plain(item.title)}`;
  const body = [
    `**Roadmap item:** ${plain(item.title)}`,
    `**Area:** ${area}`,
    lane ? `**Lane:** ${lane.title} (${lane.subtitle})` : null,
    '',
    `> ${plain(item.text)}`,
    '',
    '### What would you use it for?',
    '',
    ''
  ].filter((line) => line !== null).join('\n');
  return `${LINKS.issues}/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

function renderAreaTag(areaKey) {
  const area = AREAS[areaKey];
  return `<span class="area-tag ${area.className}">${area.label}</span>`;
}

function renderItem(item, lane) {
  return `
    <li class="roadmap-card" data-area="${item.area}">
      <div class="flex items-center justify-between gap-3">
        ${renderAreaTag(item.area)}
        <a href="${roadmapIssueUrl(item, lane)}" class="roadmap-discuss" target="_blank" rel="noopener noreferrer" aria-label="Discuss ${item.title} on GitHub">Discuss &rarr;</a>
      </div>
      <h3 class="roadmap-card-title">${item.title}</h3>
      <p class="roadmap-card-text">${item.text}</p>
    </li>
  `;
}

export function renderRoadmapLanes() {
  return LANES.map((lane) => `
    <section class="roadmap-lane roadmap-lane-${lane.id}" aria-labelledby="lane-${lane.id}">
      <header class="roadmap-lane-head">
        <h2 id="lane-${lane.id}" class="roadmap-lane-title">
          ${lane.id === 'now' ? '<span class="pulse-dot bg-emerald-400" aria-hidden="true"></span>' : ''}
          ${lane.title}
          <span class="roadmap-lane-count">${lane.items.length}</span>
        </h2>
        <p class="roadmap-lane-subtitle">${lane.subtitle}</p>
      </header>
      <ul class="roadmap-lane-items">${lane.items.map((item) => renderItem(item, lane)).join('')}</ul>
    </section>
  `).join('');
}

export function renderRoadmapFilters() {
  const buttons = Object.entries(AREAS)
    .map(([key, area]) => `<button type="button" class="roadmap-filter" data-filter="${key}" aria-pressed="false">${area.label}</button>`)
    .join('');
  return `<button type="button" class="roadmap-filter" data-filter="all" aria-pressed="true">All</button>${buttons}`;
}

export function renderShipped() {
  const columns = SHIPPED.map((group) => `
    <div class="shipped-col">
      ${renderAreaTag(group.area)}
      <ul>${group.points.map((point) => `<li>${point}</li>`).join('')}</ul>
    </div>
  `).join('');

  return `
    <div class="shipped-head">
      <div>
        <p class="section-eyebrow text-left">Already shipped</p>
        <h2 class="text-2xl font-bold text-slate-50 sm:text-3xl">Shipping every week or two since March</h2>
      </div>
      <a href="/changelog" class="inline-flex items-center gap-1 text-sm font-semibold text-apired hover:text-red-400 transition-colors">Read the changelog &rarr;</a>
    </div>
    <div class="shipped-grid">${columns}</div>
  `;
}

export function renderExploring() {
  return EXPLORING.map((idea) => `<li>${idea}</li>`).join('');
}
