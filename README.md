# LeadPilot — Google Maps Lead Scraper

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-green?logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)
![License](https://img.shields.io/badge/License-MIT-lightgrey)

**Scrape Google Maps search results into leads. Export business name, rating, reviews, category, address & website to CSV in one click.**

[Install on Chrome Web Store](REPLACE_WITH_WEB_STORE_URL_AFTER_APPROVAL) · [Landing Page](https://tyris77.github.io/leadpilot/) · [Privacy Policy](https://tyris77.github.io/leadpilot/privacy.html)

---

## What it does

Search any business type + location on Google Maps. LeadPilot scrapes every result in the sidebar and exports a clean CSV — ready for your CRM, cold outreach, or sales pipeline.

**Data fields per lead:**
- Business name
- Star rating
- Review count
- Category
- Address
- Website URL
- Google Maps URL

## Plans

| | Free | Pro ($19/month) |
|---|---|---|
| Leads per day | 25 | Unlimited |
| CSV export | ✓ | ✓ |
| Auto-scroll (all results) | — | ✓ |

## File structure

```
leadpilot/
├── manifest.json        # MV3 manifest
├── service-worker.js    # Daily usage tracking + license validation
├── content-script.js    # Google Maps DOM scraper
├── popup.html           # Extension popup UI
├── popup.css            # Popup styles
├── popup.js             # Popup logic
└── icons/               # Extension icons (16/32/48/128px)
```

## Local development

1. Clone this repo
2. Go to `chrome://extensions` → Enable Developer Mode
3. Click "Load Unpacked" → select this folder
4. Navigate to Google Maps, search for any business type + city
5. Click the LeadPilot icon → Scrape → Export CSV

## Privacy

All scraping is local. No data leaves your browser. See [privacy.html](privacy.html) for full policy.

---

&copy; 2026 LeadPilot · [tyris77@gmail.com](mailto:tyris77@gmail.com)
