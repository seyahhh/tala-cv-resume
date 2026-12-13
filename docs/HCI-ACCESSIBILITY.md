# HCI and Accessibility Log

Target: WCAG 2.2 Level AA. Usability guided by Nielsen's 10 usability heuristics. Each build step adds its decisions here.

## Step 1: Foundation

### Privacy by design
| Decision | Reason |
|----------|--------|
| All processing happens in the browser; no backend | Resume data includes personal details (address, phone, birth date). Nothing to leak if nothing is sent. |
| `sessionStorage` instead of `localStorage` | Survives an accidental refresh, but the browser discards it when the tab closes. |
| CSP `connect-src 'none'` and `form-action 'none'` | Technically blocks any network transmission of form data. |
| Photo resized to 600 px JPEG in a canvas | Keeps storage small and strips most original metadata (EXIF location). |
| Privacy note always visible in the header | Users know where their data is before they type (heuristic 1: visibility of system status). |
| "Clear all" with confirmation dialog | Destructive and irreversible, so it is confirmed (heuristic 5: error prevention). |

### WCAG 2.2 success criteria addressed
| SC | Level | Implementation |
|----|-------|----------------|
| 1.1.1 Non-text Content | A | Decorative icons use `aria-hidden`; uploaded photo thumbnail has alt text. |
| 1.3.1 Info and Relationships | A | Real `<label for>`, `<nav>`, `<main>`, `<section>`, `<ol>` stepper, heading hierarchy. Hints and errors linked with `aria-describedby`. |
| 1.3.5 Identify Input Purpose | AA | `autocomplete` on name, email, tel, address, url, organization-title. |
| 1.4.1 Use of Color | A | Errors show an icon and text, required fields say "(required)" in words, completed steps show a check mark. |
| 1.4.3 Contrast (Minimum) | AA | Body text 14.7:1, muted text 7.6:1, primary 6.7:1 (light mode); dark mode checked with axe. |
| 1.4.10 Reflow | AA | Single-column layout below 960 px with an Edit / Preview switch; no horizontal scrolling at 320 px. |
| 1.4.11 Non-text Contrast | AA | Input borders 4.8:1; focus ring 3 px. |
| 1.4.12 Text Spacing | AA | Relative units and no fixed heights on text containers. |
| 2.1.1 Keyboard | A | Native buttons, inputs, `<details>` and `<dialog>`; no custom widgets that need key handling. |
| 2.4.1 Bypass Blocks | A | "Skip to form" link. |
| 2.4.2 Page Titled | A | Title updates per step, for example "Summary – Resume – Tala". |
| 2.4.3 Focus Order | A | On step change, focus moves to the step heading; after a failed Next, focus moves to the error summary. |
| 2.4.6 Headings and Labels | AA | Every field has a visible, descriptive label and hint. |
| 2.4.7 / 2.4.11 Focus Visible / Not Obscured | AA | 3 px outline with offset on every focusable element; sticky action bar does not cover focused fields. |
| 2.5.8 Target Size (Minimum) | AA | Buttons and inputs are at least 44 px high (exceeds the 24 px minimum). |
| 3.1.1 Language of Page | A | `lang="en"`. |
| 3.2.2 On Input | A | Changing a field never moves focus or changes the step. |
| 3.3.1 Error Identification | A | Error text next to the field plus an error summary with links to each field. |
| 3.3.2 Labels or Instructions | A | Hints with examples (phone format, LinkedIn format). |
| 3.3.3 Error Suggestion | AA | Messages say how to fix the problem, for example "Enter an email address in the format name@example.com." |
| 3.3.7 Redundant Entry | A | Entered data persists across steps and refreshes, so nothing has to be typed twice. |
| 4.1.2 Name, Role, Value | A | `aria-current="step"`, `aria-pressed` on view toggle, `aria-invalid` on fields with errors. |
| 4.1.3 Status Messages | AA | Polite live region announces step changes, photo added or removed, paper size, page count, summary length. |

