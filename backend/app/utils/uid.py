"""UID normalization and validation utilities."""

import re

# Pattern: groups of 2 hex chars separated by spaces.  4-byte and 7-byte UIDs.
_UID_RE = re.compile(r"^([0-9A-F]{2}\s){3,9}[0-9A-F]{2}$")


def normalize_uid(raw: str) -> str:
    """Normalize a card UID to uppercase with single spaces.

    Examples:
        "a3 7f 21 9c"  →  "A3 7F 21 9C"
        "A3  7F  21  9C" →  "A3 7F 21 9C"
        "a37f219c"  →  "A3 7F 21 9C"  (insert spaces every 2 chars)
    """
    cleaned = raw.strip().upper()
    # Remove all spaces/dashes first
    cleaned = re.sub(r"[\s\-:]+", "", cleaned)
    # Insert space every 2 hex chars
    cleaned = " ".join(cleaned[i : i + 2] for i in range(0, len(cleaned), 2))
    return cleaned


def is_valid_uid(uid: str) -> bool:
    """Validate a *normalized* UID string."""
    return bool(_UID_RE.match(uid))
