# Smart Student NFC Card Attendance System

A real end-to-end IoT student attendance system featuring an **ESP32 + RC522 RFID reader + SSD1306 OLED display**, a **FastAPI backend** connected to **PostgreSQL**, real-time **WebSocket broadcasts**, and a clean **React + Vite + TypeScript dashboard**.

---

## System Architecture Flow

```
+------------------+         +------------------+         +------------------+
| Physical Card    |  Tap    | RC522 Reader     |  SPI    | ESP32 Dev Board  |
| 13.56 MHz RFID   | ------->| SPI Interface    | ------->| (WiFi + HTTP)    |
+------------------+         +------------------+         +--------+---------+
                                                                   |
                                                          HTTP POST| /api/v1/attendance/scan
                                                                   v
+------------------+         +------------------+         +------------------+
| React Dashboard  |  WS     | WebSocket Server | Broadcast| FastAPI Backend  |
| (Real-time UI)   |<--------| /ws/scans        |<--------| (Business Logic) |
+------------------+         +------------------+         +--------+---------+
                                                                   |
                                                           SQL     v
                                                  +------------------+
                                                  | PostgreSQL DB    |
                                                  | (Students/Cards) |
                                                  +------------------+
```

---

## 1. Project Directory Structure

```
Smart Card/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI app & WebSocket handler
│   │   ├── config.py          # Settings from .env
│   │   ├── database.py        # SQLAlchemy async engine & session
│   │   ├── models/            # SQLAlchemy 2.x models (Student, Card, Attendance, Reader, ScanLog)
│   │   ├── schemas/           # Pydantic validation schemas
│   │   ├── routers/           # API endpoints (/students, /cards, /attendance, /readers, /health)
│   │   ├── services/          # Core attendance scan logic & duplicate detection
│   │   ├── utils/             # UID normalization & authentication dependencies
│   │   └── websocket/         # Real-time WebSocket connection manager
│   ├── alembic/               # Alembic database migrations
│   ├── tests/                 # Pytest unit & integration test suite
│   ├── seed.py                # Database seeder (5 students, 5 demo cards, 1 reader)
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── components/        # Layout, ScanCard, RecentScans, CardAssign, AttendanceTable, ReaderTable
│   │   ├── pages/             # Dashboard, Students, Cards, Attendance, Readers, Settings
│   │   ├── hooks/             # useWebSocket (auto-reconnect hook)
│   │   ├── services/          # api.ts (Fetch API client)
│   │   ├── types/             # TypeScript type definitions
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
├── esp32/
│   ├── smart_student_card/
│   │   └── smart_student_card.ino  # ESP32 C++ Arduino firmware
│   └── README.md                   # Wiring & library guide
│
├── docker-compose.yml         # PostgreSQL 16 container definition
├── README.md                  # Master setup & operation guide
└── .gitignore
```

---

## 2. Prerequisites & Software Required

- **Node.js** (v18+) & **npm**
- **Python** (v3.10+)
- **Docker Desktop** (for PostgreSQL)
- **Arduino IDE** (v2.x) with ESP32 board package installed

---

## 3. Step-by-Step Setup & Execution

### Step 1: Start PostgreSQL Database

In the project root directory, run:

```bash
docker compose up -d
```

This starts a PostgreSQL 16 instance on port `5432` with database `smart_student_card`.

---

### Step 2: Set Up Backend (FastAPI)

1. Open a terminal and navigate to `backend/`:
   ```bash
   cd backend
   ```

2. Create a virtual environment and activate it:
   ```bash
   # Windows (PowerShell)
   python -m venv venv
   .\venv\Scripts\Activate.ps1

   # Linux/macOS
   python3 -m venv venv
   source venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create environment file:
   ```bash
   copy .env.example .env
   ```

5. Run Seed Script to populate sample database records:
   ```bash
   python seed.py
   ```
   *This seeds 5 students (`STU001` to `STU005`), 5 demo card UIDs (`AA BB CC 01` to `AA BB CC 05`), and reader `CLASSROOM_01`.*

6. Start FastAPI Backend:
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```
   *FastAPI Interactive OpenAPI Docs are available at `http://localhost:8000/api/v1/docs`.*

---

### Step 3: Set Up Frontend (React + Vite)

1. Open a new terminal window and navigate to `frontend/`:
   ```bash
   cd frontend
   ```

2. Install Node dependencies:
   ```bash
   npm install
   ```

3. Start Vite dev server:
   ```bash
   npm run dev
   ```

