"""
backend/main.py
---------------
Minimal FastAPI demo for the Wellbeing Quests app.

Two endpoints only:
  GET  /health  — liveness check so the mobile app can verify connectivity
  POST /sync    — receives a list of quests from the device and echoes a success response

No real database, no auth, no background jobs — just enough to show data flowing
from the mobile app to a Python backend.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

app = FastAPI(title="Wellbeing Quests Demo API")

# Allow all origins so the Expo dev client (any IP) can reach this server.
# In a real app you would restrict this to your domain.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Pydantic models ────────────────────────────────────────────────────────────

class Quest(BaseModel):
    """Mirrors the shape of a row in the mobile SQLite `quests` table."""
    id: int
    title: str
    description: str
    status: str


class SyncRequest(BaseModel):
    """Payload sent by the mobile app when the user taps 'Sync demo data'."""
    quests: List[Quest]


class SyncResponse(BaseModel):
    synced: int
    status: str


# ── Endpoints ──────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    """
    Simple liveness probe.
    The mobile app can call this first to check whether the backend is reachable
    before attempting a full sync.
    """
    return {"status": "ok"}


@app.post("/sync", response_model=SyncResponse)
def sync(payload: SyncRequest):
    """
    Receive quests from the mobile device.

    In a real app this would upsert rows into a server-side database and handle
    conflict resolution.  Here we just log what arrived and return a success
    response so the student can see the data in the terminal.
    """
    print(f"[sync] Received {len(payload.quests)} quest(s):")
    for q in payload.quests:
        print(f"  #{q.id} — {q.title!r} [{q.status}]")

    return SyncResponse(synced=len(payload.quests), status="ok")
