"""Card Pydantic schemas."""

from datetime import datetime
from pydantic import BaseModel, Field


class CardRegister(BaseModel):
    card_uid: str = Field(..., min_length=1, max_length=50, examples=["A3 7F 21 9C"])
    student_id: str = Field(..., min_length=1, max_length=50, examples=["STU001"])
    card_type: str = Field("student", max_length=30)


class CardResponse(BaseModel):
    id: int
    card_uid: str
    student_id: int | None = None
    student_code: str | None = None  # The human-readable student_id like "STU001"
    student_name: str | None = None
    card_type: str
    status: str
    issued_at: datetime | None = None
    revoked_at: datetime | None = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
