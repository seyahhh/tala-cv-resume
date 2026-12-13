// Print, PDF and image export, then the privacy step (clear details).
//
// - Print / Save as PDF uses the browser's print dialog. Text stays real text,
//   which is best for applicant tracking systems and screen readers.
// - "Download PDF" and "Download image" draw the page into a picture
//   (html2canvas) and, for PDF, place it on PDF pages (jsPDF). These files
//   look identical everywhere but their text cannot be selected.
// The libraries are stored with the site in /vendor and load only when needed.

import { getState, clearAll } from './state.js';
import { PAPERS } from './steps.js';
import { isStepComplete } from './validate.js';
import { announce } from './clear.js';

const $ = (id) => document.getElementById(id);
let ctx = { steps: [], goTo: () => {}, docName: 'Resume' };

export function initExport(options) {
  ctx = options;
  $('after-clear').addEventListener('click', () => {
    $('after-dialog').close();
    clearAll();
    location.replace('dashboard?cleared=1');
  });
  $('after-keep').addEventListener('click', () => {
    $('after-dialog').close();
    announce('Your details are kept in this tab until you close it or select Clear all.');
  });
}

/* ---------- helpers ---------- */

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('The download tool could not load. Check your connection and try again.'));
    document.head.append(s);
  });
}

const toMm = (v) => (v.endsWith('in') ? parseFloat(v) * 25.4 : parseFloat(v));

function fileBase() {
  const name = (getState().personal.fullName || 'My').trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  const kind = getState().settings.docType === 'resume' ? 'Resume' : 'CV';
  return `${name}-${kind}`;
}

function busy(on, text) {
  document.querySelectorAll('[data-export]').forEach((b) => { b.disabled = on; });
  $('export-status').textContent = text || '';
  if (text) announce(text);
}

// Asks before exporting an incomplete document (error prevention).
function confirmIncomplete() {
  const pending = ctx.steps.filter((s) => s.kind !== 'finish' && !isStepComplete(s, getState()));
  if (!pending.length) return Promise.resolve(true);
  const dialog = $('incomplete-dialog');
  $('incomplete-list').replaceChildren(...pending.map((s) => {
    const li = document.createElement('li');
    li.textContent = s.title;
    return li;
  }));
  dialog.showModal();
  return new Promise((resolve) => {
    const done = (go) => {
      dialog.close();
      $('incomplete-go').onclick = $('incomplete-fix').onclick = null;
      resolve(go);
    };
    $('incomplete-go').onclick = () => done(true);
    $('incomplete-fix').onclick = () => { done(false); ctx.goTo(ctx.steps.indexOf(pending[0])); };
    dialog.addEventListener('cancel', () => resolve(false), { once: true });
  });
}

function afterExport(what) {
  $('after-title').textContent = what === 'print' ? 'Did your document print or save?' : 'Your file is downloaded';
  $('after-desc').textContent = what === 'print'
    ? 'If you saved or printed it, you can clear your details now for your privacy. If something went wrong, keep editing and try again.'
    : 'Check that the file opens correctly. For your privacy, you can clear your details now. If you keep editing, they are deleted when you close this tab.';
  $('after-dialog').showModal();
}

// Renders a full-size copy of the page (no preview scaling) into a canvas.
async function renderCanvas() {
  await loadScript('/vendor/html2canvas.min.js');
  const paper = PAPERS[getState().settings.paper] || PAPERS.a4;
  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;left:-10000px;top:0;';
  holder.setAttribute('aria-hidden', 'true');
  const page = document.createElement('div');
  page.className = 'resume-page export-copy';
  page.style.setProperty('--page-w', paper.w);
  page.style.setProperty('--page-h', paper.h);
  page.innerHTML = $('resume-page').innerHTML;
  holder.append(page);
  document.body.append(holder);
  try {
    await document.fonts.ready;
    const canvas = await window.html2canvas(page, { scale: 2, backgroundColor: '#ffffff', logging: false });
    const ratio = toMm(paper.h) / toMm(paper.w);
    return { canvas, pageH: Math.round(canvas.width * ratio), paper };
  } finally {
    holder.remove();
  }
}

// Cuts the tall canvas into page-sized canvases.
function slice(canvas, pageH) {
  const pages = Math.max(1, Math.ceil((canvas.height - 4) / pageH));
  return Array.from({ length: pages }, (_, i) => {
    const c = document.createElement('canvas');
    c.width = canvas.width;
    c.height = pageH;
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(canvas, 0, i * pageH, canvas.width, pageH, 0, 0, canvas.width, pageH);
    return c;
  });
}

function download(url, name) {
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
}

/* ---------- public ---------- */

export async function exportDocument(kind) {
  if (!(await confirmIncomplete())) return;

  if (kind === 'print') {
    window.addEventListener('afterprint', () => afterExport('print'), { once: true });
    window.print();
    return;
  }

  try {
    busy(true, kind === 'pdf' ? 'Preparing your PDF…' : 'Preparing your image…');
    const { canvas, pageH, paper } = await renderCanvas();
    const pages = slice(canvas, pageH);
    if (kind === 'pdf') {
      await loadScript('/vendor/jspdf.umd.min.js');
      const w = toMm(paper.w), h = toMm(paper.h);
      const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: [w, h], orientation: 'portrait' });
      pages.forEach((p, i) => {
        if (i) pdf.addPage([w, h], 'portrait');
        pdf.addImage(p.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, w, h);
      });
      pdf.setProperties({ title: `${getState().personal.fullName || 'Document'} – ${ctx.docName}`, creator: 'Tala: CV & Resume Maker' });
      pdf.save(`${fileBase()}.pdf`);
    } else {
      pages.forEach((p, i) => download(p.toDataURL('image/png'), pages.length > 1 ? `${fileBase()}-page-${i + 1}.png` : `${fileBase()}.png`));
    }
    busy(false, kind === 'pdf' ? 'PDF downloaded.' : `${pages.length > 1 ? `${pages.length} images` : 'Image'} downloaded.`);
    afterExport(kind);
  } catch (e) {
    busy(false, `The download did not work. ${e.message || ''} You can use Print or save as PDF instead.`);
  }
}
