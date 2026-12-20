# Football Training Studio

Version `0.1.0` — eine lokale Anwendung für Trainingsdesign, Planung,
Katalogisierung und PDF-Archivierung.

Die Anwendung läuft local first: Daten werden ausschließlich lokal
gespeichert und benötigen keine Cloud-Anbindung.

## Schnellstart

### macOS-App ohne Python oder Terminal

Für die erste Veröffentlichung kann die fertige App aus dem GitHub-Release
heruntergeladen werden:

1. Öffne den Release und lade die ZIP-Datei für deine Mac-Architektur herunter.
2. Entpacke die ZIP-Datei.
3. Ziehe `FootballTrainingStudio.app` in den Ordner `Programme`.
4. Starte die App per Doppelklick.

Die App startet einen lokalen Server und öffnet die Anwendung im Browser.
Eine Python- oder `uv`-Installation ist nicht nötig. Die App bleibt lokal:
Deine Daten werden unter `~/Library/Application Support/FootballTrainingStudio`
gespeichert.

Eine nicht signierte App kann beim ersten Start von macOS blockiert werden.
Klicke dann mit der rechten Maustaste auf die App, wähle **Öffnen** und
bestätige erneut **Öffnen**. Falls keine Öffnen-Schaltfläche erscheint,
öffne **Systemeinstellungen → Datenschutz & Sicherheit** und wähle dort
**Dennoch öffnen**.

### Quellcode-Schnellstart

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
