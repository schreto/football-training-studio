from __future__ import annotations

from pathlib import Path
from typing import Any
import threading

from ..storage.json_store import JsonStore


class DesignService:
    def __init__(self, folder: Path, lock: Any | None = None):
        self.store = JsonStore(folder, lock)

    def list(self) -> list[dict]:
        return self.store.read("designs.json", [])

    def save(self, record: dict) -> list[dict]:
        if not isinstance(record.get("id"), str) or not record["id"]:
            raise ValueError("Entwurfsnummer fehlt")
        if not isinstance(record.get("state"), dict):
            raise ValueError("Entwurf fehlt")
        designs = [
            item
            for item in self.store.read("designs.json", [])
            if item["id"] != record["id"]
        ]
        designs.append(record)
        self.store.write("designs.json", designs)
        return designs

    def remove(self, record: dict) -> list[dict]:
        if not isinstance(record.get("id"), str) or not record["id"]:
            raise ValueError("Entwurfsnummer fehlt")
        designs = [
            item
            for item in self.store.read("designs.json", [])
            if item["id"] != record["id"]
        ]
        self.store.write("designs.json", designs)
        return designs

    def replace(self, records: list[dict]) -> dict:
        if not isinstance(records, list):
            raise ValueError("Entwürfe fehlen")
        self.store.write("designs.json", records)
        return {"ok": True}
