/**
 * LeadPilot — popup.js
 */

/* ── Element refs ────────────────────────────────────────────────────────── */

const els = {
  badgePro:        document.getElementById('badgePro'),
  badgeFree:       document.getElementById('badgeFree'),
  statusBanner:    document.getElementById('statusBanner'),
  statusText:      document.getElementById('statusText'),
  usageSection:    document.getElementById('usageSection'),
  usageCount:      document.getElementById('usageCount'),
  usageBar:        document.getElementById('usageBar'),
  actionsSection:  document.getElementById('actionsSection'),
  btnScrape:       document.getElementById('btnScrape'),
  btnScrollScrape: document.getElementById('btnScrollScrape'),
  progressSection: document.getElementById('progressSection'),
  progressText:    document.getElementById('progressText'),
  resultsSection:  document.getElementById('resultsSection'),
  resultsCount:    document.getElementById('resultsCount'),
  btnExport:       document.getElementById('btnExport'),
  resultsList:     document.getElementById('resultsList'),
  upgradeSection:  document.getElementById('upgradeSection'),
  licenseInput:    document.getElementById('licenseInput'),
  btnActivate:     document.getElementById('btnActivate'),
  licenseMsg:      document.getElementById('licenseMsg'),
  proSection:      document.getElementById('proSection'),
  proKeyDisplay:   document.getElementById('proKeyDisplay'),
  btnDeactivate:   document.getElementById('btnDeactivate'),
  btnUpgrade:      document.getElementById('btnUpgrade'),
};

/* ── State ───────────────────────────────────────────────────────────────── */

let state = {
  isPro: false,
  usedToday: 0,
  remaining: 25,
  dailyLimit: 25,
  onMaps: false,
  leads: [],
};

/* ── Init ────────────────────────────────────────────────────────────────── */

(async function init() {
  // 1. Get current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // 2. Check if we're on Google Maps
  const onMaps = tab && /google\.com\/maps|maps\.google\.com/.test(tab.url || '');
  state.onMaps = onMaps;

  // 3. Get usage status from service worker
  const status = await sendToSW({ type: 'LP_GET_STATUS' });
  if (status) {
    state.isPro       = status.isPro;
    state.usedToday   = status.usedToday;
    state.remaining   = status.remaining;
    state.dailyLimit  = status.dailyLimit;
  }

  // 4. Render UI
  renderHeader();
  renderStatus(onMaps);
  renderActions(onMaps);
  renderUpgrade();

  // 5. Wire events
  wireEvents(tab);
})();

/* ── Render ──────────────────────────────────────────────────────────────── */

function renderHeader() {
  if (state.isPro) {
    els.badgePro.style.display  = '';
    els.badgeFree.style.display = 'none';
  } else {
    els.badgePro.style.display  = 'none';
    els.badgeFree.style.display = '';
  }
}

function renderStatus(onMaps) {
  if (onMaps) {
    els.statusBanner.className = 'lp-status lp-status--ready';
    els.statusText.textContent = '✓ Google Maps detected — ready to scrape';
  } else {
    els.statusBanner.className = 'lp-status lp-status--error';
    els.statusText.textContent = '⚠ Navigate to Google Maps and search for a business type';
  }
}

function renderActions(onMaps) {
  els.actionsSection.style.display = '';

  const canScrape = onMaps && (state.isPro || state.remaining > 0);

  els.btnScrape.disabled = !canScrape;

  if (state.isPro) {
    els.btnScrollScrape.disabled = !onMaps;
    els.btnScrollScrape.classList.add('is-pro');
  } else {
    els.btnScrollScrape.disabled = true;
  }

  // Usage bar (free only)
  if (!state.isPro) {
    els.usageSection.style.display = '';
    els.usageCount.textContent = `${state.usedToday} / ${state.dailyLimit}`;
    const pct = Math.min(100, (state.usedToday / state.dailyLimit) * 100);
    els.usageBar.style.width = pct + '%';
    if (pct >= 100) els.usageBar.style.background = '#ef4444';
  } else {
    els.usageSection.style.display = 'none';
  }
}

function renderUpgrade() {
  if (state.isPro) {
    els.upgradeSection.style.display = 'none';
    els.proSection.style.display = '';
  } else {
    els.upgradeSection.style.display = '';
    els.proSection.style.display = 'none';
  }
}

function renderResults() {
  const count = state.leads.length;
  els.resultsSection.style.display = '';
  els.resultsCount.textContent = `${count} lead${count !== 1 ? 's' : ''} found`;

  els.resultsList.innerHTML = '';
  state.leads.slice(0, 50).forEach(lead => {
    const row = document.createElement('div');
    row.className = 'lp-lead-row';

    const nameEl = document.createElement('div');
    nameEl.className = 'lp-lead-name';
    nameEl.textContent = lead.name;

    const metaEl = document.createElement('div');
    metaEl.className = 'lp-lead-meta';

    let metaParts = [];
    if (lead.rating) metaParts.push(`⭐ ${lead.rating}${lead.reviews ? ` (${lead.reviews})` : ''}`);
    if (lead.category) metaParts.push(lead.category);
    if (lead.address)  metaParts.push(lead.address);
    metaEl.textContent = metaParts.join(' · ');

    row.appendChild(nameEl);
    row.appendChild(metaEl);
    els.resultsList.appendChild(row);
  });

  if (count > 50) {
    const more = document.createElement('div');
    more.className = 'lp-lead-row';
    more.style.color = '#6b7280';
    more.style.fontSize = '11px';
    more.style.textAlign = 'center';
    more.textContent = `+ ${count - 50} more — export CSV to see all`;
    els.resultsList.appendChild(more);
  }
}

