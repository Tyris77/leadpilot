# LeadPilot — Chrome Web Store Submission Pack

> Paste these fields directly into the Chrome Web Store Developer Dashboard.

---

## LISTING FIELDS

### Extension Name
```
LeadPilot — Google Maps Lead Scraper
```

### Short Description (under 132 chars)
```
Scrape Google Maps results into leads. Export name, rating, category, address & website to CSV in one click.
```

### Detailed Description
```
LeadPilot turns any Google Maps search into a lead list in seconds.

Search for any business type and location — "restaurants in Washington DC", "plumbers in Chicago", "gyms in Austin" — then click the LeadPilot icon. The extension reads every business listing in the results panel and exports a clean CSV file instantly.

No login. No API key. No complicated setup. Just install, search, and export.

WHAT YOU GET PER LEAD
──────────────────────
• Business name
• Star rating
• Review count
• Business category
• Street address
• Website URL
• Google Maps link

FREE PLAN
──────────
✓ 25 leads per day
✓ CSV export
✓ All 6 data fields

PRO PLAN ($19/month)
─────────────────────
✓ Unlimited leads per day
✓ Auto-scroll — automatically loads all 200+ results and scrapes everything in one pass
✓ CSV export
✓ All 6 data fields

WHO USES LEADPILOT
───────────────────
• Marketing agencies building cold outreach lists for local business clients
• Local SEO consultants prospecting businesses with low review counts
• B2B sales teams who need targeted lead lists without expensive data subscriptions
• Franchisors and distributors mapping competitive landscapes by city and category

PRIVACY
────────
All processing happens locally inside your browser. LeadPilot reads publicly visible data from your screen and organizes it into a CSV. No data is sent to any server. No account required. Full privacy policy at the support URL below.

PERMISSIONS
────────────
• activeTab — grants temporary access to the active Google Maps tab when you click the icon
• scripting — injects the content script to read visible business listings from the page
• storage — saves your daily usage count and license key locally on your device
• downloads — triggers the CSV file download when you click "Export CSV"
• tabs — reads the current tab URL to verify you are on a Google Maps search page

LIMITATIONS
────────────
• Only works on Google Maps search results pages (not single business detail pages)
• Free tier: 25 leads per day (resets at midnight)
• Results limited to what Google Maps loads in the left sidebar
```

### Category
```
Productivity
```

### Language
```
English (United States)
```

---

## PRIVACY TAB FIELDS

### Single Purpose Description
```
Reads publicly visible business listing data from Google Maps search result pages and exports it as a CSV file to the user's device. No data is sent to any server.
```

### Privacy Policy URL
```
https://tyris77.github.io/leadpilot/privacy.html
```

### Does your extension collect user data?
```
No
```

### Remote Code?
```
No
```

### Permissions Justification

| Permission | Justification |
|---|---|
| activeTab | Grants temporary access to the active tab when the user clicks the extension icon to initiate a scrape. Access is scoped to that single interaction. |
| scripting | Injects a content script that reads the publicly visible business listing elements from the Google Maps results panel DOM. |
| storage | Saves daily usage count (integer) and Pro license key locally in chrome.storage.local. Data never leaves the device. |
| downloads | Triggers a CSV file download to the user's computer when they click "Export CSV". |
| tabs | Reads the URL of the current tab to determine whether the user is on a Google Maps search results page before enabling the scrape button. |

---

## REVIEWER NOTES
```
LeadPilot reads publicly visible data from Google Maps search results — the same business names, ratings, categories, addresses, and websites that are displayed on screen when a user performs a search.

All processing is local. The extension has no remote code, no analytics, no external network requests, and no third-party integrations.

The "scripting" permission injects content-script.js (fully contained in the extension package) to read DOM elements from the Google Maps results panel. No content is modified or submitted.

The "storage" permission writes only two values: (1) a daily lead count integer that resets at midnight, and (2) an optional Pro license key entered by the user. Neither value is transmitted anywhere.

To test: Load the extension as unpacked, navigate to google.com/maps, search for "restaurants in Washington DC", and click the extension icon.
```

---

## HOMEPAGE URL
```
https://tyris77.github.io/leadpilot/
```

## SUPPORT URL
```
https://tyris77.github.io/leadpilot/
```

## SCREENSHOT CAPTIONS
1. "Search any business type + location on Google Maps — LeadPilot detects it instantly."
2. "Click Scrape Leads — get name, rating, category, address, and website for every result."
3. "Export a clean CSV in one click — import into HubSpot, Airtable, or Google Sheets."
4. "Pro mode auto-scrolls to load 200+ results and scrapes everything in one pass."
5. "Free: 25 leads/day. Pro: unlimited. No account required."
