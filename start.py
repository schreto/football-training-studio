"""Platform-neutral launcher for users who already have uv."""
from pathlib import Path
import shutil
import subprocess


ROOT = Path(__file__).resolve().parent


def main() -> int:
    uv = shutil.which("uv")
    if uv is None:
        print(
            "uv wurde nicht gefunden. Installiere uv und starte erneut "
            "mit: uv run python -m football_training_studio"
        )
        return 1
    try:
        return subprocess.call(
            [uv, "run", "--project", str(ROOT), "python", "-m",
             "football_training_studio"],
            cwd=str(ROOT),
        )
    except KeyboardInterrupt:
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
