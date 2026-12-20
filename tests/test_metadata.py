from football_training_studio.domain.metadata import infer_date, page_minutes


def test_metadata_extraction():
    assert infer_date("261218_TR_H_U19.pdf", []) == "2026-12-18"
    assert page_minutes("Gesamtzeit: 12 min") == 12
    assert page_minutes("4 x 8 Minuten") == 32
