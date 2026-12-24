// The changelog and roadmap pages, rendered from the content modules (releases.mjs, roadmap.mjs,
// links.mjs) and, for the changelog, live GitHub releases. Which page this is
// comes from the placeholders present: each renderer only runs if its [data-page-render] node exists.

import { RELEASES } from './content/releases.mjs';
import { AREAS, LANES, EXPLORING, SHIPPED, roadmapIssueUrl } from './content/roadmap.mjs';
import { LINKS } from './content/links.mjs';

function fill(name, html) {
  const node = document.querySelector(`[data-page-render="${name}"]`);
  if (node) node.innerHTML = html;
  return node;
}

/* ------------------------------------------------------------------ changelog */

// Release data, best source first:
//   1. /api/releases, the Pages Function that caches GitHub's releases API at the edge (production);
//   2. GitHub's releases API straight from the browser (it allows CORS). This is the only live path under
//      `node src/serve.js`, which can't run Pages Functions, and the backup if the function fails;
//   3. RELEASES from releases.mjs, the hand-kept list, with a quiet note saying so.
// GitHub bodies are the app repo's ReleaseNotes/v{X.Y.Z}.md, so every build of one X.Y.Z carries the
// same cumulative notes: the page shows one entry per X.Y.Z, with its builds listed inside it.

const GITHUB_RELEASES_API = 'https://api.github.com/repos/ApiCourier/ApiCourier/releases?per_page=100';
const IS_LOCAL_DEV = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

const KINDS = [
  { key: 'new', label: 'New' },
  { key: 'improved', label: 'Improved' },
  { key: 'fixed', label: 'Fixed' },
  { key: 'known', label: 'Known issues' },
  { key: 'other', label: 'Other' }
];
const KIND_ORDER = KINDS.map((k) => k.key);
const KIND_LABEL = Object.fromEntries(KINDS.map((k) => [k.key, k.label]));

// "## Added" -> New, "## Changed" -> Improved, "## Fixed" -> Fixed, "## Known Issues" -> Known issues.
const SECTION_KINDS = [
  [/^(added|new)\b/i, 'new'],
  [/^(changed|improved|improvements?)\b/i, 'improved'],
  [/^(fixed|fixes|bug\s*fixes)\b/i, 'fixed'],
  [/^known\s+issues?\b/i, 'known'],
  [/^highlights?\b/i, 'highlights']
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT_MONTHS = MONTHS.map((m) => m.slice(0, 3));

function dateParts(iso) {
  const [year, month, day] = String(iso).slice(0, 10).split('-').map(Number);
  return { year, month, day };
}
function formatDate(iso) {
  const { year, month, day } = dateParts(iso);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}
function formatShortDate(iso) {
  const { month, day } = dateParts(iso);
  return `${SHORT_MONTHS[month - 1]} ${day}`;
}

/* ---------- markdown: escape everything, then allow `code`, **bold** and https links ---------- */

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function inlineMarkdown(md) {
  const codes = [];
  const withSlots = String(md).replace(/`([^`]+)`/g, (_m, code) => {
    codes.push(code);
    return `\u0000${codes.length - 1}\u0000`;
  });
  return escapeHtml(withSlots)
    .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,
      (_m, text, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`)
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // any other link: keep the words, drop the target
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\u0000(\d+)\u0000/g, (_m, i) => `<code>${escapeHtml(codes[Number(i)])}</code>`);
}

/* ---------- release body parsing (defensive: layouts changed over time) ---------- */

const DOWNLOADS_BOUNDARY = /\n\s*-{3,}\s*\n+\s*##\s*Downloads\b|\n\s*##\s*Downloads\b|^\s*##\s*Downloads\b/i;

function trimBody(body) {
  const text = String(body || '').replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const cut = text.search(DOWNLOADS_BOUNDARY);
  return (cut >= 0 ? text.slice(0, cut) : text).trim();
}

function classifySection(heading) {
  for (const [pattern, kind] of SECTION_KINDS) if (pattern.test(heading)) return kind;
  return 'other';
}

