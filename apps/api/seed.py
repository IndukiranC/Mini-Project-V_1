"""
Seed script: creates a realistic demo household
- 1 Elder: Borun Gogoi (Assamese, 74 yrs, tablet paired with code '7890')
- 1 Caregiver: Ananya Gogoi (Daughter / Caregiver, phone '9876543210', PIN '1234')
- Care link between them
- Valid DPDP consent
- 2 weeks of realistic sessions with game runs and trial telemetry
- Memory cards: family members (daughter, grandson), places (Jorhat tea estate, Bihu field), daily tasks (morning tea, herbal drops)
"""
import uuid
from datetime import datetime, timedelta, timezone
from apps.api.database import SessionLocal, Base, engine
from apps.api.models import (
    User, UserRole, CareLink, Consent, Session, GameRun,
    Trial, GameType, MemoryItem, MemoryKind, Alert, AlertSeverity,
    AuditLog
)
from apps.api.auth import hash_pin

def seed_demo_household():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # Check if already seeded
        existing_caregiver = db.query(User).filter(User.phone_or_email == "9876543210").first()
        if existing_caregiver:
            print("Demo household already seeded.")
            return

        print("Seeding realistic demo household...")

        # 1. Elder User
        elder_id = "elder-borun-gogoi-001"
        elder = User(
            id=elder_id,
            role=UserRole.ELDER,
            name="Borun Gogoi",
            language="as",
            family_code="7890",
            created_at=datetime.now(timezone.utc) - timedelta(days=20)
        )
        db.add(elder)

        # 2. Caregiver User
        caregiver_id = "caregiver-ananya-gogoi-001"
        caregiver = User(
            id=caregiver_id,
            role=UserRole.CAREGIVER,
            name="Ananya Gogoi",
            language="as",
            phone_or_email="9876543210",
            hashed_pin=hash_pin("1234"),
            created_at=datetime.now(timezone.utc) - timedelta(days=20)
        )
        db.add(caregiver)
        db.flush()

        # 3. Care Link
        care_link = CareLink(
            elder_id=elder_id,
            caregiver_id=caregiver_id,
            scope="full",
            created_at=datetime.now(timezone.utc) - timedelta(days=20)
        )
        db.add(care_link)

        # 4. Consent (DPDP 2023)
        consent = Consent(
            id=str(uuid.uuid4()),
            user_id=elder_id,
            version="1.0-dpdp2023",
            language="as",
            granted_at=datetime.now(timezone.utc) - timedelta(days=20)
        )
        db.add(consent)

        # 5. Memory Cards (North Eastern culturally grounded)
        items = [
            MemoryItem(
                id=str(uuid.uuid4()),
                elder_id=elder_id,
                kind=MemoryKind.PERSON,
                title="Ananya (মাজনী)",
                body="Your daughter Ananya. She lives in Guwahati and calls every evening at 6 PM.",
                media_url="/content/assets/people_daughter.jpg",
                approved_by=caregiver_id,
                created_at=datetime.now(timezone.utc) - timedelta(days=18)
            ),
            MemoryItem(
                id=str(uuid.uuid4()),
                elder_id=elder_id,
                kind=MemoryKind.PERSON,
                title="Arunabh (নাতিল'ৰা)",
                body="Your grandson Arunabh who loves listening to your stories about the Brahmaputra.",
                media_url="/content/assets/people_grandson.jpg",
                approved_by=caregiver_id,
                created_at=datetime.now(timezone.utc) - timedelta(days=18)
            ),
            MemoryItem(
                id=str(uuid.uuid4()),
                elder_id=elder_id,
                kind=MemoryKind.PLACE,
                title="Jorhat Ancestral Tea Garden (যোৰহাট বাগিচা)",
                body="Where you spent 35 years managing the golden leaf harvests.",
                media_url="/content/assets/place_tea_garden.jpg",
                approved_by=caregiver_id,
                created_at=datetime.now(timezone.utc) - timedelta(days=17)
            ),
            MemoryItem(
                id=str(uuid.uuid4()),
                elder_id=elder_id,
                kind=MemoryKind.EVENT,
                title="Rongali Bihu Celebration (ৰঙালী বিহু)",
                body="Spring festival where the whole family gathers for Dhol and Pitha.",
                media_url="/content/assets/event_bihu.jpg",
                approved_by=caregiver_id,
                created_at=datetime.now(timezone.utc) - timedelta(days=16)
            ),
            MemoryItem(
                id=str(uuid.uuid4()),
                elder_id=elder_id,
                kind=MemoryKind.TASK,
                title="Warm Herbal Tea & Morning Walk",
                body="7:30 AM warm Tulsi tea followed by a 15-minute veranda walk.",
                remind_at=datetime.now(timezone.utc).replace(hour=7, minute=30),
                approved_by=caregiver_id,
                created_at=datetime.now(timezone.utc) - timedelta(days=15)
            )
        ]
        db.add_all(items)

        # 6. Two weeks of realistic game sessions (14 daily sessions)
        now = datetime.now(timezone.utc)
        for day in range(14, 0, -1):
            sess_time = now - timedelta(days=day, hours=2)
            session_id = f"sess-borun-day-{day:02d}"
            sess = Session(
                id=session_id,
                user_id=elder_id,
                started_at=sess_time,
                ended_at=sess_time + timedelta(minutes=8),
                device_info={"platform": "Android Tablet", "screen": "10-inch"},
                app_version="1.0.0",
                is_simulated=False,
                created_at=sess_time
            )
            db.add(sess)

            # Game 1: Pairs
            run_pairs = GameRun(
                id=str(uuid.uuid4()),
                session_id=session_id,
                game=GameType.PAIRS,
                difficulty_level=2,
                started_at=sess_time,
                ended_at=sess_time + timedelta(minutes=2)
            )
            db.add(run_pairs)
            db.flush()

            # Add sample trials
            for t_idx in range(6):
                trial = Trial(
                    id=str(uuid.uuid4()),
                    run_id=run_pairs.id,
                    trial_index=t_idx,
                    stimulus_ts=float(t_idx * 15000),
                    first_touch_ts=float(t_idx * 15000 + 1200 + (day % 3) * 50),
                    response_ts=float(t_idx * 15000 + 2400 + (day % 3) * 80),
                    correct=True,
                    retries=0,
                    pause_count_gt3s=0,
                    dwell_ms=310,
                    difficulty_level=2
                )
                db.add(trial)

            # Game 2: Go/No-Go
            run_gonogo = GameRun(
                id=str(uuid.uuid4()),
                session_id=session_id,
                game=GameType.GONOGO,
                difficulty_level=1,
                started_at=sess_time + timedelta(minutes=2, seconds=10),
                ended_at=sess_time + timedelta(minutes=4)
            )
            db.add(run_gonogo)
            db.flush()

            for t_idx in range(10):
                is_target = (t_idx % 3 != 0)
                trial = Trial(
                    id=str(uuid.uuid4()),
                    run_id=run_gonogo.id,
                    trial_index=t_idx,
                    stimulus_ts=float(t_idx * 4000),
                    first_touch_ts=float(t_idx * 4000 + 650) if is_target else None,
                    response_ts=float(t_idx * 4000 + 720) if is_target else float(t_idx * 4000 + 2000),
                    correct=True,
                    error_type=None,
                    retries=0,
                    pause_count_gt3s=0,
                    dwell_ms=180,
                    difficulty_level=1
                )
                db.add(trial)

        # 7. Sample non-diagnostic info alert
        sample_alert = Alert(
            id=str(uuid.uuid4()),
            user_id=elder_id,
            domain="processing_speed",
            severity=AlertSeverity.INFO,
            reason_codes={"domain": "processing_speed", "magnitude_pct": 8.5, "window_sessions": 3},
            explanation="Reaction times showed healthy consistency with anticipated practice gains across the past 2 weeks.",
            created_at=now - timedelta(days=1)
        )
        db.add(sample_alert)

        # 8. Audit log
        audit = AuditLog(
            id=str(uuid.uuid4()),
            actor_id=caregiver_id,
            action="PAIR_DEVICE",
            target=f"elder:{elder_id}",
            ts=now - timedelta(days=20)
        )
        db.add(audit)

        db.commit()
        print("Demo household successfully created!")
        print(f"  Elder: Borun Gogoi (ID: {elder_id}, Pairing Code: 7890)")
        print(f"  Caregiver: Ananya Gogoi (Phone: 9876543210, PIN: 1234)")
    except Exception as e:
        db.rollback()
        print(f"Error seeding demo household: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_demo_household()
