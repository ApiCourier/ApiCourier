// Release history: the single source for /changelog and the "latest release" pill on
// the home page. Summarised from the GitHub release notes; add new releases at the TOP.
// Isomorphic: baked into the HTML at build time.
//
// Item kinds: 'new' | 'improved' | 'fixed'.

import { LINKS } from './links.mjs';

export const RELEASES = [
  {
    version: '1.0.0',
    tag: 'v1.0.0.0',
    date: '2026-12-24',
    headline: 'ApiCourier 1.0',
    summary: 'Generally available on Windows, macOS and Linux, with the CLI on NuGet and an MCP server for AI agents.',
    items: [
      { kind: 'new', text: 'MCP server: AI agents such as Claude Desktop, Cursor and Continue can run your requests, collections, flows and SQL queries, with access you set per environment.' },
      { kind: 'new', text: 'Command palette (Ctrl+K) to open requests, run commands and switch environments.' },
      { kind: 'new', text: 'Workspace trust: imported collections and restricted workspaces cannot use your secrets until you trust them.' },
      { kind: 'new', text: 'Run the CLI with your Pro subscription on CI runners through <code>APICOURIER_LICENSE_KEY</code>. Runners do not use a device slot.' },
      { kind: 'new', text: 'See and release your licensed devices under Settings > License.' },
      { kind: 'improved', text: 'A redesigned interface on every screen.' },
      { kind: 'improved', text: 'Credentials typed into a request or collection are kept in the encrypted vault, and exports write placeholders instead of clear text.' },
      { kind: 'fixed', text: 'Environment files changed by a pull, a branch switch or another editor are picked up while the app is open.' }
    ]
  },
  {
    version: '0.6.0',
    tag: 'v0.6.0.0-insider',
    date: '2026-09-26',
    headline: 'Linux support',
    summary: 'ApiCourier now runs on Linux, as an AppImage for x86_64 and ARM64 that keeps itself up to date.',
    items: [
      { kind: 'new', text: 'Linux desktop app as an AppImage (x86_64 and ARM64) and a tarball. Ubuntu 22.04+, Debian 12+ and Fedora 37+.' },
      { kind: 'new', text: 'Signed in-app updates for the AppImage: the signature is checked before install, and the download matches your CPU.' },
      { kind: 'new', text: 'A startup dependency check that names any missing system library (such as WebKitGTK 4.1) and prints the install command. Run with <code>--check-deps</code> to see it on its own.' },
      { kind: 'new', text: 'Saved passwords and the keys for local encrypted files use the system keyring (Secret Service) on Linux.' },
      { kind: 'new', text: '<code>--install-desktop</code> adds ApiCourier to your application menu.' },
      { kind: 'improved', text: 'The request timing tooltip shows C# engine warm-up as its own line, marked "(cold)" when the engine started fresh.' },
      { kind: 'fixed', text: 'New Pro trials on the Mac app were refused. Mac trials now start normally.' }
    ]
  },
  {
    version: '0.5.0',
    tag: 'v0.5.0.0-insider',
    date: '2026-09-19',
    headline: 'Secrets management',
    summary: 'A real home for credentials: an encrypted vault, .env files and one reference syntax that works everywhere.',
    items: [
      { kind: 'new', text: 'An encrypted per-workspace vault (AES-256-GCM) with its key held in your OS keychain.' },
      { kind: 'new', text: 'Per-collection <code>.env</code> and <code>.env.local</code> files, with Bruno-compatible <code>{{process.env.KEY}}</code> references.' },
      { kind: 'new', text: 'One <code>{{vault:NAME}}</code> syntax for requests, scripts, the CLI and SQL connections.' },
      { kind: 'new', text: 'Secrets locked to allowed domains, checked before sending and again on every redirect hop.' },
      { kind: 'new', text: '<code>ac.vault.get()</code> in C# and JavaScript scripts, and <code>apicourier vault set|get|list|rm|exec</code> in the CLI.' },
      { kind: 'new', text: 'A leak scan on export and commit that warns about credential-shaped strings in workspace files.' },
      { kind: 'improved', text: 'Secret values are redacted from history, logs, flow snapshots, telemetry, generated code and CLI reports, and no longer stored in the workspace database.' }
    ]
  },
  {
    version: '0.3.5',
    tag: 'v0.3.5.0-insider',
    date: '2026-08-23',
    headline: '30-day Pro trial',
    summary: 'Try every Pro feature for 30 days, started whenever you choose. Annual billing arrives.',
    items: [
      { kind: 'new', text: 'Start a 30-day Pro trial from onboarding or Settings. It is never started for you.' },
      { kind: 'new', text: 'Annual billing, licensed for the full term.' },
      { kind: 'fixed', text: 'The privacy choice in onboarding now actually controls telemetry. Privacy wording says "pseudonymous" where that is the accurate term.' },
      { kind: 'fixed', text: 'Requests using collection-level authentication send correctly again after loading from disk.' },
      { kind: 'fixed', text: 'C# scripting on macOS, and Smart Gateway restarts that failed to relaunch.' }
    ]
  },
  {
    version: '0.3.1',
    tag: 'v0.3.1.0-insider',
    date: '2026-07-31',
    headline: '14-day offline grace',
    summary: 'A paid license keeps working for 14 days when the license server can’t be reached.',
    items: [
      { kind: 'improved', text: 'An active subscription keeps working for up to 14 days offline instead of locking.' },
      { kind: 'improved', text: 'Collection- and workspace-level TLS (mTLS, CA bundles, version pinning) stays free; per-request, per-folder and domain-pattern TLS is Pro.' },
      { kind: 'fixed', text: 'Collection TLS settings are saved to disk instead of lasting only for the session.' }
    ]
  },
  {
    version: '0.3.0',
    tag: 'v0.3.0.0-insider',
    date: '2026-07-30',
    headline: 'C# scripts ~40× faster',
    summary: 'The CLI runs whole flows and collections, and warm C# scripts drop from ~1200 ms to ~28 ms.',
    items: [
      { kind: 'new', text: '<code>apicourier run flow</code> and <code>apicourier run collection</code>, with the CLI published as a cross-platform .NET global tool.' },
      { kind: 'new', text: 'Hover a request\'s duration to see network, pre-script, post-script and overhead time.' },
      { kind: 'improved', text: 'C# scripts reuse a warm sandboxed worker: about 1200 ms down to about 28 ms after the first script.' },
      { kind: 'improved', text: 'Opening a workspace is faster and no longer rewrites files it just read.' },
      { kind: 'fixed', text: 'Requests no longer disappear on load when two files claim the same ID.' }
    ]
  },
  {
    version: '0.2.1',
    tag: 'v0.2.1.0-insider',
    date: '2026-07-27',
    headline: 'Bulk collection management',
    summary: 'Multi-select, bulk actions and folder-only export.',
    items: [
      { kind: 'new', text: 'Multi-select in the Collections panel with bulk actions, and a Move to Folder dialog.' },
      { kind: 'new', text: 'Export a single folder on its own.' },
      { kind: 'improved', text: 'Environment cookies are stored outside the Git-tracked environment file.' },
      { kind: 'fixed', text: 'The CLI fails the run when a C# script is blocked by workspace trust, instead of reporting success.' }
    ]
  },
  {
    version: '0.1.0',
    tag: 'v0.1.0.0-insider',
    date: '2026-07-21',
    headline: 'Free and Pro tiers',
    summary: 'License tiers are enforced across the app, editors get syntax highlighting, and a pre-1.0 hardening pass.',
    items: [
      { kind: 'new', text: 'Free and Pro tiers enforced throughout the app.' },
      { kind: 'new', text: 'Syntax highlighting in the code and body editors.' },
      { kind: 'new', text: 'A trust prompt before scripts run in imported workspaces.' },
      { kind: 'improved', text: 'macOS builds are now Apple Silicon only, which fixed a class of launch crashes.' },
      { kind: 'improved', text: 'Basic anonymous reliability telemetry is on by default for new installs, with an opt-out in Settings.' }
    ]
  },
  {
    version: '0.0.5',
    tag: 'v0.0.5.4-insider',
    date: '2026-07-17',
    headline: 'Smart Gateway on macOS',
    summary: 'The gateway runs out of process on both Windows and macOS.',
    items: [
      { kind: 'new', text: 'Smart Gateway on macOS, with the same functionality as Windows.' },
      { kind: 'improved', text: 'The Windows gateway worker is self-contained and starts without a separate runtime install.' },
      { kind: 'improved', text: 'Update checks during long sessions, and a smaller Windows install.' },
      { kind: 'fixed', text: 'A macOS launch crash in the first 0.0.5 build.' }
    ]
  },
  {
    version: '0.0.3',
    tag: 'v0.0.3.8-insider',
    date: '2026-06-27',
    headline: 'Flow Runner rework and loops',
    summary: 'A redesigned flow editor and inspector, while and for-each loops, and automatic updates on macOS.',
    items: [
      { kind: 'new', text: 'Redesigned Flow Runner with an execution inspector showing each step\'s request, SQL results and console output.' },
      { kind: 'new', text: 'While and for-each loops in flows, with a <code>{{loopItem}}</code> token.' },
      { kind: 'new', text: 'Automatic updates on macOS, with a choice of auto-install or prompt.' },
      { kind: 'new', text: 'Run requests with "No Environment", and turn collection variables into an environment in one click.' },
      { kind: 'fixed', text: 'C# scripts in installed builds.' }
    ]
  },
  {
    version: '0.0.3.0',
    tag: 'v0.0.3.0-insider',
    date: '2026-05-31',
    headline: 'SQL queries, Smart Gateway and the CLI',
    summary: 'The three features that make ApiCourier different all landed in one release.',
    items: [
      { kind: 'new', text: 'First-class SQL queries against SQL Server, PostgreSQL, MySQL and SQLite, with a SQL editor, schema introspection, history and assertions.' },
      { kind: 'new', text: 'Smart Mock Gateway: intercept requests, match rules, return scripted responses, capture traffic and redact secrets.' },
      { kind: 'new', text: 'The <code>apicourier</code> CLI with console, JUnit and JSON reporters and real exit codes for CI.' }
    ]
  },
  {
    version: '0.0.2',
    tag: 'v0.0.2.2-insider',
    date: '2026-04-24',
    headline: 'WebSocket and gRPC',
    summary: 'More protocols, and the first macOS builds.',
    items: [
      { kind: 'new', text: 'WebSocket client with full-duplex messaging.' },
      { kind: 'new', text: 'gRPC client with server reflection and protobuf support.' },
      { kind: 'new', text: 'First macOS builds, and image preview in the response viewer.' },
      { kind: 'improved', text: 'Customizable keybindings, and trimmed assemblies for faster startup.' }
    ]
  },
  {
    version: '0.0.1',
    tag: 'v0.0.1.5-insider',
    date: '2026-04-02',
    headline: 'The foundation',
    summary: 'A Git-native, offline-first API client with C# and JavaScript scripting.',
    items: [
      { kind: 'new', text: 'HTTP client with every method, headers and auth (Bearer, Basic, API key, OAuth 2.0).' },
      { kind: 'new', text: 'YAML collection storage and Git integration with commit, branch context and a status panel.' },
      { kind: 'new', text: 'Import from OpenAPI 3.0/3.1, Swagger 2.0, Postman v2.0/v2.1, Bruno and cURL.' },
      { kind: 'new', text: 'C# scripting on Roslyn and JavaScript scripting on V8.' },
      { kind: 'new', text: 'GraphQL with schema introspection, environments, and code generation.' }
    ]
  }
];

