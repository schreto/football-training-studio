from pathlib import Path
import hashlib
import json
import re

from ..storage.sqlite_store import SQLiteStore


class CatalogService:
    def __init__(self, folder: Path):
        self.store = SQLiteStore(folder)

    def list(self) -> dict:
        forms, removed = self.store.catalog_list()
        return {"added": False, "forms": forms, "removed": removed}

    def add(self, record: dict) -> dict:
        if not isinstance(record.get("state"), dict) or not isinstance(
            record.get("title"), str
        ):
            raise ValueError("Die Trainingsform ist unvollständig.")
        state = json.dumps(
            record["state"],
            sort_keys=True,
            ensure_ascii=False,
            allow_nan=False,
        )
        key = hashlib.sha256(state.encode("utf8")).hexdigest()
        payload = json.dumps(
            {**record, "id": key},
            ensure_ascii=False,
            allow_nan=False,
        )
        added = self.store.catalog_add(key, payload)
        return {**self.list(), "added": added}

    def remove(self, record: dict) -> dict:
        key = record["id"]
        if record.get("kind") == "design" and re.fullmatch(
            "[a-f0-9]{64}", key
        ):
            self.store.catalog_remove_design(key)
        elif record.get("kind") == "pdf" and re.fullmatch(
            "[a-f0-9]{64}:[1-9][0-9]*", key
        ):
            self.store.catalog_hide_page(key)
        else:
            raise ValueError("Der Katalogeintrag ist ungültig.")
        return self.list()
