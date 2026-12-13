// Layout engine. Every format is a configuration object (see catalog.js);
// this file turns a configuration plus the user's data into the page.
//
// Configuration fields:
//   layout   single | side-left | side-right | label | timeline
//   header   center | left | split | band | side | photo-left | boxed | title
//   photo    none | cover | round | rounded | id         (shape of the photo area)
//   heading  heading style class (see resume.css, "hs-" rules)
//   contact  inline | icons | stack | grid | labels
//   skills   inline | bullets | columns | tags
//   dates    right | below | left
//   side     section ids placed in the side column ('contact' included)
//   fonts    { head, body }  colors in `vars`

import { ORDER, sectionLabel, SECTIONS } from '../sections.js';
import { esc, multiline, ph, contacts, personalInfo, formatDate } from './util.js';
import { entryDates, entryBullets, monthYear } from '../sectiondefs.js';

const FONTS = {
  // Single quotes: these values go inside a double-quoted style attribute.
  jakarta: "'Jakarta', 'Segoe UI', Arial, sans-serif",
  montserrat: "'Montserrat', 'Segoe UI', Arial, sans-serif",
  lora: "'Lora', Georgia, serif",
  playfair: "'Playfair', Georgia, serif",
  times: "'Times New Roman', Times, Georgia, serif",
  arial: "Arial, 'Helvetica Neue', Helvetica, sans-serif"
};

const ICONS = {
  Phone: '<path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/>',
  Email: '<path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z"/>',
  Address: '<path d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/>',
  LinkedIn: '<path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.3 18H5.7v-8h2.6v8ZM7 8.8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3ZM18.3 18h-2.6v-3.9c0-.9 0-2.1-1.3-2.1s-1.5 1-1.5 2V18h-2.6v-8h2.5v1.1c.4-.7 1.2-1.3 2.5-1.3 2.7 0 3.1 1.8 3.1 4V18Z"/>',
  Website: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.9 6h-3a15.7 15.7 0 0 0-1.3-3.6A8 8 0 0 1 18.9 8ZM12 4c.8 1.2 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.8 1.9-4ZM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4H4.3Zm.8 2h3a15.7 15.7 0 0 0 1.3 3.6A8 8 0 0 1 5.1 16Zm3-8h-3a8 8 0 0 1 4.3-3.6C8.8 5.5 8.4 6.7 8.1 8ZM12 20c-.8-1.2-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.8-1.9 4Zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4Zm.3 5.6c.6-1.1 1-2.3 1.3-3.6h3a8 8 0 0 1-4.3 3.6Zm1.7-5.6a16.5 16.5 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4h-3.4Z"/>'
};
const icon = (label) => `<svg class="t-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[label] || ''}</svg>`;

/* ---------- small pieces ---------- */

const dateRange = (e) => entryDates(e);

function photoBlock(s, cfg) {
  if (!cfg.photo || cfg.photo === 'none') return '';
  const cls = `t-photo t-photo-${cfg.photo}`;
  if (s.personal.photo) {
    const alt = s.personal.fullName ? `Photo of ${esc(s.personal.fullName)}` : 'Photo';
    return `<img class="${cls}" src="${s.personal.photo}" alt="${alt}">`;
  }
  if (s.na['personal.photo'] || cfg.photoOptional) return '';
  return `<div class="${cls} t-photo-empty" aria-hidden="true"><span>Photo</span></div>`;
}

function contactBlock(s, style) {
  const items = contacts(s.personal);
  if (!items.length) return `<ul class="t-contact t-contact-${style}"><li>${ph('Phone · Email · Address')}</li></ul>`;
  const li = ([label, v]) => {
    switch (style) {
      case 'icons': return `<li>${icon(label)}<span>${esc(v)}</span></li>`;
      case 'labels': return `<li><span class="t-clabel">${label}</span><span>${esc(v)}</span></li>`;
      case 'stack': return `<li><span class="t-clabel">${label}:</span> ${esc(v)}</li>`;
      default: return `<li>${esc(v)}</li>`;
    }
  };
  return `<ul class="t-contact t-contact-${style}">${items.map(li).join('')}</ul>`;
}

function nameBlock(s, cfg) {
  const p = s.personal;
  return `
    ${cfg.docLabel && cfg.header !== 'title' ? '<p class="t-doclabel">Curriculum Vitae</p>' : ''}
    <h3 class="t-name">${p.fullName ? esc(p.fullName) : ph('Your Name')}</h3>
    ${p.jobTitle ? `<p class="t-title">${esc(p.jobTitle)}</p>` : ''}`;
}

