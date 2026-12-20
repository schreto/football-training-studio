from pathlib import Path
import re
import pymupdf as fitz

from ..domain.metadata import page_minutes
from .titles import training_title


RULES = {
    "mit Eindribbeln": r"eindribbel",
    "mit Umschalten": r"umschalt",
    "Icehockey-Tore": r"ice\s*hockey",
    "mit festen Zonen": r"feste[nr]? zonen",
    "mit Red Zone": r"red\s*zone|schusszone",
    "mit Kontaktbegrenzung": r"kontaktbegrenz|maximal \d+ kontakt",
    "mit Wandspielerinnen": r"wandspieler",
}
CATEGORIES = {
    "Rondo": r"rondo",
    "SSG": r"\bSSG\b",
    "MSG": r"\bMSG\b",
    "Possession Game": r"possession|ballhalten",
    "Situation Game": r"situation game",
    "Positionsspiel": r"positional|positionsspiel",
    "Passform": r"passform|passaktivierung",
    "Warmup": r"warmup",
    "Athletik": r"athletik|sprint",
    "Torschuss": r"torschuss",
    "Umschalten": r"umschalt|transition",
}


def extract_pdf(raw: bytes, document_id: str, forms: Path) -> list[dict]:
    pages = []
    with fitz.open(stream=raw, filetype="pdf") as document:
        for index, page in enumerate(document):
            text = page.get_text().strip()
            title = training_title(page)
            matches = re.findall(
                r"(?<![\d+])\d+(?:\+\d+)*(?:\s*v\s*\d+(?:\+\d+)*)+(?![\d+])",
                title,
                re.I,
            )
            players = (
                sum(map(int, re.findall(r"\d+", matches[0])))
                if len(matches) == 1
                else None
            )
            pages.append(
                {
                    "page": index + 1,
                    "title": title,
                    "minutes": page_minutes(text),
                    "text": text,
                    "rules": [
                        key
                        for key, pattern in RULES.items()
                        if re.search(pattern, text, re.I)
                    ],
                    "categories": [
                        key
                        for key, pattern in CATEGORIES.items()
                        if re.search(pattern, text, re.I)
                    ],
                    "players": players,
                }
            )
            form = forms / f"{document_id}-{index + 1}.pdf"
            if not form.exists():
                with fitz.open() as single:
                    single.insert_pdf(
                        document, from_page=index, to_page=index
                    )
                    single.save(form)
    return pages
