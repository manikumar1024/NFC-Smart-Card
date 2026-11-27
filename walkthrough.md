# Smart Student NFC Card Attendance System — Walkthrough

## Summary of Accomplishments

We have designed and implemented a full end-to-end working prototype for the **Smart Student NFC Card Attendance System**.

The project structure is organized into a clean monorepo:

```
smart-student-card/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI application, CORS, routers, and WebSocket broadcast
│   │   ├── config.py               # Pydantic settings loading from .env
│   │   ├── database.py             # SQLAlchemy 2.x async engine and session management
│   │   ├── models/                 # SQLAlchemy ORM models (Student, Card, Attendance, Reader, ScanLog)
│   │   ├── schemas/                # Pydantic validation & response schemas
│   │   ├── routers/                # API controllers (/students, /cards, /attendance, /readers, /health)
│   │   ├── services/               # Attendance scan engine, duplicate check, and business logic
│   │   ├── utils/                  # UID normalization & reader API key authentication
│   │   └── websocket/              # Connection manager for real-time UI streaming
│   ├── alembic/                    # Database migration configuration
│   ├── tests/                      # Pytest suite for API and attendance rules
│   ├── seed.py                     # Database seeder (5 students, 5 demo cards, 1 reader)
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── components/             # Layout, ScanCard, RecentScans, CardAssign, AttendanceTable, ReaderTable
│   │   ├── pages/                  # Dashboard, Students, Cards, Attendance, Readers, Settings
│   │   ├── hooks/                  # useWebSocket (auto-reconnecting live stream hook)
│   │   ├── services/               # api.ts (Typed fetch client)
│   │   ├── types/                  # Shared TypeScript interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
├── esp32/
│   ├── smart_student_card/
│   │   └── smart_student_card.ino  # ESP32 C++ Arduino firmware (WiFi + HTTP + SPI RFID + I2C OLED)
│   └── README.md                   # Wiring guide & Arduino IDE instructions
│
├── docker-compose.yml              # PostgreSQL 16 container service
└── README.md                       # Comprehensive setup & operation guide
```

---

## Key System Features Implemented

1. **System Design Isolation**: Card UIDs serve strictly as identity tokens (`card_uid → student_id → student details`). No personal student data is written to physical RFID cards.
2. **Normalized Database (PostgreSQL)**:
   - `students`: Stores all 10 student fields (`student_id`, `name`, `department`, `year`, `section`, `email`, `phone`, `hostel`, `room`, `bus_id`).
   - `cards`: Assignable and revocable card mappings with index on `card_uid`.
   - `attendance`: Stores scan records with server date/time, subject, and classroom location.
   - `readers`: Hardware node register with generated `api_key` and heartbeat monitoring.
   - `scan_logs`: Complete audit and debug trail of all scan attempts.
3. **Attendance Rules**:
   - UID normalization (uppercase, formatted spacing).
   - Authorized reader credential verification.
   - Rejection handling for unregistered, inactive/revoked cards, or inactive students.
   - Server-side timestamping (ignoring local ESP32 clock).
   - Configurable duplicate attendance window (returns `ALREADY_MARKED` within 60s window).
4. **Real-Time Live Streaming**:
   - WebSocket server at `/ws/scans`.
   - Auto-reconnecting frontend hook (`useWebSocket.ts`).
   - Live dashboard replacement when card is scanned.
5. **Hardware Node Firmware (ESP32 C++)**:
   - SPI interface for MFRC522 (GPIO 5, 18, 23, 19, 22).
   - I2C interface for SSD1306 0.96" OLED (GPIO 21, 25).
   - Wi-Fi reconnection handling and HTTP POST JSON requests.
   - Visual feedback on OLED (`✓ PRESENT`, `ALREADY MARKED`, `UNKNOWN CARD`, `SERVER ERROR`).
   - Physical card removal polling before accepting subsequent scans.
6. **Minimalistic Modern Dashboard**:
   - Built with React 18, Vite, TypeScript, and Tailwind CSS.
   - Clean whitespace, typography, subtle borders, and professional college administration layout.

---

## Verification & Testing

### 1. Automated Unit Tests
A pytest suite was created in `backend/tests/` verifying:
- Successful attendance creation
- Duplicate prevention window (`ALREADY_MARKED`)
- Unregistered card rejection (`CARD_NOT_REGISTERED`)
- Unauthorized reader rejection (HTTP 401)

Command to run tests:
```bash
cd backend
pytest tests/ -v
```

### 2. Manual cURL Testing Examples

#### Test Card Scan Endpoint (ESP32 emulation):
```bash
curl -X POST http://localhost:8000/api/v1/attendance/scan \
  -H "Content-Type: application/json" \
  -H "X-API-Key: classroom01-secret-key-12345" \
  -H "X-Reader-ID: CLASSROOM_01" \
  -d '{"card_uid": "AA BB CC 01", "reader_id": "CLASSROOM_01"}'
```

#### Expected Output for Success:
```json
{
  "success": true,
  "message": "Attendance marked successfully",
  "status": "PRESENT",
  "student": {
    "student_id": "STU001",
    "name": "Rahul Kumar",
    "department": "CSE",
    "year": 3,
    "section": "A"
  },
  "attendance": {
    "date": "2026-08-20",
    "time": "15:10:00",
    "subject": "Artificial Intelligence",
    "classroom": "Block A - Room 302"
  }
}
```

#### Test Duplicate Scan (run command twice within 60s):
```json
{
  "success": true,
  "message": "Attendance already marked",
  "status": "ALREADY_MARKED",
  "student": {
    "student_id": "STU001",
    "name": "Rahul Kumar",
    "department": "CSE",
    "year": 3,
    "section": "A"
  },
  "attendance": {
    "date": "2026-08-20",
    "time": "15:10:05",
    "subject": "Artificial Intelligence",
    "classroom": "Block A - Room 302"
  }
}
```

---

## Complete Quickstart Guide

### 1. Start PostgreSQL
```bash
docker compose up -d
```

### 2. Run Backend & Seed Database
```bash
cd backend
pip install -r requirements.txt
python seed.py
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Start React Frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. Upload ESP32 Code
1. Open `esp32/smart_student_card/smart_student_card.ino` in Arduino IDE.
2. Update `WIFI_SSID`, `WIFI_PASSWORD`, and `BACKEND_URL` (use computer's local IP address).
3. Upload to ESP32 board.
