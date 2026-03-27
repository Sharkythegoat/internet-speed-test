from datetime import datetime

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = Field(examples=["ok"])
    service: str
    environment: str
    timestamp_utc: datetime


class PingResponse(BaseModel):
    timestamp_utc: datetime
    message: str = "pong"


class UploadResponse(BaseModel):
    bytes_received: int
    megabytes_received: float
