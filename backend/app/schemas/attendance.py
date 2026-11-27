"""Attendance Pydantic schemas."""

from datetime import datetime, date, time
from pydantic import BaseModel


class AttendanceResponse(BaseModel):
    id: int
    student_id: str  # human-readable e.g. "STU001"
    student_name: str
    department: str | None = None
    card_uid: str
    reader_id: str
    reader_location: str | None = None
    attendance_date: date
    attendance_time: time
    subject: str | None = None
    class_name: str | None = None
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}
