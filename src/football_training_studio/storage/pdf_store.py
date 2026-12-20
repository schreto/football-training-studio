from pathlib import Path


class PdfStore:
    def __init__(self, folder: Path):
        self.folder = folder
        self.original = folder / "Originale"
        self.forms = folder / "Einzelformen"
        self.trash = folder / "Papierkorb"
        for directory in (self.original, self.forms, self.trash):
            directory.mkdir(parents=True, exist_ok=True)

    def original_path(self, document_id: str) -> Path:
        return self.original / f"{document_id}.pdf"

    def form_path(self, document_id: str, page: int) -> Path:
        return self.forms / f"{document_id}-{page}.pdf"

    def trash_path(self, document_id: str) -> Path:
        return self.trash / f"{document_id}.pdf"

    def trash_record_path(self, document_id: str) -> Path:
        return self.trash / f"{document_id}.json"
