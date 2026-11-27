"""Database seed script.

Populates initial data:
- 5 students (STU001 - STU005)
- 5 demo cards (AA BB CC 01 - AA BB CC 05)
- 1 default reader (CLASSROOM_01)
"""

import asyncio
import logging
from datetime import datetime, timezone

from sqlalchemy import select
from app.database import async_session_factory, engine, Base
from app.models.student import Student
from app.models.card import Card
from app.models.reader import Reader

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("seed")

STUDENTS_SEED = [
    {
        "student_id": "STU001",
        "name": "Rahul Kumar",
        "department": "CSE",
        "year": 3,
        "section": "A",
        "email": "rahul.k@example.com",
        "phone": "+919876543210",
        "hostel": "Block A",
        "room": "101",
        "bus_id": "BUS-01",
    },
    {
        "student_id": "STU002",
        "name": "Arjun Kumar",
        "department": "ECE",
        "year": 3,
        "section": "A",
        "email": "arjun.k@example.com",
        "phone": "+919876543211",
        "hostel": "Block A",
        "room": "102",
        "bus_id": "BUS-01",
    },
    {
        "student_id": "STU003",
        "name": "Priya Sharma",
        "department": "CSE",
        "year": 2,
        "section": "B",
        "email": "priya.s@example.com",
        "phone": "+919876543212",
        "hostel": "Girls Hostel 1",
        "room": "204",
        "bus_id": "BUS-02",
    },
    {
        "student_id": "STU004",
        "name": "Kiran Patel",
        "department": "EEE",
        "year": 1,
        "section": "A",
        "email": "kiran.p@example.com",
        "phone": "+919876543213",
        "hostel": "Block B",
        "room": "305",
        "bus_id": "BUS-03",
    },
    {
        "student_id": "STU005",
        "name": "Ananya Singh",
        "department": "ME",
        "year": 4,
        "section": "B",
        "email": "ananya.s@example.com",
        "phone": "+919876543214",
        "hostel": "Girls Hostel 2",
        "room": "110",
        "bus_id": "BUS-02",
    },
]

CARDS_SEED = [
    {"card_uid": "AA BB CC 01", "student_code": "STU001"},
    {"card_uid": "AA BB CC 02", "student_code": "STU002"},
    {"card_uid": "AA BB CC 03", "student_code": "STU003"},
    {"card_uid": "AA BB CC 04", "student_code": "STU004"},
    {"card_uid": "AA BB CC 05", "student_code": "STU005"},
]

READER_SEED = {
    "reader_id": "CLASSROOM_01",
    "name": "Classroom Attendance Reader",
    "location": "Block A - Room 302",
    "type": "attendance",
    "subject": "Artificial Intelligence",
    "api_key": "classroom01-secret-key-12345",
}


async def seed_data():
    logger.info("Initializing database tables...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session_factory() as session:
        # 1. Seed Reader
        existing_reader = await session.execute(
            select(Reader).where(Reader.reader_id == READER_SEED["reader_id"])
        )
        if not existing_reader.scalar_one_or_none():
            reader = Reader(**READER_SEED)
            session.add(reader)
            logger.info("Added reader: %s (API key: %s)", reader.reader_id, reader.api_key)
        else:
            logger.info("Reader %s already exists.", READER_SEED["reader_id"])

        # 2. Seed Students
        student_map = {}
        for sdata in STUDENTS_SEED:
            result = await session.execute(
                select(Student).where(Student.student_id == sdata["student_id"])
            )
            student = result.scalar_one_or_none()
            if not student:
                student = Student(**sdata)
                session.add(student)
                await session.flush()
                logger.info("Added student: %s (%s)", student.student_id, student.name)
            student_map[student.student_id] = student

        # 3. Seed Cards
        now = datetime.now(timezone.utc)
        for cdata in CARDS_SEED:
            result = await session.execute(
                select(Card).where(Card.card_uid == cdata["card_uid"])
            )
            card = result.scalar_one_or_none()
            if not card:
                target_student = student_map.get(cdata["student_code"])
                if target_student:
                    card = Card(
                        card_uid=cdata["card_uid"],
                        student_id=target_student.id,
                        card_type="student",
                        status="active",
                        issued_at=now,
                    )
                    session.add(card)
                    logger.info(
                        "Assigned card %s → %s (%s)",
                        card.card_uid,
                        target_student.student_id,
                        target_student.name,
                    )

        await session.commit()
        logger.info("Seed data completed successfully!")


if __name__ == "__main__":
    asyncio.run(seed_data())