/* ── Events ──────────────────────────────────────────────────────────────── */

function wireEvents(tab) {
  // Scrape visible
  els.btnScrape.addEventListener('click', () => runScrape(tab, false));

  // Scrape all (Pro)
  els.btnScrollScrape.addEventListener('click', () => {
    if (!state.isPro) return;
    runScrape(tab, true);
  });

  // Export CSV
  els.btnExport.addEventListener('click', exportCSV);

  // Activate license
  els.btnActivate.addEventListener('click', activateLicense);
  els.licenseInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') activateLicense();
  });

  // Deactivate license
  els.btnDeactivate.addEventListener('click', deactivateLicense);
}

/* ── Scrape ──────────────────────────────────────────────────────────────── */

async function runScrape(tab, scrollMode) {
  if (!tab) return;

  const limit = state.isPro ? 200 : state.remaining;
  if (!state.isPro && limit <= 0) {
    showStatus('error', '⚠ Daily limit reached. Upgrade to Pro for unlimited leads.');
    return;
  }

  // Show progress
  els.actionsSection.style.display = 'none';
  els.resultsSection.style.display = 'none';
  els.progressSection.style.display = '';
  els.progressText.textContent = scrollMode ? 'Auto-scrolling to load all results…' : 'Scraping visible leads…';

  try {
    const msgType = scrollMode ? 'LP_SCROLL_SCRAPE' : 'LP_SCRAPE';
    const response = await chrome.tabs.sendMessage(tab.id, { type: msgType, limit });

    if (!response || !response.ok) {
      throw new Error(response?.error || 'Scrape failed. Make sure you have search results visible.');
    }

    const leads = response.leads || [];
    state.leads = leads;

    // Track usage for free tier
    if (!state.isPro && leads.length > 0) {
      await sendToSW({ type: 'LP_INCREMENT', count: leads.length });
      state.usedToday += leads.length;
      state.remaining  = Math.max(0, state.dailyLimit - state.usedToday);
    }

    // Show results
    els.progressSection.style.display = 'none';
    els.actionsSection.style.display = '';
    renderActions(state.onMaps);
    renderResults();

  } catch (err) {
    els.progressSection.style.display = 'none';
    els.actionsSection.style.display = '';
    showStatus('error', `⚠ ${err.message}`);
  }
}

/* ── Export CSV ──────────────────────────────────────────────────────────── */

function exportCSV() {
  if (!state.leads.length) return;

  const headers = ['Name', 'Rating', 'Reviews', 'Category', 'Address', 'Website', 'Google Maps URL'];
  const rows = state.leads.map(l => [
    l.name, l.rating, l.reviews, l.category, l.address, l.website, l.mapsUrl
  ].map(csvCell));

  const csv = [headers.map(csvCell).join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);

  const date = new Date().toISOString().slice(0, 10);
  chrome.downloads.download({
    url,
    filename: `leadpilot-export-${date}.csv`,
    saveAs: false
  });
}

function csvCell(val) {
  const s = (val || '').toString();
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

/* ── License ─────────────────────────────────────────────────────────────── */

async function activateLicense() {
  const key = els.licenseInput.value.trim();
  if (!key) return;

  els.btnActivate.disabled = true;
  els.btnActivate.textContent = '…';

  const result = await sendToSW({ type: 'LP_ACTIVATE_LICENSE', key });

  els.btnActivate.disabled = false;
  els.btnActivate.textContent = 'Activate';

  if (result && result.ok) {
    showLicenseMsg('ok', `✓ Pro activated! Key: ${result.key}`);
    state.isPro = true;
    state.remaining = Infinity;
    setTimeout(() => {
      renderHeader();
      renderActions(state.onMaps);
      renderUpgrade();
      els.proKeyDisplay.textContent = result.key;
    }, 1200);
  } else {
    showLicenseMsg('error', result?.error || 'Invalid key.');
  }
}

async function deactivateLicense() {
  await sendToSW({ type: 'LP_REMOVE_LICENSE' });
  state.isPro = false;
  state.remaining = Math.max(0, state.dailyLimit - state.usedToday);
  renderHeader();
  renderActions(state.onMaps);
  renderUpgrade();
}

/* ── Utils ───────────────────────────────────────────────────────────────── */

function showStatus(type, text) {
  els.statusBanner.className = `lp-status lp-status--${type}`;
  els.statusText.textContent = text;
}

function showLicenseMsg(type, text) {
  els.licenseMsg.style.display = '';
  els.licenseMsg.className = `lp-license-msg lp-license-msg--${type}`;
  els.licenseMsg.textContent = text;
}

async function sendToSW(msg) {
  try {
    return await chrome.runtime.sendMessage(msg);
  } catch (e) {
    console.warn('LeadPilot SW message failed:', e);
    return null;
  }
}
