// Page text in Arabic, French and English, and the saved language choice.

export const T = {
  ar: {
    title: 'عالم العوالم · عُدّة الحكاية',
    tagline: 'أداة مجانية لتحضير مقابلة مع الأجداد وتقسيم نصها إلى فصول. كل شيء يبقى على جهازك، ولا يُرسل أي شيء إلى خادم.',
    kitHead: '١. عُدّة المقابلة',
    narrator: 'اسم الراوي أو الراوية',
    theme: 'الموضوع',
    lang: 'لغة الأسئلة',
    langAry: 'الدارجة', langAr: 'العربية', langFr: 'Français', langEn: 'English',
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
    chapter: (n, regs) => `الفصل ${n}: مقطع من الذاكرة (${regs})`,
    storyReg: 'حكاية',
  },
  fr: {
    title: 'World of Worlds · Kit de récit',
    tagline: 'Un outil gratuit pour préparer un entretien avec vos aînés et découper sa transcription en chapitres. Tout reste sur votre appareil ; rien n’est envoyé à un serveur.',
    kitHead: '1. Kit d’entretien',
    narrator: 'Nom du narrateur ou de la narratrice',
    theme: 'Thème',
    lang: 'Langue des questions',
    langAry: 'Darija', langAr: 'العربية', langFr: 'Français', langEn: 'English',
    questions: 'Questions',
    checklist: 'Avant d’enregistrer',
    print: 'Imprimer le kit',
    themes: { childhood: 'Enfance', crafts: 'Métiers', migration: 'Exil' },
    chHead: '2. De la transcription aux chapitres',
    chHelp: 'Collez la transcription : une ligne par segment, commençant par son horodatage (comme 02:15 ou 1:02:15), ou un fichier de sous-titres SRT / WebVTT.',
    chLen: 'Durée d’un chapitre (minutes)',
    run: 'Découper en chapitres',
    sample: 'Essayer un exemple',
    file: 'ou ouvrir un fichier',
    none: 'Aucune ligne horodatée trouvée. Vérifiez que chaque ligne commence par une heure comme 02:15.',
    segs: (n, c) => `${n} segments en ${c} chapitres`,
    md: 'Télécharger en Markdown', json: 'Télécharger en JSON',
    regs: { darija: 'Darija', tachlhit: 'Tachelhit', arabic: 'Arabe', french_or_latin: 'Alphabet latin' },
    quote: 'Ligne la plus longue',
    consentHead: '3. Niveaux de consentement',
    consentIntro: 'Avant d’enregistrer, convenez avec le narrateur de qui pourra entendre le récit. Cette page explique seulement les niveaux ; ce n’est pas un document juridique et elle ne recueille aucune signature.',
    consent: {
      private: ['Privé', 'Reste chez le narrateur et les personnes qu’il désigne.'],
      family: ['Famille', 'Seule la famille le voit ; il n’est pas publié.'],
      public: ['Public', 'Peut paraître dans une anthologie ou un site public, après un accord clair et enregistré.'],
    },
    pilots: 'Exemples d’épisodes',
    footer: 'Fait partie du projet World of Worlds. Le coffre familial, la diffusion signée et le mémoire PDF ont besoin d’un serveur et ne sont pas sur cette page.',
    chapter: (n, regs) => `Chapitre ${n} : fragment de mémoire (${regs})`,
    storyReg: 'récit',
  },
  en: {
    title: 'World of Worlds · Story kit',
    tagline: 'A free tool to prepare an interview with your elders and turn its transcript into chapters. Everything stays on your device; nothing is sent to a server.',
    kitHead: '1. Interview kit',
    narrator: 'Narrator’s name',
    theme: 'Theme',
    lang: 'Question language',
    langAry: 'Darija', langAr: 'العربية', langFr: 'Français', langEn: 'English',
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
    chapter: (n, regs) => `Chapter ${n}: Memory Segment (${regs})`,
    storyReg: 'story',
  },
};

export const LANGS = ['ar', 'fr', 'en'];
const KEY = 'wow-lang';

// ?lang= wins, then the saved choice, then the browser language, then Arabic.
export function initialLang(search = '', storage = null, navLang = '') {
  const q = new URLSearchParams(search).get('lang');
  if (LANGS.includes(q)) return q;
  try {
    const saved = storage?.getItem(KEY);
    if (LANGS.includes(saved)) return saved;
  } catch { /* storage blocked */ }
  const nav = String(navLang).slice(0, 2).toLowerCase();
  return LANGS.includes(nav) ? nav : 'ar';
}

export function saveLang(storage, lang) {
  try { storage?.setItem(KEY, lang); } catch { /* storage blocked */ }
}
