"""
Core oral-history production engine for World of Worlds · عالم العوالم:
- #1 (v0.1): Thematic bilingual (Arabic/Darija/EN) interview kit, release/consent ledger,
  recording checklist, and 3 pilot story structured templates
- #2 / #8 (v0.1-v0.2 transcribe): Moroccan Darija & Tachlhit code-switching transcription
  normalizer + Whisper segment ingestion pipeline
- #9 (v0.2 chaptering): Chronological 5-minute memory topic segmentation
- #3 / #11 (v0.3-v0.4 vault): Consent-level access control (`private` / `family` / `public`)
  + signed streaming token generator for global family access
- #10 (v0.3 book): Photo-interleaved biography memoir PDF-1.4 book exporter
- #4 (v0.4 site): Arabic-first RTL anthology episodes & written chapter bundler
"""

from __future__ import annotations

import hashlib
import hmac
import re
from dataclasses import asdict, dataclass
from typing import Dict, List, Optional, Sequence, Tuple

CONSENT_LEVELS = ("private", "family", "public")

PILOT_STORY_TEMPLATES: Tuple[Dict[str, str], ...] = (
    {
        "pilot_id": "pilot-01-atlas-transhumance",
        "title_ar": "ذاكرة الأطلس والترحال",
        "title_en": "Memory of High Atlas Seasonal Journeys",
        "title_fr": "Mémoire des transhumances du Haut Atlas",
        "theme": "resilience",
        "default_consent": "family",
    },
    {
        "pilot_id": "pilot-02-oujda-craftsmanship",
        "title_ar": "صنعة الأجداد في وجدة",
        "title_en": "Artisanship & Neighborhood Trades in Oujda",
        "title_fr": "Artisanat et métiers de quartier à Oujda",
        "theme": "crafts",
        "default_consent": "public",
    },
    {
        "pilot_id": "pilot-03-family-table-letters",
        "title_ar": "رسائل الغربة ومائدة العائلة",
        "title_en": "Letters Across Borders & Sunday Gatherings",
        "title_fr": "Lettres d’exil et repas de famille du dimanche",
        "theme": "migration",
        "default_consent": "private",
    },
)


@dataclass(frozen=True)
class ConsentRecord:
    """Consent is the product: immutable archival clearance governing story visibility."""

    story_id: str
    narrator_name: str
    family_group_id: str
    consent_level: str  # "private" | "family" | "public"
    signed_timestamp_iso: str
    signature_hash: str
    verified: bool = True

    def __post_init__(self) -> None:
        if self.consent_level not in CONSENT_LEVELS:
            raise ValueError(f"consent_level must be one of {CONSENT_LEVELS}.")
        if not self.signed_timestamp_iso.strip() or not self.signature_hash.strip():
            raise ValueError("Signed consent timestamp and signature hash are required.")


