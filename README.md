# Mpano Courrier & Relocation Services

Rwanda's premier moving and courier company — professional, reliable, and fully insured services across all provinces.

## Overview

This is the official website for **Mpano Courier & Relocation Services**. It includes:

- **Responsive layout**: Card sections use 3-1-1 (three cards), 2-1-1 (two cards), and 5-1-1 (five cards) breakpoints for different screen sizes.
- **Scroll-triggered animations**: Unique GSAP + ScrollTrigger animations per section (play on scroll in, reverse on scroll out).
- **Contact form**: Uses **Netlify Forms** for submission handling when deployed on Netlify.
- **Lazy loading**: Images below the fold use `loading="lazy"` and `decoding="async"` for better performance.
- **Interactive UI**: Magnetic buttons, smooth scroll, cursor effects, and section reveal on scroll.

## Quick start

### Local development

Serve the `public` folder locally:

```bash
npx serve public
```

Or with Netlify CLI (recommended if you plan to deploy and test forms):

```bash
npm i -g netlify-cli
netlify dev
```

Open the URL shown (e.g. `http://localhost:8888`).

### Image conversion (WebP)

To convert images to WebP (optional, for smaller assets):

```bash
npm run convert-webp
```

Requires Node and the project’s `package.json` scripts/dependencies (e.g. `sharp`).

## Project structure

- `public/` — Static site root
  - `index.html` — Single-page layout (hero, about, services, network, gallery, testimonials, FAQs, contact)
  - `css/main.css` — Styles and responsive breakpoints
  - `js/main.js` — Preloader, navbar, GSAP animations, contact form, FAQs, testimonials
  - `images/` — Logos and content images (WebP with fallbacks)

## Deploying to Netlify

1. Push the repo to GitHub/GitLab/Bitbucket, or drag-and-drop the `public` folder in the Netlify dashboard.
2. **Publish directory**: set to `public` (or root if your build outputs to `public`).
3. The contact form is set up for **Netlify form detection**:
   - Form has `method="POST"`, `action="/"`, `data-netlify="true"`, and `name="contact"`.
   - Hidden input `name="form-name"` value `contact` is included.
   - Submissions appear under **Forms** in the Netlify dashboard once the site is deployed.

No server-side code is required; Netlify parses the form at deploy time and provides the backend.

## Responsive breakpoints

- **3 cards** (e.g. Why Us, Network, District): 3 columns → 1 column at 1024px and 768px; content centered with `max-width: 960px`.
- **2 cards** (About): 2 columns → 1 column at 1024px; centered with `max-width: 960px` / `480px`.
- **5 cards** (Stats): 5 columns → 1 column at 1024px and 768px; centered with `max-width: 1000px` / `360px` / `320px`.

## Tech stack

- HTML5, CSS3 (custom properties, Grid, Flexbox)
- Vanilla JavaScript (ES6+)
- GSAP 3 + ScrollTrigger (animations)
- Font Awesome (icons)
- Netlify (hosting + forms)

---

© Mpano Courier & Relocation Services. Built for Rwanda.
