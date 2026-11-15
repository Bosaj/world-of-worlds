"""
world-of-worlds: Oral-history interview kit, consent ledger, Darija/Tachlhit
transcription & code-switching pipeline, topic chaptering, consent-gated
family portal, Arabic-first anthology site, and PDF memoir book builder.
"""

from .core import (
    CONSENT_LEVELS,
    PILOT_STORY_TEMPLATES,
    AnthologySiteBuilder,
    BiographyBookExporter,
    ConsentRecord,
    DarijaTachlhitTranscriber,
    FamilyArchiveVault,
    InterviewKit,
    TopicChapterSegmenter,
)

__all__ = [
    "CONSENT_LEVELS",
    "PILOT_STORY_TEMPLATES",
    "ConsentRecord",
    "InterviewKit",
    "DarijaTachlhitTranscriber",
    "TopicChapterSegmenter",
    "FamilyArchiveVault",
    "BiographyBookExporter",
    "AnthologySiteBuilder",
]

__version__ = "0.4.0"
