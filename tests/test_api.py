from pathlib import Path
import tempfile

import pymupdf
from fastapi.testclient import TestClient

from football_training_studio.api.app import create_app
from football_training_studio.config import AppConfig


ROOT = Path(__file__).resolve().parents[1]


def app_client():
    data = Path(tempfile.mkdtemp())
    config = AppConfig(data_dir=data, web_root=ROOT / "frontend")
    return TestClient(create_app(config))


def test_design_and_planning_api():
    with app_client() as client:
        assert client.get("/api/planning").json()["revision"] == 0

        saved = client.post(
            "/api/designs/save",
            json={"id": "design-1", "title": "Rondo", "state": {}},
        )
        assert saved.status_code == 200
        assert saved.json()[0]["id"] == "design-1"

        removed = client.post(
            "/api/designs/remove", json={"id": "design-1"}
        )
        assert removed.status_code == 200
        assert removed.json() == []

        state = {
            "revision": 0,
            "current": None,
            "sessions": [],
            "dates": {},
        }
        assert client.post("/api/planning", json=state).json() == {
            "revision": 1
        }
        conflict = client.post("/api/planning", json=state)
        assert conflict.status_code == 409
        assert "error" in conflict.json()


def test_pdf_import_and_static_frontend():
    with app_client() as client:
        document = pymupdf.open()
        page = document.new_page()
        page.insert_text((72, 72), "Rondo 4v4")
        page.insert_text((72, 100), "10 min")
        raw = document.tobytes()
        document.close()

        imported = client.post(
            "/api/import",
            content=raw,
            headers={"X-Filename": "261218_TR_H_U19.pdf"},
        )
        assert imported.status_code == 200
        document_id = imported.json()["id"]

        archive = client.get("/api/archive").json()
        assert archive[0]["id"] == document_id
        assert archive[0]["date"] == "2026-12-18"
        assert client.get(f"/original/{document_id}").status_code == 200
        assert client.get(f"/form/{document_id}/1").status_code == 200
        assert client.get("/").status_code == 200
