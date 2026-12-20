# Football Training Studio

Version `0.1.0` — eine lokale Anwendung für Trainingsdesign, Planung,
Katalogisierung und PDF-Archivierung.

Die Anwendung läuft local first: Daten werden ausschließlich lokal
gespeichert und benötigen keine Cloud-Anbindung.

## Schnellstart

Voraussetzungen:

- [uv](https://docs.astral.sh/uv/) für Python-Umgebung und Abhängigkeiten
- Python 3.12 oder 3.13

Im Projektordner starten:

```shell
uv run python -m football_training_studio
```

`uv` richtet die virtuelle Umgebung und alle Abhängigkeiten automatisch ein.
Der Browser öffnet sich anschließend mit der lokalen Anwendung.

Für einen Server ohne automatisches Browseröffnen:

```shell
uv run python -m football_training_studio --no-browser
```

## Browser-Schnelltest

`Studio-Test.html` kann ohne Python, Installation oder Internet geöffnet
werden:

```text
Studio-Test.html
```

Der Schnelltest nutzt den Browser-Speicher und ist von der Vollversion
getrennt. Änderungen sind deshalb nicht automatisch in der PDF-/Archivversion
verfügbar.

## Projektstruktur

- `frontend/` — statisches Frontend und ausführliche Benutzeranleitung
- `src/football_training_studio/` — Python-Paket mit API, Domain- und
  Speicherlogik
- `tests/` — automatisierte Backend-, API- und Plattformtests
- `start.py` — plattformneutraler Python-Launcher
- `pyproject.toml` — Paket-, Laufzeit- und Testkonfiguration

## Lokale Daten

Die Anwendungsdaten liegen je Betriebssystem in einem lokalen
Anwendungsdatenordner:

| Betriebssystem | Datenordner |
|---|---|
| Windows | `%LOCALAPPDATA%\FootballTrainingStudio\0.1.0` |
| macOS | `~/Library/Application Support/FootballTrainingStudio/0.1.0` |
| Linux | `$XDG_DATA_HOME/FootballTrainingStudio/0.1.0` oder `~/.local/share/FootballTrainingStudio/0.1.0` |

## Entwicklung

Abhängigkeiten einschließlich der Testwerkzeuge installieren:

```shell
uv sync --extra dev
```

Tests ausführen:

```shell
uv run pytest
```

Python-Syntax prüfen:

```shell
uv run python -m compileall -q src start.py
```

## Weitere Dokumentation

Die ausführliche Benutzeranleitung liegt in
[frontend/README.txt](frontend/README.txt).
