"""Keeps the web kit's data (web/data.js) in step with the Python engine."""

import os
import sys
import unittest

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))

import export_web_data  # noqa: E402


class TestWebData(unittest.TestCase):
    def test_data_js_is_up_to_date(self):
        with open(os.path.join(ROOT, "web", "data.js"), encoding="utf-8") as fh:
            self.assertEqual(
                fh.read(),
                export_web_data.build(),
                "web/data.js is stale: run python scripts/export_web_data.py",
            )


if __name__ == "__main__":
    unittest.main()


def test_every_question_and_checklist_item_has_french():
    from world_of_worlds.core import PILOT_STORY_TEMPLATES, InterviewKit

    for questions in InterviewKit.THEMES.values():
        for q in questions:
            assert q["fr"] and q["ar"] and q["ary"] and q["en"]
    for lang in ("ar", "fr"):
        assert len(InterviewKit.CHECKLIST_I18N[lang]) == len(InterviewKit.CHECKLIST)
    assert all(p["title_fr"] for p in PILOT_STORY_TEMPLATES)
