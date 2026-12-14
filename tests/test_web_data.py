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
