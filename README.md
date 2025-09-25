# MintMelon Consultancy — Static Website

Production-ready, accessible, mobile-first static site with 4 pages.

## Pages
- `/` Home / Landing
- `/verticals/startups` Startups Support
- `/verticals/digital` Digital Strategy & Marketing
- `/verticals/training` Corporate Training & Wealth Management

## Tech
- Vanilla HTML, CSS, and JS
- Design tokens: `assets/css/tokens.css`
- GA4 hooks: `assets/js/ga4.js` and events in `assets/js/main.js`

## Setup & Run locally
Serve the folder using any static server.

```bash
# macOS (zsh)
python3 -m http.server 8080 --directory "."
# Open http://localhost:8080
```

## Deploy

### Vercel (recommended)
1. Create a new Vercel project, import this folder.
2. Framework preset: Other. Build command: none. Output dir: `/`.
3. Set custom domain (optional) and deploy.

### Netlify
1. New site from Git.
2. Build command: none. Publish directory: `/`.
3. Add a redirect for clean URLs (optional).

## Replace placeholders
- Domain in `sitemap.xml` and `robots.txt` (replace `www.example.com`).
- GA4 ID in `assets/js/ga4.js` (uncomment and set `G-XXXXXXX`).
- Calendly URL in `assets/js/main.js`.
- Contact email/phone in footer and README.

## Logo & images
- Provided PNG: `mintmelon logo.png`. A WebP version should be exported to `assets/img/logo.webp`.
- Use `picture` tags already included (WebP falls back to PNG).

To generate WebP locally (macOS):
```bash
# Install cwebp (if needed)
brew install webp
cwebp -q 85 "mintmelon logo.png" -o assets/img/logo.webp
```

## Contact form backend (serverless)
You can deploy either Netlify Functions or Vercel Functions at `/api/contact`.

### 1) Netlify Functions
- Create `netlify/functions/contact.js` with CORS enabled.
- Use Zapier Webhook URL to fan out to Airtable/HubSpot.

### 2) Vercel Functions
- Create `api/contact.ts`.
- Post body is JSON `{ name, email, company, role, summary, time }`.
- Validate required fields server-side.
- Send email (e.g., using Resend or SendGrid) and forward to Zapier.

Example Node handler snippet:
```js
export default async function handler(req, res){
  if(req.method!=="POST") return res.status(405).end();
  const {name,email,company,role,summary,time} = req.body||{};
  if(!name || !email) return res.status(400).json({error:'Missing fields'});
  // Honeypot check: website
  if(req.body.website) return res.status(200).json({ok:true});
  // TODO: email via Resend/SendGrid and POST to Zapier webhook
  return res.status(200).json({ok:true});
}
```

## Zapier example (Airtable + Email)
- Trigger: Webhooks by Zapier — Catch Hook.
- Action 1: Airtable — Create Record (Base: Leads, fields mapping from payload).
- Action 2: Gmail/SendGrid — Send email to `hello@mintmelon.com`.
- Copy the Zapier webhook URL and paste in your serverless function.

## Analytics (GA4)
- Set GA4 ID: open `assets/js/ga4.js` and uncomment `gtag('config', 'G-XXXXXXX')` with your ID.
- Events fired:
  - `cta_click` when hero/header buttons clicked (see `main.js`).
  - `contact_submit` after successful form submission.

Verify events:
- Use GA4 DebugView in Realtime while browsing local site with the GA Debug Chrome extension.

## Accessibility
- Semantic HTML, labeled controls, visible focus, color contrast checked.
- Keyboard: menu toggle and carousel track (`tabindex=0` + arrow keys).

Checklist (AA):
- [x] Color contrast of text vs background ≥ 4.5:1 for body, 3:1 for large headings.
- [x] Focus states visible on all interactive elements.
- [x] Semantic landmarks: header, nav, main, section (with labels), footer.
- [x] Images with informative alt text (logo alt included).
- [x] Forms with associated labels and error messaging.

## Lighthouse goals
Run Lighthouse in Chrome DevTools on Home and vertical pages.
- Performance ≥ 85
- Accessibility ≥ 90

Tips to improve score:
- Serve images as WebP and sized.
- Add caching headers via host.
- Minify CSS/JS (optional build step).

After deploy, run Lighthouse in Chrome and drop screenshots into `docs/`.

## Editing content
- Copy lives directly in the HTML for simplicity.
- For CMS-like editing, create `assets/content/home.json` and wire a small fetch to hydrate sections.

## Sitemap & robots
- Update domain and redeploy. `sitemap.xml` and `robots.txt` already included.

## Privacy Policy
- Add a page and link in footer when content is available.

---
© MintMelon Consultancy
