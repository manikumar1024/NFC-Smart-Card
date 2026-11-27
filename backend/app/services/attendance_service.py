"""Attendance service — core scan logic with all business rules."""

import logging
from datetime import datetime, date, time, timedelta, timezone

import pytz
from sqlalchemy import select, and_, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.models.attendance import Attendance
from app.models.card import Card
from app.models.reader import Reader
from app.models.scan_log import ScanLog
from app.models.student import Student
from app.schemas.scan import (
    AttendanceInfo,
    ScanSuccess,
    ScanAlreadyMarked,
    ScanError,
)
from app.schemas.student import StudentBrief
from app.utils.uid import normalize_uid, is_valid_uid
from app.websocket.manager import scan_manager

logger = logging.getLogger(__name__)


def _server_now() -> datetime:
    """Current time in the configured timezone."""
    settings = get_settings()
    tz = pytz.timezone(settings.timezone)
    return datetime.now(tz)


async def _log_scan(
    db: AsyncSession,
    card_uid: str,
    reader_id: str | None,
    result: str,
    error_message: str | None = None,
    ip_address: str | None = None,
) -> None:
    """Write an entry to the scan_logs table."""
    log = ScanLog(
        card_uid=card_uid,
        reader_id=reader_id,
        result=result,
        error_message=error_message,
        ip_address=ip_address,
    )
    db.add(log)
    await db.flush()


async def process_scan(
    db: AsyncSession,
    card_uid_raw: str,
    reader: Reader,
    ip_address: str | None = None,
) -> ScanSuccess | ScanAlreadyMarked | ScanError:
    """Full scan processing pipeline.

    1. Normalize & validate UID
    2. Look up card
    3. Validate card status
    4. Look up student
    5. Validate student status
    6. Duplicate check
    7. Create attendance record
    8. Broadcast WebSocket event
    """
    settings = get_settings()
    card_uid = normalize_uid(card_uid_raw)

    # --- Validate UID format ---
    if not is_valid_uid(card_uid):
        await _log_scan(db, card_uid, reader.reader_id, "INVALID_UID", ip_address=ip_address)
        return ScanError(error_code="INVALID_UID", message="Invalid card UID format.")

    # --- Update reader heartbeat ---
    reader.last_seen = datetime.now(timezone.utc)

    # --- Look up card ---
    result = await db.execute(select(Card).where(Card.card_uid == card_uid))
    card = result.scalar_one_or_none()

    if card is None:
        await _log_scan(db, card_uid, reader.reader_id, "CARD_NOT_REGISTERED", ip_address=ip_address)
        error = ScanError(error_code="CARD_NOT_REGISTERED", message="This card is not registered.")
        await _broadcast_error(error, card_uid)
        return error

    # --- Check card status ---
    if card.status != "active":
        await _log_scan(db, card_uid, reader.reader_id, "CARD_INACTIVE", ip_address=ip_address)
        error = ScanError(error_code="CARD_INACTIVE", message="This card is inactive or revoked.")
        await _broadcast_error(error, card_uid)
        return error

    # --- Look up student ---
    if card.student_id is None:
        await _log_scan(db, card_uid, reader.reader_id, "CARD_NOT_ASSIGNED", ip_address=ip_address)
        error = ScanError(error_code="CARD_NOT_ASSIGNED", message="Card is not assigned to any student.")
        await _broadcast_error(error, card_uid)
        return error

    result = await db.execute(select(Student).where(Student.id == card.student_id))
    student = result.scalar_one_or_none()

    if student is None:
        await _log_scan(db, card_uid, reader.reader_id, "STUDENT_NOT_FOUND", ip_address=ip_address)
        error = ScanError(error_code="STUDENT_NOT_FOUND", message="Associated student not found.")
        await _broadcast_error(error, card_uid)
        return error

    # --- Check student status ---
    if student.status != "active":
        await _log_scan(db, card_uid, reader.reader_id, "STUDENT_INACTIVE", ip_address=ip_address)
        error = ScanError(
            error_code="STUDENT_INACTIVE",
            message=f"Student {student.name} is inactive.",
        )
        await _broadcast_error(error, card_uid)
        return error

    # --- Server time ---
    now = _server_now()
    today = now.date()
    current_time = now.time()

    # --- Duplicate check ---
    window_start = now - timedelta(seconds=settings.duplicate_window_seconds)
    dup_result = await db.execute(
        select(Attendance).where(
            and_(
                Attendance.student_id == student.id,
                Attendance.reader_id == reader.id,
                Attendance.attendance_date == today,
                Attendance.created_at >= window_start,
            )
        ).order_by(Attendance.created_at.desc())
    )
    duplicate = dup_result.scalar_one_or_none()

    student_brief = StudentBrief(
        student_id=student.student_id,
        name=student.name,
        department=student.department,
        year=student.year,
        section=student.section,
    )

    att_info = AttendanceInfo(
        date=today.isoformat(),
        time=current_time.strftime("%H:%M:%S"),
        subject=reader.subject,
        classroom=reader.location,
    )

    if duplicate:
        await _log_scan(db, card_uid, reader.reader_id, "ALREADY_MARKED", ip_address=ip_address)
        response = ScanAlreadyMarked(student=student_brief, attendance=att_info)
        await _broadcast_result(response, card_uid, reader.reader_id)
        return response

    # --- Create attendance record ---
    attendance = Attendance(
        student_id=student.id,
        card_id=card.id,
        reader_id=reader.id,
        attendance_date=today,
        attendance_time=current_time,
        subject=reader.subject,
        class_name=reader.location,
        status="PRESENT",
    )
    db.add(attendance)
    await db.flush()

    await _log_scan(db, card_uid, reader.reader_id, "SUCCESS", ip_address=ip_address)

    response = ScanSuccess(student=student_brief, attendance=att_info)
    await _broadcast_result(response, card_uid, reader.reader_id)
    return response


