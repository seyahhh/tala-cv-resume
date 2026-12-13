import { PAPERS } from './steps.js';
import { renderTemplate } from './templates/index.js';

const page = () => document.getElementById('resume-page');
const stage = () => document.getElementById('preview-stage');
const scaler = () => document.getElementById('page-scaler');

let pageCount = 1;
let onPagesChange = () => {};

// Applies the paper size to the preview and to printing (@page).
export function applyPaper(key) {
  const paper = PAPERS[key] || PAPERS.a4;
  const p = page();
  p.style.setProperty('--page-w', paper.w);
  p.style.setProperty('--page-h', paper.h);
  document.getElementById('page-size-style').textContent =
    `@page { size: ${paper.w} ${paper.h}; margin: 0; }`;
  fit();
}

// Scales the page down to fit the preview column without changing its real size.
export function fit() {
  const p = page();
  const available = stage().clientWidth - 32;
  const scale = Math.min(1, available / p.offsetWidth);
  p.style.transform = `scale(${scale})`;
  scaler().style.height = `${p.offsetHeight * scale}px`;
  scaler().style.width = `${p.offsetWidth * scale}px`;

  // Count pages so the user knows when content spills onto a second sheet.
  const onePage = parseFloat(getComputedStyle(p).minHeight);
  const pages = Math.max(1, Math.ceil((p.scrollHeight - 1) / onePage));
  if (pages !== pageCount) {
    pageCount = pages;
    onPagesChange(pages);
  }
}

let frame = 0;
export function renderPreview(state) {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    page().innerHTML = renderTemplate(state);
    fit();
  });
}

export function initPreview(state, pagesCallback) {
  onPagesChange = pagesCallback;
  applyPaper(state.settings.paper);
  renderPreview(state);
  new ResizeObserver(() => fit()).observe(stage());
}
