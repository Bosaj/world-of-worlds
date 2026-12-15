# Changelog

All notable changes to this project are documented here. Format: [Keep a Changelog](https://keepachangelog.com/), versioning: [SemVer](https://semver.org/).

## [Unreleased]
### Added
- Browser tab icon and logo: a globe with a speech bubble (`web/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192/512.png`), a web app manifest, and the logo beside the page title. `tests/web_icons.test.mjs` checks the links and files.
- The web story kit now has Arabic, French and English: a three-button language switcher, the whole page translated, right-to-left layout for Arabic, and the choice remembered on the device (`?lang=ar|fr|en` still works). Page text lives in `web/i18n.js`.
- French interview questions (`fr`) for every theme, French pilot titles (`title_fr`), and the recording checklist in Arabic and French (`InterviewKit.CHECKLIST_I18N`). The French and Arabic checklist wording is a plain translation, not a reviewed one.
- Chapter titles and the Markdown download use the page language; the engine's own titles stay in English to match Python.
- `tests/web_i18n.test.mjs` checks that all three languages have the same text keys and that the saved choice is read back.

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
