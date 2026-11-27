"""Student service — CRUD operations."""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.student import Student
from app.schemas.student import StudentCreate, StudentUpdate


async def get_students(
    db: AsyncSession,
    *,
    department: str | None = None,
    year: int | None = None,
    section: str | None = None,
    status: str | None = None,
    search: str | None = None,
) -> list[Student]:
    """List students with optional filters."""
    query = select(Student).order_by(Student.student_id)

    if department:
        query = query.where(Student.department == department)
    if year is not None:
        query = query.where(Student.year == year)
    if section:
        query = query.where(Student.section == section)
    if status:
        query = query.where(Student.status == status)
    if search:
        pattern = f"%{search}%"
        query = query.where(
            Student.name.ilike(pattern) | Student.student_id.ilike(pattern)
        )

    result = await db.execute(query)
    return list(result.scalars().all())


async def get_student_by_student_id(db: AsyncSession, student_id: str) -> Student | None:
    result = await db.execute(
        select(Student).where(Student.student_id == student_id)
    )
    return result.scalar_one_or_none()


async def create_student(db: AsyncSession, data: StudentCreate) -> Student:
    student = Student(**data.model_dump())
    db.add(student)
    await db.flush()
    await db.refresh(student)
    return student


async def update_student(db: AsyncSession, student: Student, data: StudentUpdate) -> Student:
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(student, key, value)
    await db.flush()
    await db.refresh(student)
    return student


async def deactivate_student(db: AsyncSession, student: Student) -> Student:
    student.status = "inactive"
    await db.flush()
    await db.refresh(student)
    return student
