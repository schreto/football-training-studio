from pathlib import Path
from typing import Any
import json
import threading


class JsonStore:
    def __init__(self, folder: Path, lock: Any | None = None):
        self.folder = folder
        self.lock = lock or threading.RLock()
        self.folder.mkdir(parents=True, exist_ok=True)

    def read(self, name: str, default):
        with self.lock:
            path = self.folder / name
            if not path.exists():
                return default
            return json.loads(path.read_text(encoding="utf-8"))

    def write(self, name: str, value) -> None:
        with self.lock:
            path = self.folder / name
            path.parent.mkdir(parents=True, exist_ok=True)
            temporary = path.with_suffix(".tmp")
            temporary.write_text(
                json.dumps(value, ensure_ascii=False, allow_nan=False),
                encoding="utf-8",
            )
            temporary.replace(path)
