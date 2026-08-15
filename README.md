# Mubasher Ahmed — QA Engineer Portfolio

A multi-page, responsive portfolio built with plain **HTML5, CSS3, and vanilla JavaScript** — no frameworks, no build step. Content is sourced directly from the provided resume; nothing has been invented.

## 1. Folder structure

```
portfolio/
│
├── index.html          Home
├── about.html           About
├── skills.html          Skills
├── experience.html      Experience (timeline)
├── projects.html        Projects
├── education.html       Education
├── contact.html         Contact (validated form)
│
├── css/
│   ├── style.css         Design tokens, base styles, all components
│   ├── responsive.css     Media queries (1024 / 860 / 768 / 480px)
│   └── animations.css     Keyframes + motion utility classes
│
├── js/
│   ├── main.js            Back-to-top button, footer year
│   ├── navigation.js       Mobile hamburger menu + active nav link
│   ├── theme.js            Dark/Light mode toggle (persists via localStorage)
│   ├── animations.js       Scroll-reveal + hero "test run" terminal typing
│   ├── contact.js          Contact form client-side validation
│   └── splash-cursor.js    Lightweight vanilla-JS cursor trail effect
│
├── assets/
│   ├── images/profile.png         Profile photo (extracted from resume)
│   ├── icons/                     (empty — add custom icons here if desired)
│   └── resume/Mubasher_Ahmed_Resume.pdf   Your actual resume file
│
└── README.md
```

## 2. Running the site

No build tools or server-side code are required.

- **Quickest:** double-click `index.html` to open it in a browser.
- **Recommended (avoids any local file/CORS quirks):** serve it with a simple static server, e.g.:
  ```bash
  cd portfolio
  python3 -m http.server 8080
  # then visit http://localhost:8080
  ```
  Or use the VS Code "Live Server" extension.

## 3. Editing content

All content lives directly in the HTML files — there is no CMS or templating layer, so each page is edited independently:

- **Text:** open the relevant `.html` file and edit the text inside the tags directly.
- **Skills:** edit the categorized skill cards in `skills.html`.
- **Experience:** edit the timeline items in `experience.html`.
- **Projects:** edit the project cards in `projects.html`. Each card has a `project-note` chip used because no public repo/live demo links were provided — replace it with a real `<a>` link (in `.project-actions`) once you have one.
- **Education:** edit `education.html`.
- **Contact details:** edit the `.contact-info-item` blocks in `contact.html`.

Because navigation and the footer are repeated on every page, if you add/rename a page, update the `.nav-links` list and `.footer-links` list in **all seven HTML files**.

## 4. Replacing images

- **Profile photo:** replace `assets/images/profile.png` with a new image of the same name (or update the `src` in the `.hero-photo img` tag on `index.html`). Square images ~600×600px work best.
- **Favicon (optional):** add a favicon file to `assets/icons/` and link it with `<link rel="icon" href="assets/icons/favicon.png">` in each page's `<head>`.

## 5. Replacing the resume

Drop your updated PDF into `assets/resume/` and either:
- keep the filename `Mubasher_Ahmed_Resume.pdf`, or
- rename it and update the `href="assets/resume/..."` in the "Resume"/"Download Resume" buttons across all seven HTML files.

## 6. Contact form — no backend included

The form in `contact.html` does full client-side validation (required fields, email format, minimum message length) via `js/contact.js`, but **it does not send email anywhere** — there is no backend wired up, and the JS is explicit about that in its confirmation message rather than pretending otherwise.