function parseNotes(body) {
  const notes = { title: null, intro: [], highlights: [], groups: [] };
  const groupsByKey = new Map();
  let group = null;
  let section = null;
  let lastItem = null;

  const openGroup = (kind, heading) => {
    const key = kind === 'other' ? `other:${heading}` : kind;
    if (!groupsByKey.has(key)) {
      const created = { kind, label: kind === 'other' ? heading : KIND_LABEL[kind], sections: [] };
      groupsByKey.set(key, created);
      if (kind !== 'highlights') notes.groups.push(created);
    }
    section = null;
    lastItem = null;
    return groupsByKey.get(key);
  };
  const ensureSection = () => {
    if (!group) group = openGroup('other', 'Notes');
    if (!section) { section = { label: null, items: [] }; group.sections.push(section); }
    return section;
  };

  for (const raw of trimBody(body).split('\n')) {
    const line = raw.replace(/\s+$/, '');
    let m;
    if (!line.trim() || /^\s*-{3,}\s*$/.test(line)) continue;
    if ((m = line.match(/^#\s+(.+)/))) { notes.title = m[1].trim(); continue; }
    if ((m = line.match(/^##\s+(.+)/))) { group = openGroup(classifySection(m[1].trim()), m[1].trim()); continue; }
    if ((m = line.match(/^#{3,6}\s+(.+)/))) {
      if (!group) group = openGroup('other', 'Notes');
      // "### Added in 0.8.0.2" -> "In 0.8.0.2"; topical headings ("### Security") stay as they are.
      const label = m[1].trim().replace(/^(added|changed|fixed|known\s+issues?)\s+in\s+/i, 'In ');
      section = { label, items: [] };
      group.sections.push(section);
      lastItem = null;
      continue;
    }
    if ((m = line.match(/^(\s*)[-*+]\s+(.*)$/))) {
      const target = ensureSection();
      if (m[1].length >= 2 && lastItem) (lastItem.children ||= []).push(m[2]);
      else { lastItem = { text: m[2] }; target.items.push(lastItem); }
      continue;
    }
    // Plain text: a wrapped bullet line, the intro under the title, or a paragraph inside a section.
    if (lastItem && /^\s+/.test(raw)) { lastItem.text += ` ${line.trim()}`; continue; }
    if (!group) { notes.intro.push(line.trim()); continue; }
    ensureSection().items.push({ text: line.trim() });
    lastItem = null;
  }

  const highlights = groupsByKey.get('highlights');
  notes.highlights = highlights ? highlights.sections.flatMap((s) => s.items) : [];

  // Drop "Known Issues: None" and anything else left empty.
  for (const g of notes.groups) {
    g.sections = g.sections
      .filter((s) => s.items.length > 0)
      .filter((s) => !(g.kind === 'known' && s.items.every((i) => /^none\.?$/i.test(i.text.trim()))));
  }
  notes.groups = notes.groups
    .filter((g) => g.sections.length > 0)
    .sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind));
  return notes;
}

/* ---------- normalising both sources into one shape ---------- */

function baseVersion(version) {
  return version.split('.').slice(0, 3).join('.');
}

// A hand-written headline for the same X.Y.Z in releases.mjs, when there is one.
function curated(base) {
  return RELEASES.find((r) => baseVersion(r.version) === base);
}

// A body titled "# ApiCourier v0.8.0.2" (four parts) holds that build's changes only. Older bodies
// ("# ApiCourier v0.8.0", or no title) are cumulative notes for the whole X.Y.Z.
function isPerBuild(notes) {
  return /\bv?\d+\.\d+\.\d+\.\d+\b/.test(notes.title || '');
}

function hasContent(block) {
  return block.groups.length > 0 || block.highlights.length > 0;
}

function joinVersions(versions) {
  return versions.length < 2 ? versions.join('') : `${versions.slice(0, -1).join(', ')} and ${versions.at(-1)}`;
}

// Drop the parts of cumulative notes that a per-build block already shows: "### Added in 0.8.0.2"
// sub-sections and "0.8.0.2: ..." highlights.
function withoutBuilds(notes, covered) {
  if (covered.length === 0) return notes;
  const isCovered = (text) => covered.some((v) => new RegExp(`^(In\\s+)?${v.replace(/\./g, '\\.')}\\b`).test(text.trim()));
  const groups = notes.groups
    .map((g) => ({ ...g, sections: g.sections.filter((sec) => !(sec.label && isCovered(sec.label))) }))
    .filter((g) => g.sections.length > 0);
  return { ...notes, groups, highlights: notes.highlights.filter((h) => !isCovered(h.text)) };
}

function buildRef(b) {
  return { version: b.version, date: b.date, url: b.html_url, prerelease: b.prerelease };
}

// One entry per X.Y.Z. Per-build bodies become one block each, newest first; the remaining builds
// share the newest cumulative body among them, once, minus what the per-build blocks already say.
function versionBlocks(builds, hand) {
  const parsed = builds.map((b) => ({ build: b, notes: parseNotes(b.body) }));
  const perBuild = parsed.filter((p) => isPerBuild(p.notes));
  const rest = parsed.filter((p) => !isPerBuild(p.notes));
  const blocks = perBuild.map((p) => ({
    label: p.build.version,
    builds: [buildRef(p.build)],
    url: p.build.html_url,
    highlights: p.notes.highlights.map((i) => inlineMarkdown(i.text)),
    groups: p.notes.groups
  }));

  if (rest.length) {
    const source = rest.find((p) => p.notes.groups.length > 0 || p.notes.highlights.length > 0) || rest[0];
    const notes = withoutBuilds(source.notes, perBuild.map((p) => p.build.version));
    const block = {
      label: perBuild.length ? joinVersions(rest.map((p) => p.build.version)) : null,
      builds: rest.map((p) => buildRef(p.build)),
      url: source.build.html_url,
      highlights: notes.highlights.map((i) => inlineMarkdown(i.text)),
      groups: notes.groups
    };
    // Early builds were published without notes: use the hand-written summary of them, if any.
    if (!hasContent(block) && hand) block.groups = curatedGroups(hand);
    blocks.push(block);
  }
  return blocks;
}

function fromGitHub(releases) {
  const byBase = new Map();
  for (const r of releases) {
    if (!/^\d+\.\d+\.\d+/.test(r.version)) continue;
    const base = baseVersion(r.version);
    if (!byBase.has(base)) byBase.set(base, []);
    byBase.get(base).push(r);
  }

  return [...byBase.entries()].map(([base, builds]) => {
    builds.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const hand = curated(base);
    return {
      version: base,
      date: builds[0].date,
      headline: hand ? hand.headline : `ApiCourier ${base}`,
      summary: hand ? hand.summary : '',
      blocks: versionBlocks(builds, hand),
      prerelease: builds.some((b) => b.prerelease),
      url: builds[0].html_url,
      builds: builds.map(buildRef)
    };
  }).sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

// releases.mjs items (already HTML) as change groups.
function curatedGroups(release) {
  return KINDS.map((k) => ({
    kind: k.key,
    label: k.label,
    sections: [{ label: null, items: release.items.filter((i) => (i.kind || 'new') === k.key).map((i) => ({ html: i.text })) }]
  })).filter((g) => g.sections[0].items.length > 0);
}

function fromStatic() {
  return RELEASES.map((r) => ({
    version: r.version,
    date: r.date,
    headline: r.headline,
    summary: r.summary,
    blocks: [{ label: null, builds: [], url: `${LINKS.releases}/tag/${r.tag}`, highlights: [], groups: curatedGroups(r) }],
    prerelease: /insider/.test(r.tag),
    url: `${LINKS.releases}/tag/${r.tag}`,
    builds: []
  }));
}

async function fetchJson(url) {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return { data: await response.json(), stale: response.headers.get('X-Releases-Stale') === '1' };
}

// Local dev only: ?releases=http://localhost:PORT/file.json swaps in a fixture shaped like GitHub's
// releases API, to preview notes that aren't published yet. Ignored on any other host.
function devFixtureUrl() {
  if (!IS_LOCAL_DEV) return null;
  const url = new URLSearchParams(location.search).get('releases');
  return url && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(url) ? url : null;
}

async function loadReleases() {
  if (!IS_LOCAL_DEV) {
    try {
      const { data, stale } = await fetchJson('/api/releases');
      if (Array.isArray(data.releases) && data.releases.length) {
        return { releases: fromGitHub(data.releases), source: stale ? 'stale' : 'github' };
      }
    } catch { /* fall through to GitHub direct */ }
  }
  try {
    const { data } = await fetchJson(devFixtureUrl() || GITHUB_RELEASES_API);
    const releases = data
      .filter((r) => !r.draft)
      .map((r) => {
        const match = String(r.tag_name).match(/^v?(\d+(?:\.\d+)*)/);
        return { tag: r.tag_name, version: match ? match[1] : r.tag_name, name: r.name, date: r.published_at || r.created_at, prerelease: r.prerelease, html_url: r.html_url, body: r.body };
      });
    if (releases.length) return { releases: fromGitHub(releases), source: 'github' };
  } catch { /* fall through to the hand-kept list */ }
  return { releases: fromStatic(), source: 'static' };
}

/* ---------- rendering ---------- */

function itemHtml(item) {
  const html = item.html ?? inlineMarkdown(item.text);
  const children = item.children?.length
    ? `<ul class="change-sublist">${item.children.map((c) => `<li>${inlineMarkdown(c)}</li>`).join('')}</ul>`
    : '';
  return `<li>${html}${children}</li>`;
}

function groupCount(group) {
  return group.sections.reduce((n, s) => n + s.items.length, 0);
}

// Each group is a labelled block that folds; long ones (the newest notes run to dozens of bullets)
// start folded.
function renderGroup(group, openLimit) {
  const count = groupCount(group);
  const body = group.sections.map((s) => `
      ${s.label ? `<p class="change-sublabel">${inlineMarkdown(s.label)}</p>` : ''}
      <ul class="change-list">${s.items.map(itemHtml).join('')}</ul>`).join('');
  return `
    <details class="change-group kind-${group.kind}"${count <= openLimit ? ' open' : ''}>
      <summary class="change-label"><span class="kind-mark" aria-hidden="true"></span>${escapeHtml(group.label)}<span class="change-count">${count}</span></summary>
      <div class="change-body">${body}</div>
    </details>`;
}

function allGroups(release) {
  return release.blocks.flatMap((block) => block.groups);
}

function countSummary(release) {
  const counts = new Map();
  for (const g of allGroups(release)) counts.set(g.label, (counts.get(g.label) || 0) + groupCount(g));
  return [...counts].map(([label, n]) => `${n} ${label.toLowerCase()}`).join(', ');
}

function totalCount(release) {
  return allGroups(release).reduce((n, g) => n + groupCount(g), 0);
}

function renderMeta(release, latest) {
  return `
    <div class="tl-meta">
      <div class="tl-sticky">
        <a class="tl-version" href="#v${release.version}">v${release.version}</a>
        <time class="tl-date" datetime="${escapeHtml(release.date)}">${formatDate(release.date)}</time>
        <span class="tl-pills">${latest ? '<span class="latest-pill">Latest</span>' : ''}${release.prerelease ? '<span class="insider-pill">Insider</span>' : ''}</span>
      </div>
    </div>`;
}

function isLabelled(release) {
  return release.blocks.some((block) => block.label);
}

// The build chips: only when the notes aren't already split per build.
function renderBuilds(release) {
  if (release.builds.length === 0 || isLabelled(release)) return '';
  const builds = release.builds.map((b) => `
      <li><a href="${escapeHtml(b.url)}" target="_blank" rel="noopener noreferrer" aria-label="Build ${escapeHtml(b.version)} on GitHub"><span class="build-version">${escapeHtml(b.version)}</span><span class="build-date">${formatShortDate(b.date)}</span></a></li>`).join('');
  return `
    <div class="builds">
      <span class="builds-label">Build${release.builds.length === 1 ? '' : 's'}</span>
      <ul class="builds-list">${builds}</ul>
    </div>`;
}

function renderHighlights(highlights, calm) {
  if (highlights.length === 0) return '';
  return `
    <div class="highlights${calm ? ' highlights-calm' : ''}">
      <p class="highlights-label">Highlights</p>
      <ul class="highlights-list">${highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
    </div>`;
}

function notesLink(release) {
  return `<a class="text-link notes-link" href="${escapeHtml(release.url)}" target="_blank" rel="noopener noreferrer">Downloads and full notes on GitHub <span aria-hidden="true">&rarr;</span></a>`;
}

function hasNotes(release) {
  return release.blocks.some(hasContent);
}

const NO_NOTES = '<p class="tl-empty">No release notes were published with these builds.</p>';

function blockDates(block) {
  const dates = block.builds.map((b) => formatShortDate(b.date));
  const unique = [...new Set(dates)];
  return unique.length > 1 ? `${unique.at(-1)} to ${unique[0]}` : unique[0] || '';
}

// Unlabelled: one set of notes for the whole version. Labelled: one block per build (or per run of
// builds sharing cumulative notes), each with its own groups and GitHub link.
function renderBlocks(release, { calm, openLimit }) {
  const labelled = isLabelled(release);
  return release.blocks.map((block) => {
    const inner = hasContent(block)
      ? `${renderHighlights(block.highlights, calm)}<div class="change-groups${calm ? ' change-groups-calm' : ''}">${block.groups.map((g) => renderGroup(g, openLimit)).join('')}</div>`
      : (labelled ? NO_NOTES : '');
    if (!labelled) return inner;
    return `
      <section class="build-block" aria-label="Build ${escapeHtml(block.label)}">
        <header class="build-head">
          <h4 class="build-title">${escapeHtml(block.label)}</h4>
          <span class="build-when">${blockDates(block)}</span>
          <a class="build-link" href="${escapeHtml(block.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(block.label)} on GitHub">GitHub <span aria-hidden="true">&rarr;</span></a>
        </header>
        ${inner}
      </section>`;
  }).join('');
}

function renderLatest(release) {
  return `
    <article class="tl-row" id="v${release.version}" aria-labelledby="h-${release.version}">
      ${renderMeta(release, true)}
      <div class="latest-card">
        <h2 class="latest-headline" id="h-${release.version}">${escapeHtml(release.headline)}</h2>
        ${release.summary ? `<p class="latest-summary">${release.summary}</p>` : ''}
        ${renderBuilds(release)}
        ${hasNotes(release) ? '' : NO_NOTES}
        ${renderBlocks(release, { calm: false, openLimit: 8 })}
        ${notesLink(release)}
      </div>
    </article>`;
}

function renderEarlier(release) {
  const total = totalCount(release);
  const lead = release.summary || release.blocks.find((b) => b.highlights.length)?.highlights[0] || '';
  return `
    <article class="tl-row" id="v${release.version}" aria-labelledby="h-${release.version}">
      ${renderMeta(release, false)}
      <div class="tl-body">
        <h3 class="tl-headline" id="h-${release.version}">${escapeHtml(release.headline)}</h3>
        ${lead ? `<p class="tl-summary">${lead}</p>` : ''}
        ${renderBuilds(release)}
        ${hasNotes(release) ? `
        <details class="tl-details">
          <summary><span class="tl-toggle">${total} change${total === 1 ? '' : 's'}</span><span class="tl-counts">${countSummary(release)}</span></summary>
          ${renderBlocks(release, { calm: true, openLimit: Infinity })}
          ${notesLink(release)}
        </details>` : `${NO_NOTES}${notesLink(release)}`}
      </div>
    </article>`;
}

const SOURCE_NOTES = {
  github: `Live from <a href="${LINKS.releases}" target="_blank" rel="noopener noreferrer">GitHub releases</a>.`,
  stale: `From the last saved copy of <a href="${LINKS.releases}" target="_blank" rel="noopener noreferrer">GitHub releases</a>; GitHub can't be reached right now.`,
  static: `GitHub can't be reached right now, so this is the saved summary. <a href="${LINKS.releases}" target="_blank" rel="noopener noreferrer">Every release is on GitHub.</a>`
};

function wireDeepLinks() {
  const openRelease = (id) => {
    const target = id ? document.getElementById(id) : null;
    target?.querySelector('.tl-details')?.setAttribute('open', '');
    return target;
  };
  openRelease(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  document.querySelector('[data-page-render="index"]')?.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#v"]');
    if (link) openRelease(link.getAttribute('href').slice(1));
  });
}

async function renderChangelogPage() {
  fill('kind-legend', KINDS.filter((k) => k.key !== 'other')
    .map((k) => `<li class="kind-${k.key}"><span class="kind-mark" aria-hidden="true"></span>${k.label}</li>`).join(''));
  fill('follow', `
    <li><a class="follow-link" href="${LINKS.releases}" target="_blank" rel="noopener noreferrer"><span class="follow-name">GitHub releases</span><span class="follow-sub">Full release notes for every version</span></a></li>
    <li><a class="follow-link" href="/roadmap"><span class="follow-name">Roadmap</span><span class="follow-sub">See what's coming next</span></a></li>
    <li><a class="follow-link" href="${LINKS.discord}" target="_blank" rel="noopener noreferrer"><span class="follow-name">Discord</span><span class="follow-sub">Join the Discord</span></a></li>`);

  const { releases, source } = await loadReleases();
  const [latest, ...earlier] = releases;
  fill('source', SOURCE_NOTES[source])?.setAttribute('data-source', source);
  fill('latest', latest ? renderLatest(latest) : '')?.removeAttribute('aria-busy');
  fill('earlier', earlier.map(renderEarlier).join(''));
  fill('index', earlier.map((r) => `<a href="#v${r.version}">v${r.version}</a>`).join(''));
  wireDeepLinks();
}

/* ------------------------------------------------------------------ roadmap */

function plainText(html) {
  return html.replace(/<[^>]+>/g, '');
}

function areaTag(key) {
  const area = AREAS[key];
  return area ? `<span class="area area-${key}"><span class="area-mark" aria-hidden="true"></span>${area.label}</span>` : '';
}

// SHIPPED points mark paid features with "(Pro)"; show that as the site's Pro marker.
function withProMarker(text) {
  return text.replace(/\s*\(Pro\)/, ' <span class="pro">Pro</span>');
}

function renderCard(item, lane) {
  return `
    <li class="rm-card" data-area="${item.area}">
      <div class="rm-card-top">${areaTag(item.area)}</div>
      <h3 class="rm-card-title">${withProMarker(item.title)}</h3>
      <p class="rm-card-text">${withProMarker(item.text)}</p>
      <a class="rm-discuss" href="${roadmapIssueUrl(item, lane)}" target="_blank" rel="noopener noreferrer" aria-label="Discuss ${plainText(item.title)} on GitHub">Discuss <span aria-hidden="true">&rarr;</span></a>
    </li>`;
}

function renderLane(lane) {
  return `
    <section class="lane lane-${lane.id}" aria-labelledby="lane-${lane.id}" data-lane="${lane.id}">
      <header class="lane-head">
        <h2 class="lane-title" id="lane-${lane.id}">
          ${lane.id === 'now' ? '<span class="now-dot" aria-hidden="true"></span>' : ''}${lane.title}
          <span class="lane-count" data-lane-count>${lane.items.length}</span>
        </h2>
        <p class="lane-sub">${lane.subtitle}</p>
      </header>
      <ul class="lane-cards">${lane.items.map((item) => renderCard(item, lane)).join('')}</ul>
      <p class="lane-empty" hidden>Nothing in this lane for that area.</p>
    </section>`;
}

function renderFilters() {
  const buttons = Object.entries(AREAS).map(([key, area]) =>
    `<button type="button" class="filter area-${key}" data-filter="${key}" aria-pressed="false"><span class="area-mark" aria-hidden="true"></span>${area.label}</button>`);
  return `<button type="button" class="filter" data-filter="all" aria-pressed="true">All</button>${buttons.join('')}`;
}

function wireFilters() {
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const lanes = [...document.querySelectorAll('[data-lane]')];
  const status = document.querySelector('[data-page-render="filter-status"]');

  function apply(area) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === area));
    let shown = 0;
    for (const lane of lanes) {
      let visible = 0;
      for (const card of lane.querySelectorAll('.rm-card')) {
        const show = area === 'all' || card.dataset.area === area;
        card.hidden = !show;
        if (show) visible += 1;
      }
      shown += visible;
      lane.querySelector('[data-lane-count]').textContent = String(visible);
      lane.querySelector('.lane-empty').hidden = visible > 0;
      lane.classList.toggle('is-empty', visible === 0);
    }
    if (status) status.textContent = area === 'all' ? '' : `${shown} item${shown === 1 ? '' : 's'} in ${AREAS[area].label}`;
  }

  for (const button of buttons) button.addEventListener('click', () => apply(button.dataset.filter));
}

function renderShipped() {
  return SHIPPED.map((group) => `
    <div class="shipped-col-r">
      ${areaTag(group.area)}
      <ul class="ticks">${group.points.map((point) => `<li>${withProMarker(point)}</li>`).join('')}</ul>
    </div>`).join('');
}

function renderRoadmapPage() {
  fill('filters', renderFilters());
  fill('lanes', LANES.filter((lane) => lane.items.length).map(renderLane).join(''));
  fill('exploring', EXPLORING.map((idea) => `<li class="explore-tile">${idea}</li>`).join(''));
  fill('shipped', renderShipped());
  wireFilters();
}

if (document.querySelector('[data-page-render="latest"]')) renderChangelogPage();
if (document.querySelector('[data-page-render="lanes"]')) renderRoadmapPage();
