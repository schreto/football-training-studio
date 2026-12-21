from pathlib import Path
import os
import sys

from football_training_studio.platform import application_data_dir
from football_training_studio.platform import application_web_root


def test_application_data_dir_follows_platform(monkeypatch, tmp_path):
    if os.name == "nt":
        monkeypatch.setenv("LOCALAPPDATA", str(tmp_path))
        expected = tmp_path / "FootballTrainingStudio" / "0.2.1"
    elif sys.platform == "darwin":
        monkeypatch.setenv("HOME", str(tmp_path))
        expected = (
            tmp_path / "Library" / "Application Support"
            / "FootballTrainingStudio" / "0.2.1"
        )
    else:
        monkeypatch.setenv("XDG_DATA_HOME", str(tmp_path))
        expected = tmp_path / "FootballTrainingStudio" / "0.2.1"
    assert application_data_dir() == expected


def test_application_web_root_uses_frozen_bundle(monkeypatch, tmp_path):
    monkeypatch.setattr(sys, "frozen", True, raising=False)
    monkeypatch.setattr(sys, "_MEIPASS", str(tmp_path), raising=False)

    assert application_web_root() == tmp_path / "frontend"
