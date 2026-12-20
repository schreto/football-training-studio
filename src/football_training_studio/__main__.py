import argparse
from pathlib import Path
import socket
import threading

import uvicorn

from .api.app import create_app
from .config import AppConfig
from .platform import open_browser


def free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def parser() -> argparse.ArgumentParser:
    command = argparse.ArgumentParser(
        prog="python -m football_training_studio"
    )
    command.add_argument("--host", default=None)
    command.add_argument("--port", type=int, default=None)
    command.add_argument("--data-dir", type=Path)
    command.add_argument("--web-root", type=Path)
    command.add_argument("--no-browser", action="store_true")
    return command


def main(argv: list[str] | None = None) -> int:
    args = parser().parse_args(argv)
    base = AppConfig.from_environment()
    config = AppConfig(
        data_dir=args.data_dir or base.data_dir,
        web_root=args.web_root or base.web_root,
        host=args.host or base.host,
        port=args.port if args.port is not None else base.port,
        open_browser=base.open_browser and not args.no_browser,
    )
    config.data_dir.mkdir(parents=True, exist_ok=True)
    app = create_app(config)
    app.state.services.archive.migrate()
    port = config.port or free_port()
    url = f"http://{config.host}:{port}/"
    print(url, flush=True)
    if config.open_browser:
        timer = threading.Timer(0.5, open_browser, args=(url,))
        timer.daemon = True
        timer.start()
    uvicorn.run(app, host=config.host, port=port, log_level="info")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
