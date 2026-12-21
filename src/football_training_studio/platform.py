from pathlib import Path
import os
import sys
import webbrowser


def platform_data_home() -> Path:
    if os.name == "nt":
        return Path(os.environ.get("LOCALAPPDATA") or Path.home())
    if sys.platform == "darwin":
        return Path.home() / "Library" / "Application Support"
    return Path(os.environ.get("XDG_DATA_HOME") or Path.home() / ".local" / "share")


def application_data_dir() -> Path:
    return platform_data_home() / "FootballTrainingStudio" / "0.2.1"


def application_web_root() -> Path:
    if getattr(sys, "frozen", False):
        bundle_root = getattr(sys, "_MEIPASS", None)
        if bundle_root:
            return Path(bundle_root) / "frontend"
    return Path(__file__).resolve().parents[2] / "frontend"


def open_browser(url: str) -> bool:
    return webbrowser.open(url)
