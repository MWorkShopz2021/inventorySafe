# Core Skills & Technical Constraints

## 🛡️ Security Protocol (Non-Negotiable)
- **Zero innerHTML:** Use exclusively `textContent` or `createElement`.
- **Sanitization:** All user inputs and imported file data must be sanitized before processing.
- **Client-Side Only:** No external APIs, no cloud databases. Data must remain in the user's browser.

## 💾 Data Management
- **Persistence:** LocalStorage using JSON serialization.
- **ID Integrity:** Auto-renumerate all IDs from 1 to N upon any deletion or import event.
- **CSV Engine:** - Export/Import support with UTF-8 BOM (`\ufeff`) for special characters (ñ, á, etc.).
  - Handle complex strings with quotes and spaces correctly.

## 📱 Interface Standards
- **Design:** Mobile-First, Minimalist.
- **Theme:** Dark Mode Primary (`background-color: #121212`).
- **Icons:** Use SVG-based emojis or Lucide icons only.
- **PWA Ready:** Must include manifest.json and Service Worker (sw.js) for offline capabilities.
