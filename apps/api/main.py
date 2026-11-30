import os
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from apps.api.database import Base, engine, get_db
from apps.api.models import (
    User, UserRole, CareLink, Consent, Session as DBSession,
    GameRun, Trial, Alert, MemoryItem, AuditLog
)
from apps.api.schemas import (
    UserCreate, UserResponse, CaregiverLoginRequest, ElderPairRequest,
    TokenResponse, ConsentCreate, ConsentResponse,
    SessionSyncPayload, SessionResponse, AlertResponse,
    MemoryItemCreate, MemoryItemResponse
)
from apps.api.auth import (
    verify_pin, hash_pin, create_access_token, get_current_user
)

# Auto-create tables for local execution
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="PS26003 Cognitive Gaming & Memory Assistant API",
    description="Backend services for elderly cognitive engagement, personal baseline tracking, and memory assistance.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS setup
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health", tags=["System"])
def health_check():
    """Health status and version information."""
    return {
        "status": "healthy",
        "service": "ps26003-api",
        "version": "1.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

# --- Authentication & Pairing ---

@app.post("/auth/caregiver/login", response_model=TokenResponse, tags=["Auth"])
def caregiver_login(payload: CaregiverLoginRequest, db: Session = Depends(get_db)):
    """Caregiver sign in via phone/email and 4-digit PIN."""
    user = db.query(User).filter(
        (User.phone_or_email == payload.phone_or_email) &
        (User.role == UserRole.CAREGIVER)
    ).first()
    if not user or not user.hashed_pin:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials or caregiver account not found"
        )
    if not verify_pin(payload.pin, user.hashed_pin):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect 4-digit PIN"
        )
    token = create_access_token({"sub": user.id, "role": user.role.value})
    return TokenResponse(access_token=token, user=UserResponse.model_validate(user))

@app.post("/auth/elder/pair", response_model=TokenResponse, tags=["Auth"])
def elder_pair(payload: ElderPairRequest, db: Session = Depends(get_db)):
    """Elder tablet pairing using a family code."""
    elder = db.query(User).filter(
        (User.family_code == payload.family_code) &
        (User.role == UserRole.ELDER)
    ).first()
    if not elder:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invalid family pairing code. Please verify with caregiver."
        )
    token = create_access_token({"sub": elder.id, "role": elder.role.value})
    return TokenResponse(access_token=token, user=UserResponse.model_validate(elder))

# --- Consent (DPDP 2023) ---

@app.post("/consents", response_model=ConsentResponse, tags=["Consent"])
def grant_consent(payload: ConsentCreate, db: Session = Depends(get_db)):
    """Record plain-language user consent under India DPDP Act 2023."""
    consent = Consent(
        user_id=payload.user_id,
        version=payload.version,
        language=payload.language,
        granted_at=datetime.now(timezone.utc)
    )
    db.add(consent)
    db.commit()
    db.refresh(consent)
    return consent

@app.get("/consents/active/{user_id}", response_model=Optional[ConsentResponse], tags=["Consent"])
def get_active_consent(user_id: str, db: Session = Depends(get_db)):
    """Check active non-revoked consent for a user."""
    consent = db.query(Consent).filter(
        (Consent.user_id == user_id) &
        (Consent.revoked_at.is_(None))
    ).order_by(Consent.granted_at.desc()).first()
    return consent

# --- Sessions & Telemetry Ingestion (Offline Idempotent Sync) ---

@app.post("/sync/sessions", tags=["Telemetry"])
def sync_sessions(payloads: List[SessionSyncPayload], db: Session = Depends(get_db)):
    """
    Idempotent batch ingestion of offline sessions and trials.
    Client-generated UUID ensures no duplicates on retries.
    """
    saved_count = 0
    for sess_data in payloads:
        existing = db.query(DBSession).filter(DBSession.id == sess_data.id).first()
        if existing:
            continue # Idempotent skip

        new_sess = DBSession(
            id=sess_data.id,
            user_id=sess_data.user_id,
            started_at=sess_data.started_at,
            ended_at=sess_data.ended_at,
            device_info=sess_data.device_info,
            app_version=sess_data.app_version,
            is_simulated=sess_data.is_simulated
        )
        db.add(new_sess)

        for run_data in sess_data.game_runs:
            run = GameRun(
                id=run_data.id,
                session_id=sess_data.id,
                game=run_data.game,
                difficulty_level=run_data.difficulty_level,
                started_at=run_data.started_at,
                ended_at=run_data.ended_at
            )
            db.add(run)

            for trial_data in run_data.trials:
                trial = Trial(
                    id=trial_data.id,
                    run_id=run_data.id,
                    trial_index=trial_data.trial_index,
                    stimulus_ts=trial_data.stimulus_ts,
                    first_touch_ts=trial_data.first_touch_ts,
                    response_ts=trial_data.response_ts,
                    correct=trial_data.correct,
                    error_type=trial_data.error_type,
                    retries=trial_data.retries,
                    pause_count_gt3s=trial_data.pause_count_gt3s,
                    dwell_ms=trial_data.dwell_ms,
                    difficulty_level=trial_data.difficulty_level
                )
                db.add(trial)
        saved_count += 1

    db.commit()
    return {"status": "success", "synced_sessions": saved_count}

@app.get("/sessions", response_model=List[SessionResponse], tags=["Telemetry"])
def list_sessions(user_id: str, db: Session = Depends(get_db)):
    """Retrieve session history for a user."""
    sessions = db.query(DBSession).filter(DBSession.user_id == user_id).order_by(DBSession.started_at.desc()).all()
    return sessions

# --- Alerts & Observations ---

@app.get("/alerts/{user_id}", response_model=List[AlertResponse], tags=["Alerts"])
def list_alerts(user_id: str, db: Session = Depends(get_db)):
    """Retrieve non-diagnostic observations and alerts for an elder."""
    alerts = db.query(Alert).filter(Alert.user_id == user_id).order_by(Alert.created_at.desc()).all()
    return alerts

# --- Memory Assistant Items ---

@app.get("/memory/{elder_id}", response_model=List[MemoryItemResponse], tags=["Memory"])
def list_memory_items(elder_id: str, db: Session = Depends(get_db)):
    """Retrieve caregiver-approved memory items for elder."""
    items = db.query(MemoryItem).filter(
        (MemoryItem.elder_id == elder_id) &
        (MemoryItem.approved_by.isnot(None))
    ).all()
    return items

@app.post("/memory", response_model=MemoryItemResponse, tags=["Memory"])
def create_memory_item(payload: MemoryItemCreate, db: Session = Depends(get_db)):
    """Caregiver creates a memory item card."""
    item = MemoryItem(
        elder_id=payload.elder_id,
        kind=payload.kind,
        title=payload.title,
        body=payload.body,
        media_url=payload.media_url,
        remind_at=payload.remind_at,
        approved_by=payload.approved_by
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item
