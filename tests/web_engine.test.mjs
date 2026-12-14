// The web kit (web/engine.js) must normalize and chapter transcripts exactly like
// the Python engine. Fixtures: scripts/make_fixtures.py.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chaptersToMarkdown, formatTime, normalizeSegments, parseTranscript, segmentIntoChapters } from '../web/engine.js';

const fx = JSON.parse(readFileSync(new URL('./fixtures/chapter_cases.json', import.meta.url)));

test('normalization matches Python', () => {
  assert.deepEqual(normalizeSegments(fx.input), fx.normalized);
});

for (const [target, expected] of Object.entries(fx.chapters)) {
  test(`chapters at ${target}s match Python`, () => {
    assert.deepEqual(segmentIntoChapters(normalizeSegments(fx.input), Number(target)), expected);
  });
}

test('parses timestamped lines, SRT and WebVTT', () => {
  assert.deepEqual(parseTranscript('00:00 Azul\n[01:30] Bonjour\n1:02:03 Salam'), [[0, 90, 'Azul'], [90, 3723, 'Bonjour'], [3723, 3753, 'Salam']]);
  const srt = '1\n00:00:01,000 --> 00:00:04,500\nL\'walida\nkanet\n\n2\n00:00:05,000 --> 00:00:09,000\nhamdullah\n';
  assert.deepEqual(parseTranscript(srt), [[1, 4.5, "L'walida kanet"], [5, 9, 'hamdullah']]);
  const vtt = 'WEBVTT\n\n00:01.000 --> 00:03.000\n<v Jadda>Salam</v>\n';
  assert.deepEqual(parseTranscript(vtt), [[1, 3, 'Salam']]);
});

test('formats times and markdown', () => {
  assert.equal(formatTime(65), '1:05');
  assert.equal(formatTime(3723), '1:02:03');
  const md = chaptersToMarkdown('Jadda', segmentIntoChapters(normalizeSegments(fx.input), 300));
  assert.match(md, /^# Jadda/);
  assert.match(md, /## Chapter 1/);
});
