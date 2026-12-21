from datetime import date
from pathlib import Path
import math
import re

from ..storage.sqlite_store import RevisionConflict, SQLiteStore


class Conflict(Exception):
    pass


def checked_day(value: str) -> str:
    if not isinstance(value, str) or not re.fullmatch(
        r"\d{4}-\d{2}-\d{2}", value
    ):
        raise ValueError("Ungültiges Datum")
    return date.fromisoformat(value).isoformat()


def validate(state: dict) -> None:
    if (
        not isinstance(state, dict)
        or not isinstance(state.get("sessions"), list)
        or not isinstance(state.get("dates"), dict)
    ):
        raise ValueError("Ungültige Planungsdaten")
    ids = set()
    for entry in state["sessions"]:
        uid = entry["id"]
        if (
            not isinstance(uid, str)
            or not uid
            or uid in ids
            or not isinstance(entry["items"], list)
        ):
            raise ValueError("Ungültige Einheit")
        ids.add(uid)
        if entry["day"]:
            checked_day(entry["day"])
        if entry["start"] and not re.fullmatch(
            r"(?:[01]\d|2[0-3]):[0-5]\d", entry["start"]
        ):
            raise ValueError("Ungültige Startzeit")
        if entry["scheduled"] and not entry["day"]:
            raise ValueError("Für eine geplante Einheit fehlt das Datum")
        capacity = entry.get("squadSize")
        if capacity is not None and (
            type(capacity) is not int or capacity < 1
        ):
            raise ValueError("Ungültige Anzahl der Anwesenden")
        closed = set()
        active = None
        for item in entry["items"]:
            parallel = item.get("parallelId")
            if parallel is not None and (
                not isinstance(parallel, str)
                or not parallel
                or parallel in closed
            ):
                raise ValueError("Parallele Gruppen müssen zusammenstehen")
            if parallel != active:
                if active is not None:
                    closed.add(active)
                active = parallel
            people = item.get("groupPlayers")
            if people is not None and (
                type(people) is not int or people < 1
            ):
                raise ValueError("Ungültige Gruppengröße")
            minutes = item["minutes"]
            if minutes is not None and (
                not isinstance(minutes, (int, float))
                or not math.isfinite(minutes)
                or minutes < 0
            ):
                raise ValueError("Ungültige Dauer")
            if item["kind"] == "pdf":
                if (
                    not re.fullmatch("[a-f0-9]{64}", item["doc"])
                    or not isinstance(item["page"], int)
                    or item["page"] < 1
                ):
                    raise ValueError("Ungültiger PDF-Verweis")
            elif item["kind"] != "design" or not isinstance(
                item.get("state"), dict
            ):
                raise ValueError("Ungültige Trainingsform")
    if state["current"] is not None and state["current"] not in ids:
        raise ValueError("Unbekannte aktive Einheit")
    for key, days in state["dates"].items():
        if (
            not re.fullmatch("[a-f0-9]{64}", key)
            or not isinstance(days, list)
            or len(days) != len(set(days))
        ):
            raise ValueError("Ungültiger Kalendereintrag")
        for day in days:
            checked_day(day)


class PlanningService:
    def __init__(self, folder: Path):
        self.store = SQLiteStore(folder)

    def load(self) -> dict:
        revision, payload = self.store.planning_load()
        if payload is None:
            return {
                "revision": 0,
                "current": None,
                "sessions": [],
                "dates": {},
            }
        return {**payload, "revision": revision}

    def save(self, state: dict) -> dict:
        validate(state)
        try:
            revision = self.store.planning_save(state, state.get("revision"))
        except RevisionConflict as error:
            raise Conflict(
                "Die Planung wurde in einem anderen Fenster geändert. "
                "Bitte nach dem Sichern der eigenen Eingaben neu laden."
            ) from error
        return {"revision": revision}