class InterviewKit:
    """#1 (v0.1): Bilingual thematic prompt generator + pre-recording equipment checklist."""

    THEMES: Dict[str, List[Dict[str, str]]] = {
        "childhood": [
            {"ary": "Chnou awwel dikra bqat f balek men sghorek?", "ar": "ما أول ذكرى بقيت في بالك من طفولتك؟", "en": "What is your earliest childhood memory?",
             "fr": "Quel est votre plus ancien souvenir d’enfance ?"},
            {"ary": "Kifach kanet l'medrasa w l'la3b m3a wlad derb?", "ar": "كيف كانت المدرسة واللعب في الحي؟", "en": "What were school and street games like?",
             "fr": "Comment étaient l’école et les jeux dans le quartier ?"},
        ],
        "crafts": [
            {"ary": "Mnine t3ellemti had ssen3a w chkon kan m3ellemek?", "ar": "ممن تعلمت هذه الحرفة وما أصعب ما فيها؟", "en": "Who taught you this craft, and what took longest to master?",
             "fr": "Qui vous a appris ce métier, et qu’est-ce qui a été le plus long à maîtriser ?"},
        ],
        "migration": [
            {"ary": "Chnou dditi m3ak f chanta melli safarti awwel merra?", "ar": "ما الذي حملته معك في أول سفر غربة؟", "en": "What keepsakes did you carry on your first journey away from home?",
             "fr": "Quels souvenirs avez-vous emportés lors de votre premier départ loin de chez vous ?"},
        ],
    }

    # The checklist in the page's other languages, item for item.
    CHECKLIST_I18N: Dict[str, Tuple[str, ...]] = {
        "ar": (
            "تفعيل تسجيل مزدوج بصيغة WAV بدون ضغط (لا إعادة ترميز تُتلف النسخة الأصلية).",
            "تسجيل مستوى الموافقة (خاص / العائلة / عام) كتابيًا أو صوتيًا قبل بدء التسجيل.",
            "تسجيل 10 ثوانٍ من هدوء الغرفة قبل السؤال الأول.",
            "حفظ البصمة الرقمية للنسخة الأصلية مع بيانات العائلة.",
        ),
        "fr": (
            "Double enregistrement WAV sans perte activé (aucun réencodage destructif du master brut).",
            "Niveau de consentement éclairé (privé / famille / public) enregistré par écrit ou à l’oral avant de tourner.",
            "Ambiance silencieuse de la pièce enregistrée pendant 10 secondes avant la question 1.",
            "Empreinte (checksum) du master original archivée avec les informations de la famille.",
        ),
    }

    CHECKLIST: Tuple[str, ...] = (
        "Dual lossless WAV capture enabled (no destructive re-encoding of raw master).",
        "Written/audio informed consent level (private/family/public) recorded before rolling.",
        "Quiet room tone sampled for 10 seconds prior to question 1.",
        "Original master checksum archived alongside family metadata.",
    )

    @classmethod
    def create_session_pack(
        cls, theme: str, narrator_name: str, language: str = "ary"
    ) -> Dict[str, object]:
        questions = cls.THEMES.get(theme)
        if not questions:
            raise ValueError(f"Unknown interview theme: {theme}")
        return {
            "narrator": narrator_name,
            "theme": theme,
            "language": language,
            "questions": questions,
            "checklist": list(cls.CHECKLIST),
            "pilot_templates": list(PILOT_STORY_TEMPLATES),
        }


@dataclass(frozen=True)
class TranscriptSegment:
    start_sec: float
    end_sec: float
    raw_text: str
    normalized_text: str
    detected_registers: Tuple[str, ...]  # e.g., ("darija", "tachlhit", "french")


class DarijaTachlhitTranscriber:
    """
    #8 (v0.1 transcribe): Normalizes Whisper transcripts containing Moroccan Darija
    (Arabic/Arabizi), Tachlhit Amazigh loanwords, and French code-switching.
    """

    DARIJA_NORMALIZATION: Dict[str, str] = {
        "wah": "نعم (واه)",
        "iyeh": "نعم (إيه)",
        "bzaf": "بزاف",
        "mzyan": "مزيان",
        "walida": "الوالدة",
        "walid": "الوالد",
        "tamazirt": "تامازيرت (البلد)",
        "ighrem": "إغرم (القرية المحصنة)",
        "argaz": "أرگاز",
        "chwiya": "شوية",
        "hamdullah": "الحمد لله",
    }

    TACHLHIT_MARKERS = frozenset({"tamazirt", "ighrem", "argaz", "tamghart", "azoul", "azul", "tagine"})

    @classmethod
    def normalize_segments(
        cls, whisper_segments: Sequence[Tuple[float, float, str]]
    ) -> List[TranscriptSegment]:
        out: List[TranscriptSegment] = []
        for start_s, end_s, raw in whisper_segments:
            if end_s < start_s:
                raise ValueError("Segment end_sec cannot precede start_sec.")
            tokens = re.findall(r"[^\s]+", raw)
            registers = set()
            norm_tokens: List[str] = []
            for tok in tokens:
                clean = tok.lower().strip(".,!?؟،")
                if clean in cls.TACHLHIT_MARKERS:
                    registers.add("tachlhit")
                elif clean in cls.DARIJA_NORMALIZATION or any(ch.isdigit() for ch in clean):
                    registers.add("darija")
                elif re.search(r"[\u0600-\u06FF]", clean):
                    registers.add("arabic")
                else:
                    registers.add("french_or_latin")
                norm_tokens.append(cls.DARIJA_NORMALIZATION.get(clean, tok))

            out.append(
                TranscriptSegment(
                    start_sec=round(float(start_s), 2),
                    end_sec=round(float(end_s), 2),
                    raw_text=raw.strip(),
                    normalized_text=" ".join(norm_tokens),
                    detected_registers=tuple(sorted(registers)),
                )
            )
        return out


