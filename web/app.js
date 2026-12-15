// World of Worlds story kit: everything runs in this page; nothing is uploaded.
import { T, LANGS, initialLang, saveLang } from './i18n.js';
import { DATA, chaptersToMarkdown, formatTime, normalizeSegments, parseTranscript, segmentIntoChapters } from './engine.js';

const SAMPLE = `00:00 Azul! L'walida kanet katgoul lina hkayat bzaf f tamazirt.
01:40 Kanou kayji 3and jeddi n3as f l'khrif, w kan kaygoul lina "ma tnsawch l'asl".
03:55 كنا كنمشيو للسوق نهار الخميس مع الواليد.
06:10 Tanmirt i kollu man ihdern, hamdullah 3la kolchi.
08:30 Ana dima kanfakar f dik d-dar l'qdima.`;

const $ = (id) => document.getElementById(id);
const store = (() => { try { return window.localStorage; } catch { return null; } })();
let lang = initialLang(location.search, store, navigator.language);
let last = null;

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  for (const k of kids) n.append(k);
  return n;
}

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = el('a', { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function checklist() {
  return lang === 'en' ? DATA.checklist : DATA.checklist_i18n[lang];
}

function pilotTitle(p) {
  return p[`title_${lang}`] || p.title_en;
}

// The engine names chapters in English, as the Python engine does; show them in the page language.
function chapterTitle(c, segs) {
  const t = T[lang];
  const regs = (segs.find((s) => s.start_sec === c.start_sec)?.detected_registers || []).map((r) => t.regs[r] || r).join('/') || t.storyReg;
  return t.chapter(c.chapter_index, regs);
}

function localized() {
  return last.chapters.map((c) => ({ ...c, title: chapterTitle(c, last.segments) }));
}

function renderKit() {
  const t = T[lang];
  const theme = $('theme').value;
  const qlang = $('qlang').value;
  const name = $('narrator').value.trim();
  const ql = $('questions');
  const ltr = qlang === 'en' || qlang === 'fr';
  ql.replaceChildren(...DATA.themes[theme].map((q) => el('li', { dir: ltr ? 'ltr' : 'rtl', lang: qlang === 'ary' ? 'ar' : qlang }, q[qlang])));
  $('kit-title').textContent = name ? `${t.themes[theme]} · ${name}` : t.themes[theme];
  $('checks').replaceChildren(...checklist().map((c) => el('li', {}, c)));
}

function renderChapters() {
  const t = T[lang];
  const out = $('chapters');
  const rows = parseTranscript($('transcript').value);
  if (!rows.length) {
    out.replaceChildren(el('p', { class: 'warn', role: 'alert' }, t.none));
    $('downloads').hidden = true;
    last = null;
    return;
  }
  const minutes = Math.max(0.5, Number($('chlen').value) || 5);
  const segs = normalizeSegments(rows);
  const chapters = segmentIntoChapters(segs, minutes * 60);
  last = { segments: segs, chapters };
  const items = chapters.map((c) => {
    const regs = (segs.find((s) => s.start_sec === c.start_sec)?.detected_registers || []).map((r) => t.regs[r] || r).join(' · ');
    return el('article', { class: 'chapter' },
      el('h3', {}, `${formatTime(c.start_sec)} – ${formatTime(c.end_sec)}`),
      el('p', { class: 'muted' }, chapterTitle(c, segs)),
      regs ? el('p', { class: 'tags' }, regs) : '',
      el('blockquote', { dir: 'auto' }, c.highlight_quote),
      el('p', { dir: 'auto' }, c.excerpt));
  });
  out.replaceChildren(el('p', { class: 'muted' }, t.segs(segs.length, chapters.length)), ...items);
  $('downloads').hidden = false;
}

function applyLang() {
  const t = T[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t.title;
  document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = t[n.dataset.t]; });
  for (const opt of $('theme').options) opt.textContent = t.themes[opt.value];
  for (const b of document.querySelectorAll('#lang-group button')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  $('consent-list').replaceChildren(...DATA.consentLevels.map((k) => el('li', {}, el('strong', {}, t.consent[k][0]), ' ', t.consent[k][1])));
  $('pilot-list').replaceChildren(...DATA.pilots.map((p) => el('li', {}, `${pilotTitle(p)} · ${t.consent[p.default_consent][0]}`)));
  renderKit();
  if (last) renderChapters();
}

function init() {
  const themeSel = $('theme');
  for (const k of Object.keys(DATA.themes)) themeSel.append(el('option', { value: k }, k));
  ['theme', 'qlang', 'narrator'].forEach((id) => $(id).addEventListener('input', renderKit));
  $('print').addEventListener('click', () => window.print());
  $('run').addEventListener('click', renderChapters);
  $('sample').addEventListener('click', () => { $('transcript').value = SAMPLE; $('chlen').value = '3'; renderChapters(); });
  $('file').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    $('transcript').value = await f.text();
    renderChapters();
  });
  $('dl-md').addEventListener('click', () => last && download('chapters.md', chaptersToMarkdown($('narrator').value.trim(), localized()), 'text/markdown'));
  $('dl-json').addEventListener('click', () => last && download('chapters.json', JSON.stringify(last, null, 2), 'application/json'));
  for (const b of document.querySelectorAll('#lang-group button')) {
    b.addEventListener('click', () => {
      if (!LANGS.includes(b.dataset.lang)) return;
      lang = b.dataset.lang;
      saveLang(store, lang);
      applyLang();
    });
  }
  applyLang();
}

init();