### Usability heuristics applied
| Heuristic | Implementation |
|-----------|----------------|
| 1. Visibility of system status | Live preview, "Step X of Y", completion checks in the stepper, page-count warning. |
| 2. Match with the real world | Paper sizes named the way Filipino applicants say them (short bond, long bond). Section titles from real resumes (Career Objective, Professional Summary). |
| 3. User control and freedom | Any step can be opened from the stepper; Back button; Clear all can be cancelled. |
| 4. Consistency and standards | One field pattern everywhere: label, hint, error, input. |
| 5. Error prevention | Validation runs on blur only after the user has typed, not while typing; confirmation before clearing. |
| 6. Recognition rather than recall | Examples in every hint; optional "Show an example" for the summary. |
| 7. Flexibility and efficiency | Browser autofill supported through `autocomplete`. |
| 8. Aesthetic and minimalist design | One section per step; the resume is the only visual focus on the right. |
| 9. Help users recover from errors | Error summary links jump straight to the field. |
| 10. Help and documentation | Inline hints and examples instead of a separate help page. |

### Additional
- Respects `prefers-color-scheme` (dark mode) and `prefers-reduced-motion`.
- Resume page uses print units (mm, in, pt) so the preview matches the printed page.
- Dashed lines in the preview show where a second sheet would begin.

### Testing done for Step 1
- axe-core 4 (WCAG 2.0/2.1/2.2 A and AA plus best practices): 0 violations in light and dark mode.
- Playwright: validation summary and focus, email error message, step navigation focus, data kept after reload, print media, 390 px mobile layout.

### Known items for later steps
- Heading levels inside the resume (h3/h4) will be reviewed for the exported PDF in Step 5.
- Manual screen reader passes (NVDA on Windows, TalkBack on Android) planned for Step 6.

## Step 1.5: Redesign and landing page

### Visual direction
Based on the supplied Bloom Energy reference: fresh green palette, soft rounded green panels, pill buttons with a circular arrow, numbered process badges. Light greens are decorative only; every text color pair was checked for AA contrast in light and dark mode.

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| Primary | #2e7d32 (5.1:1 with white) | #81c784 | Buttons, links, badges |
| Text | #17261c (15.9:1) | #e6efe8 | Body text |
| Muted | #475a4d (7.4:1) | #b6c7bb | Hints, descriptions |
| Panel | #f2f8f2 | #1a2a20 | Section and card backgrounds |
| Accent | #66bb6a | #4caf50 | Decoration only, never text |

### Landing page structure (from "The Million-Dollar UX Design" reference)
| Principle | Where it appears |
|-----------|------------------|
| Purpose | Hero headline states the goal in one sentence. |
| Hierarchy | One h1, one h2 per section, large headline, single primary call to action per screen. |
| Value proposition | "Why applicants use this builder" cards. |
| Journey | "How it works" numbered 01 to 04, mirrors the real builder steps. |
| Content | Short sentences, scannable cards, FAQ in expandable sections. |
| Trust signals | Privacy section with concrete, verifiable claims (no fabricated testimonials or user counts). |
| Usability | Native links and disclosure elements; predictable navigation. |
| Navigation | Four anchor links plus one call to action; collapses into a menu button on phones. |
| Visual balance | Generous white space, alternating plain and tinted sections. |
| Engagement | Hover and focus feedback on buttons; arrow nudge on the pill button (disabled with reduced motion). |
| Accessibility | See audit below. |
| Conversion | "Start building" repeated in the header, hero, and closing banner. No sign-up wall. |
| Consistency | Shared design system (`base.css`) for landing page, builder, and 404 page. |
| Iteration | This log records each change and its test results. |

