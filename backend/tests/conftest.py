"""Test configuration and fixtures."""

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.database import Base, get_db
from app.main import app
from app.models.reader import Reader
from app.models.student import Student
from app.models.card import Card

TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

engine = create_async_engine(TEST_DATABASE_URL, echo=False)
TestingSessionLocal = async_sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)


@pytest.fixture(autouse=True)
async def setup_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest.fixture
async def db_session():
    async with TestingSessionLocal() as session:
        yield session


@pytest.fixture
async def client(db_session):
    async def _override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = _override_get_db
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as ac:
        yield ac
    app.dependency_overrides.clear()


@pytest.fixture
async def seed_test_data(db_session: AsyncSession):
    reader = Reader(
        reader_id="CLASSROOM_01",
        name="Test Reader",
        location="Room 101",
        type="attendance",
        subject="AI",
        api_key="test-api-key",
    )
    db_session.add(reader)

    student = Student(
        student_id="STU001",
        name="Rahul Kumar",
        department="CSE",
        year=3,
        section="A",
        status="active",
    )
    db_session.add(student)
    await db_session.flush()

    card = Card(
        card_uid="A3 7F 21 9C",
        student_id=student.id,
        card_type="student",
        status="active",
    )
    db_session.add(card)
    await db_session.commit()
    return {"reader": reader, "student": student, "card": card}
