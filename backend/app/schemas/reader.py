"""Reader Pydantic schemas."""

from datetime import datetime
from pydantic import BaseModel, Field


class ReaderCreate(BaseModel):
    reader_id: str = Field(..., min_length=1, max_length=50, examples=["CLASSROOM_01"])
    name: str | None = Field(None, max_length=200, examples=["Classroom Attendance Reader"])
    location: str | None = Field(None, max_length=300, examples=["Block A - Room 302"])
    type: str = Field("attendance", max_length=50)
    subject: str | None = Field(None, max_length=200, examples=["Artificial Intelligence"])


class ReaderResponse(BaseModel):
    id: int
    reader_id: str
    name: str | None = None
    location: str | None = None
    type: str
    subject: str | None = None
    status: str
    last_seen: datetime | None = None
    created_at: datetime
    # Note: api_key is intentionally excluded from response

    model_config = {"from_attributes": True}


class ReaderCreateResponse(BaseModel):
    """Response after creating a reader — includes api_key ONCE."""
    id: int
    reader_id: str
    name: str | None = None
    location: str | None = None
    type: str
    subject: str | None = None
    api_key: str  # Shown only on creation
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}
