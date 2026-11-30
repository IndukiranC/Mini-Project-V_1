import pytest
from fastapi.testclient import TestClient
from apps.api.main import app
from apps.api.database import Base, engine
from apps.api.seed import seed_demo_household

client = TestClient(app)

@pytest.fixture(scope="session", autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    seed_demo_household()

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] in ["neuro-play-api", "ps26003-api"]

def test_caregiver_login():
    response = client.post("/auth/caregiver/login", json={
        "phone_or_email": "9876543210",
        "pin": "1234"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["name"] == "Ananya Gogoi"
    assert data["user"]["role"] == "caregiver"

def test_elder_pair():
    response = client.post("/auth/elder/pair", json={
        "family_code": "7890"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["name"] == "Borun Gogoi"
    assert data["user"]["role"] == "elder"

def test_consent():
    response = client.post("/consents", json={
        "user_id": "elder-borun-gogoi-001",
        "version": "1.0-dpdp2023",
        "language": "as"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["version"] == "1.0-dpdp2023"

def test_list_memory_items():
    response = client.get("/memory/elder-borun-gogoi-001")
    assert response.status_code == 200
    items = response.json()
    assert len(items) >= 4
    titles = [item["title"] for item in items]
    assert any("Ananya" in t for t in titles)

def test_sessions_and_alerts():
    sess_res = client.get("/sessions?user_id=elder-borun-gogoi-001")
    assert sess_res.status_code == 200
    sessions = sess_res.json()
    assert len(sessions) >= 14

    alerts_res = client.get("/alerts/elder-borun-gogoi-001")
    assert alerts_res.status_code == 200
    alerts = alerts_res.json()
    assert len(alerts) >= 1

def test_ml_endpoints():
    domains_res = client.get("/users/elder-borun-gogoi-001/domains")
    assert domains_res.status_code == 200
    domains_data = domains_res.json()
    assert "domains" in domains_data
    assert "memory" in domains_data["domains"]
    assert "processing_speed" in domains_data["domains"]

    baseline_res = client.get("/users/elder-borun-gogoi-001/baseline")
    assert baseline_res.status_code == 200
    baseline_data = baseline_res.json()
    assert "expected_band" in baseline_data
    assert "observed_points" in baseline_data
    assert len(baseline_data["expected_band"]) == 14

    recompute_res = client.post("/ml/recompute/elder-borun-gogoi-001")
    assert recompute_res.status_code == 200
    recompute_data = recompute_res.json()
    assert recompute_data["status"] == "success"
