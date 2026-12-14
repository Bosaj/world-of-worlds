"""
Automated Verification, Unit & Integration Test Suite for world-of-worlds
Covers:
- #1 (v0.1): Bilingual InterviewKit, signed ConsentRecord & 3 pilot story templates
- #2 / #8 (v0.1-v0.2): Darija/Tachlhit code-switching transcription normalizer
- #9 (v0.2 chaptering): Automated chronological 5-minute memory chapter splitter
- #3 / #11 (v0.3-v0.4): Consent-enforced FamilyArchiveVault + signed stream URLs + RTL portal
- #10 (v0.3 book): Photo-interleaved biography memoir PDF book compiler
- #4 (v0.4 site): Public anthology episode & written chapter builder
Author: @Bosaj
"""

import os
import sys
import unittest

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC_PATH = os.path.join(PROJECT_ROOT, "src")
if SRC_PATH not in sys.path:
    sys.path.insert(0, SRC_PATH)

from world_of_worlds import (  # noqa: E402
    PILOT_STORY_TEMPLATES,
    AnthologySiteBuilder,
    BiographyBookExporter,
    ConsentRecord,
    DarijaTachlhitTranscriber,
    FamilyArchiveVault,
    InterviewKit,
    TopicChapterSegmenter,
)


class TestRepositoryIntegrity(unittest.TestCase):
    def test_project_root_and_rtl_portal_present(self):
        self.assertTrue(os.path.isdir(PROJECT_ROOT))
        portal = os.path.join(PROJECT_ROOT, "web", "index.html")
        self.assertTrue(os.path.isfile(portal))
        with open(portal, "r", encoding="utf-8") as f:
            html = f.read()
        self.assertIn('dir="rtl"', html)
        # The story kit replaced the placeholder video player (no stream existed).
        self.assertIn('id="transcript"', html)
        self.assertIn('src="app.js"', html)


class TestOralHistoryPipeline(unittest.TestCase):
    """Tests #1, #2, #8, #9: Interview kit, Darija/Tachlhit transcription, and chapters."""

    def test_interview_kit_and_three_pilot_templates(self):
        pack = InterviewKit.create_session_pack("crafts", "Jaddi Mohammed", language="ary")
        self.assertEqual(len(PILOT_STORY_TEMPLATES), 3)
        self.assertGreaterEqual(len(pack["checklist"]), 3)
        self.assertGreaterEqual(len(pack["questions"]), 1)

    def test_darija_tachlhit_normalization_and_5min_chaptering(self):
        raw_whisper = [
            (0.0, 140.0, "Wah ssen3a f tamazirt kanet bzaf mzyan"),
            (140.0, 290.0, "F l'ighrem kolchi kan y3awen"),
            (290.0, 620.0, "Hamdullah rja3na l Oujda en 1978"),
        ]
        norm = DarijaTachlhitTranscriber.normalize_segments(raw_whisper)
        self.assertIn("tachlhit", norm[0].detected_registers)
        self.assertIn("darija", norm[0].detected_registers)
        self.assertIn("بزاف", norm[0].normalized_text)

        chapters = TopicChapterSegmenter.segment_into_chapters(norm, target_chapter_sec=300.0)
        self.assertEqual(len(chapters), 2)
        self.assertIn("Chapter 1", chapters[0].title)


class TestConsentVaultBookAndPortal(unittest.TestCase):
    """Tests #3, #4, #10, #11: Consent isolation, signed streaming URLs, PDF book & public site."""

    def setUp(self):
        segs = DarijaTachlhitTranscriber.normalize_segments(
            [(0.0, 120.0, "Memories from Oujda souk in the morning")]
        )
        self.chapters = TopicChapterSegmenter.segment_into_chapters(segs)

    def test_consent_levels_enforced_across_vault_and_public_site(self):
        vault = FamilyArchiveVault()
        c_family = ConsentRecord(
            story_id="st-fam",
            narrator_name="Lalla Fatima",
            family_group_id="fam-elhadji",
            consent_level="family",
            signed_timestamp_iso="2026-11-15T10:00:00Z",
            signature_hash="sha256:abc123",
        )
        c_pub = ConsentRecord(
            story_id="st-pub",
            narrator_name="Maalem Ahmed",
            family_group_id="fam-oujda",
            consent_level="public",
            signed_timestamp_iso="2026-11-15T10:05:00Z",
            signature_hash="sha256:def456",
        )
        vault.archive_story(c_family, self.chapters)
        vault.archive_story(c_pub, self.chapters)

        # Public visitor blocked from family-only story, allowed on public story
        with self.assertRaises(PermissionError):
            vault.issue_stream_url("st-fam", requester_role="public")

        url = vault.issue_stream_url("st-fam", requester_role="family_member", requester_family_id="fam-elhadji")
        self.assertIn("sig=", url)

        site = AnthologySiteBuilder.publish_public_catalog([(c_family, self.chapters), (c_pub, self.chapters)])
        self.assertTrue(site["rtl"])
        self.assertEqual(site["public_count"], 1)
        self.assertEqual(site["episodes"][0]["story_id"], "st-pub")

    def test_biography_memoir_pdf_export(self):
        pdf = BiographyBookExporter.compile_memoir_pdf(
            book_title="Stories of Oujda",
            narrator_name="Maalem Ahmed",
            chapters=self.chapters,
            photo_captions=["Workshop Courtyard c.1972"],
        )
        self.assertTrue(pdf.startswith(b"%PDF-1.4"))
        self.assertIn(b"Stories of Oujda", pdf)
        self.assertIn(b"[Photo Plate] Workshop Courtyard c.1972", pdf)
        self.assertTrue(pdf.endswith(b"%%EOF\n"))


if __name__ == "__main__":
    unittest.main()
