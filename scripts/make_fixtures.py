"""Writes tests/fixtures/chapter_cases.json: Python results the web engine must match."""

import json
import os
import sys
from dataclasses import asdict

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.join(ROOT, "src"))

from world_of_worlds.core import DarijaTachlhitTranscriber, TopicChapterSegmenter  # noqa: E402

SEGMENTS = [
    (0.0, 42.5, "Azul! L'walida kanet katgoul lina hkayat bzaf f tamazirt."),
    (42.5, 130.0, "Kona kanmchiw l ighrem m3a l'walid, chwiya b chwiya, hamdullah."),
    (130.0, 260.2, "On partait au souk le jeudi, et argaz dyal derb kan kayjib atay."),
    (260.2, 410.0, "كانت الوالدة كتقول: الصبر مفتاح الفرج."),
    (410.0, 655.5, "Wah, l'medrasa kanet b3ida, walakin kanmchiw b rjlina 3 km."),
    (655.5, 700.0, "iyeh!"),
]


def main():
    segs = DarijaTachlhitTranscriber.normalize_segments(SEGMENTS)
    cases = {
        "input": [list(s) for s in SEGMENTS],
        "normalized": [asdict(s) for s in segs],
        "chapters": {
            str(t): [asdict(c) for c in TopicChapterSegmenter.segment_into_chapters(segs, t)]
            for t in (120.0, 300.0, 600.0)
        },
    }
    path = os.path.join(ROOT, "tests", "fixtures", "chapter_cases.json")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(cases, fh, ensure_ascii=False, indent=1)
    print(f"wrote {path}")


if __name__ == "__main__":
    main()
