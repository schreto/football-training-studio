from urllib.parse import unquote
import re

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
import pymupdf

from ..domain.planning import Conflict
from ..services import AppServices
from .schemas import (
    ArchiveRemoval,
    CatalogRecord,
    DesignRecord,
    DesignRemoval,
    PlayerUpdate,
    PlanningPayload,
)


router = APIRouter()


def services(request: Request) -> AppServices:
    return request.app.state.services


def error_response(error: Exception, status: int = 400) -> JSONResponse:
    return JSONResponse({"error": str(error)}, status_code=status)


API_ERRORS = (
    ValueError,
    TypeError,
    KeyError,
    OSError,
    RuntimeError,
    pymupdf.FileDataError,
)


@router.get("/api/catalog")
def catalog(request: Request):
    return services(request).catalog.list()


@router.get("/api/planning")
def planning(request: Request):
    return services(request).planning.load()


@router.get("/api/archive")
def archive(request: Request):
    return services(request).archive.archive_view()


@router.get("/api/loose")
def loose(request: Request):
    return services(request).archive.archive_view(True)


@router.get("/api/designs")
def designs(request: Request):
    return services(request).designs.list()


@router.post("/api/archive/players")
async def archive_players(request: Request):
    try:
        payload = PlayerUpdate.model_validate(await request.json())
        return services(request).archive.set_players(payload.model_dump())
    except API_ERRORS as error:
        return error_response(error)


@router.post("/api/archive/remove")
async def archive_remove(request: Request):
    try:
        payload = ArchiveRemoval.model_validate(await request.json())
        return services(request).archive.remove_archive(payload.model_dump())
    except API_ERRORS as error:
        return error_response(error)


@router.post("/api/catalog/add")
async def catalog_add(request: Request):
    try:
        payload = CatalogRecord.model_validate(await request.json())
        return services(request).catalog.add(payload.model_dump())
    except API_ERRORS as error:
        return error_response(error)


@router.post("/api/catalog/remove")
async def catalog_remove(request: Request):
    try:
        payload = CatalogRecord.model_validate(await request.json())
        return services(request).catalog.remove(payload.model_dump())
    except API_ERRORS as error:
        return error_response(error)


@router.post("/api/planning")
async def planning_save(request: Request):
    try:
        payload = PlanningPayload.model_validate(await request.json())
        return services(request).planning.save(payload.model_dump())
    except Conflict as error:
        return error_response(error, 409)
    except API_ERRORS as error:
        return error_response(error)


@router.post("/api/designs/remove")
async def design_remove(request: Request):
    try:
        payload = DesignRemoval.model_validate(await request.json())
        return services(request).designs.remove(payload.model_dump())
    except API_ERRORS as error:
        return error_response(error)


@router.post("/api/designs/save")
async def design_save(request: Request):
    try:
        payload = DesignRecord.model_validate(await request.json())
        return services(request).designs.save(payload.model_dump())
    except API_ERRORS as error:
        return error_response(error)


@router.post("/api/designs")
async def design_replace(request: Request):
    try:
        records = [
            DesignRecord.model_validate(item).model_dump()
            for item in await request.json()
        ]
        return services(request).designs.replace(records)
    except API_ERRORS as error:
        return error_response(error)


@router.post("/api/import")
async def import_pdf(request: Request):
    try:
        raw = await request.body()
        name = unquote(request.headers.get("X-Filename", "Training.pdf"))
        added, document_id = services(request).archive.ingest(raw, name)
        return {"added": added, "id": document_id}
    except API_ERRORS as error:
        return error_response(error)


@router.get("/original/{document_id}")
def original(document_id: str, request: Request):
    if not re.fullmatch("[a-f0-9]{64}", document_id):
        raise HTTPException(status_code=404)
    path = services(request).archive.pdf.original_path(document_id)
    if not path.exists():
        raise HTTPException(status_code=404)
    return FileResponse(path, media_type="application/pdf")


@router.get("/form/{document_id}/{page}")
def form(document_id: str, page: int, request: Request):
    if not re.fullmatch("[a-f0-9]{64}", document_id) or page < 1:
        raise HTTPException(status_code=404)
    path = services(request).archive.pdf.form_path(document_id, page)
    if not path.exists():
        raise HTTPException(status_code=404)
    return FileResponse(path, media_type="application/pdf")
