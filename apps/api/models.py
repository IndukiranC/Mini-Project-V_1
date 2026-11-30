import uuid
from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import (
    Column,
    String,
    Integer,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    JSON,
    Text,
    Enum as SQLEnum,
    Index
)
from sqlalchemy.orm import relationship
import enum
from apps.api.database import Base, UniversalVector

def utc_now():
    return datetime.now(timezone.utc)

class UserRole(str, enum.Enum):
    ELDER = "elder"
    CAREGIVER = "caregiver"

class GameType(str, enum.Enum):
    PAIRS = "pairs"
    GONOGO = "gonogo"
    SEQUENCE = "sequence"
    SORTING = "sorting"

class AlertSeverity(str, enum.Enum):
    INFO = "info"
    WATCH = "watch"
    DISCUSS = "discuss"

class MemoryKind(str, enum.Enum):
    PERSON = "person"
    PLACE = "place"
    EVENT = "event"
    TASK = "task"
    FACT = "fact"

class User(Base):
    __tablename__ = "users"

    id = Column(String(64), primary_key=True, default=lambda: str(uuid.uuid4()))
    role = Column(SQLEnum(UserRole), nullable=False)
    name = Column(String(128), nullable=False)
    language = Column(String(16), nullable=False, default="en")
    phone_or_email = Column(String(128), unique=True, nullable=True)
    hashed_pin = Column(String(256), nullable=True)
    family_code = Column(String(16), unique=True, nullable=True) # 4-digit or alphanumeric code for elder pairing
    created_at = Column(DateTime(timezone=True), default=utc_now)

    consents = relationship("Consent", back_populates="user", cascade="all, delete-orphan")
    sessions = relationship("Session", back_populates="user", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="user", cascade="all, delete-orphan")
    memory_items = relationship("MemoryItem", foreign_keys="[MemoryItem.elder_id]", back_populates="elder")

class CareLink(Base):
    __tablename__ = "care_links"

    elder_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    caregiver_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    scope = Column(String(64), default="full")
    created_at = Column(DateTime(timezone=True), default=utc_now)

class Consent(Base):
    __tablename__ = "consents"

    id = Column(String(64), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    version = Column(String(32), nullable=False, default="1.0-dpdp2023")
    language = Column(String(16), nullable=False, default="en")
    granted_at = Column(DateTime(timezone=True), default=utc_now)
    revoked_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="consents")

class Session(Base):
    __tablename__ = "sessions"

    # Client-generated UUID for offline idempotency
    id = Column(String(64), primary_key=True)
    user_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    started_at = Column(DateTime(timezone=True), nullable=False)
    ended_at = Column(DateTime(timezone=True), nullable=True)
    device_info = Column(JSON, nullable=True)
    app_version = Column(String(32), default="1.0.0")
    is_simulated = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    user = relationship("User", back_populates="sessions")
    game_runs = relationship("GameRun", back_populates="session", cascade="all, delete-orphan")
    features = relationship("SessionFeature", back_populates="session", cascade="all, delete-orphan")
    domain_scores = relationship("DomainScore", back_populates="session", cascade="all, delete-orphan")

class GameRun(Base):
    __tablename__ = "game_runs"

    id = Column(String(64), primary_key=True)
    session_id = Column(String(64), ForeignKey("sessions.id", ondelete="CASCADE"), nullable=False)
    game = Column(SQLEnum(GameType), nullable=False)
    difficulty_level = Column(Integer, default=1)
    started_at = Column(DateTime(timezone=True), nullable=False)
    ended_at = Column(DateTime(timezone=True), nullable=True)

    session = relationship("Session", back_populates="game_runs")
    trials = relationship("Trial", back_populates="game_run", cascade="all, delete-orphan")

class Trial(Base):
    __tablename__ = "trials"

    id = Column(String(64), primary_key=True)
    run_id = Column(String(64), ForeignKey("game_runs.id", ondelete="CASCADE"), nullable=False)
    trial_index = Column(Integer, nullable=False)
    stimulus_ts = Column(Float, nullable=False) # millisecond timestamp
    first_touch_ts = Column(Float, nullable=True)
    response_ts = Column(Float, nullable=False)
    correct = Column(Boolean, nullable=False)
    error_type = Column(String(64), nullable=True)
    retries = Column(Integer, default=0)
    pause_count_gt3s = Column(Integer, default=0)
    dwell_ms = Column(Integer, default=0)
    difficulty_level = Column(Integer, default=1)

    game_run = relationship("GameRun", back_populates="trials")

class SessionFeature(Base):
    __tablename__ = "session_features"

    session_id = Column(String(64), ForeignKey("sessions.id", ondelete="CASCADE"), primary_key=True)
    feature_name = Column(String(64), primary_key=True)
    value = Column(Float, nullable=False)
    quality_flag = Column(String(64), default="valid")

    session = relationship("Session", back_populates="features")

class Baseline(Base):
    __tablename__ = "baselines"

    user_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    domain = Column(String(64), primary_key=True) # memory, attention, processing_speed, working_memory, executive_function
    model_version = Column(String(32), default="v1-learning-curve")
    params = Column(JSON, nullable=False) # asymptote, gain, rate, noise_sd, etc.
    updated_at = Column(DateTime(timezone=True), default=utc_now)

class DomainScore(Base):
    __tablename__ = "domain_scores"

    user_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    session_id = Column(String(64), ForeignKey("sessions.id", ondelete="CASCADE"), primary_key=True)
    domain = Column(String(64), primary_key=True)
    observed = Column(Float, nullable=False)
    expected = Column(Float, nullable=False)
    residual_z = Column(Float, nullable=False)

    session = relationship("Session", back_populates="domain_scores")

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(String(64), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    domain = Column(String(64), nullable=False)
    severity = Column(SQLEnum(AlertSeverity), nullable=False)
    reason_codes = Column(JSON, nullable=False)
    explanation = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)
    acknowledged_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="alerts")

class MemoryItem(Base):
    __tablename__ = "memory_items"

    id = Column(String(64), primary_key=True, default=lambda: str(uuid.uuid4()))
    elder_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    kind = Column(SQLEnum(MemoryKind), nullable=False)
    title = Column(String(256), nullable=False)
    body = Column(Text, nullable=False)
    media_url = Column(String(512), nullable=True)
    remind_at = Column(DateTime(timezone=True), nullable=True)
    approved_by = Column(String(64), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    elder = relationship("User", foreign_keys=[elder_id], back_populates="memory_items")
    embedding = relationship("MemoryEmbedding", back_populates="item", uselist=False, cascade="all, delete-orphan")

class MemoryEmbedding(Base):
    __tablename__ = "memory_embeddings"

    item_id = Column(String(64), ForeignKey("memory_items.id", ondelete="CASCADE"), primary_key=True)
    embedding = Column(UniversalVector(384), nullable=False)

    item = relationship("MemoryItem", back_populates="embedding")

class AuditLog(Base):
    __tablename__ = "audit_log"

    id = Column(String(64), primary_key=True, default=lambda: str(uuid.uuid4()))
    actor_id = Column(String(64), nullable=False)
    action = Column(String(128), nullable=False)
    target = Column(String(128), nullable=False)
    ts = Column(DateTime(timezone=True), default=utc_now)
