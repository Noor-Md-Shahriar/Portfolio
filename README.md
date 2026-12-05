# Noor Mohammad Shahriar — Academic Portfolio

A fast, dependency-free academic portfolio for **Noor Mohammad Shahriar**, Assistant
Professor and Deputy Head of the Department of Electrical & Electronic Engineering at
the University of Global Village, Barishal, Bangladesh.

The design is *inspired by* the academic-portfolio layout of
[azmainsrizon.com](https://www.azmainsrizon.com/) but uses its own structure, palette
and content. No personal data from that site is included.

## What's inside

| Path | Purpose |
| --- | --- |
| `index.html` | Single-page portfolio (about, experience, education, publications, supervision, skills, training, honours, leadership, references, contact) |
| `cv.html` | Full printable CV — use **Print → Save as PDF** |
| `assets/css/styles.css` | Design tokens, light/dark themes, responsive layout, print rules |
| `assets/js/main.js` | Theme toggle, mobile drawer, scroll-spy, reveal animations, expandable lists |
| `assets/img/profile.jpg` | Headshot (900×1200, optimised) |
| `assets/Noor_Shahriar_CV.docx` | Downloadable CV |
| `craft/` | Local-only comparison captures (not published) |

## Run locally

No build step, no dependencies.

```powershell
python -m http.server 8123 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8123/>.

## Editing

- Text and sections live directly in `index.html`.
- Colours and spacing are CSS custom properties at the top of `assets/css/styles.css`.
- The CV page is self-contained in `cv.html`.
- Replace `assets/img/profile.jpg` to change the photo; keep a 3:4 portrait crop.
- The downloadable CV is `assets/Noor_Shahriar_CV.docx`.

## Features

- Responsive from 320 px phones to wide desktops.
- Light/dark theme that follows the operating system on first visit, then remembers
  the visitor's choice.
- Accessible: skip link, landmarks, visible focus, 24 px minimum tap targets,
  reduced-motion support, no horizontal overflow.
- Prints cleanly (the portfolio and the CV).

## Deploying

Published with **GitHub Pages** from the `main` branch, repository root.
Push to `main` and the site updates automatically.

## Content

All content is © Noor Mohammad Shahriar. Please do not reuse the personal text or
photograph without permission.
