from pathlib import Path
from typing import Any
import hashlib
import re
import threading

from ..pdf.extractor import extract_pdf
from ..storage.json_store import JsonStore
from ..storage.pdf_store import PdfStore
from .metadata import infer_date


class ArchiveService:
    def __init__(self, folder: Path, lock: Any | None = None):
        self.store = JsonStore(folder, lock)
        self.pdf = PdfStore(folder)
        self.lock = self.store.lock

    def archive_view(self, loose: bool = False) -> list[dict]:
        with self.lock:
            records = self.store.read("archive.json", [])
            if loose:
                active = {unit["id"] for unit in records}
                records = [
                    unit
                    for unit in self.store.read("einzeln.json", [])
                    if unit["id"] not in active
                ]
            overrides = self.store.read("spielerzahlen.json", {})
            for unit in records:
                for page in unit["pages"]:
                    key = f"{unit['id']}:{page['page']}"
                    if key in overrides:
                        page["detected"] = page.get("players")
                        page["players"] = overrides[key]
                        page["manual"] = True
            return records

    def set_players(self, body: dict) -> dict:
        with self.lock:
            document_id = body.get("id")
            number = body.get("page")
            count = body.get("players")
            unit = next(
                (
                    item
                    for item in self.store.read("archive.json", [])
                    + self.store.read("einzeln.json", [])
                    if item["id"] == document_id
                ),
                None,
            )
            if (
                not unit
                or type(number) is not int
                or not any(page["page"] == number for page in unit["pages"])
            ):
                raise ValueError("Einzelform nicht gefunden.")
            if count is not None and (
                type(count) is not int or not 1 <= count <= 999
            ):
                raise ValueError(
                    "Bitte eine ganze Spieleranzahl von 1 bis 999 eintragen."
                )
            values = self.store.read("spielerzahlen.json", {})
            key = f"{document_id}:{number}"
            if count is None:
                values.pop(key, None)
            else:
                values[key] = count
            self.store.write("spielerzahlen.json", values)
            return {"ok": True}

    def remove_archive(self, body: dict) -> dict:
        with self.lock:
            document_id = body.get("id")
            records = self.store.read("archive.json", [])
            unit = next(
                (item for item in records if item["id"] == document_id),
                None,
            )
            if not unit or not re.fullmatch("[a-f0-9]{64}", document_id):
                raise ValueError("Die Einheit ist nicht mehr im Archiv.")
            if type(body.get("keepForms")) is not bool:
                raise ValueError("Angabe zu den Einzelformen fehlt.")
            original = self.pdf.original_path(document_id)
            trash = self.pdf.trash_path(document_id)
            if original.exists():
                backup = trash.with_suffix(".tmp")
                backup.write_bytes(original.read_bytes())
                backup.replace(trash)
            if not trash.is_file():
                raise ValueError("Keine Sicherung des Originals möglich.")
            self.store.write(
                f"Papierkorb/{document_id}.json",
                unit,
            )
            loose = [
                item
                for item in self.store.read("einzeln.json", [])
                if item["id"] != document_id
            ]
            if body["keepForms"]:
                loose.append(unit)
            self.store.write("einzeln.json", loose)
            self.store.write(
                "archive.json",
                [item for item in records if item["id"] != document_id],
            )
            if original.exists():
                original.unlink()
            return {"ok": True}

    def ingest(
        self, raw: bytes, name: str, bundled: bool = False
    ) -> tuple[bool, str]:
        with self.lock:
            document_id = hashlib.sha256(raw).hexdigest()
            records = self.store.read("archive.json", [])
            if any(item["id"] == document_id for item in records):
                return False, document_id
            if bundled and self.pdf.trash_path(document_id).exists():
                return False, document_id
            unit = self._unit_record(
                document_id,
                name,
                extract_pdf(raw, document_id, self.pdf.forms),
            )
            self.pdf.original_path(document_id).write_bytes(raw)
            records.append(unit)
            self.store.write("archive.json", records)
            loose = self.store.read("einzeln.json", [])
            if any(item["id"] == document_id for item in loose):
                self.store.write(
                    "einzeln.json",
                    [item for item in loose if item["id"] != document_id],
                )
            return True, document_id

    def migrate(self) -> None:
        with self.lock:
            records = self.store.read("archive.json", [])
            for unit in records:
                path = self.pdf.original_path(unit["id"])
                if path.exists():
                    unit["pages"] = extract_pdf(
                        path.read_bytes(), unit["id"], self.pdf.forms
                    )
                unit.update(
                    self._unit_record(
                        unit["id"], unit["name"], unit.get("pages", [])
                    )
                )
            self.store.write("archive.json", records)

    @staticmethod
    def _unit_record(
        document_id: str, name: str, pages: list[dict]
    ) -> dict:
        name = Path(name).name
        unit = {
            "id": document_id,
            "name": name,
            "date": infer_date(name, pages),
            "pages": pages,
        }
        match = re.fullmatch(
            r"\d{6}_TR_([^_]*)_(.+)", Path(name).stem, re.I
        )
        if match:
            special, team = match.groups()
            unit["special"] = "Halle" if special.upper() == "H" else special
            unit["team"] = team
        return unit
