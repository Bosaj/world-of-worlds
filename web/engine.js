// Browser port of DarijaTachlhitTranscriber and TopicChapterSegmenter
// (src/world_of_worlds/core.py). Content comes from data.js, generated from Python.
import DATA from './data.js';

export { DATA };

const STRIP = '.,!?؟،';
const strip = (s) => {
  let a = 0;
  let b = s.length;
  while (a < b && STRIP.includes(s[a])) a++;
  while (b > a && STRIP.includes(s[b - 1])) b--;
  return s.slice(a, b);
};
const round2 = (v) => Math.round(v * 100) / 100;
const TACHLHIT = new Set(DATA.tachlhitMarkers);

// segments: [[startSec, endSec, rawText], ...]
export function normalizeSegments(segments) {
  return segments.map(([start, end, raw]) => {
    if (end < start) throw new Error('Segment end_sec cannot precede start_sec.');
    const tokens = String(raw).match(/\S+/gu) || [];
    const registers = new Set();
    const norm = tokens.map((tok) => {
      const clean = strip(tok.toLowerCase());
      if (TACHLHIT.has(clean)) registers.add('tachlhit');
      else if (clean in DATA.darijaNormalization || /\p{Nd}/u.test(clean)) registers.add('darija');
      else if (/[؀-ۿ]/.test(clean)) registers.add('arabic');
      else registers.add('french_or_latin');
      return Object.prototype.hasOwnProperty.call(DATA.darijaNormalization, clean) ? DATA.darijaNormalization[clean] : tok;
    });
    return {
      start_sec: round2(Number(start)),
      end_sec: round2(Number(end)),
      raw_text: String(raw).trim(),
      normalized_text: norm.join(' '),
      detected_registers: [...registers].sort(),
    };
  });
}

function finalize(idx, segs) {
  const combined = segs.map((s) => s.normalized_text).join(' ');
  const quote = segs.reduce((a, b) => ([...b.normalized_text].length > [...a.normalized_text].length ? b : a)).normalized_text;
  const registers = segs[0].detected_registers.join('/') || 'story';
  return {
    chapter_index: idx,
    title: `Chapter ${idx}: Memory Segment (${registers})`,
    start_sec: segs[0].start_sec,
    end_sec: segs[segs.length - 1].end_sec,
    excerpt: [...combined].slice(0, 160).join('').trim(),
    highlight_quote: quote,
  };
}

export function segmentIntoChapters(segments, targetChapterSec = 300) {
  if (!segments.length) return [];
  if (!(targetChapterSec > 0)) throw new Error('target_chapter_sec must be positive.');
  const chapters = [];
  let bucket = [segments[0]];
  let start = segments[0].start_sec;
  for (const seg of segments.slice(1)) {
    if (seg.end_sec - start > targetChapterSec && bucket.length) {
      chapters.push(finalize(chapters.length + 1, bucket));
      bucket = [seg];
      start = seg.start_sec;
    } else {
      bucket.push(seg);
    }
  }
  if (bucket.length) chapters.push(finalize(chapters.length + 1, bucket));
  return chapters;
}

// "[hh:]mm:ss text" per line, or SRT / WebVTT cues. Returns [[start, end, text], ...];
// a line-based segment ends where the next one starts (the last gets +30 s).
export function parseTranscript(text) {
  const toSec = (t) => {
    const parts = t.replace(',', '.').split(':').map(Number);
    return parts.reduce((acc, p) => acc * 60 + p, 0);
  };
  const lines = String(text).replace(/\r/g, '').split('\n');
  const cue = /^(\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d{1,3})?\s*-->\s*(\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d{1,3})?/;
  if (lines.some((l) => cue.test(l.trim()))) {
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].trim().match(/^((?:\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d{1,3})?)\s*-->\s*((?:\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d{1,3})?)/);
      if (!m) continue;
      const body = [];
      while (i + 1 < lines.length && lines[i + 1].trim() !== '') body.push(lines[++i].trim());
      const txt = body.join(' ').replace(/<[^>]+>/g, '').trim();
      if (txt) out.push([toSec(m[1]), toSec(m[2]), txt]);
    }
    return out;
  }
  const rows = [];
  for (const raw of lines) {
    const m = raw.trim().match(/^\[?((?:\d{1,2}:)?\d{1,2}:\d{2})\]?\s+(.+)$/);
    if (m) rows.push([toSec(m[1]), m[2].trim()]);
  }
  return rows.map(([start, txt], i) => [start, i + 1 < rows.length ? Math.max(start, rows[i + 1][0]) : start + 30, txt]);
}

export function formatTime(sec) {
  const s = Math.round(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = String(m).padStart(h ? 2 : 1, '0');
  return `${h ? `${h}:` : ''}${mm}:${String(r).padStart(2, '0')}`;
}

export function chaptersToMarkdown(title, chapters) {
  const lines = [`# ${title || 'World of Worlds'}`, ''];
  for (const c of chapters) {
    lines.push(`## ${c.title}`, '', `${formatTime(c.start_sec)} – ${formatTime(c.end_sec)}`, '', `> ${c.highlight_quote}`, '', c.excerpt, '');
  }
  return lines.join('\n');
}
