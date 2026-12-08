# Job Dealbreaker Scanner (v1.2)

**Job Dealbreaker Scanner** is a Manifest V3 Chrome Extension designed to save job seekers time by automatically scanning job listings for custom "dealbreaker" keywords (e.g., *night shift*, *unpaid*, *on-site*, *degree*). Whenever a match is detected on one of your whitelisted job boards, it highlights every occurrence in red and displays an unmissable alert banner at the top of the page.

## ✨ Key Features

* **🚨 Instant Top-of-Page Alert Banner:** Immediately displays a fixed crimson warning bar (`🚨 KEYWORDS FOUND: ... 🚨`) at the top of the screen listing every dealbreaker found on the page.
* **🖍️ Exact Whole-Word Highlighting:** Uses a case-insensitive, whole-word `TreeWalker` scanner to highlight matched terms in bold white-on-red badges without breaking page scripts, styles, or layout.
* **⚡ Dynamic Job Board Support (SPA-Aware):** Powered by a debounced `MutationObserver` (800ms), ensuring newly loaded job descriptions on modern single-page job boards (like LinkedIn, Indeed, or JobStreet) are scanned automatically as you click through listings.
* **🌐 Whitelist & Quick-Launch Shortcuts:** Only runs on domains you explicitly enable. Whitelisted sites appear in the popup as a 3-column grid of shortcut cards with auto-fetched favicons—click a card to open the job board in a new tab, or hover to remove it.
* **☁️ Cross-Device Sync:** Uses `chrome.storage.sync` so your whitelisted job boards and dealbreaker keyword list stay synced across your Chrome profile.

## 🚀 Installation (Developer Mode)

1. Download or clone this repository to your local machine.
2. Ensure the filenames match `manifest.json` (`manifest.json`, `content.js`, `popup.html`, and `popup.js`).
3. Open Google Chrome and navigate to `chrome://extensions/`.
4. Enable **Developer mode** in the top-right corner.
5. Click **Load unpacked** and select the project folder.

## 📖 Usage Guide

1. **Add Dealbreaker Keywords:** Click the extension icon, expand **Manage Dealbreakers**, and add the words or phrases you want to avoid (e.g., `shift`, `degree`, `unpaid`).
2. **Enable on a Job Board:** Navigate to your favorite job site, open the extension popup, and click **+ Enable on Current Site**.
3. **Browse & Spot Red Flags:** Refresh or click through job listings. Any matching dealbreakers will be highlighted in red on the page and summarized in the top alert banner.
4. **Quick Launch:** Open the popup anytime and click any saved **Active Job Board** card to jump straight back to that site.

## 📁 Project Structure

```
├── manifest.json   # Manifest V3 configuration, permissions, and content script rules
├── content.js      # TreeWalker keyword scanner, DOM highlighter, alert banner, and MutationObserver
├── popup.html      # Popup UI with Active Job Boards shortcut grid and collapsible keyword manager
├── popup.js        # Whitelist/keyword CRUD logic, favicon loader, and Chrome Sync storage handling
└── README.md       # Project documentation
```

## 🔒 Permissions Used

* `storage`: Saves and syncs your whitelisted domains and dealbreaker keywords via `chrome.storage.sync`.
* `activeTab` & `scripting`: Reads the current tab's domain when you click **+ Enable on Current Site**.
* `<all_urls>`: Allows the content script to run on whichever job boards you choose to whitelist (it exits immediately on non-whitelisted sites).