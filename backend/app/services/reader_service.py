"""Reader service — registration, lookup, heartbeat."""

import secrets

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.reader import Reader
from app.schemas.reader import ReaderCreate


async def get_all_readers(db: AsyncSession) -> list[Reader]:
    result = await db.execute(select(Reader).order_by(Reader.reader_id))
    return list(result.scalars().all())


async def get_reader_by_reader_id(db: AsyncSession, reader_id: str) -> Reader | None:
    result = await db.execute(select(Reader).where(Reader.reader_id == reader_id))
    return result.scalar_one_or_none()


async def create_reader(db: AsyncSession, data: ReaderCreate) -> Reader:
    """Create a new reader with an auto-generated API key."""
    api_key = secrets.token_urlsafe(32)
    reader = Reader(
        reader_id=data.reader_id,
        name=data.name,
        location=data.location,
        type=data.type,
        subject=data.subject,
        api_key=api_key,
    )
    db.add(reader)
    await db.flush()
    await db.refresh(reader)
    return reader