4. Open browser at `http://localhost:5173`. You should see the **Smart Student Card Dashboard** displaying `READY FOR CARD`.

---

### Step 4: Program ESP32 Hardware

1. Wire your **ESP32**, **RC522**, and **SSD1306 OLED** as documented in [`esp32/README.md`](file:///esp32/README.md).
2. Open `esp32/smart_student_card/smart_student_card.ino` in Arduino IDE.
3. Update `WIFI_SSID` and `WIFI_PASSWORD`.
4. Update `BACKEND_URL` to your laptop's Local IP address (e.g. `http://192.168.1.100:8000/api/v1/attendance/scan`). Find your IP using `ipconfig` (Windows) or `ifconfig` (macOS/Linux).
5. Select board **ESP32 Dev Module**, select COM port, and click **Upload**.

---

## 4. How to Perform the Real End-to-End Attendance Scan

1. Open the dashboard at `http://localhost:5173`.
2. Ensure the WebSocket status in the sidebar footer displays **Live Stream Online**.
3. Power the ESP32. The OLED will show `SMART STUDENT / TAP CARD`.
4. Tap a registered physical card (or use one of the seed cards if mapped).
5. The RC522 reads the card UID (e.g. `A3 7F 21 9C`).
6. ESP32 sends an HTTP POST request to FastAPI.
7. FastAPI validates the card UID, looks up the associated student in PostgreSQL, and creates an attendance record.
8. The server broadcasts a WebSocket event to the React website.
9. The React website immediately updates showing:
   ```
   ✓ ATTENDANCE MARKED
   Rahul Kumar
   STU001
   CSE • Year 3 • Section A
   ```
10. The OLED displays:
    ```
    ✓ PRESENT
    Rahul Kumar
    STU001
    ```
11. Tapping the same card again within 60 seconds returns `ALREADY MARKED` without creating a duplicate database entry.

---

## 5. How to Register a Real Physical Card UID

1. Go to the **Cards** page on the dashboard (`http://localhost:5173`).
2. Select a student (e.g. `STU001 — Rahul Kumar`).
3. Tap your real physical RFID card on the RC522 reader.
4. The website will detect the UID via WebSocket stream and display:
   ```
   Card Detected
   UID: A3 7F 21 9C
   Student: Rahul Kumar
   [ASSIGN CARD]
   ```
5. Click **[ASSIGN CARD]**. The card is now linked to the student in PostgreSQL.
6. Now tapping this card will mark attendance for Rahul Kumar!

---

## 6. Security & Production Considerations

> [!WARNING]
> **UID-Only Identification Security Note**
> NFC/RFID card UIDs are unencrypted hardware identifiers transmitted over RF. While appropriate for this working prototype, standard ISO 14443A UIDs can be cloned using tools like Proxmark3 or Flipper Zero.
> 
> For a production campus deployment:
> - Use cryptographic authentication (e.g., MIFARE DESFire EV2/EV3 or AES-128 SAM modules).
> - Enable TLS (HTTPS/WSS) for all network endpoints.
> - Use hardware secure elements on ESP32 nodes to store API credentials.

---

## 7. Troubleshooting Guide

### Wi-Fi / Connection Issues
- **ESP32 Serial shows `Wi-Fi Connection Failed!`**:
  Check SSID and password. Ensure your Wi-Fi router supports 2.4 GHz (ESP32 does not support 5 GHz Wi-Fi networks).
- **ESP32 displays `SERVER ERROR`**:
  Ensure FastAPI backend is running and `BACKEND_URL` uses your host machine's LAN IP address (e.g. `http://192.168.1.100:8000`), NOT `localhost`. Ensure port 8000 is open in your OS firewall.

### Hardware / RC522 Reader Issues
- **RC522 does not detect cards**:
  Double-check SPI wiring (`SDA` to GPIO 5, `SCK` to 18, `MOSI` to 23, `MISO` to 19, `RST` to 22). Ensure power is 3.3V, NOT 5V.

### Display / OLED Issues
- **OLED screen stays black**:
  Check I2C SDA/SCL wiring (`SDA` to GPIO 21, `SCL` to GPIO 25). Verify I2C address is `0x3C`.

### Database & Backend Issues
- **Database connection error**:
  Verify PostgreSQL container is running (`docker ps`). Run `python seed.py` to reset initial database tables.

---

## 8. Running Backend Unit Tests

To run the automated backend test suite using Pytest:

```bash
cd backend
pytest tests/ -v
```
