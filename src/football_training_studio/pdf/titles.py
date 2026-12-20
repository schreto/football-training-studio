import re
import pymupdf as fitz


DURATION = re.compile(
    r"(?:^|\s+)(?:[–—-]\s*)?(?:\d+\s*[x×]\s*)?\d+(?:[.,:]\d+)?\s*"
    r"(?:min(?:ute[n]?)?\.?|sek(?:unde[n]?)?\.?|['’′])\s*$",
    re.I,
)
MEASURE = re.compile(
    r"(?:feld(?:größe)?\s*:?\s*)?(?:\(?\s*\d+(?:[.,]\d+)?\s*m?\s*[x×]\s*"
    r"\d+(?:[.,]\d+)?\s*m?\s*\)?\s*)+(?:feld)?",
    re.I,
)
META = re.compile(
    r"(?:seite\s*)?\d+(?:\s*[/.-]\s*\d+){0,2}|\d+:\d+\s*Uhr|"
    r"(?:u\s*\d{1,2}|zeit|dauer|erklärung|feldgröße|ablauf|organisation|coachingpunkte|"
    r"aufbau|material|regeln)\s*:?|https?://\S+|www\.\S+",
    re.I,
)


def line_groups(spans):
    group = []
    for span in spans:
        if not span["text"].strip():
            continue
        if group:
            last = group[-1]
            gap = span["bbox"][0] - last["bbox"][2]
            if gap > max(span["size"], last["size"]) * 1.3:
                yield group
                group = []
        group.append(span)
    if group:
        yield group


def group_text(group):
    parts = []
    for number, span in enumerate(group):
        if (
            number
            and span["bbox"][0] - group[number - 1]["bbox"][2] > span["size"] * 0.15
        ):
            parts.append(" ")
        parts.append(span["text"])
    text = " ".join("".join(parts).split())
    return DURATION.sub("", text).strip(" –—-")


def training_title(page):
    blocks = page.get_text(
        "dict", flags=fitz.TEXTFLAGS_DICT & ~fitz.TEXT_PRESERVE_IMAGES
    )["blocks"]
    candidates = []
    for block in blocks:
        for line in block.get("lines", ()):
            for group in line_groups(line["spans"]):
                title = group_text(group)
                if (
                    not any(char.isalnum() for char in title)
                    or MEASURE.fullmatch(title)
                    or META.fullmatch(title)
                ):
                    continue
                rect = fitz.Rect(group[0]["bbox"]) * page.rotation_matrix
                x, y = rect.x0 / page.rect.width, rect.y0 / page.rect.height
                size = max(span["size"] for span in group)
                bold = any(span["flags"] & fitz.TEXT_FONT_BOLD for span in group)
                prominence = (
                    size
                    * (1 + 0.35 * max(0, 1 - y * 3) + 0.17 * (1 - x) + 0.06 * bold)
                )
                if title.startswith(("•", "▪")) or len(title) > 140:
                    prominence *= 0.6
                candidates.append((prominence, -y, -x, title))
    if candidates:
        return max(candidates, key=lambda row: row[:3])[3]
    return (
        "Titel nicht erkannt"
        if page.get_text().strip()
        else "Bildseite – manuell prüfen"
    )
