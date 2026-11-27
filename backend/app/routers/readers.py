"""Reader management endpoints."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.reader import ReaderCreate, ReaderResponse, ReaderCreateResponse
from app.services import reader_service
from app.utils.auth import verify_admin_api_key

router = APIRouter(prefix="/readers", tags=["Readers"])


@router.get("", response_model=list[ReaderResponse])
async def list_readers(db: AsyncSession = Depends(get_db)):
    """List all registered readers."""
    return await reader_service.get_all_readers(db)


@router.post("", response_model=ReaderCreateResponse, status_code=status.HTTP_201_CREATED)
async def create_reader(
    data: ReaderCreate,
    db: AsyncSession = Depends(get_db),
    _admin: None = Depends(verify_admin_api_key),
):
    """Register a new hardware reader and return its generated API key."""
    existing = await reader_service.get_reader_by_reader_id(db, data.reader_id)
    if existing:
        raise HTTPException(status_code=409, detail="Reader ID already exists")

    return await reader_service.create_reader(db, data)
