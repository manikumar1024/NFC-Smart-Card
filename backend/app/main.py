"""Main FastAPI application entrypoint."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import engine, Base
from app.routers import health, students, cards, attendance, readers
from app.websocket.manager import scan_manager

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan context manager — initializes database tables."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()


app = FastAPI(
    title="Smart Student Card Attendance API",
    description="Backend API for ESP32 + RFID NFC Attendance System",
    version="1.0.0",
    docs_url="/api/v1/docs",
    openapi_url="/api/v1/openapi.json",
    lifespan=lifespan,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers under /api/v1
api_prefix = "/api/v1"
app.include_router(health.router, prefix=api_prefix)
app.include_router(students.router, prefix=api_prefix)
app.include_router(cards.router, prefix=api_prefix)
app.include_router(attendance.router, prefix=api_prefix)
app.include_router(readers.router, prefix=api_prefix)


# WebSocket endpoint for real-time scan updates
@app.websocket("/ws/scans")
async def websocket_scans(websocket: WebSocket):
    """WebSocket endpoint broadcasting card scan events to UI clients."""
    await scan_manager.connect(websocket)
    try:
        while True:
            # Keep connection open and receive optional client messages
            await websocket.receive_text()
    except WebSocketDisconnect:
        scan_manager.disconnect(websocket)
    except Exception:
        scan_manager.disconnect(websocket)
