from typing import Any
from pydantic import BaseModel, ConfigDict, StrictBool, StrictInt, StrictStr


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="allow")


class DesignRecord(StrictModel):
    id: StrictStr
    title: StrictStr | None = None
    state: dict[str, Any]


class DesignRemoval(StrictModel):
    id: StrictStr


class PlayerUpdate(StrictModel):
    id: StrictStr
    page: StrictInt
    players: StrictInt | None


class ArchiveRemoval(StrictModel):
    id: StrictStr
    keepForms: StrictBool


class CatalogRecord(StrictModel):
    id: StrictStr | None = None
    kind: StrictStr | None = None
    title: StrictStr | None = None
    state: dict[str, Any] | None = None


class PlanningPayload(StrictModel):
    revision: StrictInt
    current: StrictStr | None
    sessions: list[dict[str, Any]]
    dates: dict[str, list[str]]
