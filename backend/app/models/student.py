"""Student model."""

from datetime import datetime

from sqlalchemy import Index, String, Integer, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Student(Base):
    __tablename__ = "students"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    student_id: Mapped[str] = mapped_column(String(50), unique=True, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    department: Mapped[str | None] = mapped_column(String(100))
    year: Mapped[int | None] = mapped_column(Integer)
    section: Mapped[str | None] = mapped_column(String(10))
    email: Mapped[str | None] = mapped_column(String(200))
    phone: Mapped[str | None] = mapped_column(String(20))
    hostel: Mapped[str | None] = mapped_column(String(100))
    room: Mapped[str | None] = mapped_column(String(20))
    bus_id: Mapped[str | None] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(20), default="active", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # Relationships
    cards: Mapped[list["Card"]] = relationship(back_populates="student", lazy="selectin")
    attendances: Mapped[list["Attendance"]] = relationship(back_populates="student", lazy="selectin")

    __table_args__ = (
        Index("ix_students_dept_year_section", "department", "year", "section"),
    )

    def __repr__(self) -> str:
        return f"<Student {self.student_id} — {self.name}>"


# Avoid circular import by using string references in relationships
from app.models.card import Card  # noqa: E402, F811
from app.models.attendance import Attendance  # noqa: E402, F811
