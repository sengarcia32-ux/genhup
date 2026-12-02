"""Remembered settings: brand, contact footer, tone, language and API key.

Kept in one small JSON file in the user's own config folder, never in the repo,
so the API key does not end up in git.
"""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any, Dict

APP_NAME = "GenHup"
FILENAME = "settings.json"

DEFAULTS: Dict[str, Any] = {
    "brand": "",
    "contact": "",
    "reseller": "",
    "payment": "",
    "openhours": "",
    "api_key": "",
    "use_ai": False,
    "hashtags": True,
    "length": "short",
    "tone": "chill",
    "lang": "taglish",
    "postertext": "headline",
}


def config_dir() -> Path:
    appdata = os.environ.get("APPDATA")
    if appdata:
        return Path(appdata) / APP_NAME
    xdg = os.environ.get("XDG_CONFIG_HOME")
    if xdg:
        return Path(xdg) / APP_NAME.lower()
    return Path.home() / f".{APP_NAME.lower()}"


def config_path() -> Path:
    return config_dir() / FILENAME


def load() -> Dict[str, Any]:
    data = dict(DEFAULTS)
    path = config_path()
    try:
        with path.open(encoding="utf-8") as handle:
            saved = json.load(handle)
        if isinstance(saved, dict):
            for key, value in saved.items():
                if key in DEFAULTS and isinstance(value, type(DEFAULTS[key])):
                    data[key] = value
    except (OSError, json.JSONDecodeError):
        pass  # first run, or an unreadable file: defaults are fine
    return data


def save(values: Dict[str, Any]) -> bool:
    """Returns False if the settings could not be written; the app still runs."""
    data = {key: values.get(key, DEFAULTS[key]) for key in DEFAULTS}
    try:
        config_dir().mkdir(parents=True, exist_ok=True)
        with config_path().open("w", encoding="utf-8") as handle:
            json.dump(data, handle, ensure_ascii=False, indent=2)
        return True
    except OSError:
        return False
