/**
 * LeadPilot — content-script.js
 * Runs on Google Maps. Listens for scrape commands from the popup.
 */

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === 'LP_PING') {
    sendResponse({ ok: true, onMaps: isOnSearchResults() });
    return false;
  }

  if (msg.type === 'LP_SCRAPE') {
    scrapeVisible(msg.limit || 25)
      .then(leads => sendResponse({ ok: true, leads }))
      .catch(err  => sendResponse({ ok: false, error: err.message }));
    return true; // async
  }

  if (msg.type === 'LP_SCROLL_SCRAPE') {
    scrollAndScrape(msg.limit || 200)
      .then(leads => sendResponse({ ok: true, leads }))
      .catch(err  => sendResponse({ ok: false, error: err.message }));
    return true; // async
  }
});

// ── Helpers ──────────────────────────────────────────────────────────────────

function isOnSearchResults() {
  return !!document.querySelector('[role="feed"]');
}

function getFeed() {
  return document.querySelector('[role="feed"]');
}

function getResultItems(feed) {
  return Array.from(feed.querySelectorAll(':scope > div')).filter(div =>
    div.querySelector('a[href*="/maps/place/"]')
  );
}

// ── Lead extractor ────────────────────────────────────────────────────────────

function extractLead(item) {
  // ── Name ──────────────────────────────────────────────────────────────────
  const nameLink = item.querySelector('a[href*="/maps/place/"]');
  let name = (nameLink && nameLink.getAttribute('aria-label')) || '';
  if (!name) {
    // Fallback: largest heading-like text node
    const headings = item.querySelectorAll('[class*="fontHeadline"], [class*="qBF1Pd"], h3, h2');
    name = headings.length ? headings[0].textContent.trim() : '';
  }
  if (!name) return null;

  // ── Rating ────────────────────────────────────────────────────────────────
  let rating = '';
  // aria-label="4.5 stars" is the most reliable
  const starEl = item.querySelector('[aria-label*="star"]');
  if (starEl) {
    const m = starEl.getAttribute('aria-label').match(/([\d.]+)\s*star/i);
    if (m) rating = m[1];
  }
  if (!rating) {
    // Visible rating span (class MW4etd or similar)
    const spans = item.querySelectorAll('span');
    for (const s of spans) {
      if (/^\d\.\d$/.test(s.textContent.trim())) { rating = s.textContent.trim(); break; }
    }
  }

  // ── Review count ──────────────────────────────────────────────────────────
  let reviews = '';
  const revMatch = item.textContent.match(/\(([0-9,]+)\)/);
  if (revMatch) reviews = revMatch[1].replace(/,/g, '');

  // ── Category & Address ────────────────────────────────────────────────────
  // Strategy: collect all text lines, discard name, rating digits, and status words
  const rawText = (item.innerText || item.textContent || '');
  const lines = rawText
    .split('\n')
    .map(l => l.trim())
    .filter(l =>
      l.length > 2 &&
      l !== name &&
      !/^\d\.\d$/.test(l) &&
      !/^\([\d,]+\)$/.test(l) &&
      !/^(Open now|Closed|Opens|Closes|·|$$|$$$|$$$$)/i.test(l) &&
      !/^\d+\s*(min|hour|km|mi)\b/i.test(l)
    );

  // Category is typically the first short descriptive line (≤40 chars, no digits/commas typical of addresses)
  const categoryLine = lines.find(l => l.length <= 45 && !/\d{3,}/.test(l) && !/,/.test(l));
  const category = categoryLine || '';

  // Address: line that looks like a street address (has digits + letters, or has comma)
  const addressLine = lines.find(l =>
    l !== category &&
    ((/\d/.test(l) && /[A-Za-z]/.test(l)) || l.includes(','))
  );
  const address = addressLine || '';

  // ── Website ───────────────────────────────────────────────────────────────
  const websiteEl = item.querySelector('a[data-value="Website"]');
  let website = (websiteEl && websiteEl.href) || '';
  // Clean tracking params from website URLs
  if (website) {
    try {
      const u = new URL(website);
      website = u.origin + u.pathname;
    } catch (_) { /* keep as-is */ }
  }

  // ── Maps URL ──────────────────────────────────────────────────────────────
  const mapsUrl = (nameLink && nameLink.href) ? nameLink.href.split('?')[0] : '';

  return { name, rating, reviews, category, address, website, mapsUrl };
}

// ── Scrape visible results ────────────────────────────────────────────────────

async function scrapeVisible(limit) {
  const feed = getFeed();
  if (!feed) throw new Error('No search results feed found. Search for a business type and location on Google Maps first.');

  const items = getResultItems(feed);
  if (!items.length) throw new Error('No business listings found on this page.');

  const leads = [];
  for (const item of items.slice(0, limit)) {
    const lead = extractLead(item);
    if (lead) leads.push(lead);
  }
  return leads;
}

// ── Scroll + scrape (Pro) ─────────────────────────────────────────────────────

async function scrollAndScrape(limit) {
  const feed = getFeed();
  if (!feed) throw new Error('No search results feed found.');

  // Find the scrollable container (the panel, not the page)
  let scrollEl = feed.parentElement;
  while (scrollEl && scrollEl !== document.body) {
    const style = window.getComputedStyle(scrollEl);
    if (style.overflowY === 'auto' || style.overflowY === 'scroll') break;
    scrollEl = scrollEl.parentElement;
  }
  if (!scrollEl || scrollEl === document.body) scrollEl = feed;

  let prevCount = 0;
  let staleRounds = 0;

  for (let attempt = 0; attempt < 20; attempt++) {
    const items = getResultItems(feed);
    if (items.length >= limit) break;

    if (items.length === prevCount) {
      staleRounds++;
      if (staleRounds >= 3) break; // Nothing new loading
    } else {
      staleRounds = 0;
    }

    prevCount = items.length;
    scrollEl.scrollTop = scrollEl.scrollHeight;
    await sleep(1800);

    // Also try scrolling the last item into view
    const lastItem = items[items.length - 1];
    if (lastItem) lastItem.scrollIntoView({ behavior: 'smooth', block: 'end' });
    await sleep(800);
  }

  return scrapeVisible(limit);
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}
