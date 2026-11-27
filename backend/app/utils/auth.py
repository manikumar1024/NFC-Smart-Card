"""Authentication and authorization utilities."""

from fastapi import Header, HTTPException, status, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database import get_db
from app.models.reader import Reader


async def verify_reader_api_key(
    x_api_key: str = Header(..., description="Reader API key"),
    x_reader_id: str = Header(..., description="Reader identifier"),
    db: AsyncSession = Depends(get_db),
) -> Reader:
    """Validate that the request comes from an authorized reader.

    Returns the Reader object if valid, raises 401 otherwise.
    """
    result = await db.execute(
        select(Reader).where(Reader.reader_id == x_reader_id, Reader.api_key == x_api_key)
    )
    reader = result.scalar_one_or_none()

    if reader is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid reader credentials",
        )

    if reader.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Reader is inactive",
        )

    return reader


async def verify_admin_api_key(
    x_admin_key: str = Header(
        default=None,
        alias="X-Admin-Key",
        description="Admin API key for management endpoints",
    ),
) -> None:
    """Simple admin key check for management endpoints."""
    settings = get_settings()
    if x_admin_key != settings.admin_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing admin API key",
        )