### Website audit checklist (from the "Website Audit Cheat Sheet" reference)
| Area | Status | Implementation |
|------|--------|----------------|
| Technical SEO | Done | Unique titles and meta descriptions, `robots.txt`, `/build` set to `noindex`, custom 404 page, clean URLs. Sitemap and canonical tags to add once the final domain is known. |
| Performance | Done | No frameworks or external requests; one self-hosted 27 KB font, preloaded, `font-display: swap`; fonts cached for one year; share image compressed to 65 KB. |
| Mobile usability | Done | Tested at 390 px and 1366 px: no horizontal scrolling, 44 px minimum targets, 16 px input text (prevents iOS zoom), menu button on phones, sticky Edit / Preview switch in the builder. |
| On-page SEO | Done | Logical heading structure, descriptive link text, decorative images hidden from assistive tech, Open Graph and Twitter card tags. |
| User experience | Done | Clear calls to action, consistent components, low friction (no account). |
| Conversion | Done | Primary call to action visible above the fold on phone and laptop. |
| Content quality | Done | Plain language, local context (short bond, long bond, photo expectations). |
| Security | Done | HTTPS with HSTS, strict Content Security Policy, `X-Frame-Options: DENY`, `nosniff`, no third-party scripts. |
| Accessibility | Done | axe-core: 0 violations on landing, builder and 404 pages, light and dark, phone and laptop. |
| Analytics and tracking | Not used by design | No analytics, cookies or tracking, consistent with the privacy promise. |

### New accessibility details
- Mobile menu is a disclosure button with `aria-expanded` and `aria-controls`; closes on Escape (focus returns to the button), on link selection, and on tapping outside.
- Skip link on every page.
- Hero and closing banner use a white focus ring on dark green.
- FAQ uses native `<details>`/`<summary>`, operable by keyboard and announced by screen readers without extra ARIA.
- Builder: the Edit / Preview switch sits inside the main landmark and stays visible while scrolling on phones.

### Testing done for Step 1.5
- axe-core 4 (WCAG 2.0/2.1/2.2 A and AA plus best practices) on landing, builder and 404 pages at 390 px and 1366 px, light and dark: 0 violations.
- Horizontal overflow check at both widths: none.
- Mobile menu: opens, closes on Escape, focus returns to the menu button.

## Step 1.6: Dashboard, tutorial, validation rules

### User flow
Homepage → Dashboard → Builder. Every app page has the same header: Dashboard, Builder, Tutorial, Clear all (heuristic 4: consistency). The builder's last step returns to the dashboard. Builder steps can be opened directly (`/build#summary`), so dashboard "Fix" links land on the exact section.

### Validation: missing, incorrect, or not applicable
| Rule | Message example |
|------|-----------------|
| Required field empty (name, email) | "Enter your full name." |
| Other field empty and not marked N/A | "Enter your phone number, or select "Not applicable"." |
| Wrong format | "Enter an email address in the format name@example.com." / "Enter your first and last name using letters, spaces, periods, apostrophes or hyphens only." |
| Photo problems | File type, over 10 MB, or under 200 × 200 px, each with its own message. |

- Errors appear next to the field (icon + text, never color alone) and in an error summary with links when the user selects Next (WCAG 3.3.1, 3.3.3).
- Format errors appear when leaving a field, not while typing; an error clears as soon as the entry is corrected.
- "Not applicable" is a toggle button (`aria-pressed`) under each non-required field. Its accessible name includes the field ("Not applicable for phone number"). When on, the field is disabled with a dashed style, its value is left off the resume, the change is announced, and the earlier value is restored if the user turns it off (heuristic 3: user control and freedom).
- Required fields have no "Not applicable" option.
- A step counts as complete only when every field is valid or marked not applicable; the stepper and dashboard use the same rule.

### Dashboard
| Part | HCI rationale |
|------|---------------|
| Progress (mini preview, native `<progress>`, template, paper, length) | Visibility of system status. |
| Quick actions | Efficiency: common tasks in one place. "Download" explains why it is not available yet instead of silently failing (`aria-disabled` plus a description). |
| Sections list | Status in words and icons; "Fix"/"Review" links include the section name for screen readers. |
| Resume checklist | Error prevention: tips on summary length, page count, photo vs template, and number-heavy email addresses. |
| Template gallery | Native radio group in a `<fieldset>`; unavailable templates are disabled and labelled "Coming soon". |
| Tutorial offer | Shown once per tab session, dismissible, never forced. "No thanks" moves focus to the page heading. |
| Tutorial video | See below. |

