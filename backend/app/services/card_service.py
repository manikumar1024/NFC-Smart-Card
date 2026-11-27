"""Card service — registration, lookup, revocation."""

from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.card import Card
from app.models.student import Student
from app.utils.uid import normalize_uid


async def get_card_by_uid(db: AsyncSession, card_uid: str) -> Card | None:
    uid = normalize_uid(card_uid)
    result = await db.execute(select(Card).where(Card.card_uid == uid))
    return result.scalar_one_or_none()


async def get_all_cards(db: AsyncSession) -> list[Card]:
    result = await db.execute(select(Card).order_by(Card.created_at.desc()))
    return list(result.scalars().all())


async def register_card(
    db: AsyncSession, card_uid: str, student: Student, card_type: str = "student"
) -> Card:
    """Assign a card UID to a student."""
    uid = normalize_uid(card_uid)
    now = datetime.now(timezone.utc)

    # Check if card already exists
    existing = await get_card_by_uid(db, uid)
    if existing:
        # Re-assign: update existing card record
        existing.student_id = student.id
        existing.status = "active"
        existing.issued_at = now
        existing.revoked_at = None
        existing.card_type = card_type
        await db.flush()
        await db.refresh(existing)
        return existing

    card = Card(
        card_uid=uid,
        student_id=student.id,
        card_type=card_type,
        status="active",
        issued_at=now,
    )
    db.add(card)
    await db.flush()
    await db.refresh(card)
    return card


async def revoke_card(db: AsyncSession, card: Card) -> Card:
    card.status = "revoked"
    card.revoked_at = datetime.now(timezone.utc)
    await db.flush()
    await db.refresh(card)
    return card
