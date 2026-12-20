from pathlib import Path
import os
import sys

from football_training_studio.platform import application_data_dir


def test_application_data_dir_follows_platform(monkeypatch, tmp_path):
    if os.name == "nt":
        monkeypatch.setenv("LOCALAPPDATA", str(tmp_path))
        expected = tmp_path / "FootballTrainingStudio" / "0.1.0"
    elif sys.platform == "darwin":
        monkeypatch.setenv("HOME", str(tmp_path))
        expected = (
            tmp_path / "Library" / "Application Support"
            / "FootballTrainingStudio" / "0.1.0"
        )
    else:
        monkeypatch.setenv("XDG_DATA_HOME", str(tmp_path))
        expected = tmp_path / "FootballTrainingStudio" / "0.1.0"
    assert application_data_dir() == expected
