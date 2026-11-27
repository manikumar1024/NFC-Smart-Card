"""Card model."""

from datetime import datetime

from sqlalchemy import ForeignKey, String, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Card(Base):
    __tablename__ = "cards"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    card_uid: Mapped[str] = mapped_column(String(50), unique=True, nullable=False, index=True)
    student_id: Mapped[int | None] = mapped_column(ForeignKey("students.id"), index=True)
    card_type: Mapped[str] = mapped_column(String(30), default="student")
    status: Mapped[str] = mapped_column(String(20), default="active", nullable=False)
    issued_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # Relationships
    student: Mapped["Student | None"] = relationship(back_populates="cards", lazy="selectin")

    def __repr__(self) -> str:
        return f"<Card {self.card_uid} → student_id={self.student_id}>"


from app.models.student import Student  # noqa: E402, F811