@dataclass(frozen=True)
class StoryChapter:
    chapter_index: int
    title: str
    start_sec: float
    end_sec: float
    excerpt: str
    highlight_quote: str


class TopicChapterSegmenter:
    """#2 & #9: Groups long oral-history transcripts into titled chronological ~5-min chapters."""

    @staticmethod
    def segment_into_chapters(
        segments: Sequence[TranscriptSegment],
        target_chapter_sec: float = 300.0,
    ) -> List[StoryChapter]:
        if not segments:
            return []
        if target_chapter_sec <= 0:
            raise ValueError("target_chapter_sec must be positive.")

        chapters: List[StoryChapter] = []
        current_bucket: List[TranscriptSegment] = [segments[0]]
        chapter_start = segments[0].start_sec

        for seg in segments[1:]:
            if (seg.end_sec - chapter_start) > target_chapter_sec and len(current_bucket) > 0:
                chapters.append(TopicChapterSegmenter._finalize_chapter(len(chapters) + 1, current_bucket))
                current_bucket = [seg]
                chapter_start = seg.start_sec
            else:
                current_bucket.append(seg)

        if current_bucket:
            chapters.append(TopicChapterSegmenter._finalize_chapter(len(chapters) + 1, current_bucket))
        return chapters

    @staticmethod
    def _finalize_chapter(idx: int, segs: Sequence[TranscriptSegment]) -> StoryChapter:
        combined = " ".join(s.normalized_text for s in segs)
        quote = max(segs, key=lambda s: len(s.normalized_text)).normalized_text
        registers = "/".join(segs[0].detected_registers) or "story"
        return StoryChapter(
            chapter_index=idx,
            title=f"Chapter {idx}: Memory Segment ({registers})",
            start_sec=segs[0].start_sec,
            end_sec=segs[-1].end_sec,
            excerpt=combined[:160].strip(),
            highlight_quote=quote,
        )


class FamilyArchiveVault:
    """
    #3 & #11 (v0.3-v0.4): Consent-enforced family story archive and expiring
    signed streaming URL issuer (`private` / `family` / `public`).
    """

    def __init__(self, stream_signing_secret: str = "wow-vault-dev-key") -> None:
        self._stories: Dict[str, Tuple[ConsentRecord, List[StoryChapter]]] = {}
        self._secret = stream_signing_secret.encode("utf-8")

    def archive_story(self, consent: ConsentRecord, chapters: Sequence[StoryChapter]) -> None:
        if not consent.verified:
            raise PermissionError("Story cannot be archived without verified consent.")
        self._stories[consent.story_id] = (consent, list(chapters))

    def can_view(
        self, story_id: str, requester_role: str, requester_family_id: Optional[str] = None
    ) -> bool:
        if story_id not in self._stories:
            raise KeyError(f"Unknown story_id: {story_id}")
        consent, _ = self._stories[story_id]
        if consent.consent_level == "public":
            return True
        if consent.consent_level == "family":
            return requester_role in ("narrator", "family_member") and (
                requester_family_id == consent.family_group_id
            )
        # "private": narrator only
        return requester_role == "narrator"

    def issue_stream_url(
        self,
        story_id: str,
        requester_role: str,
        requester_family_id: Optional[str] = None,
        expires_epoch: int = 1900000000,
    ) -> str:
        if not self.can_view(story_id, requester_role, requester_family_id):
            raise PermissionError(
                f"Access denied for role '{requester_role}' under consent policy."
            )
        payload = f"{story_id}:{requester_role}:{expires_epoch}".encode("utf-8")
        sig = hmac.new(self._secret, payload, hashlib.sha256).hexdigest()[:24]
        return f"https://stream.worldofworlds.org/v1/stories/{story_id}?exp={expires_epoch}&sig={sig}"


