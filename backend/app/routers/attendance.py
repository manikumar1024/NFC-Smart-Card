"""Attendance scanning and query endpoints."""

from datetime import date
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.scan import ScanRequest
from app.services import attendance_service, reader_service

router = APIRouter(prefix="/attendance", tags=["Attendance"])


@router.post("/scan", status_code=status.HTTP_200_OK)
async def scan_attendance(
    request_data: ScanRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Core endpoint invoked by ESP32 or test client on card scan.

    Finds reader, validates credentials/status, processes card scan logic.
    """
    reader = await reader_service.get_reader_by_reader_id(db, request_data.reader_id)
    if reader is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unauthorized or unknown reader",
        )

    if reader.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Reader is inactive",
        )

    client_ip = request.client.host if request.client else None
    result = await attendance_service.process_scan(
        db,
        card_uid_raw=request_data.card_uid,
        reader=reader,
        ip_address=client_ip,
    )
    return result


@router.get("")
async def get_attendance(
    attendance_date: date | None = Query(None, alias="date"),
    department: str | None = Query(None),
    year: int | None = Query(None),
    section: str | None = Query(None),
    subject: str | None = Query(None),
    reader_id: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Query attendance records with filters."""
    return await attendance_service.get_attendance_records(
        db,
        attendance_date=attendance_date,
        department=department,
        year=year,
        section=section,
        subject=subject,
        reader_id=reader_id,
    )


@router.get("/today")
async def get_today_attendance(db: AsyncSession = Depends(get_db)):
    """Get today's attendance records."""
    return await attendance_service.get_today_attendance(db)
