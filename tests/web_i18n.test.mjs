// Every page language has the same text keys, and the saved choice is read back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { T, LANGS, initialLang, saveLang } from '../web/i18n.js';
import DATA from '../web/data.js';

const keys = (o) => Object.keys(o).sort();

test('ar, fr and en have the same keys', () => {
  assert.deepEqual(LANGS, ['ar', 'fr', 'en']);
  for (const l of LANGS) {
    assert.deepEqual(keys(T[l]), keys(T.en), l);
    for (const k of ['themes', 'regs', 'consent']) assert.deepEqual(keys(T[l][k]), keys(T.en[k]), `${l}.${k}`);
    assert.match(T[l].chapter(2, 'x'), /2/);
  }
});

test('every theme question, checklist item and pilot title exists in each language', () => {
  for (const qs of Object.values(DATA.themes)) for (const q of qs) for (const l of ['ary', 'ar', 'fr', 'en']) assert.ok(q[l], l);
  for (const l of ['ar', 'fr']) assert.equal(DATA.checklist_i18n[l].length, DATA.checklist.length);
  for (const p of DATA.pilots) for (const l of LANGS) assert.ok(p[`title_${l}`], l);
});

test('language choice: query, then saved, then browser, then Arabic', () => {
  const mem = new Map();
  const store = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  assert.equal(initialLang('', store, 'de-DE'), 'ar');
  assert.equal(initialLang('', store, 'fr-FR'), 'fr');
  saveLang(store, 'en');
  assert.equal(initialLang('', store, 'fr-FR'), 'en');
  assert.equal(initialLang('?lang=fr', store, ''), 'fr');
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  saveLang(broken, 'fr');
  assert.equal(initialLang('', broken, ''), 'ar');
});
