"""Scan request/response schemas — core attendance scan endpoint."""

from pydantic import BaseModel, Field

from app.schemas.student import StudentBrief


class ScanRequest(BaseModel):
    card_uid: str = Field(..., min_length=1, max_length=50, examples=["A3 7F 21 9C"])
    reader_id: str = Field(..., min_length=1, max_length=50, examples=["CLASSROOM_01"])


class AttendanceInfo(BaseModel):
    date: str
    time: str
    subject: str | None = None
    classroom: str | None = None


class ScanSuccess(BaseModel):
    success: bool = True
    message: str = "Attendance marked successfully"
    status: str = "PRESENT"
    student: StudentBrief
    attendance: AttendanceInfo


class ScanAlreadyMarked(BaseModel):
    success: bool = True
    message: str = "Attendance already marked"
    status: str = "ALREADY_MARKED"
    student: StudentBrief
    attendance: AttendanceInfo


class ScanError(BaseModel):
    success: bool = False
    error_code: str
    message: str
