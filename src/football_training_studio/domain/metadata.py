from datetime import date
import re


def infer_date(name: str, pages: list[dict]) -> str | None:
    short = re.match(r"^(\d\d)(\d\d)(\d\d)_TR(?:_|\.|$)", name, re.I)
    if short:
        yy, mm, dd = map(int, short.groups())
        try:
            return date(2000 + yy, mm, dd).isoformat()
        except ValueError:
            return None
    patterns = (
        r"(?<!\d)((?:19|20)\d\d)[. _-]?(\d\d)[. _-]?(\d\d)(?!\d)",
        r"(?<!\d)(\d{1,2})[./-](\d{1,2})[./-]((?:19|20)\d\d)(?!\d)",
    )
    for source in (name, "\n".join(page["text"] for page in pages)):
        days = set()
        for index, pattern in enumerate(patterns):
            for hit in re.findall(pattern, source):
                try:
                    parts = list(map(int, hit))
                    days.add(date(*(parts[::-1] if index else parts)).isoformat())
                except ValueError:
                    continue
        if days:
            return days.pop() if len(days) == 1 else None
    return None


MINUTES = r"(\d{1,3}(?:[.,]\d+)?)\s*(?:min(?:uten?)?\.?|[’′\x27])"


def page_minutes(text: str) -> float | None:
    def number(value: str) -> float:
        return float(value.replace(",", "."))

    normalized = " ".join(text.split())
    labelled = re.findall(
        r"(?i)\b(?:gesamtzeit|gesamtdauer|dauer|zeit)\s*[:à=-]?\s*"
        + MINUTES,
        normalized,
    )
    strict = []
    for line in text.splitlines():
        match = re.fullmatch(r"\s*" + MINUTES + r"\s*", line, re.I)
        if match:
            strict.append(match[1])
    totals = {number(value) for value in labelled + strict}
    if not totals:
        hits = re.findall(
            r"(?i)(?<![\d.,])(?:(\d{1,2})\s*[x×]\s*)?" + MINUTES,
            normalized,
        )
        if len(hits) == 1:
            repeat, duration = hits[0]
            totals.add(int(repeat or 1) * number(duration))
    if len(totals) == 1:
        value = totals.pop()
        if 0 < value <= 1440:
            return value
    return None
