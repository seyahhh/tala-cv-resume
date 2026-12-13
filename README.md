# Tala: CV & Resume Maker

Tagline: "Your record, your way."

"Tala" is Filipino for both "record" and "star".

A browser-only resume builder. Applicants fill in a step-by-step form, see a live preview, pick a template and paper size, and export to PDF or image. No data is sent to any server.

## Run locally

ES modules need an HTTP server (opening `index.html` directly will not work).

```
cd resume-builder
python -m http.server 8000
```

Or run `npm run dev` (uses `npx serve`, port 3000).

Then open http://localhost:8000 for the landing page and http://localhost:8000/build.html for the builder. On Vercel the builder is at `/build` (clean URLs). Alternatively: `npx serve .` (also supports clean URLs).

## Deploy to Vercel

Option A, GitHub:
1. Push this folder to a GitHub repository.
2. In Vercel, choose Add New > Project and import the repository.
3. Framework Preset: Other. Build Command: leave empty. Output Directory: leave empty (root).
4. Deploy.

Option B, CLI:
```
npm i -g vercel
vercel        # preview deployment
vercel --prod # production
```

`vercel.json` adds security headers. The Content Security Policy sets `connect-src 'none'`, so the page cannot send data anywhere, even by mistake.

## Project structure

```
index.html              Homepage (purpose, value, how it works, templates, privacy, FAQ)
dashboard.html          Dashboard: progress, quick actions, checklist, templates, video (/dashboard)
build.html              The resume builder (/build, steps open by hash, e.g. /build#summary)
tutorial.html           Slide tutorial with Exit on every slide (/tutorial?from=home|dashboard|build)
media/                  Tutorial video (MP4), captions (WebVTT), poster
tools/record-tutorial.py  Re-records the tutorial video, captions and transcript
404.html                Custom not-found page
robots.txt              Allows the landing page, hides /build from search
og-image.jpg            Social share preview (1200 x 630)
favicon.svg
vercel.json             Security, privacy and caching headers
fonts/                  Self-hosted Plus Jakarta Sans, Montserrat, Lora, Playfair Display (SIL Open Font License)
css/base.css            Design system: colors, type, buttons, header, footer
css/landing.css         Landing page sections
css/app.css             Builder interface, phone layout, print rules
css/dashboard.css       Dashboard
css/tutorial.css        Tutorial
css/resume.css          Resume page and template styles (print units)
js/nav.js               Mobile menu
js/dashboard.js         Dashboard logic
js/tutorial.js          Tutorial slides, keyboard shortcuts, exit
js/clear.js             Shared "Clear all" dialog and screen reader announcements
js/app.js               Wizard navigation, validation summary, wiring
js/state.js             In-memory state mirrored to sessionStorage
js/steps.js             Step and field definitions, paper sizes
js/form.js              Builds accessible fields from definitions
js/validate.js          Field validation messages
js/preview.js           Live preview, scaling, paper size, page count
js/doctype.js           Switching between Resume, Academic CV and Philippine-style CV
js/sections.js          Section catalog: names, kinds and order per document type
js/sample.js            Fictional sample content for previews and thumbnails
js/templates/catalog.js The 20 formats (10 resume, 10 CV) as configurations
js/templates/engine.js  Layout engine that draws any format from its configuration
js/templates/index.js   Registry, per-type filtering, hidden-field filtering
images/templates/       WebP thumbnails of every format (generated)
tools/render-thumbnails.py  Regenerates the thumbnails
tools/thumbs.html       Render page used by the thumbnail tool (not deployed)
.vercelignore           Keeps tools/ and docs out of the deployment
docs/HCI-ACCESSIBILITY.md  Design, accessibility and audit log
```

## Changing the name

The name "Tala" appears in the logo (`.logo-name` and `.logo-sub`), page titles, footer, and link-preview tags of the HTML files, and in page titles set by `js/app.js` and `js/tutorial.js`. Session storage keys start with `tala:`.

## Adding a format

1. Add a configuration to `js/templates/catalog.js` (layout, header, photo shape, heading style, colors, fonts). The comments in `engine.js` list every option.
2. Add any format-specific CSS to `css/resume.css` under "Per-format touches" (`.tpl-<id>`).
3. Serve the site on port 8765 and run `python tools/render-thumbnails.py`.
4. Add a card to the homepage formats section in `index.html`.

## Updating the tutorial video

After changing the interface, serve the site on port 8765 and run `python tools/record-tutorial.py`. It records a real walkthrough with Playwright, converts it to MP4 with ffmpeg, writes the captions, and refreshes the transcript in `dashboard.html`.

## Build roadmap

| Step | Scope | Status |
|------|-------|--------|
| 1 | Foundation: wizard, session storage, Personal and Summary steps, Plain ATS template, paper sizes, live preview | Done |
| 1.5 | Redesign: green design system, landing page, responsive phone and laptop layouts, site audit items | Done |
| 1.6 | Dashboard, slide tutorial with exit, tutorial video with captions, "Not applicable" option and missing/incorrect field errors | Done |
| 1.7 | Document types (Resume, Academic CV, Philippine-style CV), Personal information step, six working templates (3 resume, 3 CV) | Done |
| 1.8 | Layout engine, 20 formats (10 resume, 10 CV), section catalog per type, thumbnails, format switcher in the builder | Done |
| 2 | Remaining sections per document type. Resume: experience, education, skills, projects, certifications, languages. Academic CV: education, research, publications, presentations, teaching, grants, awards, memberships, references. Philippine-style CV: education by level, work experience, trainings and seminars, eligibility, skills, character references, certification statement and signature | Next |
| 3 | Section ordering and show/hide per document | |
| 4 | Full customization: colors with live contrast check, fonts, font size, spacing, section order | |
| 5 | Export: print to PDF, one-click PDF, PNG/JPG; data wiped after export | |
| 6 | Final accessibility and usability audit, keyboard and screen reader testing | |
