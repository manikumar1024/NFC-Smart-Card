"""Card management endpoints."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.card import CardRegister, CardResponse
from app.services import card_service, student_service
from app.utils.auth import verify_admin_api_key

router = APIRouter(prefix="/cards", tags=["Cards"])


@router.get("", response_model=list[CardResponse])
async def list_cards(db: AsyncSession = Depends(get_db)):
    """List all registered cards."""
    cards = await card_service.get_all_cards(db)
    result = []
    for card in cards:
        student_code = card.student.student_id if card.student else None
        student_name = card.student.name if card.student else None
        result.append(
            CardResponse(
                id=card.id,
                card_uid=card.card_uid,
                student_id=card.student_id,
                student_code=student_code,
                student_name=student_name,
                card_type=card.card_type,
                status=card.status,
                issued_at=card.issued_at,
                revoked_at=card.revoked_at,
                created_at=card.created_at,
                updated_at=card.updated_at,
            )
        )
    return result


@router.post("/register", response_model=CardResponse, status_code=status.HTTP_201_CREATED)
async def register_card(
    data: CardRegister,
    db: AsyncSession = Depends(get_db),
    _admin: None = Depends(verify_admin_api_key),
):
    """Assign or re-assign a card UID to a student."""
    student = await student_service.get_student_by_student_id(db, data.student_id)
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    card = await card_service.register_card(
        db, card_uid=data.card_uid, student=student, card_type=data.card_type
    )

    return CardResponse(
        id=card.id,
        card_uid=card.card_uid,
        student_id=card.student_id,
        student_code=student.student_id,
        student_name=student.name,
        card_type=card.card_type,
        status=card.status,
        issued_at=card.issued_at,
        revoked_at=card.revoked_at,
        created_at=card.created_at,
        updated_at=card.updated_at,
    )


@router.post("/{card_uid}/revoke", response_model=CardResponse)
async def revoke_card(
    card_uid: str,
    db: AsyncSession = Depends(get_db),
    _admin: None = Depends(verify_admin_api_key),
):
    """Revoke a registered card by UID."""
    card = await card_service.get_card_by_uid(db, card_uid)
    if card is None:
        raise HTTPException(status_code=404, detail="Card not found")

    revoked_card = await card_service.revoke_card(db, card)
    student_code = revoked_card.student.student_id if revoked_card.student else None
    student_name = revoked_card.student.name if revoked_card.student else None

    return CardResponse(
        id=revoked_card.id,
        card_uid=revoked_card.card_uid,
        student_id=revoked_card.student_id,
        student_code=student_code,
        student_name=student_name,
        card_type=revoked_card.card_type,
        status=revoked_card.status,
        issued_at=revoked_card.issued_at,
        revoked_at=revoked_card.revoked_at,
        created_at=revoked_card.created_at,
        updated_at=revoked_card.updated_at,
    )