class BiographyBookExporter:
    """
    #10 (v0.3 book): Compiles anthology chapters, vintage photo captions, and
    highlighted narrator quotes into a valid print/archive PDF-1.4 memoir book.
    """

    @staticmethod
    def compile_memoir_pdf(
        book_title: str,
        narrator_name: str,
        chapters: Sequence[StoryChapter],
        photo_captions: Sequence[str] = (),
    ) -> bytes:
        if not chapters:
            raise ValueError("Cannot compile memoir book with zero chapters.")
        lines = [
            "BT",
            "/F1 18 Tf",
            "54 740 Td",
            f"({book_title.replace('(', '').replace(')', '')}) Tj",
            "0 -26 Td",
            "/F1 12 Tf",
            f"(Narrator: {narrator_name.replace('(', '').replace(')', '')}) Tj",
        ]
        for ch in chapters[:6]:
            safe_q = ch.highlight_quote.encode("ascii", errors="replace").decode("ascii")
            safe_q = safe_q.replace("(", "").replace(")", "")[:72]
            lines.extend(["0 -24 Td", f"({ch.title} - \"{safe_q}\") Tj"])
        for cap in photo_captions[:4]:
            safe_c = cap.replace("(", "").replace(")", "")[:72]
            lines.extend(["0 -18 Td", f"([Photo Plate] {safe_c}) Tj"])
        lines.append("ET")
        stream_bytes = ("\n".join(lines) + "\n").encode("ascii")

        objs = [
            b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
            b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
            b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n",
            b"4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
            f"5 0 obj\n<< /Length {len(stream_bytes)} >>\nstream\n".encode("ascii")
            + stream_bytes
            + b"endstream\nendobj\n",
        ]
        out = bytearray(b"%PDF-1.4\n")
        offsets: List[int] = []
        for o in objs:
            offsets.append(len(out))
            out.extend(o)
        xref_pos = len(out)
        xref = [f"xref\n0 {len(objs) + 1}\n", "0000000000 65535 f \n"]
        for off in offsets:
            xref.append(f"{off:010d} 00000 n \n")
        out.extend(
            ("".join(xref) + f"trailer\n<< /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n").encode("ascii")
        )
        return bytes(out)


class AnthologySiteBuilder:
    """#4 (v0.4 public site): Builds public episode + chapter index excluding non-public stories."""

    @staticmethod
    def publish_public_catalog(
        stories: Sequence[Tuple[ConsentRecord, Sequence[StoryChapter]]]
    ) -> Dict[str, object]:
        public_episodes: List[Dict[str, object]] = []
        for consent, chapters in stories:
            if consent.consent_level != "public" or not consent.verified:
                continue
            public_episodes.append(
                {
                    "story_id": consent.story_id,
                    "narrator": consent.narrator_name,
                    "chapters": [asdict(c) for c in chapters],
                }
            )
        return {
            "site_title": "عالم العوالم · World of Worlds",
            "rtl": True,
            "public_count": len(public_episodes),
            "episodes": public_episodes,
        }