### Tutorial page
- Six slides: welcome, privacy, dashboard, filling in sections, templates and paper, download.
- "Exit tutorial" is visible on every slide and returns the user to where they came from (`?from=`). Esc also exits.
- Back, Next, and numbered dots (`aria-current="step"`, accessible name "Slide 3: Start from the dashboard"). Left and Right arrow keys move between slides.
- On slide change, focus moves to the slide heading and the page title updates; a progress bar and "Slide X of 6" show position.
- Plain HTML slides, no autoplay or animation that moves without user action (WCAG 2.2.2).

### Tutorial video
- A real screen recording of the builder (56 seconds, 1280 × 720, 1 MB MP4), so it always shows the actual interface.
- No audio, so no audio description track is needed; captions (WebVTT, on by default) narrate each action (WCAG 1.2.1, 1.2.2).
- Full text transcript in an expandable section below the video (WCAG 1.2.3 alternative).
- Native `<video controls>`: keyboard operable, no autoplay, `playsinline` for phones, poster frame, `preload="metadata"` to save mobile data.
- Re-recorded with `tools/record-tutorial.py` whenever the interface changes.

### Testing done for Step 1.6
- axe-core 4 (WCAG 2.0/2.1/2.2 A and AA plus best practices): 0 violations on homepage, dashboard, builder, tutorial and 404 pages; 390 px and 1366 px; light and dark.
- No horizontal scrolling on any page at 390 px.
- Playwright: homepage call to action opens the dashboard; empty Next lists all 8 personal-detail problems; name and URL format errors; "Not applicable" disables the field and clears its error; completion updates on the dashboard; tutorial arrow keys and Esc exit back to the dashboard and hide the offer.
- Fixed during testing: placeholder text in the preview raised from 2.5:1 to 4.8:1 contrast; privacy strip moved inside the header landmark.

## Step 1.7: Resume vs Curriculum Vitae

### Document types
| Type | Purpose | Steps so far | Templates |
|------|---------|--------------|-----------|
| Resume | Short, targeted, for one kind of job | Personal details, Summary | Plain ATS, Dark sidebar, Minimal two-column |
| Academic CV | Complete academic record, no page limit | Personal details, Research profile | Classic academic, Philippine photo header, Modern CV |
| Philippine-style CV | Formal, photo, full personal information, signed certification | Personal details, Personal information, Career objective | Classic academic, Philippine photo header, Modern CV |

- The user chooses the type first on the dashboard (radio cards with a plain-language description, "Best for", and key facts). Selecting Start building without a type shows an error and moves focus to the choices. Opening the builder directly without a type redirects to the chooser with the same error.
- Switching type keeps every entry. Steps, field labels, hints, examples, and section-title options change to fit the type; fields that do not belong to the type are hidden from the form and from the document, not deleted (heuristic 3: user control and freedom; WCAG 3.3.7 redundant entry).
- If the current template does not belong to the new type, the type's default template is selected and the change is announced.
- The builder shows "Making: [type]" with a Change link, so the current document is always visible (heuristic 1).
- No length warnings: the page count is shown as information only.