async def _broadcast_result(
    response: ScanSuccess | ScanAlreadyMarked,
    card_uid: str,
    reader_id: str,
) -> None:
    """Broadcast successful/duplicate scan via WebSocket."""
    await scan_manager.broadcast(
        {
            "type": "attendance_scan",
            "success": True,
            "status": response.status,
            "student": response.student.model_dump(),
            "attendance": response.attendance.model_dump(),
            "card_uid": card_uid,
            "reader_id": reader_id,
        }
    )


async def _broadcast_error(error: ScanError, card_uid: str) -> None:
    """Broadcast scan error via WebSocket."""
    await scan_manager.broadcast(
        {
            "type": "attendance_scan",
            "success": False,
            "error_code": error.error_code,
            "message": error.message,
            "card_uid": card_uid,
        }
    )


async def get_attendance_records(
    db: AsyncSession,
    *,
    attendance_date: date | None = None,
    department: str | None = None,
    year: int | None = None,
    section: str | None = None,
    subject: str | None = None,
    reader_id: str | None = None,
) -> list[dict]:
    """Fetch attendance records with filters, returns denormalized dicts."""
    query = (
        select(Attendance, Student, Card, Reader)
        .join(Student, Attendance.student_id == Student.id)
        .join(Card, Attendance.card_id == Card.id)
        .join(Reader, Attendance.reader_id == Reader.id)
        .order_by(Attendance.created_at.desc())
    )

    if attendance_date:
        query = query.where(Attendance.attendance_date == attendance_date)
    if department:
        query = query.where(Student.department == department)
    if year is not None:
        query = query.where(Student.year == year)
    if section:
        query = query.where(Student.section == section)
    if subject:
        query = query.where(Attendance.subject == subject)
    if reader_id:
        query = query.where(Reader.reader_id == reader_id)

    result = await db.execute(query)
    rows = result.all()

    return [
        {
            "id": att.id,
            "student_id": stu.student_id,
            "student_name": stu.name,
            "department": stu.department,
            "card_uid": card.card_uid,
            "reader_id": rdr.reader_id,
            "reader_location": rdr.location,
            "attendance_date": att.attendance_date.isoformat(),
            "attendance_time": att.attendance_time.strftime("%H:%M:%S"),
            "subject": att.subject,
            "class_name": att.class_name,
            "status": att.status,
            "created_at": att.created_at.isoformat() if att.created_at else None,
        }
        for att, stu, card, rdr in rows
    ]


async def get_today_attendance(db: AsyncSession) -> list[dict]:
    """Shortcut for today's attendance."""
    now = _server_now()
    return await get_attendance_records(db, attendance_date=now.date())
