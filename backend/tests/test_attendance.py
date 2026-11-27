"""Attendance endpoint unit & integration tests."""

import pytest


@pytest.mark.asyncio
async def test_successful_scan(client, seed_test_data):
    response = await client.post(
        "/api/v1/attendance/scan",
        json={"card_uid": "a3 7f 21 9c", "reader_id": "CLASSROOM_01"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["status"] == "PRESENT"
    assert data["student"]["student_id"] == "STU001"
    assert data["student"]["name"] == "Rahul Kumar"


@pytest.mark.asyncio
async def test_duplicate_scan(client, seed_test_data):
    # First scan
    await client.post(
        "/api/v1/attendance/scan",
        json={"card_uid": "A3 7F 21 9C", "reader_id": "CLASSROOM_01"},
    )
    # Second scan immediately after
    response = await client.post(
        "/api/v1/attendance/scan",
        json={"card_uid": "A3 7F 21 9C", "reader_id": "CLASSROOM_01"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["status"] == "ALREADY_MARKED"


@pytest.mark.asyncio
async def test_unknown_card_scan(client, seed_test_data):
    response = await client.post(
        "/api/v1/attendance/scan",
        json={"card_uid": "99 99 99 99", "reader_id": "CLASSROOM_01"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is False
    assert data["error_code"] == "CARD_NOT_REGISTERED"


@pytest.mark.asyncio
async def test_unauthorized_reader_scan(client, seed_test_data):
    response = await client.post(
        "/api/v1/attendance/scan",
        json={"card_uid": "A3 7F 21 9C", "reader_id": "INVALID_READER"},
    )
    assert response.status_code == 401