To make it actually deliver messages, connect it to a form backend such as:
- [Formspree](https://formspree.io) — add a `action="https://formspree.io/f/your-id"` to the `<form>` and let it POST normally, or
- [EmailJS](https://www.emailjs.com) — call their SDK from `js/contact.js` inside the `submit` handler, or
- your own serverless function / API endpoint.

## 7. Dark / Light mode

A toggle button (sun/moon icon) sits in the navbar on every page. It:

- Applies the saved theme **before first paint** via a tiny inline script in each page's `<head>`, so there's no flash of the wrong theme on load.
- Persists the choice in `localStorage` under the key `portfolio-theme`, so it's remembered across pages and future visits.
- Syncs across open tabs if you switch theme in one and have another open.
- Uses a scoped `.theme-transition` class (added for ~400ms during a switch) so colors fade smoothly without permanently overriding other hover/scroll animations.

All colors are defined once as CSS custom properties in `css/style.css`:
```css
:root, [data-theme="dark"] { --bg-deep: #0a0a0a; --accent: rgb(200, 241, 105); ... }
[data-theme="light"] { --bg-deep: #ffffff; --accent: rgb(160, 199, 68); ... }
```
The light theme uses a slightly deepened lime (`rgb(160,199,68)`) instead of the raw `rgb(200,241,105)` for small text/icons, since the brighter tone doesn't have enough contrast against a white background — buttons and large fills still use the brighter lime freely since contrast there comes from the button's black text, not the page background.

To change either palette, edit the two token blocks — every component (buttons, cards, tags, nav, forms, the terminal, the cursor trail) reads from these variables, so nothing else needs to change.

## 8. The "splash cursor" background effect

`js/splash-cursor.js` is a **lightweight vanilla-JS canvas trail effect**, adapted from the brief's SplashCursor request. No SplashCursor source code was actually included in the original prompt (the placeholder was left unfilled), so this file is an original, dependency-free 2D canvas implementation rather than a port of a specific WebGL fluid simulation — it captures the same idea (a soft glowing trail that follows the pointer) without the cost of a full Navier–Stokes solver.

It:
- runs behind all page content (`z-index` handled in `style.css`)
- never blocks clicks, taps, or scrolling (`pointer-events: none` on the canvas)
- uses `requestAnimationFrame` and cancels the frame on tab-hide / cleanup
- is **automatically disabled** on touch devices, small screens (<768px), `prefers-reduced-motion`, and low-memory devices

If you'd like a closer match to a specific WebGL fluid-simulation reference, swap the contents of `initSplashCursor()` in `js/splash-cursor.js` for that implementation — the DOM hookup (`#splash-canvas`, resize handling, cleanup) is already wired for you.

## 9. External libraries / CDNs used

- **Google Fonts** (`Space Grotesk`, `Inter`, `JetBrains Mono`) — loaded via `<link>` tags in each page's `<head>`. No other external libraries, frameworks, or CDNs are used — everything else is hand-written HTML/CSS/JS.

## 10. Accessibility & performance notes

- Semantic HTML throughout (`header`, `nav`, `main`, `section`, `article`, `footer`), one `<h1>` per page, logical heading order.
- Visible focus states on all interactive elements; a "Skip to content" link on every page.
- Form fields have real `<label>` elements; validation errors are announced via `aria-live`.
- `prefers-reduced-motion` is respected — animations and the cursor effect are disabled/shortened automatically.
- The splash-cursor canvas is capped at ~90 particles and disables itself on constrained devices to keep the page smooth.

## 11. Design system quick reference

- **Palette:** near-black ground (`--bg-deep`) in dark mode / white ground in light mode, with a lime accent (`rgb(200, 241, 105)`, `--accent`) used as a "test passed" signal color throughout, plus white/gray supporting tones. Amber and red are reserved for rare secondary/error states only.
- **Type:** `Space Grotesk` (bold, tight tracking) for headings, `Inter` for body copy, `JetBrains Mono` for labels, tags, and the terminal/test-run motif.
- **Shape:** pill-shaped buttons (`--radius-pill`), soft rounded cards (`--radius-md`/`--radius-lg`) — clean, minimal, generous whitespace.
- **Signature element:** the homepage "test run" terminal that renders the candidate's core skills as a passing automated test suite — a QA-specific idea rather than a generic hero.
- **Theme:** dark by default, switchable to light via the navbar toggle (see §7) — every token has a light-mode counterpart, so no component needs theme-specific overrides.

All design tokens are defined once at the top of `css/style.css` under `:root`/`[data-theme]` — change a color or font there and it updates across the whole site, in both themes.
