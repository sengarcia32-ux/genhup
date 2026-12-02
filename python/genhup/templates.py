"""Loads the shared template bank.

The bank lives in data/templates.json at the repository root — the same file the
web app is generated from — so a line added once shows up in both apps.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any, Dict

_PACKAGE_DIR = Path(__file__).resolve().parent


def _candidates() -> tuple[Path, ...]:
    """Where the bank might be: inside a built .exe first, then the repo."""
    paths = []
    bundled = getattr(sys, "_MEIPASS", None)  # set by PyInstaller at runtime
    if bundled:
        paths.append(Path(bundled) / "data" / "templates.json")
    paths += [
        _PACKAGE_DIR.parent.parent / "data" / "templates.json",
        _PACKAGE_DIR.parent / "data" / "templates.json",
        _PACKAGE_DIR / "data" / "templates.json",
    ]
    return tuple(paths)

REQUIRED_KEYS = (
    "TEMPLATES", "EMOJI", "HASHTAGS", "BADGES", "CONNECTORS",
    "FOOTER_LABELS", "DEFAULTS", "TYPES", "LANGS", "TONES", "LENGTHS",
)


class TemplateBankError(RuntimeError):
    """The template bank is missing or unusable."""


def bank_path() -> Path:
    candidates = _candidates()
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    looked = "\n  ".join(str(path) for path in candidates)
    raise TemplateBankError(
        "Hindi mahanap ang data/templates.json. Tiningnan ko dito:\n  " + looked
    )


def load_bank(path: Path | None = None) -> Dict[str, Any]:
    """Read and sanity-check the bank. Raises TemplateBankError if it is broken."""
    source = Path(path) if path else bank_path()
    try:
        with source.open(encoding="utf-8") as handle:
            data = json.load(handle)
    except (OSError, json.JSONDecodeError) as err:
        raise TemplateBankError(f"Hindi mabasa ang {source}: {err}") from err

    missing = [key for key in REQUIRED_KEYS if key not in data]
    if missing:
        raise TemplateBankError(f"Kulang ang {source.name}: {', '.join(missing)}")

    for post_type in data["TYPES"]:
        for lang in data["LANGS"]:
            entry = data["TEMPLATES"].get(post_type, {}).get(lang)
            if not entry:
                raise TemplateBankError(f"Walang bank para sa {post_type}.{lang}")
            for length in data["LENGTHS"]:
                for structure in entry[length]:
                    for pool_id in structure:
                        if pool_id not in entry["pools"]:
                            raise TemplateBankError(
                                f"{post_type}.{lang}.{length} tumutukoy sa "
                                f"pool na wala: {pool_id!r}"
                            )
    return data


_CACHED: Dict[str, Any] | None = None


def get_bank() -> Dict[str, Any]:
    """The bank, read once and kept in memory."""
    global _CACHED
    if _CACHED is None:
        _CACHED = load_bank()
    return _CACHED
