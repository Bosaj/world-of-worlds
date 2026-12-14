# Changelog

All notable changes to this project are documented here. Format: [Keep a Changelog](https://keepachangelog.com/), versioning: [SemVer](https://semver.org/).

## [Unreleased]

## [0.5.0] - 2026-12-14
### Added
- Web story kit in `web/` (static, deployed on Vercel): interview kit with questions in Darija, Arabic and English plus the recording checklist, printable; transcript-to-chapters tool for timed lines, SRT and WebVTT with Markdown/JSON download; consent levels explained (no legal form, no signature capture). Arabic first (RTL) with an English switch. Runs entirely in the browser; nothing is uploaded.
- `web/engine.js`, a JavaScript port of `DarijaTachlhitTranscriber` and `TopicChapterSegmenter`, checked against Python fixtures (`scripts/make_fixtures.py`, `tests/web_engine.test.mjs`).
- `web/data.js` generated from `core.py` by `scripts/export_web_data.py`; `tests/test_web_data.py` fails if it is stale.
- CI job that runs the Node tests; flake8 now also checks `scripts/`.
- `vercel.json` with a strict Content-Security-Policy (no network calls from the page).

### Removed
- The placeholder video player from `web/index.html` (there was no stream behind it).

## [0.1.0] - 2026-10-18
### Added
- Initial repository scaffold: README (with architecture, roadmap and an LLM-handoff section), LICENSE, .gitignore, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, issue/PR templates, and wiki pages.
