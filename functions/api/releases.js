// GET /api/releases: the app's GitHub releases, trimmed for the changelog page.
//
// Fetches the GitHub releases API server-side (no token: 60 requests an hour per IP is plenty behind
// the cache), keeps only what the page renders, and cuts each body at the pipeline-appended
// "---" / "## Downloads" block. Two edge-cache entries:
//   - fresh: 10 minutes, served as-is;
//   - last good: 7 days, served (marked stale) only when GitHub errors or rate-limits us.
// With neither, it answers 502 with a JSON error and the page falls back to its baked list.

const UPSTREAM = 'https://api.github.com/repos/ApiCourier/ApiCourier/releases?per_page=100';
const FRESH_SECONDS = 600;
const LAST_GOOD_SECONDS = 7 * 24 * 3600;

// "\n\n---\n\n## Downloads" is appended by the release pipeline; some early bodies have only the heading.
const DOWNLOADS_BOUNDARY = /\n\s*-{3,}\s*\n+\s*##\s*Downloads\b|\n\s*##\s*Downloads\b/i;

export function trimBody(body) {
  const text = String(body || '').replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const cut = text.search(DOWNLOADS_BOUNDARY);
  return (cut >= 0 ? text.slice(0, cut) : text).trim();
}

export function trimRelease(release) {
  const tag = String(release.tag_name || '');
  const match = tag.match(/^v?(\d+(?:\.\d+)*)/);
  return {
    tag,
    version: match ? match[1] : tag,
    name: release.name || tag,
    date: release.published_at || release.created_at || null,
    prerelease: Boolean(release.prerelease),
    html_url: release.html_url,
    body: trimBody(release.body)
  };
}

function json(data, status, extraHeaders) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      ...extraHeaders
    }
  });
}

export async function onRequestGet(context) {
  const cache = caches.default;
  const base = new URL(context.request.url);
  const freshKey = new Request(`${base.origin}/api/releases?__cache=fresh-v1`);
  const lastGoodKey = new Request(`${base.origin}/api/releases?__cache=last-good-v1`);

  const fresh = await cache.match(freshKey);
  if (fresh) return fresh;

  let failure;
  try {
    const upstream = await fetch(UPSTREAM, {
      headers: {
        'User-Agent': 'apicourier-website-changelog',
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      }
    });

    if (upstream.ok) {
      const releases = (await upstream.json())
        .filter((release) => !release.draft)
        .map(trimRelease);
      const payload = { source: 'github', fetchedAt: new Date().toISOString(), releases };

      const response = json(payload, 200, { 'Cache-Control': `public, max-age=60, s-maxage=${FRESH_SECONDS}` });
      const lastGood = json(payload, 200, { 'Cache-Control': `public, max-age=60, s-maxage=${LAST_GOOD_SECONDS}`, 'X-Releases-Stale': '1' });
      context.waitUntil(Promise.all([cache.put(freshKey, response.clone()), cache.put(lastGoodKey, lastGood)]));
      return response;
    }

    const remaining = upstream.headers.get('x-ratelimit-remaining');
    const reset = upstream.headers.get('x-ratelimit-reset');
    failure = {
      error: remaining === '0' ? 'GitHub rate limit reached' : `GitHub answered ${upstream.status}`,
      status: upstream.status,
      retryAt: remaining === '0' && reset ? new Date(Number(reset) * 1000).toISOString() : undefined
    };
  } catch (error) {
    failure = { error: 'GitHub could not be reached', detail: String(error && error.message || error) };
  }

  const lastGood = await cache.match(lastGoodKey);
  if (lastGood) {
    // Serve the last good copy, but never let the browser keep it long.
    const body = await lastGood.text();
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
        'Access-Control-Allow-Origin': '*',
        'X-Releases-Stale': '1'
      }
    });
  }

  return json(failure, 502, { 'Cache-Control': 'no-store' });
}
