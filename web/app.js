// World of Worlds story kit: everything runs in this page; nothing is uploaded.
import { DATA, chaptersToMarkdown, formatTime, normalizeSegments, parseTranscript, segmentIntoChapters } from './engine.js';

const T = {
  ar: {
    title: 'عالم العوالم · عُدّة الحكاية',
    tagline: 'أداة مجانية لتحضير مقابلة مع الأجداد وتقسيم نصها إلى فصول. كل شيء يبقى على جهازك، ولا يُرسل أي شيء إلى خادم.',
    kitHead: '١. عُدّة المقابلة',
    narrator: 'اسم الراوي أو الراوية',
    theme: 'الموضوع',
    lang: 'لغة الأسئلة',
    langAry: 'الدارجة', langAr: 'العربية', langEn: 'English',
    questions: 'الأسئلة',
    checklist: 'قبل التسجيل',
    print: 'اطبع العُدّة',
    themes: { childhood: 'الطفولة', crafts: 'الحِرف', migration: 'الغربة' },
    chHead: '٢. من النص إلى فصول',
    chHelp: 'الصق النص: سطر لكل مقطع يبدأ بالتوقيت (مثل 02:15 أو 1:02:15)، أو ملف ترجمة SRT / WebVTT.',
    chLen: 'طول الفصل (بالدقائق)',
    run: 'قسّم إلى فصول',
    sample: 'جرّب مثالًا',
    file: 'أو افتح ملفًا',
    none: 'لم أجد أي سطر بتوقيت. تأكد من أن كل سطر يبدأ بتوقيت مثل 02:15.',
    segs: (n, c) => `المقاطع: ${n} · الفصول: ${c}`,
    md: 'نزّل Markdown', json: 'نزّل JSON',
    regs: { darija: 'دارجة', tachlhit: 'تاشلحيت', arabic: 'عربية', french_or_latin: 'حروف لاتينية' },
    quote: 'أطول مقطع',
    consentHead: '٣. مستويات الموافقة',
    consentIntro: 'قبل التسجيل، اتفقوا مع الراوي على من يستطيع سماع الحكاية. هذه الصفحة تشرح المستويات فقط، وليست وثيقة قانونية ولا تجمع أي توقيع.',
    consent: {
      private: ['خاص', 'يبقى عند صاحب الحكاية ومن يختاره بالاسم.'],
      family: ['العائلة', 'تراه العائلة فقط، ولا يُنشر خارجها.'],
      public: ['عام', 'يمكن نشره في مختارات أو موقع عام، بعد موافقة واضحة ومسجّلة.'],
    },
    pilots: 'أمثلة على حلقات',
    footer: 'جزء من مشروع عالم العوالم. الخزنة العائلية والبث الموقّع وكتاب السيرة PDF تحتاج إلى خادم وليست في هذه الصفحة.',
    langBtn: 'English',
  },
  en: {
    title: 'World of Worlds · Story kit',
    tagline: 'A free tool to prepare an interview with your elders and turn its transcript into chapters. Everything stays on your device; nothing is sent to a server.',
    kitHead: '1. Interview kit',
    narrator: 'Narrator’s name',
    theme: 'Theme',
    lang: 'Question language',
    langAry: 'Darija', langAr: 'العربية', langEn: 'English',
    questions: 'Questions',
    checklist: 'Before you record',
    print: 'Print the kit',
    themes: { childhood: 'Childhood', crafts: 'Crafts', migration: 'Migration' },
    chHead: '2. Transcript to chapters',
    chHelp: 'Paste the transcript: one line per segment starting with its time (like 02:15 or 1:02:15), or an SRT / WebVTT subtitle file.',
    chLen: 'Chapter length (minutes)',
    run: 'Split into chapters',
    sample: 'Try a sample',
    file: 'or open a file',
    none: 'No timed lines found. Check that each line starts with a time like 02:15.',
    segs: (n, c) => `${n} segments in ${c} chapters`,
    md: 'Download Markdown', json: 'Download JSON',
    regs: { darija: 'Darija', tachlhit: 'Tachlhit', arabic: 'Arabic', french_or_latin: 'Latin script' },
    quote: 'Longest line',
    consentHead: '3. Consent levels',
    consentIntro: 'Before recording, agree with the narrator on who may hear the story. This page only explains the levels; it is not a legal form and collects no signature.',
    consent: {
      private: ['Private', 'Stays with the narrator and the people they name.'],
      family: ['Family', 'Only the family sees it; it is not published.'],
      public: ['Public', 'May appear in an anthology or public site, after clear, recorded agreement.'],
    },
    pilots: 'Example episodes',
    footer: 'Part of the World of Worlds project. The family vault, signed streaming and PDF memoir need a server and are not on this page.',
    langBtn: 'العربية',
  },
};

const SAMPLE = `00:00 Azul! L'walida kanet katgoul lina hkayat bzaf f tamazirt.
01:40 Kanou kayji 3and jeddi n3as f l'khrif, w kan kaygoul lina "ma tnsawch l'asl".
03:55 كنا كنمشيو للسوق نهار الخميس مع الواليد.
06:10 Tanmirt i kollu man ihdern, hamdullah 3la kolchi.
08:30 Ana dima kanfakar f dik d-dar l'qdima.`;

const $ = (id) => document.getElementById(id);
let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ar';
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

function renderKit() {
  const t = T[lang];
  const theme = $('theme').value;
  const qlang = $('qlang').value;
  const name = $('narrator').value.trim();
  const ql = $('questions');
  ql.replaceChildren(...DATA.themes[theme].map((q) => el('li', { dir: qlang === 'en' ? 'ltr' : 'rtl', lang: qlang === 'en' ? 'en' : 'ar' }, q[qlang])));
  $('kit-title').textContent = name ? `${t.themes[theme]} · ${name}` : t.themes[theme];
  $('checks').replaceChildren(...DATA.checklist.map((c) => el('li', { dir: 'ltr', lang: 'en' }, c)));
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
      el('p', { class: 'muted', dir: 'ltr' }, c.title),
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
  $('lang-toggle').textContent = t.langBtn;
  $('consent-list').replaceChildren(...DATA.consentLevels.map((k) => el('li', {}, el('strong', {}, t.consent[k][0]), ' ', t.consent[k][1])));
  $('pilot-list').replaceChildren(...DATA.pilots.map((p) => el('li', {}, `${lang === 'ar' ? p.title_ar : p.title_en} · ${t.consent[p.default_consent][0]}`)));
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
  $('dl-md').addEventListener('click', () => last && download('chapters.md', chaptersToMarkdown($('narrator').value.trim(), last.chapters), 'text/markdown'));
  $('dl-json').addEventListener('click', () => last && download('chapters.json', JSON.stringify(last, null, 2), 'application/json'));
  $('lang-toggle').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; applyLang(); });
  applyLang();
}

init();
