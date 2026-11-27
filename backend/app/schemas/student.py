"""Student Pydantic schemas."""

from datetime import datetime
from pydantic import BaseModel, Field


class StudentBase(BaseModel):
    student_id: str = Field(..., min_length=1, max_length=50, examples=["STU001"])
    name: str = Field(..., min_length=1, max_length=200, examples=["Rahul Kumar"])
    department: str | None = Field(None, max_length=100, examples=["CSE"])
    year: int | None = Field(None, ge=1, le=6, examples=[3])
    section: str | None = Field(None, max_length=10, examples=["A"])
    email: str | None = Field(None, max_length=200)
    phone: str | None = Field(None, max_length=20)
    hostel: str | None = Field(None, max_length=100)
    room: str | None = Field(None, max_length=20)
    bus_id: str | None = Field(None, max_length=20)


class StudentCreate(StudentBase):
    pass


class StudentUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=200)
    department: str | None = Field(None, max_length=100)
    year: int | None = Field(None, ge=1, le=6)
    section: str | None = Field(None, max_length=10)
    email: str | None = Field(None, max_length=200)
    phone: str | None = Field(None, max_length=20)
    hostel: str | None = Field(None, max_length=100)
    room: str | None = Field(None, max_length=20)
    bus_id: str | None = Field(None, max_length=20)
    status: str | None = Field(None, pattern=r"^(active|inactive)$")


class StudentResponse(StudentBase):
    id: int
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class StudentBrief(BaseModel):
    """Minimal student info returned in scan responses."""
    student_id: str
    name: str
    department: str | None = None
    year: int | None = None
    section: str | None = None

    model_config = {"from_attributes": True}
