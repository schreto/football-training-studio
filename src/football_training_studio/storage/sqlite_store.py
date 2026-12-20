from contextlib import closing
from pathlib import Path
import json
import sqlite3


class RevisionConflict(Exception):
    pass


class SQLiteStore:
    def __init__(self, folder: Path):
        self.database = folder / "planung.sqlite3"
        folder.mkdir(parents=True, exist_ok=True)

    def planning_load(self) -> tuple[int, dict | None]:
        with closing(sqlite3.connect(self.database, timeout=6)) as db, db:
            db.execute(
                "CREATE TABLE IF NOT EXISTS planning "
                "(id INTEGER PRIMARY KEY, rev INTEGER NOT NULL, payload TEXT NOT NULL)"
            )
            row = db.execute(
                "SELECT rev,payload FROM planning WHERE id=1"
            ).fetchone()
            return (row[0], json.loads(row[1])) if row else (0, None)

    def planning_save(self, state: dict, revision: int) -> int:
        with closing(sqlite3.connect(self.database, timeout=6)) as db, db:
            db.execute(
                "CREATE TABLE IF NOT EXISTS planning "
                "(id INTEGER PRIMARY KEY, rev INTEGER NOT NULL, payload TEXT NOT NULL)"
            )
            db.execute("BEGIN IMMEDIATE")
            row = db.execute("SELECT rev FROM planning WHERE id=1").fetchone()
            current = row[0] if row else 0
            if current != revision:
                raise RevisionConflict
            payload = json.dumps(
                {key: state[key] for key in ("current", "sessions", "dates")},
                ensure_ascii=False,
                allow_nan=False,
            )
            next_revision = revision + 1
            db.execute(
                "INSERT OR REPLACE INTO planning (id,rev,payload) VALUES (1,?,?)",
                (next_revision, payload),
            )
            return next_revision

    def catalog_list(self) -> tuple[list[dict], list[str]]:
        with closing(sqlite3.connect(self.database, timeout=6)) as db, db:
            self._create_catalog(db)
            forms = [
                json.loads(row[0])
                for row in db.execute(
                    "SELECT payload FROM catalog ORDER BY rowid DESC"
                )
            ]
            removed = [
                row[0]
                for row in db.execute("SELECT page_key FROM hidden_forms")
            ]
            return forms, removed

    def catalog_add(self, key: str, payload: str) -> bool:
        with closing(sqlite3.connect(self.database, timeout=6)) as db, db:
            self._create_catalog(db)
            cursor = db.execute(
                "INSERT OR IGNORE INTO catalog (uid,payload) VALUES (?,?)",
                (key, payload),
            )
            return cursor.rowcount == 1

    def catalog_remove_design(self, key: str) -> None:
        with closing(sqlite3.connect(self.database, timeout=6)) as db, db:
            self._create_catalog(db)
            db.execute("DELETE FROM catalog WHERE uid=?", (key,))

    def catalog_hide_page(self, page_key: str) -> None:
        with closing(sqlite3.connect(self.database, timeout=6)) as db, db:
            self._create_catalog(db)
            db.execute(
                "INSERT OR IGNORE INTO hidden_forms (page_key) VALUES (?)",
                (page_key,),
            )

    @staticmethod
    def _create_catalog(db: sqlite3.Connection) -> None:
        db.execute(
            "CREATE TABLE IF NOT EXISTS catalog "
            "(uid TEXT PRIMARY KEY, payload TEXT NOT NULL)"
        )
        db.execute(
            "CREATE TABLE IF NOT EXISTS hidden_forms "
            "(page_key TEXT PRIMARY KEY)"
        )
