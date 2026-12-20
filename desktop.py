"""macOS desktop entry point for the packaged application."""
import subprocess
import sys

from football_training_studio.__main__ import main


def show_startup_error(error: Exception) -> None:
    message = (
        str(error)
        .replace("\\", "\\\\")
        .replace('"', '\\"')
        .replace("\r", " ")
        .replace("\n", " ")
    )
    script = (
        'display dialog "' + message
        + '" buttons {"OK"} default button "OK" with icon stop'
    )
    try:
        subprocess.run(
            ["osascript", "-e", script],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    except Exception as dialog_error:
        print(
            f"Football Training Studio konnte nicht gestartet werden: {error}",
            file=sys.stderr,
        )
        print(f"Fehleranzeige konnte nicht geöffnet werden: {dialog_error}",
              file=sys.stderr)


def desktop_main() -> int:
    try:
        return main()
    except KeyboardInterrupt:
        return 0
    except Exception as error:
        show_startup_error(error)
        return 1


if __name__ == "__main__":
    raise SystemExit(desktop_main())
