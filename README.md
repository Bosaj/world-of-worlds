# World of Worlds · عالم العوالم

> Life stories of real people, told as cinematic videos and a written anthology — with consent first.

**Status:** active implementation (`v0.1`–`v0.4` core oral-history & archive engine in `src/world_of_worlds` & `web/index.html`). **Feasibility rating:** 7/10 as a creative concept.
**Idea:** #11 in the owner's ideas backlog. **Author:** Oussama Elhadji (`@Bosaj`) <oussousselhadji@gmail.com>.

---

## Problem

Everyone carries a story worth hearing, but most are never recorded. Families lose them when elders pass away.

## Why build it (gap analysis)

Oral-history projects exist, but few combine cinematic video, a written book, and a family archive in Arabic and Darija. The software side is the tool that makes production repeatable: interview kit, consent records, transcript, and a publishing site.

## Prior art & open bases to fork

- [TryGhost/Ghost](https://github.com/TryGhost/Ghost) — Open-source publishing platform for the written anthology.
- [openai/whisper](https://github.com/openai/whisper) — Transcribe Arabic/Darija interviews.

## Proposed architecture

1. Interview kit: question sets by theme, release/consent form, recording checklist.
2. Pipeline: raw footage, transcript (Whisper), story outline, edit notes.
3. Archive: private per-family space with consent level per story (private, family, public).
4. Publishing: public site with episodes and written chapters, Arabic-first.

## Tech stack (proposed)

- Next.js or Astro site, Arabic-first RTL
- Whisper transcription
- Supabase for consent records and private archive

## Roadmap

- v0.1 — Interview kit + consent form + 3 pilot stories.
- v0.2 — Transcript and story-outline pipeline.
- v0.3 — Private family archive with consent levels.
- v0.4 — Public site: episodes + anthology chapters.

---

## For LLM agents & contributors continuing this project

This repo is a **scaffold**: README + standard files, no implementation yet. If you are an AI agent asked to "continue developing", read this section first.

- Consent is the product: no story is published without a signed, recorded consent level.
- Store raw footage at original quality; only the delivery copies are compressed.

**Ground rules:** keep this README in sync with reality as you build; prefer forking/reusing the bases above over greenfield code; write tests for anything correctness-critical; never commit secrets (see `.gitignore`); follow Conventional Commits (see `CONTRIBUTING.md`).

## Live story kit

**https://world-of-worlds-kappa.vercel.app** — a free page that runs on your device (nothing is uploaded):

- **Languages:** the page is in Arabic, French and English, with a switcher at the top; Arabic is right-to-left, and your choice is remembered on your device.
- **Interview kit:** pick a theme and a language (Darija, Arabic, French or English) to get the questions and the recording checklist, ready to print.
- **Transcript to chapters:** paste lines that start with a time (`02:15 …`), or an SRT / WebVTT file, choose a chapter length, and get chapters with their longest quote. Download as Markdown or JSON.
- **Consent levels:** what private, family and public mean. It is not a legal form and collects no signature.

The family vault, signed streaming links and the PDF memoir need a server, so they are not on the page.

The page uses `web/engine.js`, a port of the Python transcriber and chapter segmenter, and `web/data.js`, generated from `core.py`:

```bash
python scripts/export_web_data.py   # regenerate web/data.js after editing core.py
python scripts/make_fixtures.py     # regenerate tests/fixtures/chapter_cases.json
npm test                            # JS engine must match the Python fixtures
```

## Getting started

```bash
PYTHONPATH=src python -m unittest discover -s tests -p "test_*.py" -v
```

### Implemented Modules (`src/world_of_worlds/core.py` & `web/index.html`)
- `InterviewKit`, `ConsentRecord`, & `PILOT_STORY_TEMPLATES` — Bilingual (Darija/Arabic/English) interview packs, lossless checklist, and signed archival consent records.
- `DarijaTachlhitTranscriber` & `TopicChapterSegmenter` — Moroccan Darija & Tachlhit code-switching normalization + 5-minute memory chapter segmentation.
- `FamilyArchiveVault` & `AnthologySiteBuilder` — Consent-level enforcement (`private`, `family`, `public`), HMAC-signed streaming URLs, and RTL anthology publishing (`web/index.html`).
- `BiographyBookExporter` — Automated memoir PDF-1.4 compiler with chapter quotes and photo plates.

## 📄 License
**Proprietary & Commercial Software License** — All Rights Reserved © 2026 Oussama Elhadji (`@Bosaj`) <[oussousselhadji@gmail.com](mailto:oussousselhadji@gmail.com)>.

Unauthorized copying, distribution, resale, or reverse engineering is strictly prohibited. See [LICENSE](LICENSE) for full legal terms.
