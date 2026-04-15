/**
 * LeadPilot — service-worker.js
 * Handles daily usage tracking and license validation.
 */

const FREE_DAILY_LIMIT = 25;
const STORAGE_KEY = 'lp_usage';
const LICENSE_KEY  = 'lp_license';

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {

  if (msg.type === 'LP_GET_STATUS') {
    getStatus().then(sendResponse);
    return true;
  }

  if (msg.type === 'LP_INCREMENT') {
    incrementUsage(msg.count || 1).then(sendResponse);
    return true;
  }

  if (msg.type === 'LP_ACTIVATE_LICENSE') {
    activateLicense(msg.key).then(sendResponse);
    return true;
  }

  if (msg.type === 'LP_REMOVE_LICENSE') {
    chrome.storage.local.remove(LICENSE_KEY, () => sendResponse({ ok: true }));
    return true;
  }
});

// ── Status ────────────────────────────────────────────────────────────────────

async function getStatus() {
  const [usage, licenseData] = await Promise.all([
    getUsage(),
    getLicense()
  ]);

  const isPro = licenseData.valid;
  const remaining = isPro ? Infinity : Math.max(0, FREE_DAILY_LIMIT - usage.count);

  return {
    isPro,
    licenseKey: licenseData.key || null,
    usedToday: usage.count,
    remaining,
    dailyLimit: FREE_DAILY_LIMIT
  };
}

// ── Usage tracking ────────────────────────────────────────────────────────────

async function getUsage() {
  return new Promise(resolve => {
    chrome.storage.local.get(STORAGE_KEY, result => {
      const stored = result[STORAGE_KEY] || {};
      const today  = todayStr();
      if (stored.date !== today) {
        resolve({ date: today, count: 0 });
      } else {
        resolve({ date: today, count: stored.count || 0 });
      }
    });
  });
}

async function incrementUsage(n) {
  const usage = await getUsage();
  const newCount = usage.count + n;
  await new Promise(resolve => {
    chrome.storage.local.set({ [STORAGE_KEY]: { date: usage.date, count: newCount } }, resolve);
  });
  return { ok: true, usedToday: newCount };
}

// ── License ───────────────────────────────────────────────────────────────────

async function getLicense() {
  return new Promise(resolve => {
    chrome.storage.local.get(LICENSE_KEY, result => {
      const data = result[LICENSE_KEY] || {};
      resolve({ valid: data.valid === true, key: data.key || null });
    });
  });
}

async function activateLicense(key) {
  if (!key || typeof key !== 'string') {
    return { ok: false, error: 'Invalid key format.' };
  }

  const cleaned = key.trim().toUpperCase();

  // Basic format check: LP-XXXX-XXXX-XXXX (16 chars after prefix)
  // In production, this would validate against your backend / Gumroad API
  if (!/^LP-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(cleaned)) {
    return { ok: false, error: 'Invalid key. Format should be LP-XXXX-XXXX-XXXX.' };
  }

  await new Promise(resolve => {
    chrome.storage.local.set({ [LICENSE_KEY]: { valid: true, key: cleaned, activatedAt: Date.now() } }, resolve);
  });

  return { ok: true, key: cleaned };
}

// ── Utils ─────────────────────────────────────────────────────────────────────

function todayStr() {
  return new Date().toISOString().slice(0, 10); // "2026-04-15"
}