/* ---------- section bodies ---------- */

function entriesBody(list, cfg, id) {
  let lastLevel = '';
  return list.map((e) => {
    const level = id === 'education' && e.level && e.level !== lastLevel ? `<p class="t-level">${esc(e.level)}</p>` : '';
    if (e.level) lastLevel = e.level;
    const org = [e.org, e.location].filter(Boolean).map(esc).join(', ');
    const bullets = entryBullets(e);
    return `${level}
      <div class="t-entry">
        <div class="t-entry-head">
          <p class="t-entry-title">${esc(e.title)}</p>
          ${dateRange(e) ? `<p class="t-entry-date">${esc(dateRange(e))}</p>` : ''}
        </div>
        ${org ? `<p class="t-entry-org">${org}</p>` : ''}
        ${bullets.length ? `<ul class="t-bullets">${bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
      </div>`;
  }).join('');
}

function listBody(list) {
  return `<ul class="t-list">${list.map((i) => {
    const date = i.date || monthYear(i.whenMonth, i.whenYear);
    return `<li><span class="t-item-name">${esc(i.name)}</span>${i.detail ? `<span class="t-item-detail">${esc(i.detail)}</span>` : ''}${date ? `<span class="t-item-date">${esc(date)}</span>` : ''}</li>`;
  }).join('')}</ul>`;
}

function body(id, s, cfg) {
  const sec = s.sections;
  switch (SECTIONS[id].kind) {
    case 'text':
      return s.summary.text.trim() ? `<p class="t-text">${multiline(s.summary.text)}</p>` : `<p class="t-text">${ph('Your summary appears here.')}</p>`;
    case 'info': {
      const rows = personalInfo(s.info);
      return `<dl class="t-info">${rows.map(([l, v]) => `<div><dt>${l}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
    }
    case 'entries': return entriesBody(sec[id], cfg, id);
    case 'list': return listBody(sec[id]);
    case 'skills': return `<ul class="t-skills t-skills-${id === 'interests' ? 'inline' : cfg.skills || 'bullets'}">${sec[id].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    case 'languages': return `<ul class="t-langs">${sec.languages.map((l) => `<li><span>${esc(l.name)}</span>${l.level ? `<span class="t-lvl">${esc(l.level)}</span>` : ''}</li>`).join('')}</ul>`;
    case 'citations': return `<ol class="t-cites">${sec[id].map((c) => `<li>${esc(typeof c === 'string' ? c : c.text)}</li>`).join('')}</ol>`;
    case 'references':
      if (!sec.references.length) return '<p class="t-text">Available upon request.</p>';
      return `<div class="t-refs">${sec.references.map((r) => `
        <div class="t-ref">
          <p class="t-ref-name">${esc(r.name)}</p>
          <p>${[r.position, r.org].filter(Boolean).map(esc).join(', ')}</p>
          ${r.phone ? `<p>${esc(r.phone)}</p>` : ''}${r.email ? `<p>${esc(r.email)}</p>` : ''}
        </div>`).join('')}</div>`;
    case 'statement': {
      const c = sec.certification;
      const sig = c.signature ? `<img class="t-sig-img" src="${c.signature}" alt="Signature">` : '';
      return `
        <p class="t-statement">${esc(c.statement)}</p>
        <div class="t-sign">
          <div class="t-sign-box">${sig}<p class="t-sign-name">${esc(s.personal.fullName || 'Your Name')}</p><p class="t-sign-cap">Signature over printed name</p></div>
          <div class="t-sign-meta">${c.date ? `<p>Date: ${esc(/^\d{4}-\d{2}-\d{2}$/.test(c.date) ? formatDate(c.date) : c.date)}</p>` : '<p>Date: ____________</p>'}${c.place ? `<p>Place: ${esc(c.place)}</p>` : ''}</div>
        </div>`;
    }
    default: return '';
  }
}

function hasContent(id, s) {
  if (s.na['section.' + id]) return false;
  if (id === 'summary') return !s.na['summary.text'];
  if (id === 'info') return personalInfo(s.info).length > 0;
  const v = s.sections[id];
  if (id === 'references') return v.length > 0 || s.sections.referencesOnRequest;
  if (id === 'certification') return Boolean(v.statement);
  return Array.isArray(v) && v.length > 0;
}

function section(id, s, cfg, type) {
  return `
    <section class="t-sec t-sec-${id}">
      <h4 class="t-h"><span>${esc(sectionLabel(id, type, s))}</span></h4>
      <div class="t-c">${body(id, s, cfg)}</div>
    </section>`;
}

// User-made sections (About Me, Profile, Volunteer Work...).
function customSection(c) {
  const lines = c.content.split('\n').map((l) => l.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);
  const content = c.style === 'Bullet points'
    ? `<ul class="t-bullets">${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`
    : `<p class="t-text">${multiline(c.content)}</p>`;
  return `
    <section class="t-sec t-sec-custom">
      <h4 class="t-h"><span>${esc(c.title)}</span></h4>
      <div class="t-c">${content}</div>
    </section>`;
}

/* ---------- page assembly ---------- */

export function renderWith(cfg, s) {
  const type = s.settings.docType || 'resume';
  const ids = ORDER[type].filter((id) => hasContent(id, s));
  const sideIds = new Set(cfg.side || []);
  const isSide = cfg.layout === 'side-left' || cfg.layout === 'side-right';
  const headerInSide = cfg.header === 'side';
  const bandInMain = cfg.header === 'band-main'; // name band at the top of the main column, photo in the side

  const mainIds = ids.filter((id) => !(isSide && sideIds.has(id)) && !(cfg.summaryInHeader && id === 'summary'));
  const asideIds = isSide ? ids.filter((id) => sideIds.has(id)) : [];
  const contactInSide = isSide && sideIds.has('contact');

  const contactHTML = contactBlock(s, cfg.contact || 'inline');
  const contactSection = `<section class="t-sec t-sec-contact"><h4 class="t-h"><span>Contact</span></h4><div class="t-c">${contactHTML}</div></section>`;
  const summaryInHeader = cfg.summaryInHeader && ids.includes('summary')
    ? `<div class="t-head-summary">${body('summary', s, cfg)}</div>` : '';

  const photo = photoBlock(s, cfg);
  let header = '';
  if (bandInMain) {
    header = `<header class="t-head t-head-band-main"><div class="t-head-text">${nameBlock(s, cfg)}</div>${contactInSide ? '' : `<div class="t-head-contact">${contactHTML}</div>`}</header>`;
  } else if (!headerInSide) {
    const contactHere = contactInSide ? '' : `<div class="t-head-contact">${contactHTML}</div>`;
    header = `
      <header class="t-head t-head-${cfg.header}${photo ? ' has-photo' : ''}">
        ${cfg.header === 'title' ? '<p class="t-bigtitle">Curriculum Vitae</p>' : ''}
        ${photo}
        <div class="t-head-text">${nameBlock(s, cfg)}${cfg.header === 'split' || cfg.header === 'boxed' ? '' : contactHere}</div>
        ${cfg.header === 'split' || cfg.header === 'boxed' ? contactHere : ''}
        ${summaryInHeader}
      </header>`;
  }

  const sideHead = headerInSide
    ? `<div class="t-side-head">${photo}<div class="t-head-text">${nameBlock(s, cfg)}</div></div>`
    : bandInMain && photo ? `<div class="t-side-head">${photo}</div>` : '';
  const aside = isSide ? `
    <aside class="t-side">
      ${sideHead}
      ${contactInSide ? contactSection : ''}
      ${asideIds.map((id) => section(id, s, cfg, type)).join('')}
    </aside>` : '';
  const custom = (s.sections.custom || []).filter((c) => c.title && c.content).map(customSection).join('');
  const main = `<div class="t-main">${bandInMain ? header : ''}<div class="t-main-in">${mainIds.map((id) => section(id, s, cfg, type)).join('')}${custom}</div></div>`;

  const style = Object.entries(cfg.vars || {}).map(([k, v]) => `--${k}:${v}`).join(';');
  const fonts = `--font-head:${FONTS[cfg.fonts?.head || 'jakarta']};--font-body:${FONTS[cfg.fonts?.body || 'jakarta']}`;
  const classes = ['tpl', `tpl-${cfg.id}`, `lay-${cfg.layout}`, `hs-${cfg.heading}`, `dates-${cfg.dates || 'right'}`]
    .concat(cfg.topbar ? ['has-topbar'] : [], cfg.timeline ? ['is-timeline'] : [],
      cfg.vars?.['side-bg'] ? ['side-filled'] : []).join(' ');

  return `
    <div class="${classes}" style="${style};${fonts};--size:${cfg.size || 10}pt">
      ${headerInSide || bandInMain ? '' : header}
      <div class="t-body">
        ${cfg.layout === 'side-right' ? main + aside : aside + main}
      </div>
    </div>`;
}