export const LATEST_RELEASE = RELEASES[0];

const KIND_LABELS = {
  new: { label: 'New', className: 'kind-new' },
  improved: { label: 'Improved', className: 'kind-improved' },
  fixed: { label: 'Fixed', className: 'kind-fixed' }
};

function formatDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${months[month - 1]} ${day}, ${year}`;
}

function renderRelease(release, index) {
  const items = release.items
    .map((item) => {
      const kind = KIND_LABELS[item.kind] || KIND_LABELS.new;
      return `<li class="release-item"><span class="release-kind ${kind.className}">${kind.label}</span><span>${item.text}</span></li>`;
    })
    .join('');

  return `
    <article class="release fade-in-section" id="v${release.version}">
      <div class="release-meta">
        <a href="#v${release.version}" class="release-version">v${release.version}</a>
        <time datetime="${release.date}" class="release-date">${formatDate(release.date)}</time>
        ${index === 0 ? '<span class="release-latest">Latest</span>' : ''}
      </div>
      <div class="release-body glass-strong">
        <h2 class="release-headline">${release.headline}</h2>
        <p class="release-summary">${release.summary}</p>
        <ul class="release-items">${items}</ul>
        <a class="release-notes-link" href="${LINKS.releases}/tag/${release.tag}" target="_blank" rel="noopener noreferrer">Full release notes on GitHub &rarr;</a>
      </div>
    </article>
  `;
}

export function renderChangelog() {
  return RELEASES.map((release, index) => renderRelease(release, index)).join('');
}