### Personal information step (Philippine-style CV)
- Date of birth uses a native date picker; age is calculated automatically, never typed (WCAG 3.3.7). Future dates and ages outside 14 to 100 show specific errors.
- Sex and civil status are dropdowns with a "Select…" placeholder; both can be marked "Not applicable".
- Height and weight accept common formats (160 cm, 5'3", 57 kg) with format-specific error messages.
- Hints tell the user that these details are optional on most applications and should be included only when asked, which supports privacy and avoids encouraging unnecessary disclosure.

### Templates
- Resume and CV templates are separate sets; the dashboard gallery shows only the set for the chosen type.
- All templates use real text (selectable, readable by applicant tracking systems and screen readers) and print units.
- Photo areas show a neutral frame until a photo is added and disappear when the photo is marked "Not applicable".
- CV templates label the document "Curriculum Vitae" where the layout has room for it.

### Bug fixed during testing
- Changes made less than 250 ms before leaving a page were not saved. The state now saves immediately on `pagehide` and when the tab is hidden.

### Testing done for Step 1.7
- axe-core 4 (WCAG 2.0/2.1/2.2 A and AA plus best practices): 0 violations on homepage, dashboard, builder, tutorial and 404 pages; 390 px and 1366 px; light and dark.
- Playwright: builder without a type redirects with an error; Start building without a type shows an error; choosing Philippine-style CV shows three CV templates and three steps; future birth date and invalid height errors; missing-field errors for the Personal information step; age appears in the preview; switching to Resume hides personal information from the preview; switching back restores it.
- Visual check of all six templates with sample data and a placeholder photo.

## Step 1.8: Twenty formats (10 resume, 10 CV)

### Sources used for content conventions
- Britannica, "Curriculum vitae": https://www.britannica.com/money/curriculum-vitae-document
- Britannica, "Resume": https://www.britannica.com/topic/resume
- University of Minnesota College of Liberal Arts, "Curriculum Vitae (CV)": https://cla.umn.edu/undergraduate-students/career-planning/job-search-strategies/curriculum-vitae-cv
- Indeed, "What is a CV?": https://www.indeed.com/career-advice/resumes-cover-letters/what-is-a-cv
- UC Berkeley Career Engagement, "Sample Resumes": https://career.berkeley.edu/prepare-for-success/resumes/sample-resumes/

Conventions applied from these sources:
- Resumes are short and tailored; sections lead with experience, then education, projects, and skills.
- CVs are comprehensive and cumulative, with more sections (research, publications, presentations, teaching, grants, awards, memberships); academic CVs lead with education and research.
- Some countries expect personal details on a CV; the Philippine-style CV leads with personal information and education by level (tertiary, secondary, primary).
- Clean standard fonts, body text around 10 to 12 pt, consistent dates and bullet points.

### Section catalog
| Document | Section order |
|----------|---------------|
| Resume | Summary, Work Experience, Education, Projects, Skills, Certifications, Leadership and Activities, Awards and Honors, Languages, Interests, References |
| Academic CV | Research Interests, Education, Research Experience, Publications, Conference Presentations, Teaching Experience, Professional Experience, Grants and Fellowships, Awards and Honors, Professional Memberships, Technical Skills, Languages, References |
| Philippine-style CV | Career Objective, Personal Information, Educational Background, Work Experience, Trainings and Seminars, Eligibility and Licenses, Skills, Languages, Awards and Recognition, Character References, Certification and signature |

The form steps for these sections come in Step 2; every format already knows how to draw them. Empty sections are left off the page.

### Formats
| # | Resume format | Based on | # | CV format | Recommended for |
|---|---------------|----------|---|-----------|-----------------|
| 1 | Plain ATS | Harvard template | 1 | Classic academic | Academic CV |
| 2 | Classic professional | Centered caps header with ruled sections | 2 | Philippine photo header | Philippine-style CV |
| 3 | Timeline | Left column plus timeline | 3 | Modern CV | Philippine-style CV |
| 4 | Dark sidebar | Photo in a dark column | 4 | Soft sidebar | Philippine-style CV (education by level) |
| 5 | Minimal two-column | Centered header, divided columns | 5 | Simple CV | Philippine-style CV ("CURRICULUM VITAE" title) |
| 6 | Grey panel | Key skills panel | 6 | Portrait header | Philippine-style CV |
| 7 | Mint banner | Tinted section bars | 7 | Scholar | Academic CV (dates in a left column) |
| 8 | Orange accent | Photo header, right column | 8 | Research sidebar | Academic CV |
| 9 | Navy labels | Headings in a left column | 9 | Government formal | Philippine-style CV (boxed, ID photo) |
| 10 | Tech | Skill tags, accent bars | 10 | Elegant | Academic CV |

### Design and accessibility decisions
- One layout engine draws every format from a configuration (layout, header, photo shape, heading style, contact style, skills style, date position, colors, fonts). This keeps spacing, hierarchy, and print sizes consistent across all 20 (heuristic 4: consistency), and new formats can be added without new code.
- All formats use real, selectable text. Icons in contact lines are decorative (`aria-hidden`) and every contact value is written out in full, so applicant tracking systems and screen readers get the same information.
- Text colors on colored backgrounds were chosen for at least 4.5:1 contrast. Orange and mint are used only for bars, markers, and backgrounds, never for body text.
- Fonts are self-hosted (Plus Jakarta Sans, Montserrat, Lora, Playfair Display, plus Times New Roman and Arial), so they load quickly, work offline, and send no requests to other sites.
- Photo areas show a neutral frame until a photo is added; the "Elegant" format shows a photo only when one is added.
- The dashboard gallery shows the formats for the chosen document type, with "Recommended" first, a photo or no-photo tag, and a "Best for" line. Thumbnails are pre-rendered WebP images (about 30 KB each, lazy-loaded) with empty alt text, because the format name and description next to each one already say what it is.
- The builder preview has a Format dropdown (recommended first) so users can compare formats while looking at their own details.

### Testing done for Step 1.8
- Visual check of all 20 formats with full sample content.
- axe-core 4 (WCAG 2.0/2.1/2.2 A and AA plus best practices): 0 violations on homepage, dashboard, builder, tutorial and 404 pages; 390 px and 1366 px; light and dark.
- Fixed during testing: font names broke the inline style attribute (formats fell back to the default font); dark sidebar headings were the same color as the sidebar; long sidebar headings wrapped mid-word; focus did not reach the first document choice after a redirect.

## Name: Tala
- Full name: "Tala: CV & Resume Maker". "Tala" is Filipino for both "record" and "star"; the descriptor names both document types so users know at a glance that the site makes CVs and resumes (heuristic 2: match with the real world).
- The logo shows "Tala" with "CV & Resume Maker" beneath it; the logo link's accessible name is "Tala, CV and Resume Maker, home".
- Page titles follow "Page – Tala", for example "Summary – Resume – Tala".

## Step 2: All sections, Save, and Print or download

- Every section has a form: entries with start date, end date, and "Present"; Add as many as needed; Edit, Move up, Move down, Remove with Undo. Skills and languages use chips; references support "Available upon request"; Philippine CVs have a certification statement, place, date, and optional signature upload. "More sections" lets users add their own sections, such as About Me or Profile.
- Every section needs at least one entry or "Not applicable", with error messages that say how to fix the problem.
- Each step has Back, Save, and Next. Save confirms with the time. An unsaved entry blocks leaving the step until it is saved or cancelled.
- The last step, Finish and download, shows a review of every step, then Print or save as PDF (selectable text, recommended), Download PDF, and Download image. "Done: go to dashboard" is a separate button.
- Print and download buttons are also in the preview toolbar on every step. Exporting an incomplete document asks for confirmation first. After exporting, a dialog offers to clear all details.

### Tutorial video and slides updated for the new process
- The video (2 minutes 15 seconds, 25 captions) walks through the full process: choose the document type, fill in personal details, Not applicable, Save, Next, summary, adding work experience with start date and Present, a second entry with an end date, education, marking whole sections not applicable, skills and languages, references "Available upon request", an About Me section, Finish and download, Download PDF, the clear-details dialog, and Done.
- Each caption stays on screen for at least 2.5 seconds or about 3.3 words per second, whichever is longer, so it can be read in time (supports WCAG 1.2.2).
- The tutorial now has 7 slides, adding "Add as many entries as you need" and an updated "Print or download" slide.
