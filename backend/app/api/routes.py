import logging
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Query, Request
from fastapi.responses import StreamingResponse

from app.core.config import get_settings
from app.schemas.speed import HealthResponse, PingResponse, UploadResponse
from app.services.speed_test import byte_stream

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    settings = get_settings()
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        environment=settings.environment,
        timestamp_utc=datetime.now(timezone.utc),
    )


@router.get("/ping", response_model=PingResponse)
async def ping() -> PingResponse:
    return PingResponse(timestamp_utc=datetime.now(timezone.utc))


@router.get("/download")
async def download(
    size_mb: int = Query(default=25, ge=1, le=250),
    chunk_kb: int = Query(default=256, ge=16, le=1024),
) -> StreamingResponse:
    settings = get_settings()
    if size_mb > settings.max_download_size_mb:
        raise HTTPException(status_code=400, detail="Requested download size exceeds server limit")

    total_bytes = size_mb * 1024 * 1024
    chunk_size = chunk_kb * 1024

    headers = {
        "Content-Type": "application/octet-stream",
        "Content-Length": str(total_bytes),
        "X-Test-Bytes": str(total_bytes),
        "Cache-Control": "no-store",
    }
    logger.info("Starting download stream: %s MB", size_mb)
    return StreamingResponse(byte_stream(total_bytes, chunk_size), media_type="application/octet-stream", headers=headers)


@router.post("/upload", response_model=UploadResponse)
async def upload(request: Request) -> UploadResponse:
    settings = get_settings()
    bytes_received = 0
    async for chunk in request.stream():
        bytes_received += len(chunk)
        if bytes_received > settings.max_upload_size_mb * 1024 * 1024:
            raise HTTPException(status_code=413, detail="Upload payload exceeds configured server limit")

    return UploadResponse(
        bytes_received=bytes_received,
        megabytes_received=round(bytes_received / (1024 * 1024), 3),
    )
