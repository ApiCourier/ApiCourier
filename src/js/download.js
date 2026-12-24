const RELEASES_API = 'https://api.github.com/repos/ApiCourier/ApiCourier/releases';
const RELEASES_PAGE = 'https://github.com/ApiCourier/ApiCourier/releases';

const OS_LABELS = { windows: 'Windows', mac: 'macOS', linux: 'Linux' };

function detectOS() {
  const platform = (navigator.userAgentData?.platform || navigator.platform || '').toLowerCase();
  const ua = (navigator.userAgent || '').toLowerCase();

  // iPhones and iPads report "Mac"-like strings too, and can't run the .pkg.
  if (/iphone|ipad|ipod/.test(ua)) return null;
  if (platform.includes('mac') || ua.includes('mac os') || ua.includes('macintosh')) {
    // An iPad in desktop mode claims to be a Mac; it has a touch screen, Macs don't.
    if (navigator.maxTouchPoints > 1) return null;
    return 'mac';
  }
  if (platform.includes('win') || ua.includes('windows')) {
    return 'windows';
  }
  // Android and ChromeOS also report Linux; neither can run the AppImage.
  if ((platform.includes('linux') || ua.includes('linux')) && !ua.includes('android') && !ua.includes('cros')) {
    return 'linux';
  }
  return null;
}

// Linux browsers often name the CPU in the UA ("Linux aarch64"). Anything else is treated as x64.
function isArmLinux() {
  const ua = (navigator.userAgent || '').toLowerCase();
  const platform = (navigator.platform || '').toLowerCase();
  return /aarch64|arm64|armv8/.test(ua) || /aarch64|arm/.test(platform);
}

function pickAsset(assets, predicate) {
  return assets.find(predicate) || null;
}

function formatBytes(bytes) {
  if (!bytes || !Number.isFinite(bytes)) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 100 ? `${mb.toFixed(0)} MB` : `${mb.toFixed(1)} MB`;
}

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

// "v0.8.0.2-insider" -> "0.8.0.2". The channel suffix is release plumbing, not something to show.
function displayVersion(tag) {
  return (tag || '').replace(/^v/i, '').replace(/-[a-z].*$/i, '');
}

function fileText(asset) {
  const size = formatBytes(asset.size);
  return size ? `${asset.name} · ${size}` : asset.name;
}

function el(id) {
  return document.getElementById(id);
}

function pointAt(link, asset) {
  link.href = asset.browser_download_url;
  link.setAttribute('download', asset.name);
  link.removeAttribute('target');
  link.removeAttribute('rel');
}

function pointAtReleases(link) {
  link.href = RELEASES_PAGE;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
}

// The card for the visitor's OS: a "Your system" tag and a primary (red) button; the rest stay ghost.
function highlightCard(os) {
  if (!os) return;
  el(`download-btn-${os}`)?.classList.replace('btn-ghost', 'btn-primary');
  document.querySelector(`[data-os-card="${os}"]`)?.classList.add('is-detected');
  document.querySelector(`[data-os-recommended="${os}"]`)?.classList.remove('hidden');
}

function setButton(os, asset) {
  const btn = el(`download-btn-${os}`);
  const meta = el(`download-meta-${os}`);
  if (!btn) return;

  if (asset) {
    pointAt(btn, asset);
    if (meta) meta.textContent = fileText(asset);
  } else {
    pointAtReleases(btn);
    btn.textContent = `${OS_LABELS[os]} builds on GitHub`;
    if (meta) meta.textContent = 'Not in the latest release';
  }
}

// A secondary download under a card (Linux ARM64, tarballs). Stays hidden unless the release
// actually carries that asset, so the page never links to a build that does not exist.
function setAltLink(rowId, linkId, asset) {
  const row = el(rowId);
  const link = el(linkId);
  if (!row || !link || !asset) return;

  pointAt(link, asset);
  link.title = fileText(asset);
  row.classList.remove('hidden');
}

// The big button in the page head, for the detected OS. Unknown OS: it stays "Choose your platform".
function setPrimary(os, asset, label) {
  const btn = el('dl-primary-btn');
  const file = el('dl-primary-file');
  const other = el('dl-primary-other');
  if (!btn || !os || !asset) return;

  pointAt(btn, asset);
  btn.textContent = `Download for ${label}`;
  if (file) file.textContent = fileText(asset);
  other?.classList.remove('hidden');
}

