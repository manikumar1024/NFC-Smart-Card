"""Student management endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.student import StudentCreate, StudentUpdate, StudentResponse
from app.services import student_service
from app.utils.auth import verify_admin_api_key

router = APIRouter(prefix="/students", tags=["Students"])


@router.get("", response_model=list[StudentResponse])
async def list_students(
    department: str | None = Query(None),
    year: int | None = Query(None),
    section: str | None = Query(None),
    status_filter: str | None = Query(None, alias="status"),
    search: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """List all students with optional filters."""
    return await student_service.get_students(
        db, department=department, year=year, section=section, status=status_filter, search=search
    )


@router.get("/{student_id}", response_model=StudentResponse)
async def get_student(student_id: str, db: AsyncSession = Depends(get_db)):
    """Get a single student by student_id (e.g., STU001)."""
    student = await student_service.get_student_by_student_id(db, student_id)
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    return student


@router.post("", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
async def create_student(
    data: StudentCreate,
    db: AsyncSession = Depends(get_db),
    _admin: None = Depends(verify_admin_api_key),
):
    """Create a new student."""
    existing = await student_service.get_student_by_student_id(db, data.student_id)
    if existing:
        raise HTTPException(status_code=409, detail="Student ID already exists")
    return await student_service.create_student(db, data)


@router.put("/{student_id}", response_model=StudentResponse)
async def update_student(
    student_id: str,
    data: StudentUpdate,
    db: AsyncSession = Depends(get_db),
    _admin: None = Depends(verify_admin_api_key),
):
    """Update an existing student."""
    student = await student_service.get_student_by_student_id(db, student_id)
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    return await student_service.update_student(db, student, data)


@router.delete("/{student_id}", response_model=StudentResponse)
async def delete_student(
    student_id: str,
    db: AsyncSession = Depends(get_db),
    _admin: None = Depends(verify_admin_api_key),
):
    """Deactivate a student (soft delete)."""
    student = await student_service.get_student_by_student_id(db, student_id)
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    return await student_service.deactivate_student(db, student)
