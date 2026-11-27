"""Attendance model."""

from datetime import datetime, date, time

from sqlalchemy import ForeignKey, String, Date, Time, DateTime, Index, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Attendance(Base):
    __tablename__ = "attendance"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id"), nullable=False)
    card_id: Mapped[int] = mapped_column(ForeignKey("cards.id"), nullable=False)
    reader_id: Mapped[int] = mapped_column(ForeignKey("readers.id"), nullable=False)
    attendance_date: Mapped[date] = mapped_column(Date, nullable=False)
    attendance_time: Mapped[time] = mapped_column(Time, nullable=False)
    subject: Mapped[str | None] = mapped_column(String(200))
    class_name: Mapped[str | None] = mapped_column(String(200))
    status: Mapped[str] = mapped_column(String(20), default="PRESENT", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    student: Mapped["Student"] = relationship(back_populates="attendances", lazy="selectin")
    card: Mapped["Card"] = relationship(lazy="selectin")
    reader: Mapped["Reader"] = relationship(lazy="selectin")

    __table_args__ = (
        Index("ix_attendance_student_date", "student_id", "attendance_date"),
        Index("ix_attendance_reader_date", "reader_id", "attendance_date"),
    )

    def __repr__(self) -> str:
        return f"<Attendance student={self.student_id} date={self.attendance_date} time={self.attendance_time}>"


from app.models.student import Student  # noqa: E402, F811
from app.models.card import Card  # noqa: E402, F811
from app.models.reader import Reader  # noqa: E402, F811