function setReleaseMeta(release) {
  const versionMeta = el('download-version-meta');
  const version = displayVersion(release.tag_name);
  const date = formatDate(release.published_at);

  if (versionMeta) {
    versionMeta.textContent = '';
    versionMeta.append('Version ');
    const strong = document.createElement('strong');
    strong.textContent = version;
    versionMeta.append(strong);
    if (date) versionMeta.append(` · released ${date} · `);
    else versionMeta.append(' · ');
    const notes = document.createElement('a');
    notes.className = 'text-link-inline';
    notes.href = release.html_url || RELEASES_PAGE;
    notes.target = '_blank';
    notes.rel = 'noopener noreferrer';
    notes.textContent = 'Release notes';
    versionMeta.append(notes);
  }

  const notesLink = el('dl-notes-link');
  const notesSub = el('dl-notes-sub');
  if (notesLink && release.html_url) notesLink.href = release.html_url;
  if (notesSub && version) notesSub.textContent = `Version ${version} on GitHub`;
}

function showError() {
  const versionMeta = el('download-version-meta');
  if (versionMeta) {
    versionMeta.textContent = "Couldn't load the latest release. ";
    const link = document.createElement('a');
    link.className = 'text-link-inline';
    link.href = RELEASES_PAGE;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Download from GitHub';
    versionMeta.append(link);
  }
  for (const os of Object.keys(OS_LABELS)) {
    const btn = el(`download-btn-${os}`);
    if (btn) pointAtReleases(btn);
  }
}

function wireCopyButtons() {
  for (const button of document.querySelectorAll('[data-copy-target]')) {
    button.addEventListener('click', async () => {
      const source = el(button.dataset.copyTarget);
      const status = el(button.getAttribute('aria-describedby'));
      if (!source) return;
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        button.textContent = 'Copied';
        if (status) status.textContent = 'Install command copied to the clipboard.';
      } catch {
        if (status) status.textContent = 'Copy failed. Select the command and copy it by hand.';
      }
      setTimeout(() => {
        button.textContent = 'Copy';
        if (status) status.textContent = '';
      }, 2000);
    });
  }
}

async function loadLatestRelease() {
  const detected = detectOS();
  highlightCard(detected);

  try {
    const response = await fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' } });
    if (!response.ok) throw new Error(`GitHub API responded ${response.status}`);

    const releases = await response.json();
    if (!Array.isArray(releases) || releases.length === 0) {
      throw new Error('No releases found');
    }

    // The public download is the newest stable release; a pre-release is only used while no
    // stable one has shipped yet.
    const published = releases.filter((r) => !r.draft);
    const latest = published.find((r) => !r.prerelease) || published[0];
    if (!latest) throw new Error('No published releases found');
    const assets = Array.isArray(latest.assets) ? latest.assets : [];

    const win = pickAsset(assets, (a) => /\.msix$/i.test(a.name));
    const mac = pickAsset(assets, (a) => /\.pkg$/i.test(a.name));
    // The AppImage, not its .sig or the tarball: the in-app updater also selects by this suffix.
    const linuxX64 = pickAsset(assets, (a) => /-x86_64\.AppImage$/i.test(a.name));
    const linuxArm = pickAsset(assets, (a) => /-aarch64\.AppImage$/i.test(a.name));

    setReleaseMeta(latest);
    setButton('windows', win);
    setButton('mac', mac);
    setButton('linux', linuxX64);
    setAltLink('download-alt-linux-arm64', 'download-link-linux-arm64', linuxArm);
    setAltLink('download-alt-linux-tar-x64', 'download-link-linux-tar-x64',
      pickAsset(assets, (a) => /-linux-x64\.tar\.gz$/i.test(a.name)));
    setAltLink('download-alt-linux-tar-arm64', 'download-link-linux-tar-arm64',
      pickAsset(assets, (a) => /-linux-arm64\.tar\.gz$/i.test(a.name)));

    if (detected === 'windows') setPrimary('windows', win, 'Windows');
    else if (detected === 'mac') setPrimary('mac', mac, 'macOS');
    else if (detected === 'linux') {
      const arm = isArmLinux() && linuxArm;
      setPrimary('linux', arm ? linuxArm : linuxX64, arm ? 'Linux (ARM64)' : 'Linux (x64)');
    }
  } catch (err) {
    console.warn('[download] Failed to load latest release', err);
    showError();
  }
}

wireCopyButtons();
loadLatestRelease();
