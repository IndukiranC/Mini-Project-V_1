from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
from apps.api.models import UserRole, GameType, AlertSeverity, MemoryKind

class UserBase(BaseModel):
    name: str
    role: UserRole
    language: str = "en"
    phone_or_email: Optional[str] = None
    family_code: Optional[str] = None

class UserCreate(UserBase):
    pin: Optional[str] = None

class UserResponse(UserBase):
    id: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class CareLinkCreate(BaseModel):
    elder_id: str
    caregiver_id: str
    scope: str = "full"

class CareLinkResponse(CareLinkCreate):
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class ConsentCreate(BaseModel):
    user_id: str
    version: str = "1.0-dpdp2023"
    language: str = "en"

class ConsentResponse(BaseModel):
    id: str
    user_id: str
    version: str
    language: str
    granted_at: datetime
    revoked_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

class TrialPayload(BaseModel):
    id: str
    trial_index: int
    stimulus_ts: float
    first_touch_ts: Optional[float] = None
    response_ts: float
    correct: bool
    error_type: Optional[str] = None
    retries: int = 0
    pause_count_gt3s: int = 0
    dwell_ms: int = 0
    difficulty_level: int = 1

class GameRunPayload(BaseModel):
    id: str
    game: GameType
    difficulty_level: int = 1
    started_at: datetime
    ended_at: Optional[datetime] = None
    trials: List[TrialPayload] = []

class SessionSyncPayload(BaseModel):
    id: str # Client UUID
    user_id: str
    started_at: datetime
    ended_at: Optional[datetime] = None
    device_info: Optional[Dict[str, Any]] = None
    app_version: str = "1.0.0"
    is_simulated: bool = False
    game_runs: List[GameRunPayload] = []

class SessionResponse(BaseModel):
    id: str
    user_id: str
    started_at: datetime
    ended_at: Optional[datetime] = None
    app_version: str
    is_simulated: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class AlertResponse(BaseModel):
    id: str
    user_id: str
    domain: str
    severity: AlertSeverity
    reason_codes: Dict[str, Any]
    explanation: str
    created_at: datetime
    acknowledged_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

class MemoryItemCreate(BaseModel):
    elder_id: str
    kind: MemoryKind
    title: str
    body: str
    media_url: Optional[str] = None
    remind_at: Optional[datetime] = None
    approved_by: Optional[str] = None

class MemoryItemResponse(BaseModel):
    id: str
    elder_id: str
    kind: MemoryKind
    title: str
    body: str
    media_url: Optional[str] = None
    remind_at: Optional[datetime] = None
    approved_by: Optional[str] = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class CaregiverLoginRequest(BaseModel):
    phone_or_email: str
    pin: str

class ElderPairRequest(BaseModel):
    family_code: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
