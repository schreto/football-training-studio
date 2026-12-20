from dataclasses import dataclass
from pathlib import Path
import os

from .platform import application_data_dir, application_web_root


@dataclass(frozen=True)
class AppConfig:
    data_dir: Path
    web_root: Path
    host: str = "127.0.0.1"
    port: int = 0
    open_browser: bool = True

    @classmethod
    def from_environment(cls) -> "AppConfig":
        data = os.environ.get("FOOTBALL_TRAINING_STUDIO_DATA")
        web = os.environ.get("FOOTBALL_TRAINING_STUDIO_WEB_ROOT")
        port = int(os.environ.get("FOOTBALL_TRAINING_STUDIO_PORT", "0"))
        no_browser = os.environ.get(
            "FOOTBALL_TRAINING_STUDIO_NO_BROWSER", ""
        ).lower()
        return cls(
            data_dir=Path(data).expanduser() if data else application_data_dir(),
            web_root=Path(web).expanduser() if web else application_web_root(),
            host=os.environ.get("FOOTBALL_TRAINING_STUDIO_HOST", "127.0.0.1"),
            port=port,
            open_browser=no_browser not in {"1", "true", "yes"},
        )
